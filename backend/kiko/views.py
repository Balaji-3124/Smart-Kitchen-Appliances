import hashlib
import secrets
from uuid import UUID

from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from rest_framework.views import APIView

from .models import KikoConversation, KikoMessage
from .services import KikoAIService, KikoInputError

MAX_QUERY_LENGTH = 1000

class KikoAnonymousThrottle(AnonRateThrottle):
    scope = "kiko_anon"
    rate = "10/hour"

    # Use the class-level rate so this throttle is self-contained.
    def get_rate(self):
        return self.rate


class KikoUserThrottle(UserRateThrottle):
    scope = "kiko_user"
    rate = "30/hour"

    def get_rate(self):
        return self.rate


def _token_hash(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class KikoChatAPIView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [KikoAnonymousThrottle, KikoUserThrottle]

    def _get_or_create_conversation(self, request, conversation_id, token):
        user = request.user if request.user and request.user.is_authenticated else None
        if not conversation_id:
            raw_token = secrets.token_urlsafe(32) if user is None else ""
            conversation = KikoConversation.objects.create(
                user=user,
                anonymous_token_hash=_token_hash(raw_token) if raw_token else "",
            )
            return conversation, raw_token, None

        try:
            parsed_id = UUID(str(conversation_id))
        except (ValueError, TypeError, AttributeError):
            return None, "", Response({"error": "Invalid conversation_id."},
                                      status=status.HTTP_400_BAD_REQUEST)

        conversation = KikoConversation.objects.filter(pk=parsed_id, is_active=True).first()
        if conversation is None:
            return None, "", Response({"error": "Conversation not found."},
                                      status=status.HTTP_404_NOT_FOUND)

        if conversation.user_id:
            if user is None or conversation.user_id != user.pk:
                return None, "", Response({"error": "Conversation access denied."},
                                          status=status.HTTP_403_FORBIDDEN)
        else:
            if user is not None or not token or not secrets.compare_digest(
                conversation.anonymous_token_hash, _token_hash(token)
            ):
                return None, "", Response({"error": "Conversation access denied."},
                                          status=status.HTTP_403_FORBIDDEN)
        return conversation, "", None

    def post(self, request):
        message = request.data.get("message")
        if not isinstance(message, str) or not message.strip():
            return Response({"error": "Message is required."},
                            status=status.HTTP_400_BAD_REQUEST)
        if len(message.strip()) > MAX_QUERY_LENGTH:
            return Response({"error": "Message is too long."},
                            status=status.HTTP_400_BAD_REQUEST)

        conversation, new_token, error = self._get_or_create_conversation(
            request, request.data.get("conversation_id"),
            request.data.get("conversation_token", ""),
        )
        if error:
            return error

        try:
            with transaction.atomic():
                previous = list(conversation.messages.order_by("-created_at")[:8])
                previous.reverse()
                reply = KikoAIService().generate_response(message.strip(), history=previous)
                KikoMessage.objects.create(
                    conversation=conversation, role=KikoMessage.Role.USER,
                    content=message.strip(),
                )
                KikoMessage.objects.create(
                    conversation=conversation, role=KikoMessage.Role.ASSISTANT,
                    content=reply,
                )
                if not conversation.title:
                    conversation.title = message.strip()[:120]
                conversation.updated_at = timezone.now()
                conversation.save(update_fields=["title", "updated_at"])
        except KikoInputError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            # Do not expose provider errors, credentials or internal details.
            return Response(
                {"error": "KIKO is temporarily unavailable. Please try again later."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        data = {
            "reply": reply,
            "conversation_id": str(conversation.pk),
        }
        if new_token:
            # This secret is shown only once; the server stores only its hash.
            data["conversation_token"] = new_token
        return Response(data, status=status.HTTP_200_OK)
