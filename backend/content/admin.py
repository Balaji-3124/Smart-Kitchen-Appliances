
from django.contrib import admin
from .models import BlogCategory, BlogPost, BuyingGuide, StaticPage
from .models import BlogCategory, BlogPost, BuyingGuide, StaticPage, FAQ

@admin.register(BlogCategory)
class BlogCategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active",)
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ("is_active",)
    readonly_fields = ("created_at", "updated_at")


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "category",
        "author",
        "status",
        "is_featured",
        "published_at",
    )

    list_filter = (
        "status",
        "category",
        "is_featured",
        "published_at",
    )

    search_fields = (
        "title",
        "excerpt",
        "content",
        "author",
    )

    prepopulated_fields = {"slug": ("title",)}
    list_editable = ("status", "is_featured")

    readonly_fields = (
        "published_at",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Basic Information", {
            "fields": (
                "title",
                "slug",
                "category",
                "author",
                "excerpt",
                "content",
            )
        }),
        ("Featured Image", {
            "fields": ("featured_image",)
        }),
        ("Publishing", {
            "fields": (
                "status",
                "is_featured",
                "read_time",
                "published_at",
            )
        }),
        ("SEO Settings", {
            "fields": (
                "seo_title",
                "seo_description",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )


@admin.register(BuyingGuide)
class BuyingGuideAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "status",
        "published_at",
        "created_at",
    )

    list_filter = ("status", "published_at")
    search_fields = ("title", "description", "content")
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ("status",)

    readonly_fields = (
        "published_at",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Guide Information", {
            "fields": (
                "title",
                "slug",
                "description",
                "content",
                "featured_image",
            )
        }),
        ("Publishing", {
            "fields": (
                "status",
                "published_at",
            )
        }),
        ("SEO Settings", {
            "fields": (
                "seo_title",
                "seo_description",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )


@admin.register(StaticPage)
class StaticPageAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "slug",
        "status",
        "updated_at",
    )

    list_filter = ("status",)
    search_fields = ("title", "content")
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ("status",)

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Page Information", {
            "fields": (
                "title",
                "slug",
                "content",
                "status",
            )
        }),
        ("SEO Settings", {
            "fields": (
                "seo_title",
                "seo_description",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):

    list_display = (
        "question",
        "category",
        "display_order",
        "is_active",
        "created_at",
    )

    list_filter = (
        "category",
        "is_active",
    )

    search_fields = (
        "question",
        "answer",
        "category",
    )

    list_editable = (
        "display_order",
        "is_active",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = (
        "display_order",
        "created_at",
    )

    list_per_page = 25

    fieldsets = (
        ("FAQ Information", {
            "fields": (
                "question",
                "answer",
                "category",
            )
        }),
        ("Display Settings", {
            "fields": (
                "display_order",
                "is_active",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )
