import logging
from django.db.models import Q
from django.contrib.auth import get_user_model
from django.contrib.contenttypes.models import ContentType
from django.core.mail import send_mail
from django.utils import timezone
from django.conf import settings

# Import your other app's models
# Use a try-except block for robustness, though not strictly required
# if your app dependencies are set correctly.
try:
    from bookings.models import Booking, BookingPassenger
    from services.models import BusService, TrainService, FlightService
except ImportError:
    # This might happen during initial migrations.
    # Handle it gracefully or ensure 'notifications' is after
    # 'bookings' and 'services' in INSTALLED_APPS.
    pass 

from .models import Notification, NotificationReceipt

User = get_user_model()
logger = logging.getLogger(__name__)

def create_notification_receipts(notification_id):
    """
    Finds all intended recipients for a notification and creates
    NotificationReceipt objects for them.
    
    This is designed to be called by a background task (e.g., Celery)
    after the Notification object is created.
    """
    try:
        notification = Notification.objects.get(notification_id=notification_id)
    except Notification.DoesNotExist:
        logger.error(f"Notification {notification_id} not found.")
        return 0

    target_type = notification.target_audience_type
    recipients = []
    recipient_ids = set()

    try:
        if target_type == 'Passenger':
            if notification.booking_passenger and notification.booking_passenger.booking:
                customer = notification.booking_passenger.booking.customer
                if customer:
                    recipient_ids.add(customer.id)

        elif target_type == 'Booking':
            if notification.booking and notification.booking.customer:
                recipient_ids.add(notification.booking.customer.id)

        elif target_type == 'Service':
            if notification.content_type and notification.object_id:
                # Find all bookings linked to this generic service
                bookings = Booking.objects.filter(
                    content_type=notification.content_type,
                    object_id=notification.object_id,
                    customer__isnull=False
                )
                ids = bookings.values_list('customer_id', flat=True).distinct()
                recipient_ids.update(ids)

        elif target_type == 'Provider':
            provider = notification.sender
            if not provider:
                return 0 # No sender, can't find services

            # 1. Get ContentTypes for all service models
            bus_ct = ContentType.objects.get_for_model(BusService)
            train_ct = ContentType.objects.get_for_model(TrainService)
            flight_ct = ContentType.objects.get_for_model(FlightService)

            # 2. Find all service IDs for this provider
            bus_service_ids = BusService.objects.filter(provider_user_id=provider).values_list('service_id', flat=True)
            train_service_ids = TrainService.objects.filter(provider_user_id=provider).values_list('service_id', flat=True)
            flight_service_ids = FlightService.objects.filter(provider_user_id=provider).values_list('service_id', flat=True)

            # 3. Build a complex Q query to find all bookings for any of these services
            query = (
                Q(content_type=bus_ct, object_id__in=list(bus_service_ids)) |
                Q(content_type=train_ct, object_id__in=list(train_service_ids)) |
                Q(content_type=flight_ct, object_id__in=list(flight_service_ids))
            )
            
            all_bookings = Booking.objects.filter(query, customer__isnull=False)
            ids = all_bookings.values_list('customer_id', flat=True).distinct()
            recipient_ids.update(ids)

        # Get all unique User objects
        recipients = User.objects.filter(id__in=recipient_ids)

        # 4. Bulk-create receipts
        receipts_to_create = []
        for user in recipients:
            if user.email: # Only create for users with an email
                receipts_to_create.append(
                    NotificationReceipt(
                        notification=notification,
                        recipient=user,
                        status='Pending',
                        sent_to_address=user.email
                    )
                )
        
        created_receipts = NotificationReceipt.objects.bulk_create(
            receipts_to_create, 
            ignore_conflicts=True # Avoid error if a receipt already exists
        )
        
        # TODO: Trigger the *actual sending* task for each receipt
        # For example, using Celery:
        # for receipt in created_receipts:
        #     send_notification_email.delay(receipt.receipt_id)
            
        logger.info(f"Created {len(created_receipts)} receipts for Notification {notification_id}.")
        return len(created_receipts)

    except Exception as e:
        logger.error(f"Error in create_notification_receipts for {notification_id}: {e}")
        return 0


# --- Email Sending Utility ---

# TODO: Convert this to a Celery task for asynchronous sending.
# @app.task(bind=True, max_retries=3, default_retry_delay=300)
# def send_notification_email(self, receipt_id):
def send_notification_email(receipt_id):
    """
    Sends a single notification email based on a receipt.
    This is designed to be called by a background task (e.g., Celery).
    """
    try:
        receipt = NotificationReceipt.objects.select_related(
            'notification', 'recipient'
        ).get(receipt_id=receipt_id)

        if receipt.status != 'Pending':
            logger.warning(f"Skipping email for receipt {receipt_id}, status is '{receipt.status}'.")
            return

        notification = receipt.notification
        recipient = receipt.recipient

        # TODO: Use a proper HTML template for a better user experience
        send_mail(
            subject=notification.subject,
            message=notification.message_body,
            from_email=settings.DEFAULT_FROM_EMAIL, # Or use notification.sender.email
            recipient_list=[receipt.sent_to_address],
            fail_silently=False,
        )

        # Mark as sent
        receipt.status = 'Sent'
        receipt.sent_at = timezone.now()
        receipt.save(update_fields=['status', 'sent_at'])
        logger.info(f"Successfully sent email for receipt {receipt_id}.")

    except NotificationReceipt.DoesNotExist:
        logger.error(f"Receipt {receipt_id} not found for sending email.")
    except Exception as e:
        logger.error(f"Failed to send email for receipt {receipt_id}: {e}")
        # TODO: Implement retry logic if using Celery
        # try:
        #     self.retry(exc=e)
        # except self.MaxRetriesExceededError:
        #     ...
        
        # Mark as failed if retries are exhausted
        try:
            receipt = NotificationReceipt.objects.get(receipt_id=receipt_id)
            receipt.status = 'Failed'
            receipt.error_message = str(e)
            receipt.save(update_fields=['status', 'error_message'])
        except NotificationReceipt.DoesNotExist:
            pass # Object was deleted, nothing to do