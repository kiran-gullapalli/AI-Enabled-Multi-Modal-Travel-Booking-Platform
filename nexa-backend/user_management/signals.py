from django.db.models.signals import post_save
from django.dispatch import receiver
from authapi.models import User
from .models import Customer, ServiceProvider, AdminUser


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Automatically create profile based on user_type."""
    if created:
        if instance.user_type == "customer":
            Customer.objects.create(user=instance)
        elif instance.user_type == "provider":
            ServiceProvider.objects.create(user=instance)
        elif instance.user_type == "admin":
            AdminUser.objects.create(user=instance)
