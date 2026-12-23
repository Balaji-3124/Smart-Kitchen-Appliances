from django.contrib import admin
from .models import KikoConversation, KikoMessage


class KikoMessageInline(admin.TabularInline):
    model = KikoMessage
    extra = 0
    can_delete = False
    readonly_fields = ("role", "content", "created_at")
    fields = ("role", "content", "created_at")
    ordering = ("created_at",)


@admin.register(KikoConversation)
class KikoConversationAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "user", "is_active", "created_at", "updated_at")
    list_filter = ("is_active", "created_at")
    search_fields = ("id", "title", "user__username", "user__email")
    readonly_fields = ("id", "anonymous_token_hash", "created_at", "updated_at")
    inlines = (KikoMessageInline,)
    ordering = ("-updated_at",)


@admin.register(KikoMessage)
class KikoMessageAdmin(admin.ModelAdmin):
    list_display = ("id", "conversation", "role", "created_at")
    list_filter = ("role", "created_at")
    search_fields = ("content", "conversation__title")
    readonly_fields = ("conversation", "role", "content", "created_at")
