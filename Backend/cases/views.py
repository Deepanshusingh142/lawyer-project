from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Case, CaseUpdate
from .serializers import CaseSerializer


# ✅ GET CLIENTS (Advocate Dashboard)
@api_view(["GET"])
def get_clients(request, advocate_id):
    cases = Case.objects.filter(advocate_id=advocate_id)
    serializer = CaseSerializer(cases, many=True)
    return Response(serializer.data)


# ✅ UPDATE CASE
@api_view(["POST"])
def update_case(request):
    case_id = request.data.get("case_id")

    if not case_id:
        return Response({"error": "case_id required"}, status=400)

    try:
        case = Case.objects.get(id=case_id)
    except Case.DoesNotExist:
        return Response({"error": "Case not found"}, status=404)

    # 🔐 SECURITY CHECK
    if case.advocate.id != request.data.get("advocate_id"):
        return Response({"error": "Unauthorized"}, status=403)

    case.status = request.data.get("status", case.status)
    case.hearing_date = request.data.get("hearing_date", case.hearing_date)
    case.save()

    CaseUpdate.objects.create(
        case=case,
        update_text=request.data.get("update_text"),
        next_date=request.data.get("hearing_date")
    )

    return Response({"message": "Case updated"})

# ✅ CLIENT DASHBOARD
@api_view(["GET"])
@permission_classes([AllowAny])
def client_case_status(request, client_id):
    cases = Case.objects.filter(client_id=client_id)
    serializer = CaseSerializer(cases, many=True)
    return Response(serializer.data)


# ✅ ADMIN: Get all cases
from rest_framework.permissions import IsAuthenticated

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_cases(request):
    """
    Get all cases for admin dashboard
    """
    from django.contrib.auth import get_user_model
    
    # Check if user is superuser (SuperUser model)
    User = get_user_model()
    if not isinstance(request.user, User) or not request.user.is_superuser:
        return Response({"error": "Admin access required"}, status=403)
    
    cases = Case.objects.all()
    serializer = CaseSerializer(cases, many=True)
    return Response(serializer.data, status=200)