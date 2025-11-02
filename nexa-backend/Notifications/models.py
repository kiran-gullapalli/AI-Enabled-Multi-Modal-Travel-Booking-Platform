import uuid
from django.db import models
from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType

User = settings.AUTH_USER_MODEL

class Notification(models.Model):
    """
    Represents the core message to be sent.
    
    This model defines *what* is sent (subject, body), *who* sent it (sender),
    and the *intended audience* (e.G., all users of a service, or just
    one passenger).
    """
    
    CHANNEL_CHOICES = [
        ('Email', 'Email'),
        # ('SMS', 'SMS'), # Can be added later
        # ('Push', 'Push'), # Can be added later
    ]
    
    # This field captures the *intent* of the notification,
    # fulfilling your three requirements.
    TARGET_AUDIENCE_CHOICES = [
        ('Service', 'All users of a specific service'), # Req 1
        ('Provider', 'All users of the provider'),     # Req 2
        ('Passenger', 'A specific passenger'),         # Req 3
        ('Booking', 'A specific booking'),             
        ('Custom', 'A custom list of users'),        
    ]

    notification_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # The provider (User) who is sending this notification
    sender = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name="sent_notifications"
    )
    
    # The message content
    subject = models.CharField(max_length=255)
    message_body = models.TextField()
    channel = models.CharField(max_length=10, choices=CHANNEL_CHOICES, default='Email')
    
    # --- Context / Audience Fields ---
    target_audience_type = models.CharField(
        max_length=20, 
        choices=TARGET_AUDIENCE_CHOICES, 
        default='Custom',
        help_text="Defines the group this notification is intended for."
    )
    
    # For 'Service' audience (BusService, TrainService, FlightService)
    content_type = models.ForeignKey(
        ContentType, 
        on_delete=models.SET_NULL, 
        null=True, blank=True,
        help_text="For 'Service' audience: the model of the service (e.g., BusService)."
    )
    object_id = models.UUIDField(
        null=True, blank=True,
        help_text="For 'Service' audience: the UUID of the service instance."
    )
    service_object = GenericForeignKey('content_type', 'object_id')

    # For 'Booking' audience
    booking = models.ForeignKey(
        'bookings.Booking', # Uses string to avoid circular import
        on_delete=models.SET_NULL, 
        null=True, blank=True, 
        related_name="notifications",
        help_text="For 'Booking' audience: the specific booking."
    )
    
    # For 'Passenger' audience (Req 3)
    booking_passenger = models.ForeignKey(
        'bookings.BookingPassenger', # Uses string
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="notifications",
        help_text="For 'Passenger' audience: the specific passenger."
    )
    # --- End Context ---

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"'{self.subject}' from {self.sender} ({self.target_audience_type})"

    class Meta:
        ordering = ['-created_at']


class NotificationReceipt(models.Model):
    """
    Tracks the delivery status of a specific Notification to a specific User.
    
    This acts as a "delivery log" for each recipient of a notification.
    """
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Sent', 'Sent'),
        ('Failed', 'Failed'),
        ('Read', 'Read'), # For future use (e.g., tracking pixel)
    ]

    receipt_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # The notification that was sent
    notification = models.ForeignKey(
        Notification, 
        on_delete=models.CASCADE, 
        related_name="receipts"
    )
    
    # The user who should receive/received it
    recipient = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name="notification_receipts"
    )
    
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Pending')
    
    # Store the actual email address used at the time of sending
    sent_to_address = models.EmailField(
        blank=True,
        help_text="The email address this was sent to."
    ) 
    
    created_at = models.DateTimeField(auto_now_add=True)
    sent_at = models.DateTimeField(null=True, blank=True, help_text="Timestamp when the email was successfully sent.")
    read_at = models.DateTimeField(null=True, blank=True, help_text="Timestamp when the notification was read.")
    error_message = models.TextField(blank=True, null=True, help_text="Error message if status is 'Failed'.")

    class Meta:
        # A user should only receive one receipt for the same notification
        unique_together = ('notification', 'recipient')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.recipient.email} - {self.notification.subject} ({self.status})"