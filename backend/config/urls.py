
from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/", include("catalog.urls")),
    path("api/", include("content.urls")),
    path("api/", include("inquiries.urls")),
    path("api/", include("siteconfig.urls")),
    path("api/newsletter/", include("newsletter.urls")),
    path("api/", include("reviews.urls")),
    path("api/accounts/", include("accounts.urls")),

    path("api/kiko/", include("kiko.urls")),
]
