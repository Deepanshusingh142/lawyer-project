import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import OwnerLogin from "./Admin_Login";
import OwnerDashboard from "./Admin_dashboard";

export default function AdminSection() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem("access_token");
    const storedUser = localStorage.getItem("user");
    
    if (token && storedUser) {
      setIsLoggedIn(true);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
  };

  const handleLogout = () => {
    // Clear local storage
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    
    setIsLoggedIn(false);
    setUser(null);
    navigate("/admin");
  };

  return (
    <div>
      {!isLoggedIn ? (
        <OwnerLogin onLoginSuccess={handleLoginSuccess} />
      ) : (
        <OwnerDashboard onLogout={handleLogout} />
      )}
    </div>
  );
}
