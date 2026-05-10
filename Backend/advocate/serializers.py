from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from .models import Advocate_create


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Advocate_create
        exclude = ["otp_hash", "otp_expiry", "otp_attempts"]

    # 🔥 EMAIL DUPLICATE CHECK (IMPORTANT)
    def validate_email(self, value):
        if Advocate_create.objects.filter(email=value).exists():
            raise ValidationError("Email already registered")
        return value

    def validate_mobile_number(self, value):
        if Advocate_create.objects.filter(mobile_number=value).exists():
            raise ValidationError("Mobile number already registered")
        return value

    def validate(self, data):
        atype = data.get("advocate_type")

        if not atype:
            raise ValidationError("Advocate type missing")

        if atype == "CRIME" and not data.get("crime_case_charge"):
            raise ValidationError("Crime charge required")

        if atype == "DIVORCE" and not data.get("divorce_case_charge"):
            raise ValidationError("Divorce charge required")

        if atype == "GENERAL" and not data.get("general_case_charge"):
            raise ValidationError("General charges required")

        if atype == "ALL":
            if not (
                data.get("crime_case_charge")
                and data.get("divorce_case_charge")
                and data.get("general_case_charge")
            ):
                raise ValidationError("All charges required")

        return data

    def create(self, validated_data):
        password = validated_data.pop("password")

        groups = validated_data.pop("groups", None)
        user_permissions = validated_data.pop("user_permissions", None)

        advocate = Advocate_create(**validated_data)
        advocate.set_password(password)

        # user inactive until OTP verify
        advocate.is_active = False
        advocate.save()

        if groups:
            advocate.groups.set(groups)

        if user_permissions:
            advocate.user_permissions.set(user_permissions)

        return advocate