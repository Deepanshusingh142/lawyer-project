from django.shortcuts import render
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django_ratelimit.decorators import ratelimit
from .serializers import RegisterSerializer
from utils.otp import generate_otp, set_otp, verify_otp
from .models import Advocate_create
from utils.email import send_otp_email, send_client_credentials

pending_advocate_registrations = {}


# ---------- REGISTER ----------
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
@ratelimit(key='ip', rate='5/m', block=True)
def advocate_register(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        email = serializer.validated_data.get('email')
        mobile_number = serializer.validated_data.get('mobile_number')

        if Advocate_create.objects.filter(email=email).exists():
            return Response({"error": "User with this email already exists."}, status=400)

        if mobile_number and Advocate_create.objects.filter(mobile_number=mobile_number).exists():
            return Response({"error": "User with this mobile number already exists."}, status=400)

        if email in pending_advocate_registrations:
            return Response({"msg": "OTP already sent. Please verify your email."}, status=200)

        otp = generate_otp()
        pending_data = dict(serializer.validated_data)

        # ✅ Image file ko bytes mein convert karo — request close hone ke baad file closed ho jaati hai
        image = pending_data.get('profile_image')
        if image:
            pending_data['profile_image'] = {
                'bytes': image.read(),
                'name': image.name,
                'content_type': image.content_type,
            }

        pending_data['otp'] = otp
        pending_advocate_registrations[email] = pending_data
        send_otp_email(email, otp)

        return Response({"msg": "OTP sent to email"}, status=200)

    return Response(serializer.errors, status=400)


# ---------- PROFILE ----------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def advocate_profile(request):
    user = request.user
    return Response({
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "advocate_type": user.advocate_type,
        "experience": user.experience_start_year,
        "address": user.address,
        "profile_image": request.build_absolute_uri(user.profile_image.url) if user.profile_image else None
    })


# ---------- GET MY CASES ----------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_my_cases(request):
    """Get all cases assigned to the logged-in advocate"""
    from cases.models import Case
    from cases.serializers import CaseSerializer
    
    cases = Case.objects.filter(advocate=request.user)
    serializer = CaseSerializer(cases, many=True)
    return Response(serializer.data)


# ---------- VERIFY OTP ----------
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def verify_otp_view(request):
    email = request.data.get("email")
    otp = request.data.get("otp")

    if not email or not otp:
        return Response({"error": "Email and OTP required"}, status=400)

    pending_data = pending_advocate_registrations.get(email)
    if not pending_data:
        return Response({"error": "No pending registration found"}, status=400)

    if str(pending_data.get("otp")) != str(otp):
        return Response({"error": "Invalid OTP"}, status=400)

    try:
        data = dict(pending_data)
        data.pop("otp", None)
        password = data.pop("password", None)

        # ✅ image dict pop karo
        image_data = data.pop('profile_image', None)

        # ✅ M2M fields pehle nikalo — direct assign nahi ho sakta
        groups = data.pop('groups', None)
        user_permissions = data.pop('user_permissions', None)

        # ✅ Advocate object banao
        advocate = Advocate_create(**data)
        advocate.set_password(password)
        advocate.is_active = True

        # ✅ Image bytes se wapas ContentFile banao
        if image_data and isinstance(image_data, dict):
            from django.core.files.base import ContentFile
            advocate.profile_image.save(
                image_data['name'],
                ContentFile(image_data['bytes']),
                save=False
            )

        # ✅ Pehle save karo — M2M ke liye PK chahiye hoti hai
        advocate.save()

        # ✅ Save ke baad M2M set karo
        if groups:
            advocate.groups.set(groups)
        if user_permissions:
            advocate.user_permissions.set(user_permissions)

        refresh = RefreshToken.for_user(advocate)
        refresh["user_type"] = "advocate"
        del pending_advocate_registrations[email]

        return Response({
            "msg": "Verified",
            "access": str(refresh.access_token),
            "refresh": str(refresh)
        }, status=200)

    except Exception as e:
        return Response({"error": str(e)}, status=500)


# ---------- ADVOCATE LIST ----------
@api_view(['GET'])
@permission_classes([AllowAny])
def advocate_list(request):
    advocates = Advocate_create.objects.filter(is_blocked=False, is_active=True)
    data = []
    for adv in advocates:
        data.append({
            "id": adv.id,
            "full_name": adv.full_name,
            "email": adv.email,
            "mobile_number": adv.mobile_number,
            "experience": adv.experience_start_year,
            "advocate_type": adv.advocate_type,
            "profile_image": request.build_absolute_uri(adv.profile_image.url) if adv.profile_image else None
        })
    return Response(data)


# ---------- ADMIN: ALL ADVOCATES ----------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_advocates(request):
    from django.contrib.auth import get_user_model
    User = get_user_model()

    if not isinstance(request.user, User) or not request.user.is_superuser:
        return Response({"error": "Admin access required"}, status=403)

    advocates = Advocate_create.objects.all()
    serializer = RegisterSerializer(advocates, many=True)
    return Response(serializer.data, status=200)


@api_view(['PATCH', 'POST'])
@permission_classes([IsAuthenticated])
def admin_update_advocate(request, advocate_id):
    from django.contrib.auth import get_user_model
    from client.models import Client
    from cases.models import Case

    User = get_user_model()

    if not isinstance(request.user, User) or not request.user.is_superuser:
        return Response({"error": "Admin access required"}, status=403)

    try:
        advocate = Advocate_create.objects.get(id=advocate_id)
    except Advocate_create.DoesNotExist:
        return Response({"error": "Advocate not found"}, status=404)

    update_fields = [
        'full_name', 'email', 'birth_date', 'experience_start_year',
        'mobile_number', 'father_name', 'gender', 'address', 'state',
        'pin_code', 'advocate_type', 'crime_case_charge',
        'divorce_case_charge', 'general_case_charge', 'is_active', 'is_blocked'
    ]

    for field in update_fields:
        if field in request.data:
            setattr(advocate, field, request.data.get(field))

    # optionally allow admin to block/unblock and activate/deactivate advocate
    if 'is_blocked' in request.data:
        advocate.is_blocked = bool(request.data.get('is_blocked'))
    if 'is_active' in request.data:
        advocate.is_active = bool(request.data.get('is_active'))

    client_id = request.data.get('client_id')
    if client_id is not None:
        client = None
        if str(client_id).isdigit():
            client = Client.objects.filter(id=int(client_id)).first()
        if client is None:
            client = Client.objects.filter(client_unique_id=str(client_id)).first()

        if client is None:
            return Response({"error": "Client not found"}, status=400)

        Case.objects.get_or_create(
            client=client,
            advocate=advocate,
            defaults={
                'case_description': request.data.get('case_description', 'Assigned by admin'),
                'status': request.data.get('status', 'Pending')
            }
        )

    advocate.save()
    serializer = RegisterSerializer(advocate)
    return Response({"message": "Advocate updated successfully", "advocate": serializer.data}, status=200)
