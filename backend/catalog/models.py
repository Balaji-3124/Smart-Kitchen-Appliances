import re

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, RegexValidator
from django.db import models
from django.db.models import F
from django.utils import timezone


asin_validator = RegexValidator(
    regex=r"^[A-Z0-9]{10}$",
    message="ASIN must contain exactly 10 uppercase letters or numbers.",
)


class Category(models.Model):
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="categories/", blank=True, null=True)
    background_color = models.CharField(max_length=7, default="#F5E8DC")
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True)
    logo = models.ImageField(upload_to="brands/", blank=True, null=True)
    website_url = models.URLField(blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True)
    asin = models.CharField(
        max_length=10,
        unique=True,
        blank=True,
        null=True,
        validators=[asin_validator],
        help_text="Optional Amazon Standard Identification Number.",
    )

    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name="products"
    )
    brand = models.ForeignKey(
        Brand, on_delete=models.PROTECT, related_name="products"
    )
    short_description = models.CharField(max_length=300, blank=True)
    description = models.TextField(blank=True)

    # Legacy database columns retained temporarily to avoid data loss.
    # They are intentionally excluded from the API and admin interface.
    # Remove them later in a separate migration after checking all dependencies.
    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        blank=True,
        null=True,
    )
    original_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0)],
    )

    main_image = models.ImageField(upload_to="products/", blank=True, null=True)
    main_image_alt_text = models.CharField(max_length=255, blank=True)
    specifications = models.JSONField(default=dict, blank=True)
    pros = models.JSONField(default=list, blank=True)
    cons = models.JSONField(default=list, blank=True)
    affiliate_url = models.URLField(blank=True)

    # Editorial labels
    is_featured = models.BooleanField(default=False)
    is_best_seller = models.BooleanField(default=False)
    is_on_offer = models.BooleanField(default=False)

    # Lifetime counters; daily metrics are stored separately below.
    view_count = models.PositiveBigIntegerField(default=0, editable=False)
    click_count = models.PositiveBigIntegerField(default=0, editable=False)

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT
    )
    published_at = models.DateTimeField(blank=True, null=True)
    seo_title = models.CharField(max_length=255, blank=True)
    seo_description = models.CharField(max_length=320, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["category", "status"]),
            models.Index(fields=["brand", "status"]),
            models.Index(fields=["is_featured", "status"]),
            models.Index(fields=["is_best_seller", "status"]),
            models.Index(fields=["is_on_offer", "status"]),
            models.Index(fields=["-view_count", "status"]),
            models.Index(fields=["-click_count", "status"]),
        ]

    def clean(self):
        super().clean()

        if self.asin:
            self.asin = self.asin.strip().upper()

        if not isinstance(self.specifications, dict):
            raise ValidationError({
                "specifications": "Specifications must be a JSON object of key-value pairs."
            })

        if not isinstance(self.pros, list):
            raise ValidationError({"pros": "Pros must be a JSON list."})

        if not isinstance(self.cons, list):
            raise ValidationError({"cons": "Cons must be a JSON list."})

        if self.status == self.Status.PUBLISHED and not self.affiliate_url:
            # Keep this as a warning-free validation rule only if every published
            # product must have an affiliate destination in this project.
            pass

    def save(self, *args, **kwargs):
        if self.asin:
            self.asin = self.asin.strip().upper()

        if self.status == self.Status.PUBLISHED and not self.published_at:
            self.published_at = timezone.now()

        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="gallery"
    )
    image = models.ImageField(upload_to="products/gallery/")
    alt_text = models.CharField(max_length=255, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self):
        return f"{self.product.name} - Image {self.pk}"


class ProductDailyMetric(models.Model):
    """
    Daily aggregate counters. One row per product per calendar date.
    """

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="daily_metrics"
    )
    date = models.DateField(default=timezone.localdate)
    views = models.PositiveIntegerField(default=0)
    affiliate_clicks = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date"]
        constraints = [
            models.UniqueConstraint(
                fields=["product", "date"],
                name="unique_product_daily_metric",
            )
        ]
        indexes = [
            models.Index(fields=["date", "product"]),
            models.Index(fields=["product", "date"]),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.date}"


class ProductEvent(models.Model):
    class EventType(models.TextChoices):
        VIEW = "view", "View"
        CLICK = "click", "Affiliate click"

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="tracking_events"
    )
    event_type = models.CharField(max_length=10, choices=EventType.choices)
    visitor_hash = models.CharField(max_length=64)
    event_date = models.DateField(default=timezone.localdate)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["product", "event_type", "visitor_hash", "event_date"],
                name="unique_daily_product_visitor_event",
            )
        ]
        indexes = [
            models.Index(fields=["event_date", "event_type"]),
            models.Index(fields=["product", "event_date"]),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.event_type} - {self.event_date}"
