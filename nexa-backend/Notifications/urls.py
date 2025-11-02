from django.urls import path
from . import views

app_name = 'notifications'

urlpatterns = [
    # --- Provider URLs ---
    path('provider/send/', 
         views.NotificationCreateView.as_view(), 
         name='notification-create'),
    
    path('provider/history/', 
         views.ProviderNotificationListView.as_view(), 
         name='notification-list-provider'),
    
    path('provider/history/<uuid:notification_id>/', 
         views.ProviderNotificationDetailView.as_view(), 
         name='notification-detail-provider'),

    # --- Customer (Recipient) URLs ---
    path('inbox/', 
         views.RecipientNotificationInboxView.as_view(), 
         name='notification-inbox'),
    
    path('inbox/read/<uuid:receipt_id>/', 
         views.RecipientNotificationReadView.as_view(), 
         name='notification-mark-read'),
]