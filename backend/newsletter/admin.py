
import csv

from django.contrib import admin
from django.http import HttpResponse

from .models import NewsletterSubscriber


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):

    list_display = (
        "email",
        "is_active",
        "subscribed_at",
        "updated_at",
    )

    list_filter = (
        "is_active",
        "subscribed_at",
    )

    search_fields = (
        "email",
    )

    list_editable = (
        "is_active",
    )

    readonly_fields = (
        "subscribed_at",
        "updated_at",
    )

    ordering = ("-subscribed_at",)

    list_per_page = 25

    actions = [
        "activate_subscribers",
        "deactivate_subscribers",
        "export_subscribers_csv",
    ]

    @admin.action(description="Activate selected subscribers")
    def activate_subscribers(self, request, queryset):
        queryset.update(is_active=True)

    @admin.action(description="Deactivate selected subscribers")
    def deactivate_subscribers(self, request, queryset):
        queryset.update(is_active=False)

    @admin.action(description="Export selected subscribers as CSV")
    def export_subscribers_csv(self, request, queryset):

        response = HttpResponse(
            content_type="text/csv"
        )

        response["Content-Disposition"] = (
            'attachment; filename="newsletter_subscribers.csv"'
        )

        response.write("\ufeff")

        writer = csv.writer(response)

        writer.writerow([
            "Email",
            "Status",
            "Subscribed At",
            "Updated At",
        ])

        for subscriber in queryset:
            writer.writerow([
                subscriber.email,
                "Active" if subscriber.is_active else "Inactive",
                subscriber.subscribed_at,
                subscriber.updated_at,
            ])

        return response
