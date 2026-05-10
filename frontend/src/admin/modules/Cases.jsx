import { useEffect, useState } from "react";
import API from "../../api/axios";

export default function Cases() {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    API.get("/api/cases/all/").then(res => setCases(res.data));
  }, []);

  return (
    <section>
      <h2>Cases</h2>
      <table>
        <thead>
          <tr><th>ID</th><th>Description</th><th>Client</th><th>Advocate</th></tr>
        </thead>
        <tbody>
          {cases.map(cs => (
            <tr key={cs.id}>
              <td>{cs.id}</td>
              <td>{cs.case_description}</td>
              <td>{cs.client_name}</td>
              <td>{cs.advocate_name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
