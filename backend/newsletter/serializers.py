from rest_framework import serializers
from .models import NewsletterSubscriber


class NewsletterSubscribeSerializer(serializers.ModelSerializer):

    class Meta:
        model = NewsletterSubscriber
        fields = [
            "id",
            "email",
            "is_active",
            "subscribed_at",
        ]
        read_only_fields = [
            "id",
            "is_active",
            "subscribed_at",
        ]
        extra_kwargs = {
            "email": {
                "validators": [],
            }
        }

    def validate_email(self, value):
        return value.strip().lower()