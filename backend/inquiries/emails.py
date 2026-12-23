
import logging

from django.conf import settings
from django.core.mail import EmailMessage


logger = logging.getLogger(__name__)


def send_contact_inquiry_emails(inquiry):
    """
    Send customer confirmation and admin notification emails.
    Email failures must not affect contact inquiry submission.
    """

    sender_email = settings.DEFAULT_FROM_EMAIL

    # Customer confirmation email
    try:
        customer_email = EmailMessage(
            subject="We received your enquiry - Smart Kitchen Appliances",
            body=(
                f"Hello {inquiry.name},\n\n"
                "Thank you for contacting Smart Kitchen Appliances.\n\n"
                "We have successfully received your enquiry.\n"
                "Our team will review your message and get back to you.\n\n"
                f"Subject: {inquiry.subject}\n\n"
                "Your message:\n"
                f"{inquiry.message}\n\n"
                "Thank you for contacting us.\n\n"
                "Smart Kitchen Appliances Team"
            ),
            from_email=sender_email,
            to=[inquiry.email],
        )

        customer_email.send(fail_silently=False)

    except Exception:
        logger.exception(
            "Failed to send customer confirmation email for inquiry %s",
            inquiry.pk,
        )

    # Admin notification email
    admin_email = getattr(
        settings,
        "CONTACT_NOTIFICATION_EMAIL",
        "",
    )

    if not admin_email:
        logger.warning(
            "CONTACT_NOTIFICATION_EMAIL is not configured. "
            "Admin notification skipped for inquiry %s.",
            inquiry.pk,
        )
        return

    try:
        admin_message = EmailMessage(
            subject=f"New Contact Enquiry: {inquiry.subject}",
            body=(
                "A new contact enquiry has been submitted.\n\n"
                f"Name: {inquiry.name}\n"
                f"Email: {inquiry.email}\n"
                f"Phone: {inquiry.phone or 'Not provided'}\n"
                f"Subject: {inquiry.subject}\n\n"
                "Message:\n"
                f"{inquiry.message}\n\n"
                "Please review this enquiry in Django Admin."
            ),
            from_email=sender_email,
            to=[admin_email],
            reply_to=[inquiry.email],
        )

        admin_message.send(fail_silently=False)

    except Exception:
        logger.exception(
            "Failed to send admin notification for inquiry %s",
            inquiry.pk,
        )
