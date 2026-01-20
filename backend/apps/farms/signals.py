from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.db import transaction
from .models import Farm, FarmImage


@receiver(post_save, sender=Farm)
def update_farmer_statistics(sender, instance, created, **kwargs):
    """
    Update farmer statistics when farm is saved
    """
    if instance.farmer:
        # Update farm count for the farmer
        farmer = instance.farmer
        farmer_farms = Farm.objects.filter(farmer=farmer, is_active=True)
        
        # This will trigger the update_statistics method in Farm model
        for farm in farmer_farms:
            farm.update_statistics()


@receiver(pre_save, sender=Farm)
def set_primary_farm_image(sender, instance, **kwargs):
    """
    Ensure at least one primary image exists for the farm
    """
    if instance.pk:
        # Check if this farm has any images marked as primary
        has_primary = FarmImage.objects.filter(
            farm=instance, 
            is_primary=True
        ).exists()
        
        if not has_primary:
            # Set the first image as primary
            first_image = FarmImage.objects.filter(farm=instance).first()
            if first_image:
                first_image.is_primary = True
                first_image.save()


@receiver(post_save, sender=FarmImage)
def handle_primary_image(sender, instance, created, **kwargs):
    """
    Ensure only one primary image per farm
    """
    if instance.is_primary:
        # Remove primary status from other images of the same farm
        FarmImage.objects.filter(
            farm=instance.farm,
            is_primary=True
        ).exclude(pk=instance.pk).update(is_primary=False)