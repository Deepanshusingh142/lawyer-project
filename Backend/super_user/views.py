from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.utils import timezone
from .models import SuperUser
from .serializers import SuperUserLoginSerializer, SuperUserSerializer
from utils.otp import generate_otp, hash_otp
from utils.email import send_otp_email


@api_view(['POST'])
@permission_classes([AllowAny])
def super_user_login(request):
    """
    Super user login - sends OTP to email
    """
    serializer = SuperUserLoginSerializer(data=request.data)
    if serializer.is_valid():
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        
        try:
            user = SuperUser.objects.get(email=email)
        except SuperUser.DoesNotExist:
            return Response({"error": "Invalid credentials"}, status=400)
        
        # Verify password
        if not user.check_password(password):
            return Response({"error": "Invalid credentials"}, status=400)
        
        if not user.is_active:
            return Response({"error": "Account is inactive"}, status=400)
        
        # Generate and send OTP
        otp = generate_otp()
        user.otp_hash = hash_otp(otp)
        user.otp_expiry = timezone.now() + timezone.timedelta(minutes=5)
        user.otp_attempts = 0
        user.save()
        
        # Send OTP email
        send_otp_email(email, otp)
        
        return Response({
            "msg": "OTP sent",
            "email": email
        }, status=200)
    
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_super_user_otp(request):
    """
    Verify OTP and return JWT tokens
    """
    email = request.data.get('email')
    otp = request.data.get('otp')
    
    if not email or not otp:
        return Response({"error": "Email and OTP required"}, status=400)
    
    try:
        user = SuperUser.objects.get(email=email)
    except SuperUser.DoesNotExist:
        return Response({"error": "User not found"}, status=400)
    
    # Check OTP attempts
    if user.otp_attempts >= 5:
        return Response({"error": "Too many attempts. Try again later."}, status=400)
    
    # Check OTP expiry
    if timezone.now() > user.otp_expiry:
        return Response({"error": "OTP expired"}, status=400)
    
    # Verify OTP
    if user.otp_hash != hash_otp(otp):
        user.otp_attempts += 1
        user.save()
        return Response({"error": "Invalid OTP"}, status=400)
    
    # Generate tokens
    refresh = RefreshToken.for_user(user)
    refresh["user_type"] = "super_user"
    
    # clear OTP after successful verification
    user.otp_hash = None
    user.otp_expiry = None
    user.otp_attempts = 0
    user.save()
    
    return Response({
        "msg": "OTP verified",
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": SuperUserSerializer(user).data
    }, status=200)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_super_user_profile(request):
    """
    Get current super user profile
    """
    if not isinstance(request.user, SuperUser):
        return Response({"error": "Not a super user"}, status=403)
    
    return Response(SuperUserSerializer(request.user).data, status=200)
