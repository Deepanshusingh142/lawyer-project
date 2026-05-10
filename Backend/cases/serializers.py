from rest_framework import serializers
from .models import Case, CaseUpdate


class CaseUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CaseUpdate
        fields = ["id", "update_text", "next_date", "created_at"]


class CaseSerializer(serializers.ModelSerializer):
    updates = CaseUpdateSerializer(many=True, read_only=True)
    client_name = serializers.CharField(source="client.full_name", read_only=True)
    advocate_name = serializers.CharField(source="advocate.full_name", read_only=True)

    class Meta:
        model = Case
        fields = "__all__"