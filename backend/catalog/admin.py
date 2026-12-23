
from django.contrib import admin
from .models import Category, Brand, Product, ProductImage


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "display_order",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active",)
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ("display_order", "is_active")
    ordering = ("display_order", "name")


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "website_url",
        "is_active",
    )

    list_filter = ("is_active",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ("image", "alt_text", "display_order")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "brand",
        "category",
        "price",
        "status",
        "is_featured",
        "is_trending",
        "created_at",
    )

    list_filter = (
        "status",
        "category",
        "brand",
        "is_featured",
        "is_trending",
    )

    search_fields = (
        "name",
        "brand__name",
        "category__name",
        "description",
    )

    prepopulated_fields = {"slug": ("name",)}

    list_editable = (
        "status",
        "is_featured",
        "is_trending",
    )

    inlines = [ProductImageInline]

    readonly_fields = (
        "created_at",
        "updated_at",
        "published_at",
    )

    fieldsets = (
        ("Basic Information", {
            "fields": (
                "name",
                "slug",
                "brand",
                "category",
                "short_description",
                "description",
            )
        }),

        ("Pricing", {
            "fields": (
                "price",
                "original_price",
                "affiliate_url",
            )
        }),

        ("Images", {
            "fields": ("main_image",)
        }),

        ("Product Details", {
            "fields": (
                "specifications",
                "pros",
                "cons",
            )
        }),

        ("Visibility", {
            "fields": (
                "status",
                "is_featured",
                "is_trending",
                "published_at",
            )
        }),

        ("SEO", {
            "fields": (
                "seo_title",
                "seo_description",
            )
        }),

        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            ),
            "classes": ("collapse",),
        }),
    )

    ordering = ("-created_at",)
