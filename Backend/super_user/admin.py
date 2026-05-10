from django.contrib import admin
from .models import SuperUser

@admin.register(SuperUser)

class SuperUserAdmin(admin.ModelAdmin):

    list_display = ("email","full_name","is_active","is_staff","is_superuser")