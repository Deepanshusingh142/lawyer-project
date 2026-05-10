from rest_framework import serializers
from .models import Client


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = "__all__"
        read_only_fields = ["client_unique_id", "otp_hash", "otp_expiry"]

    def validate_mobile(self, value):
        if len(value) < 11:
            raise serializers.ValidationError("Invalid mobile number")
        return value