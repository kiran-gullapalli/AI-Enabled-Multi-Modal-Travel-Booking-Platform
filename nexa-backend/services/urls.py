from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BusServiceViewSet,TrainServiceViewSet,FlightServiceViewSet

router = DefaultRouter()
router.register(r'bus-services', BusServiceViewSet, basename='bus-service')
router.register(r'train-services', TrainServiceViewSet, basename='train-service')
router.register(r'flight-services', FlightServiceViewSet, basename='flight-service')
urlpatterns = [
    path('', include(router.urls)),
]
