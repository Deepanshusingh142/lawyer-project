from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager, Group, Permission

class SuperUserManager(BaseUserManager):
    def create_superuser(self,email,password=None,**extra_fields):
        if not email:
            raise ValueError("Email Required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.is_staff = True
        user.is_superuser = True
        user.save(using=self._db)
        return user
    
class SuperUser(AbstractBaseUser,PermissionsMixin):
    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=100)

    # OTP fields
    otp_hash = models.CharField(max_length=256, blank=True, null=True)
    otp_expiry = models.DateTimeField(blank=True, null=True)
    otp_attempts = models.IntegerField(default=0)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=True)
    is_superuser = models.BooleanField(default=True)
    
    # Override groups and user_permissions with custom related_names
    groups = models.ManyToManyField(
        Group,
        verbose_name='groups',
        blank=True,
        related_name='superuser_set'
    )
    user_permissions = models.ManyToManyField(
        Permission,
        verbose_name='user permissions',
        blank=True,
        related_name='superuser_user_set'
    )
    
    USERNAME_FIELD ="email"
    REQUIRED_FIELDS = ["full_name"]

    objects = SuperUserManager()
    
    class Meta:
        db_table = 'super_user_superuser'
        verbose_name = "Super User"
        verbose_name_plural = "Super Users"
    
    def __str__(self):
        return  f"Owner: {self.full_name}"
