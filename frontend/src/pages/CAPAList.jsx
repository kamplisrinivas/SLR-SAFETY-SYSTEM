import { useEffect, useState } from "react";
import API from "../api/api";

import {
  AlertTriangle,
  Plus,
  X,
  Hash,
  FileText,
  User,
  Calendar,
  RefreshCw,
  CheckCircle2,
  Clock,
  Circle,
  TrendingUp,
} from "lucide-react";

import "./CAPA.css";

const STATUS_CONFIG = {
  OPEN: {
    color: "#2563eb",
    bg: "#eff6ff",
    icon: <Circle size={11} />,
    label: "Open",
  },

  IN_PROGRESS: {
    color: "#d97706",
    bg: "#fef3c7",
    icon: <Clock size={11} />,
    label: "In Progress",
  },

  PENDING_VERIFICATION: {
    color: "#7c3aed",
    bg: "#ede9fe",
    icon: <RefreshCw size={11} />,
    label: "Pending Verification",
  },

  VERIFIED: {
    color: "#0f766e",
    bg: "#ccfbf1",
    icon: <CheckCircle2 size={11} />,
    label: "Verified",
  },

  REJECTED: {
    color: "#dc2626",
    bg: "#fee2e2",
    icon: <AlertTriangle size={11} />,
    label: "Rejected",
  },

  CLOSED: {
    color: "#059669",
    bg: "#d1fae5",
    icon: <CheckCircle2 size={11} />,
    label: "Closed",
  },
};

const EMPTY_FORM = {
  auditInspectionId: "",

  auditFindingId: "",

  actionTitle: "",

  actionDescription: "",

  assignedToId: "",

  dueDate: "",

  sourceType: "AUDIT_INSPECTION"
};

const SOURCE_OPTIONS = [
  "CFA",
  "Periodical Checklist",
  "CSC",
  "Customer Audit",
  "Daily Line Walk",
  "DSC",
  "IMS Audit",
  "Incident Investigation",
  "Mock Drill Observation",
  "Monthly Line Walk",
  "Near Miss",
  "Theme Based Audit",
  "Third Party Audit",
  "Leadership Linewalk",
  "Safety Observations",
  "MD Sir Meeting",
  "PSSR",
  "Other",
];

function AuditInspectionDetailsModal({ capa, onClose }) {
  if (!capa?.auditInspection) return null;
  const ai = capa.auditInspection;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
        padding: 16,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          width: "100%",
          maxWidth: 640,
          maxHeight: "85vh",
          overflowY: "auto",
          padding: 24,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              Audit Inspection Details
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#6B7280" }}>
              Linked to CAPA {capa.capaNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              border: "1px solid #E5E7EB",
              borderRadius: 8,
              width: 32,
              height: 32,
              background: "#fff",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 20, fontSize: 13 }}>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Date</div>
            <div>{ai.date ? new Date(ai.date).toLocaleDateString() : "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Division</div>
            <div>{ai.division || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Department</div>
            <div>{ai.department?.name || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Section</div>
            <div>{ai.section?.name || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Priority</div>
            <div>{ai.priority || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Status</div>
            <div>{ai.status || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Target Date</div>
            <div>{ai.targetDate ? new Date(ai.targetDate).toLocaleDateString() : "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Responsible Person</div>
            <div>{ai.responsiblePerson || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Type of Observation</div>
            <div>{ai.condition || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Immediate Causes</div>
            <div>{ai.immediateCauses || "-"}</div>
          </div>
          <div>
            <div style={{ color: "#6B7280", fontSize: 11 }}>Mode of Observation</div>
            <div>{ai.source || "-"}</div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ color: "#6B7280", fontSize: 11, marginBottom: 4 }}>Observation</div>
          <div style={{ fontSize: 13, lineHeight: 1.5 }}>{ai.observation || "-"}</div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ color: "#6B7280", fontSize: 11, marginBottom: 4 }}>Corrective Action</div>
          <div style={{ fontSize: 13, lineHeight: 1.5 }}>{ai.correctiveAction || "-"}</div>
        </div>

        {Array.isArray(ai.photos) && ai.photos.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ color: "#6B7280", fontSize: 11, marginBottom: 6 }}>
              Photos ({ai.photos.length})
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {ai.photos.map((p, i) => {
                const raw = p?.url;
                if (!raw) return null;
                const imgUrl = raw.startsWith("http")
                  ? raw
                  : `http://192.168.11.38:5000${raw.replace(/\\/g, "/")}`;
                return (
                  <img
                    key={i}
                    src={imgUrl}
                    onClick={() => window.open(imgUrl, "_blank")}
                    style={{
                      width: 70,
                      height: 70,
                      objectFit: "cover",
                      borderRadius: 8,
                      cursor: "pointer",
                      border: "1px solid #E5E7EB",
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CAPAList() {

  const [capas, setCapas] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditInspections, setAuditInspections] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);

  const [detailsCapa, setDetailsCapa] = useState(null);

  const [showForm, setShowForm] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [filterStatus, setFilterStatus] =
    useState("ALL");

  const [updatingId, setUpdatingId] =
    useState(null);

  // =========================
  // FETCH CAPAs
  // =========================
  const fetchCAPAs = async () => {

    setLoading(true);

    try {

      const res = await API.get("/capa");

      setCapas(res.data.data || []);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);
    }
  };

  // =========================
  // FETCH USERS
  // =========================
  const fetchUsers = async () => {

    try {

      const res =
        await API.get("/auth/users");

      setUsers(res.data.data || []);

    } catch (err) {

      console.error(err);
    }
  };

  useEffect(() => {

  fetchCAPAs();

  fetchUsers();

  fetchAuditInspections();

}, []);


  const fetchAuditInspections = async () => {
  try {
    const res = await API.get("/audit-inspection");
    setAuditInspections(res.data.data || []);
  } catch (err) {
    console.error(err);
  }
};

  // =========================
  // HANDLE FORM
  // =========================
  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // =========================
  // CREATE CAPA
  // =========================
  const createCAPA = async (e) => {

    e.preventDefault();

    setSubmitting(true);

    try {

      await API.post("/capa", form);

      setForm(EMPTY_FORM);

      setShowForm(false);

      fetchCAPAs();

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Failed to create CAPA"
      );

    } finally {

      setSubmitting(false);
    }
  };

  // =========================
  // UPDATE STATUS
  // =========================
  const updateStatus = async (
    id,
    status
  ) => {

    setUpdatingId(id);

    try {

      await API.patch(
        `/capa/${id}/status`,
        { status }
      );

      fetchCAPAs();

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Status update failed"
      );

    } finally {

      setUpdatingId(null);
    }
  };

  // =========================
  // FILTER
  // =========================
  const filtered = capas.filter((c) => {

    const matchSearch =
  c.actionTitle?.toLowerCase().includes(search.toLowerCase()) ||
  c.capaNumber?.toLowerCase().includes(search.toLowerCase()) ||
  c.nearMiss?.caseNumber?.toLowerCase().includes(search.toLowerCase()) ||
  c.auditInspection?.observation?.toLowerCase().includes(search.toLowerCase()) ||
  c.auditInspection?.division?.toLowerCase().includes(search.toLowerCase());

    const matchStatus =

      filterStatus === "ALL"

      ||

      c.status === filterStatus;

    return matchSearch && matchStatus;
  });

  // =========================
  // COUNTS
  // =========================
  const counts = {

    total: capas.length,

    open:
      capas.filter(
        (c) => c.status === "OPEN"
      ).length,

    inProgress:
      capas.filter(
        (c) => c.status === "IN_PROGRESS"
      ).length,

    closed:
      capas.filter(
        (c) => c.status === "CLOSED"
      ).length,
  };

  return (

    <div className="capa-page">

      {/* HEADER */}
      <div className="capa-header">

        <div className="capa-header-left">

          <div className="capa-header-icon">
            <AlertTriangle size={22} />
          </div>

          <div>
            <h1 className="capa-title">
              CAPA Management
            </h1>

            <p className="capa-subtitle">
              Corrective and Preventive Action tracking
            </p>
          </div>
        </div>

        <div className="capa-header-actions">

          <button
            className="capa-btn-secondary"
            onClick={fetchCAPAs}
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            className="capa-btn-primary"
            onClick={() =>
              setShowForm(!showForm)
            }
          >
            <Plus size={15} />
            New CAPA
          </button>

        </div>
      </div>

      {/* STATS */}
      <div className="capa-stats">

        <div className="capa-stat-card">
          <div className="csc-label">
            Total CAPAs
          </div>

          <div className="csc-value">
            {counts.total}
          </div>

          <div className="csc-icon">
            <AlertTriangle size={20} />
          </div>
        </div>

        <div className="capa-stat-card blue">
          <div className="csc-label">
            Open
          </div>

          <div className="csc-value">
            {counts.open}
          </div>

          <div className="csc-icon">
            <Circle size={20} />
          </div>
        </div>

        <div className="capa-stat-card amber">
          <div className="csc-label">
            In Progress
          </div>

          <div className="csc-value">
            {counts.inProgress}
          </div>

          <div className="csc-icon">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="capa-stat-card green">
          <div className="csc-label">
            Closed
          </div>

          <div className="csc-value">
            {counts.closed}
          </div>

          <div className="csc-icon">
            <CheckCircle2 size={20} />
          </div>
        </div>
      </div>

      {/* CREATE FORM */}
      {showForm && (

        <form
          className="capa-form-card"
          onSubmit={createCAPA}
        >

          <div className="capa-form-header">

            <div className="cfc-title">
              <Plus size={15} />
              Create New CAPA
            </div>

            <button
              type="button"
              className="cfc-close"
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY_FORM);
              }}
            >
              <X size={16} />
            </button>

          </div>

          {/* REFERENCE */}
          <div className="capa-section-label">
            Reference
          </div>

          <div className="capa-grid-2">

            <div className="capa-field">

              <label>
                <Hash size={12} />
                Audit Finding ID
              </label>

              <select
  name="auditInspectionId"
  value={form.auditInspectionId}
  onChange={handleChange}
  required
>
  <option value="">Select Audit Inspection</option>

  {auditInspections.map((audit) => (
    <option key={audit.id} value={audit.id}>
      {audit.observation}
    </option>
  ))}
</select>

            </div>

            <div className="capa-field">

              <label>
                <FileText size={12} />
                Action Title
              </label>

              <input
                name="actionTitle"
                placeholder="Action title"
                value={form.actionTitle}
                onChange={handleChange}
                required
              />

            </div>

          </div>

          {/* ASSIGNMENT */}
          <div className="capa-section-label">
            Assignment & Schedule
          </div>

          <div className="capa-grid-2">

            <div className="capa-field">

              <label>
                <User size={12} />
                Assign To
              </label>

              <select
                name="assignedToId"
                value={form.assignedToId}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select user
                </option>

                {users.map((user) => (

                  <option
                    key={user.id}
                    value={user.id}
                  >
                    {user.name} â€” {user.role}
                  </option>

                ))}

              </select>

            </div>

            <div className="capa-field">

              <label>
                <Calendar size={12} />
                Due Date
              </label>

              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                required
              />

            </div>

          </div>

          {/* DESCRIPTION */}
         {/* DESCRIPTION */}
<div className="capa-section-label">
  Description
</div>

<div className="capa-field">
  <textarea
    name="actionDescription"
    placeholder="Describe action..."
    value={form.actionDescription}
    onChange={handleChange}
    rows={4}
  />
</div>

{/* SOURCE */}
<div className="capa-field">
  <label>Source</label>

  <select
    name="source"
    value={form.source}
    onChange={handleChange}
    required
  >
    <option value="">Select Source</option>

    {SOURCE_OPTIONS.map((item) => (
      <option key={item} value={item}>
        {item}
      </option>
    ))}
  </select>
</div>

{/* ACTIONS */}
<div className="capa-form-actions">
  <button
    type="button"
    className="capa-btn-secondary"
    onClick={() => {
      setShowForm(false);
      setForm(EMPTY_FORM);
    }}
  >
    Cancel
  </button>

  <button
    type="submit"
    className="capa-btn-primary"
    disabled={submitting}
  >
    {submitting ? "Creating..." : "Create CAPA"}
  </button>
</div>

        </form>
      )}

      {/* TABLE */}
      <div className="capa-table-card">

        {/* TOOLBAR */}
        <div className="capa-toolbar">

          <div className="ct-left">

            <span className="ct-title">
              CAPA Records
            </span>

            <span className="ct-count">
              {filtered.length} records
            </span>

          </div>

          <div className="ct-right">

            <input
              className="capa-search"
              placeholder="Search CAPAs..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <select
              className="capa-filter-select"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value
                )
              }
            >
              <option value="ALL">
                All Statuses
              </option>

              <option value="OPEN">
                Open
              </option>

              <option value="IN_PROGRESS">
                In Progress
              </option>

              <option value="PENDING_VERIFICATION">
                Pending Verification
              </option>

              <option value="VERIFIED">
                Verified
              </option>

              <option value="REJECTED">
                Rejected
              </option>

              <option value="CLOSED">
                Closed
              </option>

            </select>

          </div>
        </div>

        {/* TABLE */}
        <div className="capa-table-wrap">

          <table className="capa-table">

            <thead>

              <tr>

                <th>CAPA No.</th>

                <th>Reference</th>

                <th>Evidence</th>

                <th>Action</th>

                <th>Assigned To</th>

                <th>Status</th>

                <th>Source</th>

                <th>Actions</th>


              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={7}
                    className="capa-table-empty"
                  >
                    Loading...
                  </td>
                </tr>

              ) : filtered.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
                    className="capa-table-empty"
                  >
                    No CAPA records found
                  </td>
                </tr>

              ) : (

                filtered.map((capa) => {

                  const sta =
                    STATUS_CONFIG[capa.status]
                    || STATUS_CONFIG.OPEN;

                  return (

                    <tr key={capa.id}>

                      <td>
                        <span className="capa-num">
                          {capa.capaNumber}
                        </span>
                      </td>

                      <td>
  {capa.sourceType === "NEAR_MISS" && capa.nearMiss ? (
    <div className="capa-nm">
      <strong>{capa.nearMiss.caseNumber}</strong>
      <small>{capa.nearMiss.hazardDetails}</small>
    </div>
  ) : capa.sourceType === "AUDIT_INSPECTION" && capa.auditInspection ? (
    <div
      className="capa-nm"
      style={{ cursor: "pointer" }}
      onClick={() => setDetailsCapa(capa)}
      title="Click to view full audit inspection details"
    >
      <strong>{capa.auditInspection.division}</strong>
      <small>{capa.auditInspection.observation}</small>
    </div>
  ) : (
    "-"
  )}
</td>

                      <td>
  {capa.sourceType === "NEAR_MISS" ? (
    capa.nearMiss?.attachment ? (
      <a
        href={`http://192.168.11.38:5000/${capa.nearMiss.attachment}`}
        target="_blank"
        rel="noreferrer"
      >
        View Evidence
      </a>
    ) : (
      "-"
    )
  ) : capa.sourceType === "AUDIT_INSPECTION" ? (
    capa.auditInspection?.photos?.length ? (
      <a
        href={`http://192.168.11.38:5000${capa.auditInspection.photos[0].url}`}
        target="_blank"
        rel="noreferrer"
      >
        View Photo
      </a>
    ) : (
      "-"
    )
  ) : (
    "-"
  )}
</td>

                      <td>

                        <div className="capa-action-content">

                          <strong>
                            {capa.actionTitle}
                          </strong>

                         <div className="capa-action-description">
  {capa.sourceType === "NEAR_MISS"
    ? capa.nearMiss?.preventionAction || capa.actionDescription
    : capa.auditInspection?.correctiveAction || capa.actionDescription}
</div>


                        </div>

                      </td>

                      <td>

                        {capa.assignedTo ? (

                          <div className="capa-user-chip">

                            <div className="capa-user-avatar">

                              {
                                capa.assignedTo.name
                                  ?.charAt(0)
                                  .toUpperCase()
                              }

                            </div>

                            <span>
                              {
                                capa.assignedTo
                                  .name
                              }
                            </span>

                          </div>

                        ) : (
                          "-"
                        )}

                      </td>

                      <td>

                        <span
                          className="capa-badge"
                          style={{
                            background:
                              sta.bg,
                            color:
                              sta.color,
                          }}
                        >
                          {sta.icon}
                          {sta.label}
                        </span>

                      </td>

                      <td>{capa.source || "-"}</td>

                      <td>

                        <div className="capa-action-btns">

                          {capa.status ===
                            "OPEN" && (

                            <button
                              className="capa-action-btn amber"
                              onClick={() =>
                                updateStatus(
                                  capa.id,
                                  "IN_PROGRESS"
                                )
                              }
                            >
                              Start
                            </button>
                          )}

                          {capa.status ===
                            "IN_PROGRESS" && (

                            <button
                              className="capa-action-btn blue"
                              onClick={() =>
                                updateStatus(
                                  capa.id,
                                  "PENDING_VERIFICATION"
                                )
                              }
                            >
                              Submit
                            </button>
                          )}

                          {capa.status ===
                            "PENDING_VERIFICATION" && (

                            <>

                              <button
                                className="capa-action-btn green"
                                onClick={() =>
                                  updateStatus(
                                    capa.id,
                                    "VERIFIED"
                                  )
                                }
                              >
                                Approve
                              </button>

                              <button
                                className="capa-action-btn red"
                                onClick={() =>
                                  updateStatus(
                                    capa.id,
                                    "REJECTED"
                                  )
                                }
                              >
                                Reject
                              </button>

                            </>
                          )}

                          {capa.status ===
                            "VERIFIED" && (

                            <button
                              className="capa-action-btn green"
                              onClick={() =>
                                updateStatus(
                                  capa.id,
                                  "CLOSED"
                                )
                              }
                            >
                              Close
                            </button>
                          )}

                          {capa.status ===
                            "CLOSED" && (

                            <span className="capa-done-tag">

                              <CheckCircle2
                                size={12}
                              />

                              Closed

                            </span>
                          )}

                        </div>

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}