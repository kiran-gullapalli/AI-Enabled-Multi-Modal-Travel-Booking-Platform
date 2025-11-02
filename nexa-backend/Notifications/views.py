from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.utils import timezone
from .models import Notification, NotificationReceipt
from .serializers import (
    NotificationCreateSerializer,
    NotificationListSerializer,
    NotificationDetailSerializer,
    RecipientNotificationSerializer,
    NotificationReadUpdateSerializer
)
from .utils import create_notification_receipts
# TODO: from .tasks import create_notification_receipts (when using Celery)

# --- Views for Providers (Senders) ---

class NotificationCreateView(generics.CreateAPIView):
    """
    API endpoint for a provider to create and send a new notification.
    """
    serializer_class = NotificationCreateSerializer
    # TODO: Add a custom permission e.g., [permissions.IsAuthenticated, IsProviderUser]
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        """
        Saves the notification and triggers the receipt creation.
        """
        # Save the Notification instance, passing context to serializer
        notification = serializer.save()
        
        # --- Trigger Receipt Generation ---
        # This should be a background task to avoid blocking the API request.
        #
        # Synchronous way (simple, but slow for large audiences):
        create_notification_receipts(notification.notification_id)
        #
        # Asynchronous way (Recommended):
        # create_notification_receipts.delay(notification.notification_id)
        

class ProviderNotificationListView(generics.ListAPIView):
    """
    API endpoint for a provider to see all notifications they have sent.
    """
    serializer_class = NotificationListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Only show notifications sent by the current user
        return Notification.objects.filter(sender=self.request.user).prefetch_related('receipts')


class ProviderNotificationDetailView(generics.RetrieveAPIView):
    """
    API endpoint for a provider to see the details and all receipts
    for a single notification they sent.
    """
    serializer_class = NotificationDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'notification_id'

    def get_queryset(self):
        # Only allow access to notifications sent by the current user
        return Notification.objects.filter(sender=self.request.user)


# --- Views for Customers (Recipients) ---

class RecipientNotificationInboxView(generics.ListAPIView):
    """
    API endpoint for a customer to see their notification "inbox".
    """
    serializer_class = RecipientNotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Only show receipts for the currently logged-in user
        return NotificationReceipt.objects.filter(
            recipient=self.request.user
        ).select_related('notification', 'notification__sender')


class RecipientNotificationReadView(generics.UpdateAPIView):
    """
    API endpoint for a customer to mark a notification as 'Read'.
    Uses PATCH.
    """
    serializer_class = NotificationReadUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'receipt_id'
    http_method_names = ['patch'] # Only allow PATCH

    def get_queryset(self):
        # Only allow updating receipts owned by the current user
        return NotificationReceipt.objects.filter(recipient=self.request.user)

    def update(self, request, *args, **kwargs):
        """
        Custom update to set 'read_at' timestamp.
        """
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        
        # Check if we are marking as 'Read'
        if serializer.validated_data.get('status') == 'Read' and not instance.read_at:
            instance.read_at = timezone.now()
            
        self.perform_update(serializer)
        
        # We need to return the *full* representation, not the update serializer
        full_serializer = RecipientNotificationSerializer(instance)
        return Response(full_serializer.data)