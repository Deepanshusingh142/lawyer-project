import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Homepage from "./dashboard/Homepage";
import OTP from "./pages/OTP";
import AdvocateDashboard  from "./dashboard/advocate_dashboard";
import ClientDashboard from "./dashboard/Client_dashboard";
import AdminSection from "./admin/AdminSection";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<OTP />} />
        <Route path="/register" element={<Register />} />
        <Route path="/advocate/dashboard" element={<AdvocateDashboard />} />
        {/* <Route path="/advocate-dashboard" element={<AdvocateDashboard />} /> */}
        <Route path="/client/dashboard" element={<ClientDashboard />} />
        <Route path="/admin/*" element={<AdminSection />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
