# your_app/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CustomerViewSet,
    CoTravellerViewSet,
    ServiceProviderViewSet,
    ServiceProviderRatingViewSet
)

router = DefaultRouter()
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'co-travellers', CoTravellerViewSet, basename='co-traveller')
router.register(r'service-providers', ServiceProviderViewSet, basename='service-provider')
router.register(r'service-provider-ratings', ServiceProviderRatingViewSet, basename='service-provider-rating')

urlpatterns = [
    path('', include(router.urls)),
]
