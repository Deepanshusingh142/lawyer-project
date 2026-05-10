import Clients from "./modules/Client";
import Advocates from "./modules/Advocates";
import Cases from "./modules/Cases";
import Reports from "./modules/Reports";
import Settings from "./modules/Settings";
import "./admin_dashboard.css";

export default function OwnerDashboard({ onLogout }) {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Super Admin</h2>
        <ul>
          <li>Clients</li>
          <li>Advocates</li>
          <li>Cases</li>
          <li>Reports</li>
          <li>Settings</li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h1>Dashboard</h1>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </header>

        <Clients />
        <Advocates />
        <Cases />
        <Reports />
        <Settings />
      </main>
    </div>
  );
}
