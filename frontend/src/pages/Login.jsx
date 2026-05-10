import { useState } from "react";
import "./css/login.css";
import { useNavigate } from "react-router-dom";
import logo from "../assets/images/logo/logo.png";
import api from "../api/axios";
import Swal from "sweetalert2";

function Login() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  // STEP 1: send OTP
  const sendOtp = async () => {
    try {
      const res = await api.post("/api/accounts/login/advocate/", {
        email,
        password,
      });
      if(res.data.message === "OTP sent")
      {  
      Swal.fire({
        icon: "success",
        title: "OTP Sent",
        text: res.data.message || "Check your email",
      });

      setStep(2);
    }
    else{
      Swal.fire({
        icon:"error",
        title:"Login Failed your email or password is incorrect ",
        text:res.data.error || "Try Again",
      });
    }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: err.response?.data?.error || "Something went wrong",
      });
    }
  };

  // STEP 2: verify OTP
  const verifyOtp = async () => {
    try {
      const res = await api.post("/api/accounts/verify-otp/", {
        email,
        otp,
      });

      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);

      Swal.fire({
        icon: "success",
        title: "Login Success",
        text: "Welcome back",
      });

      navigate("/advocate/dashboard");

    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Invalid OTP",
        text: err.response?.data?.error || "Try again",
      });
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">

        {/* Logo Section */}
        <div className="logo-box">
          <img src={logo} alt="App Logo" className="logo-img" />
        </div>

        <h2 className="login-title">Login</h2>

        {step === 1 && (
          <>
            <input
              className="login-input"
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              className="login-input"
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-button" onClick={sendOtp}>
              Send OTP
            </button>

            <button
              className="login-button"
              onClick={() => navigate("/register")}
            >
              Go to Register
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              className="login-input"
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <button className="login-button" onClick={verifyOtp}>
              Verify OTP
            </button>
          </>
        )}

      </div>
    </div>
  );
}

export default Login;