from django.urls import path
from .views import hire_advocate, client_login, client_verify_otp, get_all_clients

urlpatterns = [
    path('hire/', hire_advocate),
    path('login/', client_login),
    path('verify-otp/', client_verify_otp),
    path('all/', get_all_clients),
]