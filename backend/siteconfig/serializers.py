
from rest_framework import serializers
from .models import WebsiteSettings


class WebsiteSettingsSerializer(serializers.ModelSerializer):

    class Meta:
        model = WebsiteSettings

        fields = [
            "id",
            "site_name",
            "logo",
            "favicon",
            "contact_email",
            "contact_phone",
            "address",
            "facebook_url",
            "instagram_url",
            "youtube_url",
            "linkedin_url",
            "twitter_url",
            "copyright_text",
            "default_seo_title",
            "default_seo_description",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "updated_at",
        ]
