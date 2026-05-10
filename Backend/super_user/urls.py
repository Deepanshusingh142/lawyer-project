from django.urls import path
from .views import super_user_login, verify_super_user_otp, get_super_user_profile

urlpatterns = [
    path('login/', super_user_login, name='super_user_login'),
    path('verify-otp/', verify_super_user_otp, name='verify_otp'),
    path('profile/', get_super_user_profile, name='super_user_profile'),
]
