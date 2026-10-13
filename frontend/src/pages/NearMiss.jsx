import { useState, useEffect, useMemo } from "react";
import API from "../api/api";
import {
  FileText,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Download,
} from "lucide-react";

import * as XLSX from "xlsx";
import Nmf from "./Nmf";
import "./NearMiss.css";
import RespondModal from "./RespondModal";

/* ============================= */
/* CONSTANTS */
/* ============================= */

const PAGE_SIZE = 8;

const SEVERITY_COLORS = { LOW: "#16a34a", HIGH: "#dc2626" };

const STATUS_STYLE = {
  PENDING: "status-review",
  OPEN: "status-review",
  IN_PROGRESS: "status-review",
  RESOLVED: "status-safe",
  CLOSED: "status-safe",
  REJECTED: "status-critical",
};

const REPORT_TYPE_LABEL = {
  NEAR_MISS: "Near Miss",
  UNSAFE_ACT: "Unsafe Act",
  UNSAFE_CONDITION: "Unsafe Condition",
};

const today = new Date();

const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

const firstDayOfMonth = new Date(
  today.getFullYear(),
  today.getMonth(),
  1
);

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EMPTY_FILTERS = {
  reportType: "",
  severity: "",
  status: "",
  departmentId: "",
  dateFrom: formatDate(firstDayOfMonth),
  dateTo: formatDate(tomorrow),
  search: "",
};


/* ============================= */
/* HELPERS */
/* ============================= */

const fmtDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date)) return "—";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const monthKey = (d) => {
  const date = new Date(d);
  if (isNaN(date)) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const last6Months = () => {
  const out = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-IN", { month: "short" }),
    });
  }
  return out;
};

/* ============================= */
/* DONUT CHART (pure CSS, no deps) */
/* ============================= */

function DonutChart({ data, total }) {
  let cumulative = 0;
  const stops = data
    .filter((d) => d.value > 0)
    .map((d) => {
      const start = (cumulative / total) * 360;
      cumulative += d.value;
      const end = (cumulative / total) * 360;
      return `${d.color} ${start}deg ${end}deg`;
    });

  const bg = total > 0 ? `conic-gradient(${stops.join(", ")})` : "#e2e8f0";

  return (
    <div className="nm-donut-row">
      <div className="nm-donut-wrap">
        <div className="nm-donut" style={{ background: bg }} />
        <div className="nm-donut-hole">
          <strong>{total}</strong>
          <span>Total</span>
        </div>
      </div>

      <div className="nm-donut-legend">
        {data.map((d) => (
          <div className="nm-legend-row" key={d.label}>
            <span className="nm-legend-dot" style={{ background: d.color }} />
            <span className="nm-legend-label">{d.label}</span>
            <span className="nm-legend-value">{d.value}</span>
          </div>
        ))}
        {total === 0 && <span className="nm-legend-empty">No records in range</span>}
      </div>
    </div>
  );
}

/* ============================= */
/* STACKED BAR CHART (pure CSS, no deps) */
/* ============================= */

function TrendChart({ months, data }) {
  const max = Math.max(1, ...months.map((m) => (data[m.key]?.LOW || 0) + (data[m.key]?.HIGH || 0)));

  return (
    <div className="nm-bar-chart">
      {months.map((m) => {
        const low = data[m.key]?.LOW || 0;
        const high = data[m.key]?.HIGH || 0;
        const totalCount = low + high;

        return (
          <div className="nm-bar-col" key={m.key}>
            <span className="nm-bar-count">{totalCount || ""}</span>
            <div className="nm-bar-track">
              <div
                className="nm-bar-seg nm-bar-seg-high"
                style={{ height: `${(high / max) * 100}%` }}
                title={`${high} high`}
              />
              <div
                className="nm-bar-seg nm-bar-seg-low"
                style={{ height: `${(low / max) * 100}%` }}
                title={`${low} low`}
              />
            </div>
            <span className="nm-bar-label">{m.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ============================= */
/* MAIN DASHBOARD */
/* ============================= */

export default function NearMiss() {
  const [showForm, setShowForm] = useState(false);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);

  const [showRespondModal, setShowRespondModal] = useState(false);
  const [selectedNearMiss, setSelectedNearMiss] = useState(null);

  const loggedInUser = JSON.parse(localStorage.getItem("user"));

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0 });

  /* ============================= */
  /* LOAD LOOKUPS + STATS */
  /* ============================= */

  useEffect(() => {
    API.get("/departments").then((r) => setDepartments(r.data.data || []));
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await API.get("/near-miss/stats");
      setStats(res.data.data || { total: 0, pending: 0, resolved: 0 });
    } catch (err) {
      console.error(err);
    }
  };

  /* ============================= */
  /* LOAD RECORDS (client-side filter/paginate over a wide fetch) */
  /* ============================= */

  const loadRecords = async () => {
  setLoading(true);

  try {
    const res = await API.get("/near-miss", {
      params: { limit: 500 },
    });

    console.log("API Response:", res.data);

    const list = res.data?.data?.data || [];

    console.log("Records:", list);

    setRecords(Array.isArray(list) ? list : []);

  } catch (err) {
    console.error(err);
    setRecords([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadRecords();
  }, []);

  /* ============================= */
  /* FILTERING */
  /* ============================= */

  const filteredRecords = useMemo(() => {
  if (!Array.isArray(records)) return [];

  return records.filter((r) => {
      if (filters.reportType && r.reportType !== filters.reportType) return false;
      if (filters.severity && r.severity !== filters.severity) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.departmentId && String(r.departmentId ?? r.department?.id) !== filters.departmentId)
        return false;

      if (filters.dateFrom && new Date(r.eventDate) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo && new Date(r.eventDate) > new Date(filters.dateTo)) return false;

      if (filters.search) {
  const q = filters.search.toLowerCase().trim();

  const haystack = `
    ${r.hazardDetails || ""}
    ${r.causeDetails || ""}
    ${r.reportedBy?.name || ""}
  `.toLowerCase();

  if (!haystack.includes(q)) return false;
}

      return true;
    });
  }, [records, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const pagedRecords = filteredRecords.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateFilter = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };


  const exportToExcel = () => {
  if (!filteredRecords.length) {
    alert("No records available to export.");
    return;
  }

  const excelData = filteredRecords.map((r) => ({
    "Reported By": r.reportedBy?.name || "—",
    "Reporter Department":
      r.reportedBy?.department?.name ||
      r.department?.name ||
      departments.find(
        (d) => String(d.id) === String(r.departmentId)
      )?.name ||
      "—",
    "Event Date": r.eventDate
      ? fmtDate(r.eventDate)
      : "—",
    "Report Type":
      REPORT_TYPE_LABEL[r.reportType] || r.reportType || "—",
    Category:
      r.category === "WORKPLACE"
        ? "Workplace"
        : r.category === "PROCESS_NEAR"
        ? "Process"
        : r.category || "—",
    Severity: r.severity || "—",
    Department:
      r.department?.name ||
      departments.find(
        (d) => String(d.id) === String(r.departmentId)
      )?.name ||
      r.departmentId ||
      "—",
    "Hazard Details": r.hazardDetails || "—",
    "Cause Details": r.causeDetails || "—",
    "Incident Photo": r.incidentPhotos?.[0] || "—",
    "Corrective Action":
      r.capas?.[0]?.actionDescription || "—",
    "Corrective Photo": r.closurePhotos?.[0] || "—",
    Status: r.status || "PENDING",
    "Admin Review": r.capas?.[0]?.verificationNote || "—",
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  worksheet["!cols"] = [
    { wch: 22 },
    { wch: 22 },
    { wch: 16 },
    { wch: 20 },
    { wch: 18 },
    { wch: 12 },
    { wch: 22 },
    { wch: 45 },
    { wch: 40 },
    { wch: 35 },
    { wch: 40 },
    { wch: 35 },
    { wch: 18 },
    { wch: 35 },
  ];

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Near Miss Reports"
  );

  XLSX.writeFile(
    workbook,
    `Near_Miss_Reports_${formatDate(new Date())}.xlsx`
  );
};

  /* ============================= */
  /* CHART DATA */
  /* ============================= */

  const severityData = useMemo(() => {
    const low = filteredRecords.filter((r) => r.severity === "LOW").length;
    const high = filteredRecords.filter((r) => r.severity === "HIGH").length;
    return [
      { label: "Low Severity", value: low, color: SEVERITY_COLORS.LOW },
      { label: "High Severity", value: high, color: SEVERITY_COLORS.HIGH },
    ];
  }, [filteredRecords]);

  const months = useMemo(() => last6Months(), []);

  const trendData = useMemo(() => {
    const map = {};
    filteredRecords.forEach((r) => {
      const key = monthKey(r.eventDate || r.createdAt);
      if (!key) return;
      if (!map[key]) map[key] = { LOW: 0, HIGH: 0 };
      if (r.severity === "HIGH") map[key].HIGH += 1;
      else map[key].LOW += 1;
    });
    return map;
  }, [filteredRecords]);

  const departmentData = useMemo(() => {
  const colors = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
    "#84cc16",
    "#ec4899",
    "#f97316",
    "#6366f1",
  ];

  const counts = {};

  filteredRecords.forEach((r) => {
    const dept =
      r.department?.name ||
      departments.find((d) => d.id === r.departmentId)?.name ||
      "Unknown";

    counts[dept] = (counts[dept] || 0) + 1;
  });

  return Object.entries(counts).map(([label, value], index) => ({
    label,
    value,
    color: colors[index % colors.length],
  }));
}, [filteredRecords, departments]);

  /* ============================= */
  /* FORM MODAL HANDLERS */
  /* ============================= */

  const handleFormSuccess = () => {
    setShowForm(false);
    loadStats();
    loadRecords();
  };

  const handleFormCancel = () => setShowForm(false);

  const approveNearMiss = async (id) => {
  try {
    await API.patch(`/near-miss/${id}/review`, {
      approved: true,
      adminRemark: "Approved",
    });

    loadRecords();
    loadStats();
  } catch (err) {
    console.error(err);
  }
};

const rejectNearMiss = async (id) => {
  const remark = prompt("Enter rejection reason");

  if (!remark) return;

  try {
    await API.patch(`/near-miss/${id}/review`, {
      approved: false,
      adminRemark: remark,
    });

    loadRecords();
    loadStats();
  } catch (err) {
    console.error(err);
  }
};

  /* ============================= */

  return (
    <div className="nm-page">
      {/* HEADER */}
      <div className="nm-header">
        <div>
          <h1 className="nm-title">Near Miss Reporting</h1>
          <p className="nm-subtitle">Safety • Risk • Environment Intelligence</p>
        </div>

        <div className="nm-mini-status">
          <span>Safety Score : </span>
          <strong> 91%</strong>
        </div>

        <div className="nm-stats">
          <div className="nm-stat status-safe">
            <div>
              <span>Total</span>
              <strong>{stats.total}</strong>
            </div>
            <FileText size={18} />
          </div>

          <div className="nm-stat status-review">
            <div>
              <span>Pending</span>
              <strong>{stats.pending}</strong>
            </div>
            <Clock size={18} />
          </div>

          <div className="nm-stat status-safe">
            <div>
              <span>Resolved</span>
              <strong>{stats.resolved}</strong>
            </div>
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="nm-header-actions">
  <button
    type="button"
    className="nm-btn-secondary nm-export-btn"
    onClick={exportToExcel}
  >
    <Download size={18} />
    Export Excel
  </button>

  <button
    type="button"
    className="nm-btn-primary nm-add-btn"
    onClick={() => setShowForm(true)}
  >
    <Plus size={18} />
    Add Near Miss
  </button>
</div>
      </div>

      {/* CHARTS */}
      <div className="nm-chart-grid">

  {/* Severity */}
  <div className="nm-card nm-chart-card">
    <div className="nm-section-label">
      <span className="nm-section-icon">🥧</span>
      Severity Split
    </div>

    <DonutChart
      data={severityData}
      total={severityData.reduce((a, b) => a + b.value, 0)}
    />
  </div>

  {/* Department */}
  <div className="nm-card nm-chart-card">
    <div className="nm-section-label">
      <span className="nm-section-icon">🏢</span>
      Department-wise Reports
    </div>

    <DonutChart
      data={departmentData}
      total={departmentData.reduce((a, b) => a + b.value, 0)}
    />
  </div>

  {/* Trend */}
  <div className="nm-card nm-chart-card">
    <div className="nm-section-label">
      <span className="nm-section-icon">📊</span>
      6-Month Trend
    </div>

    <TrendChart months={months} data={trendData} />

    <div className="nm-donut-legend nm-trend-legend">
      <div className="nm-legend-row">
        <span
          className="nm-legend-dot"
          style={{ background: SEVERITY_COLORS.LOW }}
        />
        <span className="nm-legend-label">Low</span>
      </div>

      <div className="nm-legend-row">
        <span
          className="nm-legend-dot"
          style={{ background: SEVERITY_COLORS.HIGH }}
        />
        <span className="nm-legend-label">High</span>
      </div>
    </div>
  </div>

</div>

      {/* FILTERS */}
      <div className="nm-card nm-filter-card">
        <div className="nm-section-label">
          <span className="nm-section-icon">🔍</span>
          Filters
        </div>

        <div className="nm-filter-bar">
          <div className="nm-field nm-search-field">
            <label>Search</label>
            <div className="nm-search-input">
              <Search size={14} />
              <input
                type="text"
                placeholder="Search Name,hazard or cause..."
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>
          </div>

          <div className="nm-field">
            <label>Report Type</label>
            <select value={filters.reportType} onChange={(e) => updateFilter("reportType", e.target.value)}>
              <option value="">All</option>
              <option value="NEAR_MISS">Near Miss</option>
              <option value="UNSAFE_ACT">Unsafe Act</option>
              <option value="UNSAFE_CONDITION">Unsafe Condition</option>
            </select>
          </div>

          <div className="nm-field">
            <label>Severity</label>
            <select value={filters.severity} onChange={(e) => updateFilter("severity", e.target.value)}>
              <option value="">All</option>
              <option value="LOW">Low</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div className="nm-field">
            <label>Status</label>
            <select value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>

          <div className="nm-field">
            <label>Department</label>
            <select
              value={filters.departmentId}
              onChange={(e) => updateFilter("departmentId", e.target.value)}
            >
              <option value="">All</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="nm-field nm-date-field">
            <label>From</label>
            <input type="date" value={filters.dateFrom} onChange={(e) => updateFilter("dateFrom", e.target.value)} />
          </div>

          <div className="nm-field nm-date-field">
            <label>To</label>
            <input type="date" value={filters.dateTo} onChange={(e) => updateFilter("dateTo", e.target.value)} />
          </div>

          <button type="button" className="nm-btn-secondary nm-reset-btn" onClick={resetFilters}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="nm-card nm-table-card">
        <div className="nm-section-label">
          <span className="nm-section-icon">📄</span>
          Records ({filteredRecords.length})
        </div>

        <div className="nm-table-wrap">
          <table className="nm-table">
            <thead>
              <tr>
                <th>Reported By</th>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Severity</th>
              <th>Department</th>
              <th>Hazard</th>

              <th>Incident Photo</th>
              <th>Corrective Action</th>
              <th>Corrective Photo</th>

              <th>Status</th>
              <th>Action</th>
            </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="nm-table-msg">
                    Loading records...
                  </td>
                </tr>
              )}

              {!loading && pagedRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="nm-table-msg">
                    <div className="nm-empty-state">
                      <Inbox size={22} />
                      <span>No near miss records match these filters</span>
                    </div>
                  </td>
                </tr>
              )}

              {!loading &&
                pagedRecords.map((r) => (
                  <tr
  key={r.id || r._id}
  className={r.reportedById === loggedInUser?.id ? "my-reported-row" : ""}
>
                    <td>
  {r.reportedById === loggedInUser?.id ? (
    <span className="reported-by-you">
      👤 Reported by You
    </span>
  ) : (
    <div className="reported-by-info">
      <div className="reported-by-name">
        {r.reportedBy?.name || "—"}
      </div>

      <small className="reported-by-department">
        {r.reportedBy?.department?.name || "—"}
      </small>
    </div>
  )}
</td>
                    <td>{fmtDate(r.eventDate)}</td>
                    <td>{REPORT_TYPE_LABEL[r.reportType] || r.reportType || "—"}</td>
                    <td>{r.category === "WORKPLACE" ? "Workplace" : r.category === "PROCESS_NEAR" ? "Process" : r.category || "—"}</td>
                    <td>
                      <span className={`nm-badge ${r.severity === "HIGH" ? "nm-badge-high" : "nm-badge-low"}`}>
                        {r.severity || "—"}
                      </span>
                    </td>
                    <td>{r.department?.name || r.departmentId || "—"}</td>
                    <td className="nm-table-truncate">
                      {r.hazardDetails || "—"}
                    </td>

                    {/* Incident Photo */}
                    <td>
                      {r.incidentPhotos?.length ? (
                        <img
                          src={`http://192.168.1.19:5000/${r.incidentPhotos[0]}`}
                          alt="Incident"
                          className="nm-photo"
                          onClick={() =>
                            window.open(
                              `http://192.168.1.19:5000/${r.incidentPhotos[0]}`,
                              "_blank"
                            )
                          }
                        />
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      {r.capas?.length
                        ? r.capas[0].actionDescription
                        : "-"}
                    </td>

                    {/* Closure Photo */}
                    <td>
                      {r.closurePhotos?.length ? (
                        <img
                          src={`http://192.168.1.19:5000/${r.closurePhotos[0]}`}
                          alt="Closure"
                          className="nm-photo"
                          onClick={() =>
                            window.open(
                              `http://192.168.1.19:5000/${r.closurePhotos[0]}`,
                              "_blank"
                            )
                          }
                        />
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
  <span
    className={`status-pill ${
      STATUS_STYLE[r.status] || "status-review"
    }`}
  >
    {r.status || "PENDING"}
  </span>

  {r.capas?.[0]?.verificationNote && (
    <div
      style={{
        marginTop: "6px",
        fontSize: "12px",
        color: "#dc2626",
        fontWeight: 500,
      }}
    >
      <strong>Admin Review:</strong><br />
      {r.capas[0].verificationNote}
    </div>
  )}
</td>

                    <td>
  {/* ADMIN / SAFETY ADMIN */}
  {(loggedInUser?.role === "ADMIN" ||
    loggedInUser?.role === "SAFETY_ADMIN") &&
    r.status === "UNDER_REVIEW" && (
      <>
        <button
          className="approve-btn"
          onClick={() => approveNearMiss(r.id)}
        >
          Approve
        </button>

        <button
          className="reject-btn"
          onClick={() => rejectNearMiss(r.id)}
        >
          Reject
        </button>
      </>
    )}

  {/* EMPLOYEE / REPORTER / MANAGEMENT */}
  {/* RESPOND - Only concerned department users can respond */}
{["EMPLOYEE", "REPORTER", "MANAGEMENT"].includes(loggedInUser?.role) &&
  r.reportedById !== loggedInUser?.id &&
  r.status !== "CLOSED" &&
  r.status !== "UNDER_REVIEW" && (
    <button
      className="nm-btn-primary"
      onClick={() => {
        setSelectedNearMiss(r);
        setShowRespondModal(true);
      }}
    >
      Respond
    </button>
)}
  {/* CLOSED */}
  {r.status === "CLOSED" && (
    <span style={{ color: "green", fontWeight: 600 }}>
      Closed
    </span>
  )}
</td>


                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="nm-pagination">
            <button
              type="button"
              className="nm-btn-secondary nm-page-btn"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={16} />
            </button>

            <span className="nm-page-info">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              className="nm-btn-secondary nm-page-btn"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* ADD NEAR MISS MODAL */}
      {showForm && <Nmf onSuccess={handleFormSuccess} onCancel={handleFormCancel} />}

      {showRespondModal && (
  <RespondModal
    nearMiss={selectedNearMiss}
    onClose={() => {
      setShowRespondModal(false);
      setSelectedNearMiss(null);
    }}
    onSuccess={() => {
      setShowRespondModal(false);
      setSelectedNearMiss(null);
      loadRecords();
      loadStats();
    }}
  />
)}
    </div>
  );
}