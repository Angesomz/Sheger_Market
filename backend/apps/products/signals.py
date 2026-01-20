from django.db.models.signals import post_save, pre_save, post_delete
from django.dispatch import receiver
from django.db import transaction
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from .models import Order, OrderItem, Delivery  # REMOVED Transaction


@receiver(post_save, sender=Order)
def handle_order_status_change(sender, instance, created, **kwargs):
    """
    Handle order status changes and trigger appropriate actions
    """
    if created:
        # New order created
        send_order_confirmation_email(instance)
        
        # Reduce product stock
        for item in instance.items.all():
            if item.product:
                item.product.reduce_stock(item.quantity)
    
    else:
        # Order updated - check status changes
        original_order = Order.objects.get(pk=instance.pk)
        
        # Check if status changed to delivered
        if (instance.status == 'delivered' and 
            original_order.status != 'delivered'):
            send_order_delivered_email(instance)
        
        # Check if status changed to cancelled
        elif (instance.status == 'cancelled' and 
              original_order.status != 'cancelled'):
            handle_order_cancellation(instance)


@receiver(post_save, sender=OrderItem)
def update_order_totals(sender, instance, created, **kwargs):
    """
    Update order totals when order items are modified
    """
    if instance.order:
        instance.order.calculate_totals()


@receiver(post_delete, sender=OrderItem)
def update_order_totals_on_delete(sender, instance, **kwargs):
    """
    Update order totals when order items are deleted
    """
    if instance.order:
        instance.order.calculate_totals()


@receiver(pre_save, sender=Delivery)
def generate_tracking_number(sender, instance, **kwargs):
    """
    Generate tracking number for delivery if not set
    """
    if not instance.tracking_number:
        import uuid
        instance.tracking_number = f"SHG{uuid.uuid4().hex[:12].upper()}"


def send_order_confirmation_email(order):
    """
    Send order confirmation email to customer
    """
    if order.customer_email and settings.EMAIL_BACKEND != 'django.core.mail.backends.console.EmailBackend':
        try:
            subject = f'Order Confirmation - #{order.order_number}'
            message = f"""
            Hello {order.customer.get_display_name()},
            
            Thank you for your order! Your order has been confirmed.
            
            Order Details:
            - Order Number: {order.order_number}
            - Total Amount: ETB {order.total_amount}
            - Delivery Address: {order.delivery_address}
            
            We'll notify you when your order is out for delivery.
            
            Best regards,
            Sheger Market Team
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [order.customer_email],
                fail_silently=True,
            )
        except Exception:
            # Fail silently if email sending fails
            pass


def send_order_delivered_email(order):
    """
    Send order delivered confirmation email
    """
    if order.customer_email and settings.EMAIL_BACKEND != 'django.core.mail.backends.console.EmailBackend':
        try:
            subject = f'Order Delivered - #{order.order_number}'
            message = f"""
            Hello {order.customer.get_display_name()},
            
            Great news! Your order has been delivered.
            
            Order Details:
            - Order Number: {order.order_number}
            - Delivered On: {order.delivered_at.strftime('%Y-%m-%d %H:%M')}
            
            Thank you for shopping with Sheger Market!
            
            Best regards,
            Sheger Market Team
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [order.customer_email],
                fail_silently=True,
            )
        except Exception:
            # Fail silently if email sending fails
            pass


def send_payment_confirmation_email(order):
    """
    Send payment confirmation email
    """
    if order.customer_email and settings.EMAIL_BACKEND != 'django.core.mail.backends.console.EmailBackend':
        try:
            subject = f'Payment Confirmed - #{order.order_number}'
            message = f"""
            Hello {order.customer.get_display_name()},
            
            Your payment has been confirmed successfully.
            
            Order Details:
            - Order Number: {order.order_number}
            - Amount Paid: ETB {order.total_amount}
            - Payment Method: {order.get_payment_method_display()}
            
            We are now processing your order.
            
            Best regards,
            Sheger Market Team
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [order.customer_email],
                fail_silently=True,
            )
        except Exception:
            # Fail silently if email sending fails
            pass


def handle_order_cancellation(order):
    """
    Handle order cancellation - restore product stock
    """
    for item in order.items.all():
        if item.product:
            item.product.increase_stock(item.quantity)