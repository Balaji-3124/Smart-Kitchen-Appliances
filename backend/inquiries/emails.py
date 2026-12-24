import json
import logging
from urllib.request import Request, urlopen

from django.conf import settings


logger = logging.getLogger(__name__)


def send_sendgrid_email(to_email, subject, body, reply_to=None):
    if not settings.SENDGRID_API_KEY:
        raise ValueError("SENDGRID_API_KEY is missing.")

    payload = {
        "personalizations": [
            {"to": [{"email": to_email}]}
        ],
        "from": {"email": settings.DEFAULT_FROM_EMAIL},
        "subject": subject,
        "content": [
            {"type": "text/plain", "value": body}
        ],
    }

    if reply_to:
        payload["reply_to"] = {"email": reply_to}

    request = Request(
        "https://api.sendgrid.com/v3/mail/send",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {settings.SENDGRID_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urlopen(request, timeout=15) as response:
        if response.status != 202:
            raise RuntimeError(f"SendGrid status: {response.status}")


def send_contact_inquiry_emails(inquiry):
    try:
        send_sendgrid_email(
            to_email=inquiry.email,
            subject="We received your enquiry - Smart Kitchen Appliances",
            body=(
                f"Hello {inquiry.name},\n\n"
                "Thank you for contacting Smart Kitchen Appliances.\n"
                "Our team will review your message and get back to you.\n\n"
                f"Subject: {inquiry.subject}\n\n"
                f"Your message:\n{inquiry.message}\n\n"
                "Smart Kitchen Appliances Team"
            ),
        )
    except Exception:
        logger.exception(
            "Failed to send customer confirmation for inquiry %s",
            inquiry.pk,
        )

    admin_email = settings.CONTACT_NOTIFICATION_EMAIL

    if not admin_email:
        logger.warning(
            "CONTACT_NOTIFICATION_EMAIL is missing for inquiry %s",
            inquiry.pk,
        )
        return

    try:
        send_sendgrid_email(
            to_email=admin_email,
            subject=f"New Contact Enquiry: {inquiry.subject}",
            body=(
                f"Name: {inquiry.name}\n"
                f"Email: {inquiry.email}\n"
                f"Phone: {inquiry.phone or 'Not provided'}\n"
                f"Subject: {inquiry.subject}\n\n"
                f"Message:\n{inquiry.message}\n\n"
                "Please review this enquiry in Django Admin."
            ),
            reply_to=inquiry.email,
        )
    except Exception:
        logger.exception(
            "Failed to send admin notification for inquiry %s",
            inquiry.pk,
        )