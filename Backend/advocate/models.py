from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager, Group, Permission
from datetime import date
class advocateManager(BaseUserManager):
    def create_advocate(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
        
class Advocate_create(AbstractBaseUser,PermissionsMixin):
        full_name = models.CharField(max_length=100)
        email = models.EmailField(unique=True)
        birth_date = models.DateField()
        experience_start_year = models.IntegerField()
        mobile_number = models.CharField(max_length=15)
        father_name = models.CharField(max_length=100)
        gender = models.CharField(max_length=10)
        address = models.TextField()
        state = models.CharField(max_length=50)
        pin_code = models.CharField(max_length=10)
        
        profile_image = models.ImageField(upload_to="profiles/",blank= True , null= True)
        advocate_type = models.CharField(max_length=20)
        crime_case_charge = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
        divorce_case_charge = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
        general_case_charge = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)

        # OTP fields
        otp_hash = models.CharField(max_length=256,blank = True, null = True)
        otp_expiry = models.DateTimeField(blank=True, null=True)

        otp_attempts = models.IntegerField(default=0)

        is_active = models.BooleanField(default=False)
        is_blocked = models.BooleanField(default=False)
        is_staff = models.BooleanField(default=False)
        
        # Override groups and user_permissions with custom related_names
        groups = models.ManyToManyField(
            Group,
            verbose_name='groups',
            blank=True,
            related_name='advocate_set'
        )
        user_permissions = models.ManyToManyField(
            Permission,
            verbose_name='user permissions',
            blank=True,
            related_name='advocate_user_set'
        )

        USERNAME_FIELD  = "email"
        REQUIRED_FIELDS = ["full_name"]

        objects = advocateManager()
        
        class Meta:
            db_table = 'advocate_advocate_create'
        
        def __str__(self):
             return self.full_name
