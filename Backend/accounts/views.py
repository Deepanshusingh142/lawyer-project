from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth.hashers import check_password
from rest_framework_simplejwt.tokens import RefreshToken

from utils.otp import set_otp, verify_otp, generate_otp
from utils.email import send_otp_email
from advocate.models import Advocate_create


@api_view(["POST"])
@permission_classes([AllowAny])
def advocate_login(request):
    email = request.data.get("email")
    password = request.data.get("password")

    try:
        user = Advocate_create.objects.get(email=email)
        


    except Advocate_create.DoesNotExist:
        return Response({"error": "User not found"})

    if user.is_blocked:
        return Response({"error": "Blocked by admin"})

    if not check_password(password, user.password):
      
        return Response({"error": "Invalid password"},status = 400)
    
    otp = generate_otp()
    otp = set_otp(user,otp)
    send_otp_email(user.email, otp)

    return Response({"message": "OTP sent"})





@api_view(["POST"])
@permission_classes([AllowAny])
def verify_otp_view(request):
    email = request.data.get("email")
    otp = request.data.get("otp")

    try:
        user = Advocate_create.objects.get(email=email)
    except:
        return Response({"error": "User not found"})
    
    verified, msg = verify_otp(user, otp)
    
    if verified:
        refresh = RefreshToken.for_user(user)
        refresh["user_type"] = "advocate"

        return Response({
            "message": "Login success",
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user":{
                "id":user.id,
                "full_name":user.full_name,
                "email":user.email,
                "Advocate_type":user.advocate_type,
                "experience":user.experience_start_year,
                # "charges":user.charges,
                "address":user.address,
                "profile_image": request.build_absolute_uri(user.profile_image.url) if user.profile_image else print("No user Image"),
            
            }
        })

    return Response({"error":msg}, status=400)




# @api_view(["GET"])
# def advocate_profile(request):
#     user = request.user  
#     return Response({
#         "id": user.id,
#         "full_name": user.full_name,
#         "email": user.email,
#         "experience": user.experience_start_year,
#         "charges": user.charges,
#         "address": user.address,
#     })


# def advocate_clients(request):
#     user = request.user
#     clients = Client_create.objects.filter(advocate=user)
#     data = [
#         {
#             "id": c.id,
#             "full_name": c.full_name,
#             "case_id": c.case_id,
#             "case_description": c.case_description,
#             "status": c.status,
#         }
#         for c in clients
#     ]
#     return Response(data)  