import { useEffect, useState } from "react";
import API from "../api/api";
import "./Findings.css";

export default function Findings() {
  const [findings, setFindings] = useState([]);

  const [form, setForm] = useState({
    auditId: "",
    finding: "",
    rootCause: "",
    correctiveAction: "",
    responsiblePerson: "",
    targetDate: "",
  });

  const fetchFindings = async () => {
    try {
      const res = await API.get("/findings");
      setFindings(res.data.data || []);
    } catch (err) {
      console.log(err);
      alert("Failed to load findings");
    }
  };

  useEffect(() => {
    fetchFindings();
  }, []);

  const submitFinding = async (e) => {
    e.preventDefault();

    try {
      await API.post("/findings", form);

      alert("Finding Created");

      setForm({
        auditId: "",
        finding: "",
        rootCause: "",
        correctiveAction: "",
        responsiblePerson: "",
        targetDate: "",
      });

      fetchFindings();
    } catch (err) {
      console.log(err.response?.data || err.message);
      alert(err.response?.data?.message || "Failed to create finding");
    }
  };

  return (
    <div className="findings-page">
      <div className="page-header">
        <h1>Audit Findings</h1>
        <p>Track, manage, and resolve audit issues efficiently</p>
      </div>

      {/* FORM */}
      <div className="card">
        <h2>Create Finding</h2>

        <form onSubmit={submitFinding} className="form-grid">
          <input
            type="text"
            placeholder="Audit ID"
            value={form.auditId}
            onChange={(e) =>
              setForm({ ...form, auditId: e.target.value })
            }
            required
          />

          <textarea
            placeholder="Finding"
            value={form.finding}
            onChange={(e) =>
              setForm({ ...form, finding: e.target.value })
            }
            required
          />

          <textarea
            placeholder="Root Cause"
            value={form.rootCause}
            onChange={(e) =>
              setForm({ ...form, rootCause: e.target.value })
            }
          />

          <textarea
            placeholder="Corrective Action"
            value={form.correctiveAction}
            onChange={(e) =>
              setForm({ ...form, correctiveAction: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Responsible Person"
            value={form.responsiblePerson}
            onChange={(e) =>
              setForm({ ...form, responsiblePerson: e.target.value })
            }
          />

          <input
            type="date"
            value={form.targetDate}
            onChange={(e) =>
              setForm({ ...form, targetDate: e.target.value })
            }
          />

          <button className="btn-primary" type="submit">
            + Create Finding
          </button>
        </form>
      </div>

      {/* TABLE */}
      <div className="card">
        <h2>All Findings</h2>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Audit</th>
                <th>Finding</th>
                <th>Root Cause</th>
                <th>Corrective Action</th>
                <th>Responsible</th>
                <th>Target Date</th>
              </tr>
            </thead>

            <tbody>
              {findings.map((item) => (
                <tr key={item.id}>
                  <td className="audit-tag">
                    {item.audit?.auditNumber}
                  </td>
                  <td>{item.finding}</td>
                  <td>{item.rootCause}</td>
                  <td>{item.correctiveAction}</td>
                  <td>{item.responsiblePerson}</td>
                  <td>
                    {item.targetDate
                      ? new Date(item.targetDate).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}