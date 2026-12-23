
from django.contrib import admin
from .models import WebsiteSettings


@admin.register(WebsiteSettings)
class WebsiteSettingsAdmin(admin.ModelAdmin):

    fieldsets = (
        ("Website Information", {
            "fields": (
                "site_name",
                "logo",
                "favicon",
            )
        }),

        ("Contact Information", {
            "fields": (
                "contact_email",
                "contact_phone",
                "address",
            )
        }),

        ("Social Media Links", {
            "fields": (
                "facebook_url",
                "instagram_url",
                "youtube_url",
                "linkedin_url",
                "twitter_url",
            )
        }),

        ("Footer Information", {
            "fields": (
                "copyright_text",
            )
        }),

        ("SEO Information", {
            "fields": (
                "default_seo_title",
                "default_seo_description",
            )
        }),

        ("System Information", {
            "fields": (
                "updated_at",
            )
        }),
    )

    readonly_fields = ("updated_at",)

    def has_add_permission(self, request):
        if WebsiteSettings.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False
