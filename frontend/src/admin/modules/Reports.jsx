import { PieChart, Pie, Cell } from "recharts";
import { useEffect, useState } from "react";
import API from "../../api/axios";

export default function Reports() {
  const [clients, setClients] = useState([]);
  const [advocates, setAdvocates] = useState([]);
  const [cases, setCases] = useState([]);

  useEffect(() => {
    API.get("/api/client/all/").then(res => setClients(res.data));
    API.get("/api/advocate/all/").then(res => setAdvocates(res.data));
    API.get("/api/cases/all/").then(res => setCases(res.data));
  }, []);

  const data = [
    { name: "Clients", value: clients.length },
    { name: "Advocates", value: advocates.length },
    { name: "Cases", value: cases.length }
  ];

  const COLORS = ["#1abc9c", "#3498db", "#e74c3c"];

  return (
    <section>
      <h2>Reports</h2>
      <PieChart width={400} height={400}>
        <Pie data={data} dataKey="value" cx="50%" cy="50%" outerRadius={100}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
      </PieChart>
    </section>
  );
}
