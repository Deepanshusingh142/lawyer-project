// src/pages/AdvocateDashboard.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./css/advocate_dash.css";

export default function AdvocateDashboard() {
  const [clients, setClients] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [update, setUpdate] = useState({ status: "", hearing_date: "", notes: "", result: "" });
  const [profile, setProfile] = useState(null);
  const [editProfile, setEditProfile] = useState({});
  const [activeTab, setActiveTab] = useState("clients");
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("access")) {
      navigate("/login");
      return;
    }

    const fetchClients = async () => {
      try {
        const res = await API.get("/api/advocate/my-cases/");
        // Transform case data to match expected format
        const clientsData = res.data.map(c => ({
          id: c.id,
          case_id: c.id,
          full_name: c.client_name,
          case_description: c.case_description,
          status: c.status,
          advocate_name: c.advocate_name,
        }));
        setClients(clientsData);
      } catch (error) {
        console.error("Error fetching cases:", error);
      }
    };
    const fetchProfile = async () => {
      try {
        const res = await API.get("/api/advocate/profile/");
        setProfile(res.data);
        setEditProfile(res.data);
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };
    fetchClients();
    fetchProfile();
  }, [navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    await API.post("/api/case/update/", { case_id: selectedCase, ...update });
    alert("Case updated successfully!");
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    await API.put("/api/advocate/profile/", editProfile);
    alert("Profile updated successfully!");
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="advocateDashboard-container">
      <aside className="advocateDashboard-sidebar">
  <div className="advocateDashboard-profileBox">
    {profile?.profile_image && (
      <img
        src={profile.profile_image}
        alt="Profile"
        className="advocateDashboard-profileImage"
      />
    )}
    <h3 className="advocateDashboard-profileName">{profile?.full_name}</h3>
  </div>

  <h2 className="advocateDashboard-title">Sikayet Portal</h2>
  <ul className="advocateDashboard-nav">
    <li className="advocateDashboard-navItem" onClick={() => setActiveTab("clients")}>Clients</li>
    <li className="advocateDashboard-navItem" onClick={() => setActiveTab("updates")}>Case Updates</li>
    <li className="advocateDashboard-navItem" onClick={() => setActiveTab("profile")}>Profile</li>
    <li className="advocateDashboard-navItem" onClick={() => setActiveTab("notifications")}>Notifications</li>
    <li className="advocateDashboard-navItem" onClick={() => setActiveTab("settings")}>Settings</li>
  </ul>
  <button className="advocateDashboard-logoutBtn" onClick={handleLogout}>Logout</button>
</aside>


      <main className="advocateDashboard-main">
        {activeTab === "clients" && (
          <section className="advocateDashboard-section">
            <h2>Assigned Clients</h2>
            <div className="advocateDashboard-cardGrid">
              {clients.map((c) => (
                <div key={c.id} className="advocateDashboard-clientCard" onClick={() => setSelectedCase(c.case_id)}>
                  <h3>{c.full_name}</h3>
                  <p>Case: {c.case_description}</p>
                  <p>Status: {c.status}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "updates" && selectedCase && (
          <section className="advocateDashboard-section">
            <h2>Update Case</h2>
            <form onSubmit={handleUpdate} className="advocateDashboard-updateForm">
              <input type="text" placeholder="Status" onChange={(e) => setUpdate({ ...update, status: e.target.value })} />
              <input type="date" onChange={(e) => setUpdate({ ...update, hearing_date: e.target.value })} />
              <textarea placeholder="Notes" onChange={(e) => setUpdate({ ...update, notes: e.target.value })}></textarea>
              <select onChange={(e) => setUpdate({ ...update, result: e.target.value })}>
                <option value="">Result</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
                <option value="pending">Pending</option>
              </select>
              <button type="submit">Submit Update</button>
            </form>
          </section>
        )}

        {activeTab === "profile" && profile && (
          <section className="advocateDashboard-section">
            <h2>Edit Profile</h2>
            <form onSubmit={handleProfileSave} className="advocateDashboard-profileForm">
              <input type="text" value={editProfile.full_name} onChange={(e) => setEditProfile({ ...editProfile, full_name: e.target.value })} placeholder="Full Name" />
              <input type="number" value={editProfile.experience_start_year} onChange={(e) => setEditProfile({ ...editProfile, experience_start_year: e.target.value })} placeholder="Experience Start Year" />
              <input type="text" value={editProfile.charges} onChange={(e) => setEditProfile({ ...editProfile, charges: e.target.value })} placeholder="Charges" />
              <textarea value={editProfile.address} onChange={(e) => setEditProfile({ ...editProfile, address: e.target.value })} placeholder="Address"></textarea>
              <button type="submit">Save Profile</button>
            </form>
          </section>
        )}

        {activeTab === "notifications" && (
          <section className="advocateDashboard-section">
            <h2>Notifications</h2>
            <p>No new notifications yet.</p>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="advocateDashboard-section">
            <h2>Settings</h2>
            <p>Here you can manage your account settings.</p>
          </section>
        )}
      </main>
    </div>
  );
}
