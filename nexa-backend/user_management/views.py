# your_app/views.py

from rest_framework import viewsets, mixins
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import action

from .models import Customer, CoTraveller, ServiceProvider
from .serializers import (
    CustomerSerializer,
    CoTravellerSerializer,
    ServiceProviderSerializer, 
    ServiceProviderRatingSerializer,
)


# ---------------------------
# CUSTOMER VIEWSET
# ---------------------------
class CustomerViewSet(viewsets.ModelViewSet):
    """
    - Customer can view/update their own profile.
    - Admin can view/manage all customers.
    """
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # FIX: Handle anonymous users during schema generation
        if not user.is_authenticated:
            return Customer.objects.none()

        # Admin: can view all
        if user.user_type.lower() == "admin" :
            return Customer.objects.all()
        # Customer: only their own data
        return Customer.objects.filter(user=user)

    def perform_create(self, serializer):
        # Create only if user is a customer
        serializer.save(user=self.request.user)


# ---------------------------
# CO-TRAVELLER VIEWSET
# ---------------------------
class CoTravellerViewSet(viewsets.ModelViewSet):
    """
    Customer can manage their own CoTravellers.
    """
    serializer_class = CoTravellerSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # FIX: Handle anonymous users during schema generation
        if not user.is_authenticated:
            return CoTraveller.objects.none()

        # Admins can view all CoTravellers
        if user.user_type == "admin":
            return CoTraveller.objects.all()
        # Customer: only their own CoTravellers
        return CoTraveller.objects.filter(customer__user=user)

    def perform_create(self, serializer):
        customer = Customer.objects.get(user=self.request.user)
        serializer.save(customer=customer)


# ---------------------------
# SERVICE PROVIDER VIEWSET
# ---------------------------
class ServiceProviderViewSet(viewsets.ModelViewSet):
    """
    - Service Provider can view/update their own info.
    - Admin can view/manage all service providers.
    """
    serializer_class = ServiceProviderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # FIX: Handle anonymous users during schema generation
        if not user.is_authenticated:
            return ServiceProvider.objects.none()

        # Admin: view all
        if user.user_type == "admin":
            return ServiceProvider.objects.all()
        # Service Provider: only their own
        return ServiceProvider.objects.filter(user=user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ServiceProviderRatingViewSet(mixins.RetrieveModelMixin,
                                   mixins.UpdateModelMixin,
                                   viewsets.GenericViewSet):
    """
    ViewSet to retrieve and update Service Provider ratings and comments.
    """
    serializer_class = ServiceProviderRatingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # FIX: Handle anonymous users during schema generation
        if not user.is_authenticated:
            return ServiceProvider.objects.none()

        # Admin: view all
        if user.user_type == "admin":
            return ServiceProvider.objects.all()
        # Service Provider: only their own
        return ServiceProvider.objects.filter(user=user)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        rating = request.data.get('rating')
        comment = request.data.get('comment')

        if rating:
            instance.rate(int(rating))
        if comment:
            instance.add_comment(comment, request.user)

        serializer = self.get_serializer(instance)
        return Response(serializer.data, status=status.HTTP_200_OK)
    @action(detail=True, methods=['post'], url_name='add-review')
    def add_review(self, request, pk=None):
        """
        Add a rating and/or a comment to a Service Provider.
        """
        # Get the specific provider instance (/service-providers/{pk}/add_review/)
        instance = self.get_object() 
        
        rating = request.data.get('rating')
        comment = request.data.get('comment')
        user = request.user

        # Validate that at least one is provided
        if rating is None and comment is None:
            return Response(
                {"error": "You must provide a 'rating' or a 'comment'."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if rating:
            try:
                # Add validation for the rating
                rating_int = int(rating)
                if not 1 <= rating_int <= 5: # Assuming a 1-5 scale
                     raise ValueError()
                instance.rate(rating_int)
            except (ValueError, TypeError):
                return Response(
                    {"error": "Rating must be a valid integer (e.g., 1, 2, 3, 4, 5)."},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if comment:
            instance.add_comment(comment, user)

        # Return the updated provider's data
        serializer = self.get_serializer(instance)
        return Response(serializer.data, status=status.HTTP_200_OK)

