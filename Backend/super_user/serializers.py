from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from .models import SuperUser


class SuperUserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class SuperUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = SuperUser
        fields = ["id", "email", "full_name", "is_active", "is_staff", "is_superuser"]
        read_only_fields = ["id"]
