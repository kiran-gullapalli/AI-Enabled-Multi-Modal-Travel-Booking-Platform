# payments/urls.py
from django.urls import path
from .views import PaymentViewSet, RefundViewSet, SettlementViewSet

urlpatterns = [
    path('confirm/', PaymentViewSet.as_view({'post': 'confirm'}), name='confirm-payment'),
    path('wallet/', PaymentViewSet.as_view({'get': 'wallet'}), name='wallet'),

    path('refunds/process/', RefundViewSet.as_view({'post': 'process'}), name='process-refund'),
    path('refunds/my/', RefundViewSet.as_view({'get': 'my_refunds'}), name='my-refunds'),

    path('settlements/process/', SettlementViewSet.as_view({'post': 'process'}), name='process-settlement'),
]
