from django.db import models
# client/models.py
import uuid
from django.contrib.auth.hashers import make_password

class Client(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    mobile = models.CharField(max_length=15,unique=True)
    father_name = models.CharField(max_length=100)
    state = models.CharField(max_length=50)
    pin_code = models.CharField(max_length=10)

    client_unique_id = models.CharField(max_length=12, unique=True)

    password = models.CharField(max_length=255)
    client_pic = models.ImageField(upload_to="client_pics/",blank= True ,null=True)
    otp_attempts = models.IntegerField(default=0)
    otp_hash = models.CharField(max_length=256, null=True, blank=True)
    otp_expiry = models.DateTimeField(null=True, blank=True)

    is_verified = models.BooleanField(default=False)

    def __str__(self):
      return f"{self.full_name} ({self.client_unique_id})"
# Create your models here.
