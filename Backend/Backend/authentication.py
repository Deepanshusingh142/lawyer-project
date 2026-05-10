from django.apps import apps
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed
from rest_framework_simplejwt.settings import api_settings


class MultiModelJWTAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        try:
            user_id = validated_token[api_settings.USER_ID_CLAIM]
        except KeyError:
            raise AuthenticationFailed(
                _("Token contained no recognizable user identification."),
                code="invalid_token",
            )

        user_type = validated_token.get("user_type")

        if user_type == "super_user":
            user_model = apps.get_model("super_user", "SuperUser")
        elif user_type == "advocate":
            user_model = apps.get_model("advocate", "Advocate_create")
        elif user_type == "client":
            user_model = apps.get_model("client", "Client")
        else:
            user_model = get_user_model()

        try:
            return user_model.objects.get(**{api_settings.USER_ID_FIELD: user_id})
        except user_model.DoesNotExist:
            raise AuthenticationFailed(_("User not found."), code="user_not_found")
