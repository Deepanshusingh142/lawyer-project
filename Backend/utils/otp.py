# utils/otp.py

# import random
# import hashlib
# from django.utils import timezone
# from datetime import timedelta

# def generate_otp():
#     return str(random.randint(1000000, 9999999))

# def hash_otp(otp):
#     return hashlib.sha256(otp.encode()).hexdigest()

# def set_otp(user,otp):
    
#     user.otp_hash = hash_otp(otp)
#     user.otp_expiry = timezone.now() + timedelta(minutes=5)
#     user.otp_attempts = 0
#     user.save()
#     return otp

# def verify_otp(user, otp):
#     if user.otp_attempts >= 5:
#         return False, "Too many attempts"

#     if timezone.now() > user.otp_expiry:
#         return False, "OTP expired"

#     if user.otp_hash == hash_otp(otp):
#         return True, "Verified"

#     user.otp_attempts += 1
#     user.save()
#     return False, "Invalid OTP"

import random
import hashlib
from django.utils import timezone
from datetime import timedelta


# ---------- OTP GENERATE ----------
def generate_otp():
    return str(random.randint(1000000, 9999999))


# ---------- HASH OTP ----------
def hash_otp(otp):
    return hashlib.sha256(otp.encode()).hexdigest()


# ---------- SET OTP (STORE ONLY, NO EMAIL HERE) ----------
def set_otp(user, otp):
    user.otp_hash = hash_otp(otp)
    user.otp_expiry = timezone.now() + timedelta(minutes=5)
    user.otp_attempts = 0
    user.save()
    return otp


# ---------- VERIFY OTP ----------
def verify_otp(user, otp):
    if user.otp_attempts >= 5:
        return False, "Too many attempts"

    if timezone.now() > user.otp_expiry:
        return False, "OTP expired"

    if user.otp_hash == hash_otp(otp):
        # clear OTP after success
        # user.otp_hash = None
        # user.otp_expiry = None
        # user.otp_attempts = 0
        # user.save()
        return True, "Verified"

    user.otp_attempts += 1
    user.save()
    return False, "Invalid OTP"   