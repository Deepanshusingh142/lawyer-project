from django.urls import path
from .views import advocate_login, verify_otp_view

urlpatterns = [
    path('login/advocate/', advocate_login),
    path('verify-otp/', verify_otp_view),
]