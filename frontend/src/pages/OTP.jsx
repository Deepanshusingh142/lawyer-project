import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import API from "../api/axios";
import "./css/otp.css";

export default function OTP() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [otp, setOtp] = useState(Array(7).fill(""));

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 6) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join("");

    try {
      const res = await API.post("/api/advocate/verify-otp/", {
        email,
        otp: otpCode,
      });

      if (res.data.access) {
        localStorage.setItem("access", res.data.access);
        localStorage.setItem("refresh", res.data.refresh);

        Swal.fire({
          icon: "success",
          title: "OTP Verified!",
          text: "Login successful",
        });

        navigate("/advocate/dashboard");
      } else {
        Swal.fire({
          icon: "error",
          title: "Verification Failed",
          text: res.data.error || "Invalid OTP",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.response?.data?.error || "Something went wrong",
      });
    }
  };

  return (
    <div className="otp-container">
      <h2>Enter OTP</h2>
      <form onSubmit={handleSubmit} className="otp-form">
        <input
          className="otp-email-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="otp-inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e, index)}
              className="otp-box"
              required
            />
          ))}
        </div>
        <button type="submit" className="otp-button">Verify OTP</button>
      </form>
    </div>
  );
}
