import { useState } from "react";
import API from "../../api/api";

export default function CAPAForm() {
  const [form, setForm] = useState({
    auditFindingId: "",
    actionTitle: "",
    actionDescription: "",
    assignedToId: "",
    dueDate: ""
  });

  const submit = async () => {
    try {
      await API.post("/capa", form);
      alert("CAPA Created");
    } catch (err) {
      alert(err.response.data.message);
    }
  };

  return (
    <div>
      <h3>Create CAPA</h3>

      <input placeholder="Audit Finding ID"
        onChange={(e) => setForm({ ...form, auditFindingId: e.target.value })}
      />

      <input placeholder="Action Title"
        onChange={(e) => setForm({ ...form, actionTitle: e.target.value })}
      />

      <input placeholder="Assigned To ID"
        onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}
      />

      <input type="date"
        onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
      />

      <button onClick={submit}>Submit</button>
    </div>
  );
}