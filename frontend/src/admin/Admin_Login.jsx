import { useState } from "react";
import API from "../api/axios";
import "./admin_login.css";

export default function OwnerLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("login"); // login or otp
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email and password required");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      const res = await API.post("/api/super_user/login/", { email, password });
      if (res.data.msg === "OTP sent") {
        setStep("otp");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      setError("OTP required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await API.post("/api/super_user/verify-otp/", { email, otp });
      if (res.data.msg === "OTP verified") {
        // Store tokens
        localStorage.setItem("access_token", res.data.access);
        localStorage.setItem("refresh_token", res.data.refresh);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        // Remove stale client tokens if present
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        
        onLoginSuccess(res.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.error || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {step === "login" ? (
        <>
          <h2>Owner Login</h2>
          {error && <div className="error-message">{error}</div>}
          
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          
          <button onClick={handleLogin} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </>
      ) : (
        <>
          <h2>Enter OTP</h2>
          {error && <div className="error-message">{error}</div>}
          <p>OTP sent to {email}</p>
          
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            disabled={loading}
            maxLength="7"
          />
          
          <button onClick={handleVerifyOTP} disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
          
          <button onClick={() => setStep("login")} disabled={loading} className="back-btn">
            Back
          </button>
        </>
      )}
    </div>
  );
}
