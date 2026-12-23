
from django.db import models


class WebsiteSettings(models.Model):

    # Website Information
    site_name = models.CharField(
        max_length=150,
        default="Smart Kitchen Appliances",
    )

    logo = models.ImageField(
        upload_to="website/logo/",
        blank=True,
        null=True,
    )

    favicon = models.ImageField(
        upload_to="website/favicon/",
        blank=True,
        null=True,
    )

    # Contact Information
    contact_email = models.EmailField(blank=True)

    contact_phone = models.CharField(
        max_length=20,
        blank=True,
    )

    address = models.TextField(blank=True)

    # Social Media Links
    facebook_url = models.URLField(blank=True)

    instagram_url = models.URLField(blank=True)

    youtube_url = models.URLField(blank=True)

    linkedin_url = models.URLField(blank=True)

    twitter_url = models.URLField(blank=True)

    # Footer Information
    copyright_text = models.CharField(
        max_length=255,
        blank=True,
        default="© Smart Kitchen Appliances. All rights reserved.",
    )

    # SEO Information
    default_seo_title = models.CharField(
        max_length=255,
        blank=True,
    )

    default_seo_description = models.TextField(
        blank=True,
    )

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Website Settings"
        verbose_name_plural = "Website Settings"

    def __str__(self):
        return self.site_name

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)
