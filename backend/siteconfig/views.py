
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import WebsiteSettings
from .serializers import WebsiteSettingsSerializer


class WebsiteSettingsView(generics.RetrieveAPIView):

    serializer_class = WebsiteSettingsSerializer

    permission_classes = [AllowAny]

    def get_object(self):
        settings, created = WebsiteSettings.objects.get_or_create(
            pk=1
        )

        return settings
