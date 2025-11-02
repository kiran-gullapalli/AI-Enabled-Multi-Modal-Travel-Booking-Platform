from rest_framework import viewsets, permissions
from .models import BusService, TrainService, FlightService
from .serializers import (
    BusServiceCreateSerializer,BusServiceDetailSerializer,BusServiceListSerializer,
    TrainServiceListSerializer,TrainServiceDetailSerializer, TrainServiceCreateSerializer,
    FlightServiceListSerializer,FlightServiceDetailSerializer, FlightServiceCreateSerializer
)

class TrainServiceViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        base_queryset = TrainService.objects.all()

        if self.action == 'list':
            return base_queryset.select_related('route', 'vehicle', 'policy')
        
        if self.action == 'retrieve':
            # This is correct: prefetch 'train_seats'
            return base_queryset.select_related('route', 'vehicle', 'policy').prefetch_related('train_seats')

        user = self.request.user
        if user.is_authenticated:
            return base_queryset.filter(provider_user_id=user).select_related('route', 'vehicle', 'policy')
        
        return TrainService.objects.none()

    def get_serializer_class(self):
        if self.action == 'list':
            return TrainServiceListSerializer
        
        if self.action == 'retrieve':
            return TrainServiceDetailSerializer
        
        if self.action == 'create':
            return TrainServiceCreateSerializer
        
        return TrainServiceDetailSerializer # Default for update, etc.


class BusServiceViewSet(viewsets.ModelViewSet):
    """
    MODIFIED: Now uses List/Detail pattern.
    """
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        base_queryset = BusService.objects.all()

        if self.action == 'list':
            return base_queryset.select_related('route', 'vehicle', 'policy')

        if self.action == 'retrieve':
            # This is correct: prefetch 'seats'
            return base_queryset.select_related('route', 'vehicle', 'policy').prefetch_related('seats')

        user = self.request.user
        if user.is_authenticated:
            return base_queryset.filter(provider_user_id=user).select_related('route', 'vehicle', 'policy')
        
        return BusService.objects.none()

    def get_serializer_class(self):
        if self.action == 'list':
            return BusServiceListSerializer
        
        if self.action == 'retrieve':
            return BusServiceDetailSerializer

        if self.action == 'create':
            return BusServiceCreateSerializer
        
        return BusServiceDetailSerializer # Default for update, etc.


class FlightServiceViewSet(viewsets.ModelViewSet):
    """
    MODIFIED: Now uses List/Detail pattern.
    """
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        base_queryset = FlightService.objects.all()

        if self.action == 'list':
            return base_queryset.select_related('route', 'vehicle', 'policy')

        if self.action == 'retrieve':
            # This is correct: prefetch 'flight_seats'
            return base_queryset.select_related('route', 'vehicle', 'policy').prefetch_related('flight_seats')

        user = self.request.user
        if user.is_authenticated:
            return base_queryset.filter(provider_user_id=user).select_related('route', 'vehicle', 'policy')
        
        return FlightService.objects.none()

    def get_serializer_class(self):
        if self.action == 'list':
            return FlightServiceListSerializer
        
        if self.action == 'retrieve':
            return FlightServiceDetailSerializer

        if self.action == 'create':
            return FlightServiceCreateSerializer
        
        return FlightServiceDetailSerializer # Default for update, etc.