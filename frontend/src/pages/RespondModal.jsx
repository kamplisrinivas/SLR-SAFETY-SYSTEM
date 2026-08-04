import { useState } from "react";
import API from "../api/api";

export default function RespondModal({ nearMiss, onClose, onSubmitted }) {
  const [correctiveAction, setCorrectiveAction] = useState("");
  const [remark, setRemark] = useState("");
  const [markComplete, setMarkComplete] = useState(false);

  const [closurePhotos, setClosurePhotos] = useState([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!nearMiss) return null;

  const capa = nearMiss.capas?.[0];

  const submit = async () => {
    if (!correctiveAction.trim()) {
      setError("Corrective action is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("correctiveAction", correctiveAction);
      formData.append("remark", remark);
      formData.append("markComplete", markComplete);

      closurePhotos.forEach((photo) => {
        formData.append("closurePhotos", photo);
      });

      await API.patch(
        `/near-miss/${nearMiss.id}/respond`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      onSubmitted?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit response");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2>Near Miss — {nearMiss.caseNumber}</h2>

        <p>
          <strong>Hazard :</strong> {nearMiss.hazardDetails}
        </p>

        {nearMiss.department?.name && (
          <p>
            <strong>Department :</strong> {nearMiss.department.name}
          </p>
        )}

        {capa?.status && (
          <p>
            <strong>Current Status :</strong> {capa.status}
          </p>
        )}

        <textarea
          placeholder="Corrective action taken..."
          value={correctiveAction}
          onChange={(e) => setCorrectiveAction(e.target.value)}
          rows={4}
          style={{ width: "100%", marginTop: 10 }}
        />

        <div style={{ marginTop: 10 }}>
  <label style={{ fontWeight: "600" }}>
    Corrective Action Photos (Optional)
  </label>

  <input
    type="file"
    multiple
    accept="image/*"
    style={{ display: "block", marginTop: 6 }}
    onChange={(e) => setClosurePhotos(Array.from(e.target.files))}
  />

  {closurePhotos.length > 0 && (
    <small>
      {closurePhotos.length} file(s) selected
    </small>
  )}
</div>

        <textarea
          placeholder="Remark (optional)"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          rows={2}
          style={{ width: "100%", marginTop: 10 }}
        />

        <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <input
            type="checkbox"
            checked={markComplete}
            onChange={(e) => setMarkComplete(e.target.checked)}
          />
          Mark as complete (send for verification)
        </label>

        {error && <p style={{ color: "#dc2626", marginTop: 8 }}>{error}</p>}

        <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button onClick={submit} disabled={saving}>
            {saving ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}