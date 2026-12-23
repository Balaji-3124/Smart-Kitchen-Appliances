
from rest_framework import generics
from rest_framework.throttling import AnonRateThrottle

from .models import ContactInquiry
from .serializers import ContactInquirySerializer
from .emails import send_contact_inquiry_emails


class ContactInquiryThrottle(AnonRateThrottle):
    scope = "contact_inquiry"


class ContactInquiryCreateView(generics.CreateAPIView):

    queryset = ContactInquiry.objects.all()

    serializer_class = ContactInquirySerializer

    throttle_classes = [ContactInquiryThrottle]

    def perform_create(self, serializer):
        inquiry = serializer.save()

        send_contact_inquiry_emails(inquiry)
