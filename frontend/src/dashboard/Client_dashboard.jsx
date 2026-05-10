import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./css/client_dash.css";

export default function ClientDashboard() {
  const [caseData, setCaseData] = useState([]);
  const [clientInfo, setClientInfo] = useState(null);
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Case Status");
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("client_data");
    if (!stored) {
      navigate("/");
      return;
    }

    const client = JSON.parse(stored);
    setClientInfo(client);

    const fetchCase = async () => {
      try {
        const res = await API.get(`/api/cases/status/${client.id}/`);
        setCaseData(Array.isArray(res.data) ? res.data : [res.data]);
      } catch (err) {
        console.error("Case fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCase();
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleLogout();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (loading) return (
    <div className="clientDashboard-loading">
      <p>Loading...</p>
    </div>
  );

  const navItems = [
    { label: "Case Status", icon: "📋" },
    { label: "Timeline", icon: "🕐" },
    { label: "Notifications", icon: "🔔" },
    { label: "Settings", icon: "⚙️" },
  ];

  return (
    <div className="clientDashboard-container">
      <aside className="clientDashboard-sidebar">

        {clientInfo && (
          <div className="clientDashboard-profile">
            <img
              src={clientInfo.client_pic || "https://via.placeholder.com/80"}
              alt="Profile"
              className="clientDashboard-profilePic"
            />
            <p className="clientDashboard-clientName">{clientInfo.full_name}</p>
            <p className="clientDashboard-clientId">ID: {clientInfo.client_unique_id}</p>
          </div>
        )}

        <h2 className="clientDashboard-title">Client Panel</h2>

        <ul className="clientDashboard-nav">
          {navItems.map((item) => (
            <li
              key={item.label}
              className={`clientDashboard-navItem ${activeTab === item.label ? "active" : ""}`}
              onClick={() => setActiveTab(item.label)}
            >
              {item.icon} {item.label}
            </li>
          ))}
        </ul>

        <div className="clientDashboard-timer">
          <p>⏱ Auto logout in: <strong>{formatTime(timeLeft)}</strong></p>
        </div>

        <button className="clientDashboard-logoutBtn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </aside>

      <main className="clientDashboard-main">

        {/* ── Case Status Tab ── */}
        {activeTab === "Case Status" && (
          <>
            <h2 className="clientDashboard-mainTitle">📋 Case Status</h2>
            {caseData.length > 0 ? caseData.map((c, i) => (
              <div key={i} className="clientDashboard-statusCard">
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Description</span>
                  <span>{c.case_description}</span>
                </div>
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Status</span>
                  <span className={`clientDashboard-badge ${c.status?.toLowerCase()}`}>
                    {c.status}
                  </span>
                </div>
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Advocate</span>
                  <span>{c.advocate_name || c.advocate}</span>
                </div>
              </div>
            )) : (
              <p className="clientDashboard-empty">No case found.</p>
            )}
          </>
        )}

        {/* ── Timeline Tab ── */}
        {activeTab === "Timeline" && (
          <>
            <h2 className="clientDashboard-mainTitle">🕐 Timeline</h2>
            {caseData.length > 0 ? caseData.map((c, i) => (
              <div key={i}>
                <ul className="clientDashboard-timeline">
                  {c.updates && c.updates.length > 0 ? (
                    c.updates.map((u, j) => (
                      <li key={j} className="clientDashboard-timelineItem">
                        <div className="clientDashboard-timelineDot"></div>
                        <div className="clientDashboard-timelineContent">
                          <p className="clientDashboard-timelineDate">
                            📅 {u.next_date || u.created_at}
                          </p>
                          <p>{u.update_text}</p>
                        </div>
                      </li>
                    ))
                  ) : (
                    <p className="clientDashboard-empty">No updates yet.</p>
                  )}
                </ul>
              </div>
            )) : (
              <p className="clientDashboard-empty">No case found.</p>
            )}
          </>
        )}

        {/* ── Notifications Tab ── */}
        {activeTab === "Notifications" && (
          <>
            <h2 className="clientDashboard-mainTitle">🔔 Notifications</h2>
            <p className="clientDashboard-empty">No notifications yet.</p>
          </>
        )}

        {/* ── Settings Tab ── */}
        {activeTab === "Settings" && (
          <>
            <h2 className="clientDashboard-mainTitle">⚙️ Settings</h2>
            {clientInfo && (
              <div className="clientDashboard-settingsCard">
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Full Name</span>
                  <span>{clientInfo.full_name}</span>
                </div>
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Email</span>
                  <span>{clientInfo.email}</span>
                </div>
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Mobile</span>
                  <span>{clientInfo.mobile}</span>
                </div>
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">State</span>
                  <span>{clientInfo.state}</span>
                </div>
                <div className="clientDashboard-statusRow">
                  <span className="clientDashboard-label">Pin Code</span>
                  <span>{clientInfo.pin_code}</span>
                </div>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
}