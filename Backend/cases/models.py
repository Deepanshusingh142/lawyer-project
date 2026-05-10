

from django.db import models
from client.models import Client
from advocate.models import Advocate_create

class Case(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Ongoing", "Ongoing"),
        ("Won", "Won"),
        ("Lost", "Lost"),
    ]

    client = models.ForeignKey(Client, on_delete=models.CASCADE)
    advocate = models.ForeignKey(Advocate_create, on_delete=models.CASCADE)

    case_description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    hearing_date = models.DateField(null=True, blank=True)

    is_closed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class CaseUpdate(models.Model):
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name="updates")

    update_text = models.TextField()
    next_date = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)