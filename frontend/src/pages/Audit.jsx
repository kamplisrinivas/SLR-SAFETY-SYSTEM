import { useEffect, useState } from "react";
import API from "../api/api";
import {
  ClipboardList, Plus, X, Building2, Tag,
  Calendar, AlertTriangle, Hash, FileText,
  CheckCircle2, Clock, Circle, RefreshCw,
} from "lucide-react";
import "./Audit.css";

const PRIORITY_CONFIG = {
  LOW:    { color: "#10b981", bg: "#d1fae5", label: "Low" },
  MEDIUM: { color: "#f59e0b", bg: "#fef3c7", label: "Medium" },
  HIGH:   { color: "#ef4444", bg: "#fee2e2", label: "High" },
};

const STATUS_CONFIG = {
  OPEN:        { color: "#2563eb", bg: "#eff6ff",  icon: <Circle size={11} />,       label: "Open" },
  IN_PROGRESS: { color: "#f59e0b", bg: "#fef3c7",  icon: <Clock size={11} />,        label: "In Progress" },
  CLOSED:      { color: "#10b981", bg: "#d1fae5",  icon: <CheckCircle2 size={11} />, label: "Closed" },
};

const EMPTY_FORM = {
  nearMissId: "", title: "", description: "",
  auditDate: "", targetDate: "", priority: "MEDIUM", department: "",
};

export default function Audit() {
  const [audits, setAudits]       = useState([]);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [showForm, setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [filterPriority, setFilterPriority] = useState("ALL");

  const fetchAudits = async () => {
    setLoading(true);
    try {
      const res = await API.get("/audits");
      setAudits(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAudits(); }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const createAudit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post("/audits", form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      fetchAudits();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create audit");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = audits.filter((a) => {
    const matchSearch =
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.department?.toLowerCase().includes(search.toLowerCase()) ||
      a.auditNumber?.toLowerCase().includes(search.toLowerCase());
    const matchPriority =
      filterPriority === "ALL" || a.priority === filterPriority;
    return matchSearch && matchPriority;
  });

  const counts = {
    total: audits.length,
    open: audits.filter((a) => a.status === "OPEN").length,
    inProgress: audits.filter((a) => a.status === "IN_PROGRESS").length,
    closed: audits.filter((a) => a.status === "CLOSED").length,
  };

  return (
    <div className="audit-page">

      {/* ── Page Header ── */}
      <div className="audit-header">
        <div className="audit-header-left">
          <div className="audit-header-icon">
            <ClipboardList size={22} />
          </div>
          <div>
            <h1 className="audit-title">Safety Audit Management</h1>
            <p className="audit-subtitle">Track, manage and review safety audits</p>
          </div>
        </div>
        <div className="audit-header-actions">
          <button
            className="audit-btn-secondary"
            onClick={fetchAudits}
            title="Refresh"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            className="audit-btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={15} />
            New Audit
          </button>
        </div>
      </div>
  
      {/* ── Stat Cards ── */}
      <div className="audit-stats">
        
        <div className="audit-stat-card">
          <div className="asc-label">Total Audits</div>
          <div className="asc-value">{counts.total}</div>
          <div className="asc-icon blue"><ClipboardList size={18} /></div>
        </div>
        <div className="audit-stat-card">
          <div className="asc-label">Open</div>
          <div className="asc-value blue">{counts.open}</div>
          <div className="asc-icon blue"><Circle size={18} /></div>
        </div>
        <div className="audit-stat-card">
          <div className="asc-label">In Progress</div>
          <div className="asc-value amber">{counts.inProgress}</div>
          <div className="asc-icon amber"><Clock size={18} /></div>
        </div>
        <div className="audit-stat-card">
          <div className="asc-label">Closed</div>
          <div className="asc-value green">{counts.closed}</div>
          <div className="asc-icon green"><CheckCircle2 size={18} /></div>
        </div>
      </div>

      {/* ── Create Form (slide-down) ── */}
      {showForm && (
        <form className="audit-form-card" onSubmit={createAudit}>
          <div className="audit-form-header">
            <div className="afc-title">
              <Plus size={15} /> Create New Audit
            </div>
            <button
              type="button"
              className="afc-close"
              onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
            >
              <X size={16} />
            </button>
          </div>

          <div className="audit-section-label">Identification</div>
          <div className="audit-grid-3">

            <div className="audit-field">
              <label><Hash size={12} /> Near Miss ID</label>
              <input
                name="nearMissId"
                placeholder="e.g. NM-0012"
                value={form.nearMissId}
                onChange={handleChange}
              />
            </div>

            <div className="audit-field">
              <label><FileText size={12} /> Audit Title</label>
              <input
                name="title"
                placeholder="Audit title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="audit-field">
              <label><Building2 size={12} /> Department</label>
              <input
                name="department"
                placeholder="e.g. Production"
                value={form.department}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="audit-section-label">Schedule & Priority</div>
          <div className="audit-grid-3">

            <div className="audit-field">
              <label><Calendar size={12} /> Audit Date</label>
              <input
                type="datetime-local"
                name="auditDate"
                value={form.auditDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="audit-field">
              <label><Calendar size={12} /> Target Date</label>
              <input
                type="datetime-local"
                name="targetDate"
                value={form.targetDate}
                onChange={handleChange}
              />
            </div>

            <div className="audit-field">
              <label><AlertTriangle size={12} /> Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

          </div>

          <div className="audit-section-label">Description</div>
          <div className="audit-field">
            <textarea
              name="description"
              placeholder="Describe the scope and objectives of this audit..."
              value={form.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="audit-form-actions">
            <button
              type="button"
              className="audit-btn-secondary"
              onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="audit-btn-primary"
              disabled={submitting}
            >
              {submitting
                ? <><span className="audit-spinner" /> Creating...</>
                : <><ClipboardList size={14} /> Create Audit</>
              }
            </button>
          </div>
        </form>
      )}

      {/* ── Audit Table ── */}
      <div className="audit-table-card">

        {/* Table toolbar */}
        <div className="audit-table-toolbar">
          <div className="att-left">
            <span className="att-title">Audit Records</span>
            <span className="att-count">{filtered.length} records</span>
          </div>
          <div className="att-right">
            <div className="audit-search-wrap">
              <input
                className="audit-search"
                placeholder="Search audits..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="audit-filter-select"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>

        <div className="audit-table-wrap">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Audit No.</th>
                <th>Title</th>
                <th>Department</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Audit Date</th>
                <th>Target Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="audit-table-empty">
                    <span className="audit-spinner dark" /> Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="audit-table-empty">
                    <ClipboardList size={28} />
                    <span>No audit records found</span>
                  </td>
                </tr>
              ) : (
                filtered.map((audit) => {
                  const pri = PRIORITY_CONFIG[audit.priority] || PRIORITY_CONFIG.MEDIUM;
                  const sta = STATUS_CONFIG[audit.status]    || STATUS_CONFIG.OPEN;
                  return (
                    <tr key={audit.id}>
                      <td>
                        <span className="audit-num">{audit.auditNumber}</span>
                      </td>
                      <td className="audit-td-title">{audit.title}</td>
                      <td>{audit.department}</td>
                      <td>
                        <span
                          className="audit-badge"
                          style={{ background: pri.bg, color: pri.color }}
                        >
                          {pri.label}
                        </span>
                      </td>
                      <td>
                        <span
                          className="audit-badge audit-badge-icon"
                          style={{ background: sta.bg, color: sta.color }}
                        >
                          {sta.icon} {sta.label}
                        </span>
                      </td>
                      <td className="audit-td-date">
                        {audit.auditDate
                          ? new Date(audit.auditDate).toLocaleDateString("en-GB", {
                              day: "2-digit", month: "short", year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="audit-td-date">
                        {audit.targetDate
                          ? new Date(audit.targetDate).toLocaleDateString("en-GB", {
                              day: "2-digit", month: "short", year: "numeric",
                            })
                          : "—"}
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