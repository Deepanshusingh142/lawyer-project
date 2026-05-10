from django.urls import path
from .views import get_clients, update_case, client_case_status, get_all_cases

urlpatterns = [
    path('clients/<int:advocate_id>/', get_clients),
    path('update/', update_case),
    path('status/<int:client_id>/', client_case_status),
    path('all/', get_all_cases),
]