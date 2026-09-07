import { Fragment, useEffect, useState } from "react";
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

const HD_RESPONSE_CONFIG = {
  PENDING: { color: "#d97706", bg: "#fef3c7", label: "Pending Response" },
  ACCEPTED: { color: "#2563eb", bg: "#eff6ff", label: "Accepted" },
  COMPLETED: { color: "#0f766e", bg: "#ccfbf1", label: "Completed" },
  REJECTED: { color: "#dc2626", bg: "#fee2e2", label: "Rejected" },
};

const HD_APPROVAL_CONFIG = {
  PENDING: { color: "#d97706", bg: "#fef3c7", label: "Approval Pending" },
  APPROVED: { color: "#059669", bg: "#d1fae5", label: "Approved" },
  REJECTED: { color: "#dc2626", bg: "#fee2e2", label: "Approval Rejected" },
};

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
  source: "",
  sourceType: "AUDIT_INSPECTION",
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

const EMPTY_RESPOND_FORM = {
  responseStatus: "ACCEPTED",
  actionTaken: "",
  responseRemark: "",
  completionDate: "",
};

const EMPTY_APPROVE_FORM = {
  approvalStatus: "APPROVED",
  adminRemark: "",
};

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
                  : `http://192.168.1.19:5000${raw.replace(/\\/g, "/")}`;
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
  const [showHDModal, setShowHDModal] = useState(false);

  const [selectedCAPA, setSelectedCAPA] = useState(null);

  const [divisions, setDivisions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [sections, setSections] = useState([]);

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [hdForm, setHdForm] = useState({
    divisionId: "",
    departmentIds: [],
    sectionIds: [],
    caution: "",
  });

  // -------- Respond modal (department side) --------
  const [showRespondModal, setShowRespondModal] = useState(false);
  const [respondingHD, setRespondingHD] = useState(null);
  const [respondForm, setRespondForm] = useState(EMPTY_RESPOND_FORM);
  const [respondSubmitting, setRespondSubmitting] = useState(false);

  // -------- Approve modal (admin side) --------
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [approvingHD, setApprovingHD] = useState(null);
  const [approveForm, setApproveForm] = useState(EMPTY_APPROVE_FORM);
  const [approveSubmitting, setApproveSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterSource, setFilterSource] = useState("ALL");

  const [updatingId, setUpdatingId] = useState(null);

  const [expandedCAPAId, setExpandedCAPAId] = useState(null);

  const TABLE_COLUMN_COUNT = 8;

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

  const fetchUsers = async () => {
    try {
      const res = await API.get("/auth/users");
      setUsers(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCAPAs();
    fetchUsers();
    fetchAuditInspections();
    fetchDivisions();
    fetchDepartments();
    fetchSections();
  }, []);

  const fetchDivisions = async () => {
    const res = await API.get("/divisions");
    setDivisions(res.data.data || []);
  };

  const fetchDepartments = async () => {
    const res = await API.get("/departments");
    setDepartments(res.data.data || []);
  };

  const fetchSections = async (departmentIds = "") => {
    const res = await API.get(
      `/sections${departmentIds ? `?departmentIds=${departmentIds}` : ""}`
    );
    setSections(res.data.data || []);
  };

  const fetchAuditInspections = async () => {
    try {
      const res = await API.get("/audit-inspection");
      setAuditInspections(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // =========================
  // ASSIGN HORIZONTAL DEPLOYMENT
  // =========================
  const assignHorizontalDeployment = async () => {
    if (!selectedCAPA) {
      alert("Please select a CAPA first.");
      return;
    }
    if (!hdForm.divisionId) {
      alert("Please select a division.");
      return;
    }
    if (hdForm.departmentIds.length === 0) {
      alert("Please select at least one department.");
      return;
    }
    if (hdForm.sectionIds.length === 0) {
      alert("Please select at least one section.");
      return;
    }

    try {
      await API.post("/horizontal-deployment/assign", {
        capaId: selectedCAPA.id,
        divisionId: hdForm.divisionId,
        departmentIds: hdForm.departmentIds,
        sectionIds: hdForm.sectionIds,
        caution: hdForm.caution,
      });

      alert("Horizontal Deployment Assigned");

      setShowHDModal(false);
      setSelectedCAPA(null);
      setHdForm({ divisionId: "", departmentIds: [], sectionIds: [], caution: "" });

      fetchCAPAs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to assign deployment");
    }
  };

  // =========================
  // DEPARTMENT RESPOND
  // =========================
  const openRespondModal = (hd) => {
    setRespondingHD(hd);
    setRespondForm({
      responseStatus: hd.responseStatus && hd.responseStatus !== "PENDING"
        ? hd.responseStatus
        : "ACCEPTED",
      actionTaken: hd.actionTaken || "",
      responseRemark: hd.responseRemark || "",
      completionDate: hd.completionDate
        ? new Date(hd.completionDate).toISOString().slice(0, 10)
        : "",
    });
    setShowRespondModal(true);
  };

  const submitRespond = async () => {
    if (!respondingHD) return;

    if (respondForm.responseStatus === "REJECTED" && !respondForm.responseRemark) {
      alert("Please add a remark explaining the rejection.");
      return;
    }

    if (
      respondForm.responseStatus === "COMPLETED" &&
      !respondForm.completionDate
    ) {
      alert("Please provide the completion date.");
      return;
    }

    setRespondSubmitting(true);
    try {
      await API.patch(`/horizontal-deployment/${respondingHD.id}/respond`, {
        responseStatus: respondForm.responseStatus,
        actionTaken: respondForm.actionTaken,
        responseRemark: respondForm.responseRemark,
        completionDate: respondForm.completionDate || null,
      });

      alert("Response submitted");
      setShowRespondModal(false);
      setRespondingHD(null);
      setRespondForm(EMPTY_RESPOND_FORM);
      fetchCAPAs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit response");
    } finally {
      setRespondSubmitting(false);
    }
  };

  // =========================
  // ADMIN APPROVE
  // =========================
  const openApproveModal = (hd) => {
    setApprovingHD(hd);
    setApproveForm({
      approvalStatus: "APPROVED",
      adminRemark: hd.adminRemark || "",
    });
    setShowApproveModal(true);
  };

  const submitApprove = async () => {
    if (!approvingHD) return;

    if (approveForm.approvalStatus === "REJECTED" && !approveForm.adminRemark) {
      alert("Please add a remark explaining the rejection.");
      return;
    }

    setApproveSubmitting(true);
    try {
      await API.patch(`/horizontal-deployment/${approvingHD.id}/approve`, {
        approvalStatus: approveForm.approvalStatus,
        adminRemark: approveForm.adminRemark,
      });

      alert("Approval updated");
      setShowApproveModal(false);
      setApprovingHD(null);
      setApproveForm(EMPTY_APPROVE_FORM);
      fetchCAPAs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update approval");
    } finally {
      setApproveSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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
      alert(err.response?.data?.message || "Failed to create CAPA");
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // UPDATE STATUS
  // =========================
  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await API.patch(`/capa/${id}/status`, { status });
      fetchCAPAs();
    } catch (err) {
      alert(err.response?.data?.message || "Status update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  // =========================
  // FILTER
  // =========================
const filtered = capas.filter((c) => {
  const q = search.toLowerCase();

  const matchSearch =
    c.capaNumber?.toLowerCase().includes(q) ||
    c.actionTitle?.toLowerCase().includes(q) ||
    c.auditInspection?.source?.toLowerCase().includes(q) ||
    c.auditInspection?.auditNumber?.toLowerCase().includes(q) ||
    c.auditInspection?.observation?.toLowerCase().includes(q) ||
    c.auditInspection?.correctiveAction?.toLowerCase().includes(q) ||
    c.nearMiss?.reportType?.toLowerCase().includes(q) ||
    c.nearMiss?.caseNumber?.toLowerCase().includes(q) ||
    c.nearMiss?.hazardDetails?.toLowerCase().includes(q) ||
    c.nearMiss?.preventionAction?.toLowerCase().includes(q);

  const matchStatus =
    filterStatus === "ALL" || c.status === filterStatus;

  const matchSource =
    filterSource === "ALL" ||
    c.sourceType === filterSource;

  return matchSearch && matchStatus && matchSource;
});


  // =========================
  // COUNTS
  // =========================
  const counts = {
    total: capas.length,
    open: capas.filter((c) => c.status === "OPEN").length,
    inProgress: capas.filter((c) => c.status === "IN_PROGRESS").length,
    closed: capas.filter((c) => c.status === "CLOSED").length,
  };

  // Can the logged-in user respond to this particular deployment?
  const canRespond = (hd) => {
    const role = loggedInUser.role;
    if (!["EMPLOYEE", "HOD", "DEPARTMENT_MEMBER"].includes(role)) return false;
    // If we know the user's department, only let them respond for their own department
    if (loggedInUser.departmentId && hd.departmentId) {
      return loggedInUser.departmentId === hd.departmentId;
    }
    return true;
  };

  const canApprove = (hd) => {
    return (
      loggedInUser.role === "ADMIN" &&
      !!hd.respondedById &&
      hd.approvalStatus === "PENDING"
    );
  };

  return (
    <>
      <div className="capa-page">
        {/* HEADER */}
        <div className="capa-header">
          <div className="capa-header-left">
            <div className="capa-header-icon">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h1 className="capa-title">CAPA Management</h1>
              <p className="capa-subtitle">
                Corrective and Preventive Action tracking
              </p>
            </div>
          </div>

          <div className="capa-header-actions">
            <button className="capa-btn-secondary" onClick={fetchCAPAs}>
              <RefreshCw size={14} />
              Refresh
            </button>

            <button className="capa-btn-primary" onClick={() => setShowForm(!showForm)}>
              <Plus size={15} />
              New CAPA
            </button>
          </div>
        </div>

        {/* STATS */}
        <div className="capa-stats">
          <div className="capa-stat-card">
            <div className="csc-label">Total CAPAs</div>
            <div className="csc-value">{counts.total}</div>
            <div className="csc-icon"><AlertTriangle size={20} /></div>
          </div>

          <div className="capa-stat-card blue">
            <div className="csc-label">Open</div>
            <div className="csc-value">{counts.open}</div>
            <div className="csc-icon"><Circle size={20} /></div>
          </div>

          <div className="capa-stat-card amber">
            <div className="csc-label">In Progress</div>
            <div className="csc-value">{counts.inProgress}</div>
            <div className="csc-icon"><TrendingUp size={20} /></div>
          </div>

          <div className="capa-stat-card green">
            <div className="csc-label">Closed</div>
            <div className="csc-value">{counts.closed}</div>
            <div className="csc-icon"><CheckCircle2 size={20} /></div>
          </div>
        </div>

        {/* CREATE FORM */}
        {showForm && (
          <form className="capa-form-card" onSubmit={createCAPA}>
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

            <div className="capa-section-label">Reference</div>

            <div className="capa-grid-2">
              <div className="capa-field">
                <label><Hash size={12} />Audit Finding ID</label>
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
                <label><FileText size={12} />Action Title</label>
                <input
                  name="actionTitle"
                  placeholder="Action title"
                  value={form.actionTitle}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="capa-section-label">Assignment & Schedule</div>

            <div className="capa-grid-2">
              <div className="capa-field">
                <label><User size={12} />Assign To</label>
                <select
                  name="assignedToId"
                  value={form.assignedToId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select user</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} — {user.role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="capa-field">
                <label><Calendar size={12} />Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="capa-section-label">Description</div>

            <div className="capa-field">
              <textarea
                name="actionDescription"
                placeholder="Describe action..."
                value={form.actionDescription}
                onChange={handleChange}
                rows={4}
              />
            </div>

            <div className="capa-field">
              <label>Source</label>
              <select name="source" value={form.source} onChange={handleChange} required>
                <option value="">Select Source</option>
                {SOURCE_OPTIONS.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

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

              <button type="submit" className="capa-btn-primary" disabled={submitting}>
                {submitting ? "Creating..." : "Create CAPA"}
              </button>
            </div>
          </form>
        )}

        {/* TABLE */}
        <div className="capa-table-card">
          <div className="capa-toolbar">
            <div className="ct-left">
              <span className="ct-title">CAPA Records</span>
              <span className="ct-count">{filtered.length} records</span>
            </div>

            <div className="ct-right">
              <input
                className="capa-search"
                placeholder="Search CAPAs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="capa-filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="PENDING_VERIFICATION">Pending Verification</option>
                <option value="VERIFIED">Verified</option>
                <option value="REJECTED">Rejected</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>

          <div className="capa-table-wrap">
            <table className="capa-table">
              <thead>
                <tr>
                  {/* <th>CAPA No.</th> */}
                  <th>Source / Reference</th>
                  <th>Observation</th>
                  <th>Evidence</th>
                  <th>Corrective Action</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Horizontal Deployment</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={TABLE_COLUMN_COUNT} className="capa-table-empty">Loading...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={TABLE_COLUMN_COUNT} className="capa-table-empty">No CAPA records found</td>
                  </tr>
                ) : (
                  filtered.map((capa) => {
                    const sta = STATUS_CONFIG[capa.status] || STATUS_CONFIG.OPEN;

                    return (
                      <Fragment key={capa.id}>
                        <tr>
                          {/* <td>
  <button
    type="button"
    className="capa-num capa-num-btn"
    onClick={() =>
      setExpandedCAPAId(
        expandedCAPAId === capa.id ? null : capa.id
      )
    }
  >
    {capa.capaNumber}
  </button>
</td> */}

                          <td>
  {(() => {
    const hasDeployments =
      capa.horizontalDeployments?.length > 0;

    const deploymentCount =
      capa.horizontalDeployments?.length || 0;

    if (capa.sourceType === "HORIZONTAL_DEPLOYMENT") {
      return (
        <div className="source-reference-cell">
          <div className="source-id-row">
            <strong className="source-reference-id deployment-id">
              {capa.subPointNumber || "-"}
            </strong>

            <span className="deployment-linked-dot" />
          </div>

          <small className="source-reference-subtext">
            {capa.parentCapa?.horizontalDeployments?.find(
              (hd) => hd.id === capa.horizontalDeploymentId
            )?.department?.name || "-"}
          </small>
        </div>
      );
    }

    if (capa.sourceType === "AUDIT_INSPECTION") {
      return (
        <div className="source-reference-cell">
          <div className="source-id-row">
            {hasDeployments ? (
              <button
                type="button"
                className="source-reference-id deployment-highlight"
                onClick={() =>
                  setExpandedCAPAId(
                    expandedCAPAId === capa.id ? null : capa.id
                  )
                }
                title="This CAPA has horizontal deployments"
              >
                <span className="source-id-icon">↗</span>
                {capa.auditInspection?.auditNumber || "-"}
              </button>
            ) : (
              <strong className="source-reference-id">
                {capa.auditInspection?.auditNumber || "-"}
              </strong>
            )}

            {hasDeployments && (
              <span className="deployment-linked-dot" />
            )}
          </div>

          <div className="source-reference-meta">
            <small>
              {capa.auditInspection?.source || "-"}
            </small>

            {hasDeployments && (
              <span className="deployment-count">
                {deploymentCount}{" "}
                {deploymentCount === 1 ? "Deployment" : "Deployments"}
              </span>
            )}
          </div>
        </div>
      );
    }

    if (capa.sourceType === "NEAR_MISS") {
  return (
    <div className="source-reference-cell">
      <div className="source-id-row">
        {hasDeployments ? (
          <button
            type="button"
            className="source-reference-id deployment-highlight"
            onClick={() =>
              setExpandedCAPAId(
                expandedCAPAId === capa.id ? null : capa.id
              )
            }
            title="This Near Miss has horizontal deployments"
          >
            <span className="source-id-icon">↗</span>
            {capa.nearMiss?.caseNumber || "-"}
          </button>
        ) : (
          <strong className="source-reference-id">
            {capa.nearMiss?.caseNumber || "-"}
          </strong>
        )}

        {hasDeployments && (
          <span className="deployment-linked-dot" />
        )}
      </div>

      <div className="source-reference-meta">
        <small>
          {capa.nearMiss?.reportType || "Near Miss"}
        </small>

        {hasDeployments && (
          <span className="deployment-count">
            {deploymentCount}{" "}
            {deploymentCount === 1
              ? "Deployment"
              : "Deployments"}
          </span>
        )}
      </div>
    </div>
  );
}


    return "-";
  })()}
</td>


                          <td>
                            {capa.sourceType === "HORIZONTAL_DEPLOYMENT"
                              ? (
                                  capa.parentCapa?.sourceType === "NEAR_MISS"
                                    ? capa.parentCapa?.nearMiss?.hazardDetails
                                    : capa.parentCapa?.auditInspection?.observation
                                )
                              : capa.sourceType === "AUDIT_INSPECTION"
                              ? capa.auditInspection?.observation
                              : capa.nearMiss?.hazardDetails}
                          </td>

                          <td>
                            {capa.sourceType === "HORIZONTAL_DEPLOYMENT" ? (
                              capa.parentCapa?.sourceType === "NEAR_MISS" ? (
                                capa.parentCapa?.nearMiss?.incidentPhotos?.length ? (
                                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                    {capa.parentCapa.nearMiss.incidentPhotos.map((photo, index) => (
                                      <img
                                        key={index}
                                        src={`http://192.168.1.19:5000/${photo}`}
                                        alt="Incident"
                                        onClick={() =>
                                          window.open(
                                            `http://192.168.1.19:5000/${photo}`,
                                            "_blank"
                                          )
                                        }
                                        style={{
                                          width: 45,
                                          height: 45,
                                          objectFit: "cover",
                                          borderRadius: 6,
                                          cursor: "pointer",
                                          border: "1px solid #ddd",
                                        }}
                                      />
                                    ))}
                                  </div>
                                ) : (
                                  "-"
                                )
                              ) : capa.parentCapa?.auditInspection?.photos?.length ? (
                                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                  {capa.parentCapa.auditInspection.photos.map((photo, index) => {
                                    const url = photo.url.startsWith("http")
                                      ? photo.url
                                      : `http://192.168.1.19:5000${photo.url.replace(/\\/g, "/")}`;

                                    return (
                                      <img
                                        key={index}
                                        src={url}
                                        alt="Audit"
                                        onClick={() => window.open(url, "_blank")}
                                        style={{
                                          width: 45,
                                          height: 45,
                                          objectFit: "cover",
                                          borderRadius: 6,
                                          cursor: "pointer",
                                          border: "1px solid #ddd",
                                        }}
                                      />
                                    );
                                  })}
                                </div>
                              ) : (
                                "-"
                              )
                            ) : capa.sourceType === "NEAR_MISS" ? (
                              capa.nearMiss?.incidentPhotos?.length ? (
                                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                  {capa.nearMiss.incidentPhotos.map((photo, index) => (
                                    <img
                                      key={index}
                                      src={`http://192.168.1.19:5000/${photo}`}
                                      alt="Incident"
                                      onClick={() =>
                                        window.open(
                                          `http://192.168.1.19:5000/${photo}`,
                                          "_blank"
                                        )
                                      }
                                      style={{
                                        width: 45,
                                        height: 45,
                                        objectFit: "cover",
                                        borderRadius: 6,
                                        cursor: "pointer",
                                        border: "1px solid #ddd",
                                      }}
                                    />
                                  ))}
                                </div>
                              ) : (
                                "-"
                              )
                            ) : capa.sourceType === "AUDIT_INSPECTION" ? (
                              capa.auditInspection?.photos?.length ? (
                                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                  {capa.auditInspection.photos.map((photo, index) => {
                                    const url = photo.url.startsWith("http")
                                      ? photo.url
                                      : `http://192.168.1.19:5000${photo.url.replace(/\\/g, "/")}`;

                                    return (
                                      <img
                                        key={index}
                                        src={url}
                                        alt="Audit"
                                        onClick={() => window.open(url, "_blank")}
                                        style={{
                                          width: 45,
                                          height: 45,
                                          objectFit: "cover",
                                          borderRadius: 6,
                                          cursor: "pointer",
                                          border: "1px solid #ddd",
                                        }}
                                      />
                                    );
                                  })}
                                </div>
                              ) : (
                                "-"
                              )
                            ) : (
                              "-"
                            )}
                          </td>

                          <td>
                            {capa.sourceType === "HORIZONTAL_DEPLOYMENT"
                              ? (
                                  capa.parentCapa?.sourceType === "NEAR_MISS"
                                    ? capa.parentCapa?.nearMiss?.preventionAction
                                    : capa.parentCapa?.auditInspection?.correctiveAction
                                )
                              : capa.sourceType === "AUDIT_INSPECTION"
                              ? capa.auditInspection?.correctiveAction
                              : capa.actionDescription}
                          </td>

                          <td>
                            {capa.sourceType === "AUDIT_INSPECTION" ? (
                              capa.auditInspection?.responsiblePerson ? (
                                <div className="capa-user-chip">
                                  <div className="capa-user-avatar">
                                    {capa.auditInspection.responsiblePerson.charAt(0).toUpperCase()}
                                  </div>
                                  <span>{capa.auditInspection.responsiblePerson}</span>
                                </div>
                              ) : "-"
                            ) : capa.assignedTo ? (
                              <div className="capa-user-chip">
                                <div className="capa-user-avatar">
                                  {capa.assignedTo.name?.charAt(0).toUpperCase()}
                                </div>
                                <span>{capa.assignedTo.name}</span>
                              </div>
                            ) : "-"}
                          </td>

                          <td>
                            <span className="capa-badge" style={{ background: sta.bg, color: sta.color }}>
                              {sta.icon}
                              {sta.label}
                            </span>
                          </td>

                          {/* HORIZONTAL DEPLOYMENT — who it's assigned to + Assign button */}
                          <td>
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      flexWrap: "wrap",
    }}
  >
    {/* VIEW EXISTING DEPLOYMENTS */}
    {capa.horizontalDeployments?.length > 0 && (
      <button
        type="button"
        className="capa-action-btn blue"
        onClick={() =>
          setExpandedCAPAId(
            expandedCAPAId === capa.id ? null : capa.id
          )
        }
      >
        {expandedCAPAId === capa.id
          ? "Hide Deployment"
          : "View Deployment"}
      </button>
    )}

    {/* ASSIGN NEW HORIZONTAL DEPLOYMENT */}
    {loggedInUser.role === "ADMIN" &&
      capa.sourceType !== "HORIZONTAL_DEPLOYMENT" && (
        <button
          type="button"
          className="capa-action-btn green"
          onClick={() => {
            setSelectedCAPA(capa);

            setHdForm({
              divisionId: "",
              departmentIds: [],
              sectionIds: [],
              caution: "",
            });

            setSections([]);
            setShowHDModal(true);
          }}
        >
          <Plus size={14} />
          Assign Deployment
        </button>
      )}
  </div>
</td>
                        </tr>

                        {/* DEPARTMENT RESPONSE — action taken, remark, approval + Respond/Approve buttons */}
                        {expandedCAPAId === capa.id &&
  capa.horizontalDeployments?.length > 0 && (
    <tr className="hd-expanded-row">
      <td colSpan={TABLE_COLUMN_COUNT}>
        <div className="hd-expanded-container">

          <div className="hd-expanded-header">
            <div>
              <h4>Horizontal Deployment</h4>
              <p>
                CAPA {capa.capaNumber}
              </p>
            </div>

            <button
              type="button"
              className="hd-close-btn"
              onClick={() => setExpandedCAPAId(null)}
            >
              <X size={16} />
            </button>
          </div>

          {/* ASSIGNED DEPLOYMENTS */}
          <div className="hd-assigned-list">
            {capa.horizontalDeployments.map((hd) => (
              <div key={hd.id} className="hd-card">
                <strong>
                  {hd.division?.name || "-"}
                </strong>

                <div>
                  {hd.department?.name || "-"}
                </div>

                <small>
                  {hd.section?.name || "-"}
                </small>

                {hd.caution && (
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 11,
                      color: "#9CA3AF",
                    }}
                  >
                    ⚠ {hd.caution}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ADMIN ASSIGN MORE */}
          {loggedInUser.role === "ADMIN" &&
            capa.sourceType !== "HORIZONTAL_DEPLOYMENT" && (
              <button
                className="capa-action-btn blue"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setSelectedCAPA(capa);
                  setShowHDModal(true);
                }}
              >
                + Assign More
              </button>
            )}

          {/* RESPONSE SECTION */}
          <div className="hd-response-panel">
            <h4>Horizontal Deployment Responses</h4>

            {capa.horizontalDeployments.map((hd) => {
              const respSta =
                HD_RESPONSE_CONFIG[hd.responseStatus] ||
                HD_RESPONSE_CONFIG.PENDING;

              const apprSta =
                HD_APPROVAL_CONFIG[hd.approvalStatus] ||
                HD_APPROVAL_CONFIG.PENDING;

              return (
                <div
                  key={hd.id}
                  className="hd-response-card"
                  style={{
                    border:
                      hd.approvalStatus === "APPROVED"
                        ? "3px solid #16a34a"
                        : hd.approvalStatus === "REJECTED"
                        ? "3px solid #dc2626"
                        : "1px solid #d1d5db",

                    background:
                      hd.approvalStatus === "APPROVED"
                        ? "#f0fdf4"
                        : hd.approvalStatus === "REJECTED"
                        ? "#fef2f2"
                        : "#fff",

                    boxShadow:
                      hd.approvalStatus === "APPROVED"
                        ? "0 0 12px rgba(22,163,74,.25)"
                        : "none",
                  }}
                >
                  <h5>
                    {hd.department?.name || "-"}
                  </h5>

                  <p>
                    <b>Section:</b>{" "}
                    {hd.section?.name || "-"}
                  </p>

                  <p>
                    <b>Status:</b>{" "}
                    {respSta.label}
                  </p>

                  <p>
                    <b>Approval:</b>{" "}
                    {apprSta.label}
                  </p>

                  <p>
                    <b>Action Taken:</b>{" "}
                    {hd.actionTaken || "-"}
                  </p>

                  <p>
                    <b>Remark:</b>{" "}
                    {hd.responseRemark || "-"}
                  </p>

                  <p>
                    <b>Admin Remark:</b>{" "}
                    {hd.adminRemark || "-"}
                  </p>

                  {canRespond(hd) && (
                    <button
                      className="capa-action-btn amber"
                      onClick={() => openRespondModal(hd)}
                      disabled={hd.approvalStatus !== "PENDING"}
                    >
                      {hd.approvalStatus === "PENDING"
                        ? "Respond"
                        : hd.approvalStatus === "APPROVED"
                        ? "Approved"
                        : "Rejected"}
                    </button>
                  )}

                  {canApprove(hd) && (
                    <button
                      className="capa-action-btn green"
                      onClick={() => openApproveModal(hd)}
                    >
                      Review
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </td>
    </tr>
  )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ============ ASSIGN MODAL ============ */}
      {showHDModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3>Horizontal Deployment</h3>

            <select
              value={hdForm.divisionId}
              onChange={(e) => setHdForm({ ...hdForm, divisionId: e.target.value })}
            >
              <option value="">Select Division</option>
              {divisions.map((div) => (
                <option key={div.id} value={div.id}>{div.name}</option>
              ))}
            </select>

            <div className="hd-section-box">
              <div className="hd-section-title">Select Departments</div>
              <div className="hd-section-list">
                {departments.map((dep) => (
                  <label key={dep.id} className="hd-section-item">
                    <input
                      type="checkbox"
                      checked={hdForm.departmentIds.includes(dep.id)}
                      onChange={async (e) => {
                        let updatedDepartments;
                        if (e.target.checked) {
                          updatedDepartments = [...hdForm.departmentIds, dep.id];
                        } else {
                          updatedDepartments = hdForm.departmentIds.filter((id) => id !== dep.id);
                        }

                        setHdForm({ ...hdForm, departmentIds: updatedDepartments, sectionIds: [] });

                        if (updatedDepartments.length === 0) {
                          setSections([]);
                          return;
                        }

                        let allSections = [];
                        for (const id of updatedDepartments) {
                          const res = await API.get(`/sections?departmentIds=${id}`);
                          allSections.push(...res.data.data);
                        }

                        const uniqueSections = Array.from(
                          new Map(allSections.map((section) => [section.id, section])).values()
                        );
                        setSections(uniqueSections);
                      }}
                    />
                    <span>{dep.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="hd-section-box">
              <div className="hd-section-title">Select Sections</div>
              <div className="hd-section-list">
                {sections.length === 0 ? (
                  <div className="hd-empty">Please select a department first</div>
                ) : (
                  sections.map((sec) => (
                    <label key={sec.id} className="hd-section-item">
                      <input
                        type="checkbox"
                        checked={hdForm.sectionIds.includes(sec.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setHdForm({ ...hdForm, sectionIds: [...hdForm.sectionIds, sec.id] });
                          } else {
                            setHdForm({
                              ...hdForm,
                              sectionIds: hdForm.sectionIds.filter((id) => id !== sec.id),
                            });
                          }
                        }}
                      />
                      <span>{sec.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <textarea
              placeholder="Enter Caution"
              value={hdForm.caution}
              onChange={(e) => setHdForm({ ...hdForm, caution: e.target.value })}
            />

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
              <button
                onClick={() => {
                  setShowHDModal(false);
                  setSelectedCAPA(null);
                  setHdForm({ divisionId: "", departmentIds: [], sectionIds: [], caution: "" });
                }}
              >
                Cancel
              </button>
              <button onClick={assignHorizontalDeployment}>Assign</button>
            </div>
          </div>
        </div>
      )}

      {/* ============ RESPOND MODAL (Department side) ============ */}
      {showRespondModal && respondingHD && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>Department Response</h3>
              <button
                onClick={() => {
                  setShowRespondModal(false);
                  setRespondingHD(null);
                }}
                style={{ border: "none", background: "transparent", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 12, color: "#6B7280", marginTop: 4 }}>
              {respondingHD.department?.name} / {respondingHD.section?.name || "-"}
            </p>

            <div className="capa-field" style={{ marginTop: 12 }}>
              <label>Response Status</label>
              <select
                value={respondForm.responseStatus}
                onChange={(e) =>
                  setRespondForm({ ...respondForm, responseStatus: e.target.value })
                }
              >
                <option value="ACCEPTED">Accepted</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="capa-field">
              <label>Action Taken</label>
              <textarea
                rows={3}
                value={respondForm.actionTaken}
                onChange={(e) => setRespondForm({ ...respondForm, actionTaken: e.target.value })}
                placeholder="Describe the action taken..."
              />
            </div>

            <div className="capa-field">
              <label>Remark</label>
              <textarea
                rows={2}
                value={respondForm.responseRemark}
                onChange={(e) => setRespondForm({ ...respondForm, responseRemark: e.target.value })}
                placeholder={
                  respondForm.responseStatus === "REJECTED"
                    ? "Reason for rejection (required)"
                    : "Optional remark"
                }
              />
            </div>

            {respondForm.responseStatus === "COMPLETED" && (
              <div className="capa-field">
                <label>Completion Date</label>
                <input
                  type="date"
                  value={respondForm.completionDate}
                  onChange={(e) =>
                    setRespondForm({ ...respondForm, completionDate: e.target.value })
                  }
                />
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
              <button
                onClick={() => {
                  setShowRespondModal(false);
                  setRespondingHD(null);
                }}
              >
                Cancel
              </button>
              <button onClick={submitRespond} disabled={respondSubmitting}>
                {respondSubmitting ? "Submitting..." : "Submit Response"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ APPROVE MODAL (Admin side) ============ */}
      {showApproveModal && approvingHD && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>Review Department Response</h3>
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setApprovingHD(null);
                }}
                style={{ border: "none", background: "transparent", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 12, color: "#6B7280", marginTop: 4 }}>
              {approvingHD.department?.name} / {approvingHD.section?.name || "-"}
            </p>

            <div style={{ fontSize: 13, marginTop: 12 }}>
              <div style={{ color: "#6B7280", fontSize: 11 }}>Action Taken</div>
              <div>{approvingHD.actionTaken || "-"}</div>
            </div>

            <div style={{ fontSize: 13, marginTop: 8 }}>
              <div style={{ color: "#6B7280", fontSize: 11 }}>Remark</div>
              <div>{approvingHD.responseRemark || "-"}</div>
            </div>

            <div className="capa-field" style={{ marginTop: 12 }}>
              <label>Approval Decision</label>
              <select
                value={approveForm.approvalStatus}
                onChange={(e) =>
                  setApproveForm({ ...approveForm, approvalStatus: e.target.value })
                }
              >
                <option value="APPROVED">Approve</option>
                <option value="REJECTED">Reject</option>
              </select>
            </div>

            <div className="capa-field">
              <label>Admin Remark</label>
              <textarea
                rows={3}
                value={approveForm.adminRemark}
                onChange={(e) => setApproveForm({ ...approveForm, adminRemark: e.target.value })}
                placeholder={
                  approveForm.approvalStatus === "REJECTED"
                    ? "Reason for rejection (required)"
                    : "Optional remark"
                }
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setApprovingHD(null);
                }}
              >
                Cancel
              </button>
              <button onClick={submitApprove} disabled={approveSubmitting}>
                {approveSubmitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}

      {detailsCapa && (
        <AuditInspectionDetailsModal capa={detailsCapa} onClose={() => setDetailsCapa(null)} />
      )}
    </>
  );
}