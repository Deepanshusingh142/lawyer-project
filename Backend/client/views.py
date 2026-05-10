from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth.hashers import check_password, make_password
from rest_framework import status
import string, random, uuid, os
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.core.mail import send_mail
from django.conf import settings
from django.core.files.base import ContentFile
from .models import Client
from cases.models import Case
from advocate.models import Advocate_create
from utils.email import send_client_credentials, send_otp_email
from utils.otp import generate_otp, set_otp, verify_otp
from .serializers import ClientSerializer
from django.contrib.auth import get_user_model

User = get_user_model()
pending_registrations = {}

def generate_password(length=8):
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(length))


@api_view(["POST"])
@permission_classes([AllowAny])
def hire_advocate(request):
    data = request.data
    required_fields = ["full_name", "email", "mobile", "father_name", "state", "pin_code", "advocate_id", "case_description"]

    for field in required_fields:
        if not data.get(field):
            return Response({"error": f"{field} is required"})

    if Client.objects.filter(email=data["email"]).exists():
        return Response({"error": "Client already exists with this email"})
    if Client.objects.filter(mobile=data["mobile"]).exists():
        return Response({"error": "Client already exists with this mobile"})

    try:
        advocate = Advocate_create.objects.get(id=data["advocate_id"])
    except Advocate_create.DoesNotExist:
        return Response({"error": "Advocate not found"})

    if advocate.is_blocked:
        return Response({"error": "This advocate is currently blocked"})

    otp = generate_otp()
    client_pic = request.FILES.get("client_pic", None)

    pending_registrations[data["email"]] = {
        "full_name": data["full_name"],
        "email": data["email"],
        "mobile": data["mobile"],
        "father_name": data["father_name"],
        "state": data["state"],
        "pin_code": data["pin_code"],
        "advocate_id": data["advocate_id"],
        "case_description": data["case_description"],
        "otp": otp,
        # ✅ bytes store karo — file object request close hone pe dead ho jaata hai
        "client_pic_content": client_pic.read() if client_pic else None,
        "client_pic_name": client_pic.name if client_pic else None,
    }

    try:
        send_otp_email(data["email"], otp)
        return Response({"message": "OTP sent to client email"}, status=200)
    except Exception as e:
        del pending_registrations[data["email"]]
        return Response({"error": f"Failed to send OTP: {str(e)}"}, status=500)


@api_view(["POST"])
@permission_classes([AllowAny])
def client_verify_otp(request):
    email = request.data.get("email")
    otp = request.data.get("otp")

    if not email or not otp:
        return Response({"error": "Email and OTP required"}, status=400)

    # ✅ Case 1: Registration flow
    if email in pending_registrations:
        data = pending_registrations[email]

        if str(data["otp"]) != str(otp):
            return Response({"error": "Invalid OTP"}, status=400)

        client_unique_id = str(uuid.uuid4().int)[:12]
        raw_password = generate_password()
        hashed_password = make_password(raw_password)

        try:
            client = Client.objects.create(
                full_name=data["full_name"],
                email=data["email"],
                mobile=data["mobile"],
                father_name=data["father_name"],
                state=data["state"],
                pin_code=data["pin_code"],
                client_unique_id=client_unique_id,
                password=hashed_password,
                is_verified=True
            )

            # ✅ ContentFile se pic save karo
            if data.get("client_pic_content") and data.get("client_pic_name"):
                client.client_pic.save(
                    data["client_pic_name"],
                    ContentFile(data["client_pic_content"]),
                    save=True
                )

            advocate = Advocate_create.objects.get(id=data["advocate_id"])
            Case.objects.create(
                client=client,
                advocate=advocate,
                case_description=data["case_description"]
            )

            send_mail(
                "🎉 Your Legal Portal Account - Login Credentials",
                f"Your Client ID: {client_unique_id}\nYour Password: {raw_password}",
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )

            del pending_registrations[email]

            return Response({
                "message": "Registration successful. Credentials sent to email.",
                "client_id": client.id,
                "client_unique_id": client.client_unique_id
            }, status=200)

        except Exception as e:
            return Response({"error": f"Registration failed: {str(e)}"}, status=500)

    # ✅ Case 2: Login flow — DB se verify karo
    try:
        client = Client.objects.get(email=email)
    except Client.DoesNotExist:
        return Response({"error": "Client not found"}, status=404)

    # ✅ Tuple unpack karo
    is_valid, message = verify_otp(client, otp)
    if not is_valid:
        return Response({"error": message}, status=400)

    return Response({
        "message": "OTP verified successfully",
        "client_data": {
            "id": client.id,
            "full_name": client.full_name,
            "email": client.email,
            "mobile": client.mobile,
            "father_name": client.father_name,
            "state": client.state,
            "pin_code": client.pin_code,
            "client_unique_id": client.client_unique_id,
            "client_pic": request.build_absolute_uri(client.client_pic.url) if client.client_pic else None
        }
    }, status=200)


@api_view(["POST"])
@permission_classes([AllowAny])
def client_login(request):
    user_id = request.data.get("user_id")
    password = request.data.get("password")

    if not user_id or not password:
        return Response({"error": "User ID and password required"}, status=400)

    try:
        client = Client.objects.get(client_unique_id=user_id)
    except Client.DoesNotExist:
        return Response({"error": "User does not exist"}, status=400)

    if check_password(password, client.password):
        otp = generate_otp()
        set_otp(client, otp)
        send_otp_email(client.email, otp)

        return Response({
            "message": "Login Successfully. OTP sent to email.",
            "email": client.email  # ✅ frontend ko email chahiye OTP verify ke liye
        }, status=200)
    else:
        return Response({"error": "Invalid Credentials"}, status=400)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_clients(request):
    
    User = get_user_model()
    if not isinstance(request.user, User) or not request.user.is_superuser:
        return Response({"error": "Admin access required"}, status=403)

    clients = Client.objects.all()
    serializer = ClientSerializer(clients, many=True)
    return Response(serializer.data, status=200)


@api_view(["POST"])
@permission_classes([AllowAny])
def update_client_pic(request):
    client_id = request.data.get("client_id")
    new_pic = request.FILES.get("client_pic")

    if not client_id:
        return Response({"error": "client_id is required"}, status=400)
    if not new_pic:
        return Response({"error": "client_pic is required"}, status=400)

    try:
        client = Client.objects.get(id=client_id)
    except Client.DoesNotExist:
        return Response({"error": "Client not found"}, status=404)

    if client.client_pic:
        old_path = client.client_pic.path
        if os.path.exists(old_path):
            os.remove(old_path)

    client.client_pic = new_pic
    client.save()

    return Response({
        "message": "Profile picture updated successfully",
        "client_pic_url": client.client_pic.url
    }, status=200)


@api_view(["DELETE"])
@permission_classes([AllowAny])
def delete_client_pic(request):
    client_id = request.data.get("client_id")

    if not client_id:
        return Response({"error": "client_id is required"}, status=400)

    try:
        client = Client.objects.get(id=client_id)
    except Client.DoesNotExist:
        return Response({"error": "Client not found"}, status=404)

    if not client.client_pic:
        return Response({"error": "No profile picture found"}, status=400)

    pic_path = client.client_pic.path
    if os.path.exists(pic_path):
        os.remove(pic_path)

    client.client_pic = None
    client.save()

    return Response({"message": "Profile picture deleted successfully"}, status=200)


@api_view(["PUT"])
@permission_classes([AllowAny])
def update_client_profile(request):
    client_id = request.data.get("client_id")

    if not client_id:
        return Response({"error": "client_id is required"}, status=400)

    try:
        client = Client.objects.get(id=client_id)
    except Client.DoesNotExist:
        return Response({"error": "Client not found"}, status=404)

    serializer = ClientSerializer(client, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Profile updated successfully", "client": serializer.data}, status=200)

    return Response(serializer.errors, status=400)