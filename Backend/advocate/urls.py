from django.urls import path
from .views import advocate_register, verify_otp_view, advocate_profile, advocate_list, get_all_advocates, admin_update_advocate, get_my_cases

urlpatterns = [
    path('register/', advocate_register),
    path('verify-otp/', verify_otp_view),
    path('profile/', advocate_profile),
    path('my-cases/', get_my_cases),
    path('list/', advocate_list),
    path('all/', get_all_advocates),
    path('admin/update/<int:advocate_id>/', admin_update_advocate),
]
