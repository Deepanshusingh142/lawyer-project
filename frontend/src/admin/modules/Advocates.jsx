import { useEffect, useState } from "react";
import API from "../../api/axios";

export default function Advocates() {
  const [advocates, setAdvocates] = useState([]);

  const loadAdvocates = () => {
    API.get("/api/advocate/all/").then(res => setAdvocates(res.data));
  };

  useEffect(() => {
    loadAdvocates();
  }, []);

  const patchAdvocate = async (advocateId, data) => {
    try {
      const res = await API.patch(`/api/advocate/admin/update/${advocateId}/`, data);
      if (res.data.advocate) {
        setAdvocates((prev) => prev.map((item) => (item.id === advocateId ? res.data.advocate : item)));
      } else {
        loadAdvocates();
      }
    } catch (error) {
      console.error("Failed to update advocate:", error);
      alert(error.response?.data?.error || "Failed to update advocate.");
    }
  };

  const handleToggleBlock = (adv) => {
    patchAdvocate(adv.id, {
      is_blocked: !adv.is_blocked,
      is_active: adv.is_blocked ? true : adv.is_active,
    });
  };

  const handleToggleActive = (adv) => {
    patchAdvocate(adv.id, { is_active: !adv.is_active });
  };

  const handleAssignClient = (adv) => {
    const clientId = prompt("Enter client ID or client unique ID to assign to this advocate:");
    if (!clientId) return;

    patchAdvocate(adv.id, {
      client_id: clientId,
      case_description: "Assigned by admin",
    });
  };

  return (
    <section>
      <h2>Advocates</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Type</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {advocates.map((a) => (
            <tr key={a.id}>
              <td>{a.full_name}</td>
              <td>{a.email}</td>
              <td>{a.advocate_type}</td>
              <td>{a.is_blocked ? "Blocked" : a.is_active ? "Active" : "Inactive"}</td>
              <td>
                <button onClick={() => handleToggleBlock(a)}>
                  {a.is_blocked ? "Unblock" : "Block"}
                </button>
                <button onClick={() => handleToggleActive(a)}>
                  {a.is_active ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => handleAssignClient(a)}>
                  Assign Client
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
