import { useEffect, useState } from "react";
import API from "../../api/axios";

export default function Clients() {
  const [clients, setClients] = useState([]);

  useEffect(() => {
    API.get("/api/client/all/").then(res => setClients(res.data));
  }, []);

  return (
    <section>
      <h2>Clients</h2>
      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Mobile</th></tr>
        </thead>
        <tbody>
          {clients.map(c => (
            <tr key={c.id}>
              <td>{c.full_name}</td>
              <td>{c.email}</td>
              <td>{c.mobile_number}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
