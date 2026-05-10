import { useState, useEffect } from "react";
import API from "../api/axios";
import Swal from "sweetalert2";
import image1 from "../assets/images/homepage/slider1.jpg";
import image2 from "../assets/images/homepage/slider2.jpg";
import image3 from "../assets/images/homepage/slider3.jpg";
import "./css/homepage.css";

const slides = [
  { img: image1, title: "Justice for All", description: "We ensure equal rights and fair treatment for everyone.", animation: "fade-in" },
  { img: image2, title: "Your Voice Matters", description: "We listen to your concerns and fight for your cause.", animation: "slide-left" },
  { img: image3, title: "We Fight for Justice", description: "Dedicated advocates working tirelessly for truth and justice.", animation: "zoom-in" },
];

export default function Homepage() {
  const [advocates, setAdvocates] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showHireForm, setShowHireForm] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [clientPicFile, setClientPicFile] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selectedAdvocate, setSelectedAdvocate] = useState(null);
  const [formData, setFormData] = useState({
    clientName: "",
    fatherName: "",
    phoneNumber: "",
    email: "",
    caseDescription: "",
    state: "",
    pinCode: "",
  });
  const [clientLoginData, setClientLoginData] = useState({ userId: "", password: "" });
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [currentEmail, setCurrentEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchAdvocates = async () => {
      try {
        const response = await API.get("/api/advocate/list/");
        setAdvocates(response.data);
      } catch (error) {
        console.error("Error fetching advocates:", error);
      }
    };
    fetchAdvocates();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setClientPicFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleHireClick = (advocate) => {
    setSelectedAdvocate(advocate);
    setShowHireForm(true);
  };

  const handleSubmitHire = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const hireData = new FormData();
      hireData.append("full_name", formData.clientName);
      hireData.append("email", formData.email);
      hireData.append("mobile", formData.phoneNumber);
      hireData.append("father_name", formData.fatherName);
      hireData.append("state", formData.state);
      hireData.append("pin_code", formData.pinCode);
      hireData.append("advocate_id", selectedAdvocate.id);
      hireData.append("case_description", formData.caseDescription);
      if (clientPicFile) {
        hireData.append("client_pic", clientPicFile);
      }
      const res = await API.post("/api/client/hire/", hireData);
      Swal.fire("Success!", "OTP sent to your email. Please verify.", "success");
      setCurrentEmail(formData.email);
      setShowOtpModal(true);
      setShowHireForm(false);
    } catch (err) {
      Swal.fire("Error!", err.response?.data?.error || "Failed to submit hiring request", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!clientLoginData.userId || !clientLoginData.password) {
      Swal.fire("Error!", "Please enter both User ID and password", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/api/client/login/", {
        user_id: clientLoginData.userId,
        password: clientLoginData.password,
      });
      if (res.status === 200) {
        setCurrentEmail(res.data.email); // ✅ direct email
        setShowOtpModal(true);
      }
    } catch (err) {
      Swal.fire("Error!", err.response?.data?.error || "Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 7) {
      Swal.fire("Error!", "Please enter a valid 7-digit OTP", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/api/client/verify-otp/", {
        email: currentEmail,
        otp: otp,
      });
      if (res.status === 200) {
        // ✅ localStorage mein save karo
        localStorage.setItem("client_email", currentEmail);
        localStorage.setItem("client_data", JSON.stringify(res.data.client_data));
        localStorage.setItem("client_id", res.data.client_data.id);

        Swal.fire("Success!", "OTP Verified Successfully", "success");
        setShowOtpModal(false);
        setOtp("");
        setClientLoginData({ userId: "", password: "" });

        // ✅ dashboard pe bhejo
        window.location.href = "/client/dashboard";
      }
    } catch (err) {
      Swal.fire("Error!", err.response?.data?.error || "OTP verification failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="homepage-container">
      <nav className="modern-navbar">
        <div className="logo">
          <span className="logo-icon">⚖️</span>
          <span className="logo-text">Sikayat Portal</span>
        </div>
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#home" className="nav-link">Home</a>
          <a href="#contact" className="nav-link">Contact Us</a>
          <a href="#hire" className="nav-link">Hire Advocate</a>
          <a href="/login" className="nav-link advocate-login">Advocate Login</a>
        </div>
        <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span></span><span></span><span></span>
        </div>
      </nav>

      <div className="modern-marquee">
        <div className="marquee-content">
          <span>🤝 जब कोई नहीं सुनता तब हम सुनते हैं</span>
          <span>⚖️ Justice delayed is justice denied</span>
          <span>🌟 Your voice matters to us</span>
        </div>
      </div>

      <div className="modern-hero">
        <div className="hero-slider">
          {slides.map((slide, index) => (
            <div key={index} className={`hero-slide ${index === current ? "active" : ""}`}>
              <img src={slide.img} alt={slide.title} className="hero-image" />
              <div className="hero-overlay"></div>
              <div className={`hero-content ${index === current ? slide.animation : ""}`}>
                <h1>{slide.title}</h1>
                <p>{slide.description}</p>
                <button className="hero-btn">Learn More</button>
              </div>
            </div>
          ))}
        </div>
        <div className="slider-dots">
          {slides.map((_, index) => (
            <button key={index} className={`dot ${index === current ? "active" : ""}`} onClick={() => setCurrent(index)} />
          ))}
        </div>
      </div>

      <div className="welcome-banner">
        <h1>Welcome to <span>Sikayat Portal</span></h1>
        <p>Your trusted partner in justice</p>
      </div>

      <div className="staff-section">
        <div className="section-header">
          <h2>Our Legal Experts</h2>
          <p>Meet our experienced advocates ready to fight for your rights</p>
        </div>
        <div className="staff-cards">
          {advocates.map((adv) => (
            <div className="modern-card" key={adv.id}>
              <div className="card-image">
                <img src={adv.profile_image || "https://via.placeholder.com/150"} alt={adv.full_name} />
                <div className="card-overlay">
                  <button onClick={() => handleHireClick(adv)} className="hire-btn-card">Hire Now</button>
                </div>
              </div>
              <div className="card-content">
                <h3>{adv.full_name}</h3>
                <p className="experience">📅 Experience: {adv.experience}+ years</p>
                <p className="mobile">📞 {adv.mobile_number}</p>
                <div className="card-badge"><span>⚖️ Advocate</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="login-section-modern">
        <div className="login-card">
          <div className="login-header">
            <span className="login-icon">🔐</span>
            <h3>Client Portal</h3>
            <p>Access your case details</p>
          </div>
          <div className="login-form">
            <div className="input-group">
              <input
                type="text"
                placeholder="Enter 12-digit assigned number"
                className="modern-input"
                value={clientLoginData.userId}
                onChange={(e) => setClientLoginData({ ...clientLoginData, userId: e.target.value })}
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Your assigned password"
                className="modern-input"
                value={clientLoginData.password}
                onChange={(e) => setClientLoginData({ ...clientLoginData, password: e.target.value })}
              />
            </div>
            <button onClick={handleLogin} className="login-btn-modern" disabled={loading}>
              {loading ? "Logging in..." : "Login to Portal"}
            </button>
          </div>
        </div>
      </div>

      {showHireForm && (
        <div className="form-modal-modern">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Hire {selectedAdvocate?.full_name || "Advocate"}</h3>
              <button className="close-modal" onClick={() => setShowHireForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmitHire} className="hire-form-modern">
              <div className="form-row">
                <input type="text" name="clientName" placeholder="Full Name" value={formData.clientName} onChange={handleInputChange} required />
              </div>
              <div className="form-row">
                <input type="text" name="fatherName" placeholder="Father's Name" value={formData.fatherName} onChange={handleInputChange} required />
                <input type="tel" name="phoneNumber" placeholder="Phone Number" value={formData.phoneNumber} onChange={handleInputChange} required />
              </div>
              <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleInputChange} required />
              <textarea name="caseDescription" placeholder="Case Description" rows="3" value={formData.caseDescription} onChange={handleInputChange} required></textarea>
              <div className="form-row">
                <input type="text" name="state" placeholder="State" value={formData.state} onChange={handleInputChange} required />
                <input type="text" name="pinCode" placeholder="Pin Code" value={formData.pinCode} onChange={handleInputChange} required />
              </div>
              <input type="file" name="client_pic" onChange={handleImageUpload} accept="image/*" />
              {previewImage && <img src={previewImage} alt="preview" className="preview-img-modern" />}
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showOtpModal && (
        <div className="form-modal-modern">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Enter OTP</h3>
              <button className="close-modal" onClick={() => setShowOtpModal(false)}>×</button>
            </div>
            <div className="otp-form">
              <p>OTP has been sent to {currentEmail}</p>
              <input
                type="text"
                placeholder="Enter 7-digit OTP"
                maxLength="7"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="modern-input"
              />
              <button onClick={handleVerifyOtp} className="submit-btn" disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="modern-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>⚖️ Sikayat Portal</h4>
            <p>Your trusted partner in justice</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#contact">Contact</a>
            <a href="#hire">Hire Advocate</a>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>📞 +91 1234567890</p>
            <p>✉️ info@sikayatportal.com</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} All rights reserved to Sikayat Portal</p>
        </div>
      </footer>
    </div>
  );
}