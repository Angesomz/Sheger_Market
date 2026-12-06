from datetime import datetime, time, timedelta
from django.apps import apps
from django.contrib import admin
from django.contrib.admin.models import LogEntry
from django.urls import reverse
from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order, OrderItem


def management_sections(request):
    sections = []
    for model_name, title, description in (
        ('orders.Order', 'Orders', 'Review purchases and update fulfillment status.'),
        ('products.Product', 'Product listings', 'Edit stock, prices and featured listings.'),
        ('users.User', 'Accounts', 'Review shoppers, farmers and staff access.'),
        ('orders.Payment', 'Payments', 'Review payment methods and transaction status.'),
        ('orders.Delivery', 'Deliveries', 'Assign drivers and update tracking details.'),
        ('products.Category', 'Departments', 'Organize catalog categories and visibility.'),
    ):
        model = apps.get_model(model_name)
        model_admin = admin.site._registry[model]
        if model_admin.has_view_or_change_permission(request):
            meta = model._meta
            sections.append({
                'title': title, 'description': description,
                'url': reverse(f'admin:{meta.app_label}_{meta.model_name}_changelist'),
            })
    return sections


class AdminMarketReport(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        period = request.query_params.get('days', '30')
        if period not in {'7', '30', '90'}:
            return Response({'detail': 'Choose 7, 30, or 90 days.'}, status=400)
        now = timezone.now()
        end = timezone.localdate(now)
        start = end - timedelta(days=int(period) - 1)
        midnight = timezone.make_aware(datetime.combine(start, time.min))
        orders = Order.objects.filter(ordered_at__range=(midnight, now))
        daily = orders.annotate(day=TruncDate('ordered_at')).values('day').annotate(
            orders=Count('pk'), value=Sum('total_amount')).order_by('day')
        by_day = {row['day']: row for row in daily}
        trend = []
        for offset in range(int(period)):
            day = start + timedelta(days=offset)
            trend.append(by_day.get(day, {'day': day, 'orders': 0, 'value': 0}))
        status_counts = orders.values('status').annotate(count=Count('pk')).order_by('-count','status')
        products = OrderItem.objects.filter(order__in=orders).exclude(
            order__status__in=['cancelled', 'refunded']
        ).values('product_id','product_name').annotate(units=Sum('quantity')).order_by('-units','product_name')[:10]
        response = Response({
            'management': management_sections(request),
            'recent_changes': [
                {'record': entry.object_repr, 'action': entry.get_action_flag_display(), 'time': entry.action_time}
                for entry in LogEntry.objects.filter(user=request.user).order_by('-action_time')[:5]
            ],
            'start': start, 'end': end, 'generated_at': now,
            'timezone': timezone.get_current_timezone_name(),
            'orders': sum(row['orders'] for row in trend),
            'gross_order_value': sum(row['value'] for row in trend),
            'trend': trend, 'statuses': list(status_counts), 'products': list(products)
        })
        response['Cache-Control'] = 'private, no-store'
        return response
