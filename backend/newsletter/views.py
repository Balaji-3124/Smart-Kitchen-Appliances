from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.throttling import AnonRateThrottle

from .models import NewsletterSubscriber
from .serializers import NewsletterSubscribeSerializer


class NewsletterThrottle(AnonRateThrottle):
    scope = "newsletter"


class NewsletterSubscribeView(generics.GenericAPIView):
    serializer_class = NewsletterSubscribeSerializer
    permission_classes = [AllowAny]
    throttle_classes = [NewsletterThrottle]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        subscriber, created = NewsletterSubscriber.objects.get_or_create(
            email=email,
            defaults={"is_active": True},
        )

        if not created and subscriber.is_active:
            return Response(
                {"message": "This email is already subscribed."},
                status=status.HTTP_200_OK
            )

        if not created and not subscriber.is_active:
            subscriber.is_active = True
            subscriber.save(update_fields=["is_active", "updated_at"])

            return Response(
                {"message": "Subscription activated successfully."},
                status=status.HTTP_200_OK
            )

        return Response(
            {
                "message": "Subscribed successfully!",
                "email": subscriber.email
            },
            status=status.HTTP_201_CREATED
        )


class NewsletterUnsubscribeView(generics.GenericAPIView):
    serializer_class = NewsletterSubscribeSerializer
    permission_classes = [AllowAny]
    throttle_classes = [NewsletterThrottle]

    def post(self, request):
        email = request.data.get("email", "")
        email = email.strip().lower() if isinstance(email, str) else ""

        if not email:
            return Response(
                {"error": "Email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            subscriber = NewsletterSubscriber.objects.get(email=email)
        except NewsletterSubscriber.DoesNotExist:
            return Response(
                {"message": "Email is not subscribed."},
                status=status.HTTP_404_NOT_FOUND
            )

        if not subscriber.is_active:
            return Response(
                {"message": "Email is already unsubscribed."},
                status=status.HTTP_200_OK
            )

        subscriber.is_active = False
        subscriber.save(update_fields=["is_active", "updated_at"])

        return Response(
            {"message": "Unsubscribed successfully."},
            status=status.HTTP_200_OK
        )