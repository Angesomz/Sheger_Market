from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import transaction

from .models import User
from .serializers import (
    UserRegistrationSerializer, UserProfileSerializer, UserUpdateSerializer,
    ChangePasswordSerializer, PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer, UserListSerializer, FarmerProfileSerializer
)


class UserRegistrationView(APIView):
    """
    Register a new user (Customer or Farmer)
    """
    permission_classes = [permissions.AllowAny]
    
    @transaction.atomic
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Generate tokens for automatic login after registration
            refresh = RefreshToken.for_user(user)
            
            response_data = {
                'message': 'User registered successfully',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'phone_number': user.phone_number,
                    'user_type': user.user_type,
                    'full_name': user.full_name
                },
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }
            
            return Response(response_data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserLoginView(APIView):
    """
    Authenticate user and return JWT tokens
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        if not username or not password:
            return Response(
                {'error': 'Please provide both username and password'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Authenticate user
        user = authenticate(username=username, password=password)
        
        if user is None:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        if not user.is_active:
            return Response(
                {'error': 'Account is disabled'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        # Update last login
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        user_data = UserProfileSerializer(user).data
        
        return Response({
            'message': 'Login successful',
            'user': user_data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class UserProfileView(APIView):
    """
    Get and update user profile
    """
    def get_permissions(self):
        """
        Allow GET requests without authentication for development
        Require authentication for PUT/PATCH requests
        """
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]
    
    def get(self, request):
        # If user is authenticated, return their profile
        if request.user.is_authenticated:
            serializer = UserProfileSerializer(request.user)
            return Response(serializer.data)
        
        # If not authenticated, return basic info for frontend
        return Response({
            'authenticated': False,
            'user': None,
            'message': 'User not authenticated'
        }, status=status.HTTP_200_OK)
    
    def put(self, request):
        # PUT requires authentication
        if not request.user.is_authenticated:
            return Response(
                {'error': 'Authentication required'},
                status=status.HTTP_401_UNAUTHORIZED
            )
            
        serializer = UserUpdateSerializer(
            request.user, 
            data=request.data, 
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': 'Profile updated successfully',
                'user': UserProfileSerializer(request.user).data
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def patch(self, request):
        # PATCH requires authentication
        return self.put(request)


class ChangePasswordView(APIView):
    """
    Change user password
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, 
            context={'request': request}
        )
        
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            
            return Response({'message': 'Password changed successfully'})
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetRequestView(APIView):
    """
    Request password reset OTP
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        
        if serializer.is_valid():
            # In a real implementation, you would send an OTP via SMS
            phone_number = serializer.validated_data['phone_number']
            
            # For now, we'll just return a mock response
            # TODO: Integrate with SMS gateway (Ethio Telecom, etc.)
            
            return Response({
                'message': 'OTP sent to your phone number',
                'phone_number': phone_number,
                'mock_otp': '123456'  # Remove this in production
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    """
    Confirm password reset with OTP
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        
        if serializer.is_valid():
            # In a real implementation, you would verify the OTP
            phone_number = serializer.validated_data['phone_number']
            otp_code = serializer.validated_data['otp_code']
            new_password = serializer.validated_data['new_password']
            
            try:
                user = User.objects.get(phone_number=phone_number)
                
                # Mock OTP verification (replace with real implementation)
                if otp_code != '123456':  # Remove this in production
                    return Response(
                        {'error': 'Invalid OTP code'}, 
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                user.set_password(new_password)
                user.save()
                
                return Response({'message': 'Password reset successfully'})
            
            except User.DoesNotExist:
                return Response(
                    {'error': 'User not found'}, 
                    status=status.HTTP_404_NOT_FOUND
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserListView(generics.ListAPIView):
    """
    List all users (Admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    queryset = User.objects.all()
    serializer_class = UserListSerializer
    filterset_fields = ['user_type', 'is_verified', 'is_active']
    search_fields = ['username', 'email', 'phone_number', 'first_name', 'last_name']
    ordering_fields = ['created_at', 'last_login']


class FarmerListView(generics.ListAPIView):
    """
    List all farmers with their farm details
    """
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    serializer_class = FarmerProfileSerializer
    
    def get_queryset(self):
        return User.objects.filter(user_type='farmer', is_active=True)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def verify_user_email(request):
    """
    Verify user email address
    """
    user = request.user
    
    if user.email_verified_at:
        return Response(
            {'message': 'Email is already verified'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user.verify_email()
    
    return Response({'message': 'Email verified successfully'})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def verify_user_phone(request):
    """
    Verify user phone number
    """
    user = request.user
    
    if user.is_verified:
        return Response(
            {'message': 'Phone is already verified'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # In a real implementation, you would verify OTP here
    user.verify_phone()
    
    return Response({'message': 'Phone number verified successfully'})


class LogoutView(APIView):
    """
    Logout user by blacklisting refresh token
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            return Response({'message': 'Successfully logged out'})
        
        except Exception as e:
            return Response(
                {'error': 'Invalid token'}, 
                status=status.HTTP_400_BAD_REQUEST
            )


class HealthCheckView(APIView):
    """
    Simple health check endpoint
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        return Response({
            'status': 'healthy',
            'service': 'Sheger Market API',
            'timestamp': timezone.now().isoformat()
        })


# Development-only endpoints (remove in production)
class DevelopmentAuthView(APIView):
    """
    Development-only endpoint to create test users
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        """
        Create a test user for development
        """
        from django.contrib.auth import get_user_model
        
        User = get_user_model()
        
        # Create a test customer
        customer, created = User.objects.get_or_create(
            username='testcustomer',
            defaults={
                'email': 'customer@shegermarket.com',
                'phone_number': '+251911223344',
                'user_type': 'customer',
                'first_name': 'Test',
                'last_name': 'Customer',
                'is_verified': True
            }
        )
        if created:
            customer.set_password('testpassword123')
            customer.save()
        
        # Create a test farmer
        farmer, created = User.objects.get_or_create(
            username='testfarmer',
            defaults={
                'email': 'farmer@shegermarket.com',
                'phone_number': '+251922334455',
                'user_type': 'farmer',
                'first_name': 'Test',
                'last_name': 'Farmer',
                'is_verified': True
            }
        )
        if created:
            farmer.set_password('testpassword123')
            farmer.save()
        
        return Response({
            'message': 'Test users created/retrieved successfully',
            'test_customer': {
                'username': 'testcustomer',
                'password': 'testpassword123'
            },
            'test_farmer': {
                'username': 'testfarmer', 
                'password': 'testpassword123'
            }
        })