from django.urls import path
from .views import KikoChatAPIView

urlpatterns = [
    path("chat/", KikoChatAPIView.as_view(), name="kiko-chat"),
]
