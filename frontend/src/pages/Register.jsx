import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./css/register.css";
import logo from "../assets/images/logo/logo.png";
import Swal from "sweetalert2";

export default function Register() {
  const navigate = useNavigate();
  const [advocateType, setAdvocateType] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
   
    const formData = new FormData(e.target);

    const typeMap = {
      crime: "CRIME",
      divorce: "DIVORCE",
      general_case: "GENERAL",
      all_rounder: "ALL"
    };

    formData.set("advocate_type", typeMap[advocateType]);

    try {
      const res = await API.post("/api/advocate/register/", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const email = formData.get("email");
      if (email) {
        localStorage.setItem("email", email);
      }

      Swal.fire({
        icon: "success",
        title: "Registration Successful",
        text: "OTP sent to your email",
      });

      navigate("/otp");

    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: err.response?.data || err.message,
      });
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">

        <div className="logo-box">
          <img src={logo} alt="App Logo" className="logo-img" />
        </div>

        <h2 className="register-title">Register</h2>

        <form onSubmit={handleSubmit} className="register-form">

          <label>Full Name</label>
          <input name="full_name" type="text" placeholder="Full Name" required />

          <label>Email</label>
          <input name="email" type="email" placeholder="Email" required />

          <label>Password</label>
          <input name="password" type="password" placeholder="Password" required />

          <label>Birth Date</label>
          <input name="birth_date" type="date" required />

          <label>Experience Start Year</label>
          <input name="experience_start_year" type="number" required />

          <label>Mobile Number</label>
          <input name="mobile_number" type="text" required />

          <label>Father Name</label>
          <input name="father_name" type="text" required />

          <label>Gender</label>
          <select name="gender" required>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          <label>Address</label>
          <input name="address" type="text" required />

          <label>State</label>
          <input name="state" type="text" required />

          <label>Pin Code</label>
          <input name="pin_code" type="text" required />

          <label>Profile Image</label>
          <input name="profile_image" type="file" />

          <label>Advocate Type</label>
          <select 
            value={advocateType} 
            onChange={(e) => setAdvocateType(e.target.value)} 
            required
          >
            <option value="">Select Advocate Type</option>
            <option value="crime">Crime</option>
            <option value="divorce">Divorce</option>
            <option value="general_case">General Case</option>
            <option value="all_rounder">All Rounder</option>
          </select>

          {advocateType === "crime" && (
            <>
              <label>Crime Case Charge</label>
              <input name="crime_case_charge" type="number" required />
            </>
          )}

          {advocateType === "divorce" && (
            <>
              <label>Divorce Case Charge</label>
              <input name="divorce_case_charge" type="number" required />
            </>
          )}

          {advocateType === "general_case" && (
            <>
              <label>General Case Charge</label>
              <input name="general_case_charge" type="number" required />
            </>
          )}

          {advocateType === "all_rounder" && (
            <>
              <label>Crime Case Charge</label>
              <input name="crime_case_charge" type="number" required />

              <label>Divorce Case Charge</label>
              <input name="divorce_case_charge" type="number" required />

              <label>General Case Charge</label>
              <input name="general_case_charge" type="number" required />
            </>
          )}

          <button type="submit" className="register-button">
            Register
          </button>

          <button
            type="button"
            className="login-button"
            onClick={() => navigate("/login")}
          >
            I have an account
          </button>

        </form>
      </div>
    </div>
  );
}