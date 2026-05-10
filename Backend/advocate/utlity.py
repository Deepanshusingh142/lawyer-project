# import random , hashlib
# from django.core.mail import send_mail
# from django.conf import settings
# from datetime import timedelta
# from django.utils import timezone

# def generate_otp():
#     return str(random.randint(1000000,9999999))

# def hash_otp(otp):
#     return hashlib.sha256(otp.encode()).hexdigest()

# def send_otp_email(email,otp):
#     send_mail(
#         subject="your otp code",
#         message =f"your otp code is {otp}. it will be expire in  5 minutes",
#         from_email= settings.DEFAULT_FROM_EMAIL,
#         recipient_list=[email],
#         fail_silently=False
#     )

# def set_otp(user):
    
#     otp = generate_otp()
#     user.otp_hash = hash_otp(otp)
#     user.otp_expiry =timezone.now() +timedelta(minutes=5)
#     user.otp_attempts = 0
#     user.save()

    # from here we can send the otp to useremail
    # send_otp_email(user.email,otp)
    
    
    
