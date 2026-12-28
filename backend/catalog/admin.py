from django.contrib import admin, messages
from django.db.models import Sum
from django.utils import timezone
from datetime import timedelta

from .models import (
    Brand, Category, Product, ProductDailyMetric, ProductEvent, ProductImage,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name", "slug", "display_order", "is_active", "created_at",
    )
    list_filter = ("is_active",)
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ("display_order", "is_active")
    ordering = ("display_order", "name")


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "website_url", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ("image", "alt_text", "display_order")


@admin.action(description="Archive selected products (preserve public URLs)")
def archive_products(modeladmin, request, queryset):
    updated = queryset.exclude(status=Product.Status.ARCHIVED).update(
        status=Product.Status.ARCHIVED
    )
    modeladmin.message_user(
        request, f"{updated} product(s) archived.", messages.SUCCESS
    )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "brand",
        "category",
        "status",
        "is_featured",
        "is_best_seller",
        "is_on_offer",
        "view_count",
        "click_count",
        "created_at",
    )
    list_filter = (
        "status",
        "category",
        "brand",
        "is_featured",
        "is_best_seller",
        "is_on_offer",
    )
    search_fields = (
        "name", "asin", "brand__name", "category__name", "description",
    )
    prepopulated_fields = {"slug": ("name",)}
    list_editable = (
        "status", "is_featured", "is_best_seller", "is_on_offer",
    )
    inlines = [ProductImageInline]
    readonly_fields = (
        "view_count", "click_count", "created_at", "updated_at", "published_at",
    )
    actions = [archive_products]
    fieldsets = (
        ("Basic Information", {
            "fields": (
                "name", "slug", "asin", "brand", "category",
                "short_description", "description",
            )
        }),
        ("Affiliate", {
            "fields": ("affiliate_url",)
        }),
        ("Images", {
            "fields": ("main_image", "main_image_alt_text")
        }),
        ("Product Details", {
            "fields": ("specifications", "pros", "cons")
        }),
        ("Labels and Publishing", {
            "fields": (
                "status", "is_featured", "is_best_seller",
                "is_on_offer", "published_at",
            )
        }),
        ("Analytics", {
            "fields": ("view_count", "click_count"),
        }),
        ("SEO", {
            "fields": ("seo_title", "seo_description")
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )
    ordering = ("-created_at",)

    def has_delete_permission(self, request, obj=None):
        allowed = super().has_delete_permission(request, obj)
        if obj is not None and obj.status != Product.Status.DRAFT:
            return False
        return allowed

    def delete_queryset(self, request, queryset):
        drafts = queryset.filter(status=Product.Status.DRAFT)
        count = drafts.count()
        drafts.delete()
        blocked = queryset.exclude(status=Product.Status.DRAFT).count()
        if blocked:
            self.message_user(
                request,
                f"{blocked} non-draft product(s) were not deleted. Archive them instead.",
                messages.WARNING,
            )
        if count:
            self.message_user(
                request, f"{count} draft product(s) permanently deleted.",
                messages.SUCCESS,
            )


@admin.register(ProductDailyMetric)
class ProductDailyMetricAdmin(admin.ModelAdmin):
    list_display = ("product", "date", "views", "affiliate_clicks", "updated_at")
    list_filter = ("date",)
    search_fields = ("product__name", "product__slug")
    readonly_fields = ("product", "date", "views", "affiliate_clicks", "updated_at")
    date_hierarchy = "date"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(ProductEvent)
class ProductEventAdmin(admin.ModelAdmin):
    list_display = ("product", "event_type", "event_date", "created_at")
    list_filter = ("event_type", "event_date")
    search_fields = ("product__name", "product__slug")
    readonly_fields = (
        "product", "event_type", "visitor_hash", "event_date", "created_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
