from rest_framework import permissions


class IsFarmer(permissions.BasePermission):
    """
    Check if user is a farmer
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_farmer


class IsCustomer(permissions.BasePermission):
    """
    Check if user is a customer
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_customer


class IsFarmerOrReadOnly(permissions.BasePermission):  # ADD THIS
    """
    Allow read-only access to all, but write access only to farmers
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.is_farmer


class IsProductOwnerOrReadOnly(permissions.BasePermission):  # ADD THIS
    """
    Allow read-only access to all, but write access only to product owner
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.farmer == request.user


class IsFarmOwnerOrReadOnly(permissions.BasePermission):
    """
    Allow read-only access to all, but write access only to farm owner
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.farmer == request.user


class IsOrderOwnerOrReadOnly(permissions.BasePermission):
    """
    Allow read-only access to order owner and related farmers
    """
    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        
        # Order owner can access
        if obj.customer == request.user:
            return True
        
        # Farmers who have products in the order can access
        if request.user.is_farmer and obj.items.filter(product__farmer=request.user).exists():
            return True
        
        return False


class IsDriver(permissions.BasePermission):  # ADD THIS
    """
    Check if user is a driver
    """
    def has_permission(self, request, view):
        # You might want to add a driver user type later
        return request.user.is_authenticated and (request.user.is_staff or hasattr(request.user, 'is_driver'))


class IsAdminOrReadOnly(permissions.BasePermission):  # ADD THIS
    """
    Allow read-only access to all, but write access only to admin users
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.is_staff