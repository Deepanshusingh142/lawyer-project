# utils/email.py

# from django.core.mail import send_mail
# import random , hashlib
# from django.conf import settings
# from datetime import timedelta
# from django.utils import timezone
# from django.core.mail import EmailMultiAlternatives

# def generate_otp():
#     return str(random.randint(1000000,9999999))

# def hash_otp(otp):
#     return hashlib.sha256(otp.encode()).hexdigest()


# def send_otp_email(email, otp):

#     subject = "Lawyer App - OTP Verification"
#     from_email = settings.DEFAULT_FROM_EMAIL
#     to = [email]

#     text_content = f"Your OTP is {otp}. Valid for 5 minutes."

#     html_content = f"""
#     <div style="font-family:Arial;padding:20px">
#         <h2>OTP Verification</h2>
#         <p>Your OTP is:</p>
#         <h1 style="color:#2d89ef">{otp}</h1>
#         <p>This OTP is valid for 5 minutes.</p>
#         <p>If you did not request this, ignore this email.</p>
#     </div>
#     """

#     msg = EmailMultiAlternatives(subject, text_content, from_email, to)
#     msg.attach_alternative(html_content, "text/html")
#     msg.send()



# def send_client_credentials(email, client_id):
#     from django.core.mail import send_mail

#     send_mail(
#         "Client Registered",
#         f"Your Client ID: {client_id}",
#         settings.DEFAULT_FROM_EMAIL,
#         [email],
#         fail_silently=False
#     )

# def set_otp(user):
    
#     otp = generate_otp()
#     user.otp_hash = hash_otp(otp)
#     user.otp_expiry =timezone.now() + timedelta(minutes=5)
#     user.otp_attempts = 0
#     user.save()
    
#     # from here we can send the otp to useremail
#     send_otp_email(user.email,otp)
#     return otp

from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from django.core.mail import send_mail
def send_otp_email(email, otp):

    subject = "OTP Verification"
    from_email = settings.DEFAULT_FROM_EMAIL
    to = [email]

    text = f"Your OTP is {otp}. Valid for 5 minutes."

    html = f"""
    <div style="font-family:Arial;padding:10px">
        <h2>OTP Verification</h2>
        <h1 style="color:#2d89ef">{otp}</h1>
        <p>Valid for 5 minutes</p>
    </div>
    """

    msg = EmailMultiAlternatives(subject, text, from_email, to)
    msg.attach_alternative(html, "text/html")
    msg.send()




def send_client_credentials(email, client_id):
    subject = "Client Registration Successful"
    message = f"Your Client ID is {client_id}"
    from_email = settings.DEFAULT_FROM_EMAIL
    send_mail(subject, message, from_email, [email], fail_silently=False)

