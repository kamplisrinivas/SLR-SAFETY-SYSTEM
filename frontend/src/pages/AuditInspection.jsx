import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
} from "recharts";



import { useEffect, useState, useRef } from "react";
import API from "../api/api";
//import AIAssistant from "../components/AIAssistant";
import Select from "react-select";

import { AiOutlineFileAdd } from "react-icons/ai";

import { FiX, FiImage } from "react-icons/fi";
import "./Auditinspection.css";

/* =========================
   DESIGN SYSTEM CONSTANTS
   (kept for chart color usage — all layout styling now lives in CSS)
========================= */

const COLORS = ["#7F1D1D", "#1D4ED8", "#166534", "#B45309"];

const DIVISIONS = [
  "CPP","GENERAL SERVICES","IMD","RMS","SMS",
];

const SOURCE_OPTIONS = [
  "CFA",
  "Periodical Checklist",
  "CSC",
  "Customer Audit",
  "Line Walk",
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

const CAUSE_OPTIONS = [
  "Human Error",
  "Equipment Failure",
  "Process Deviation",
  "Poor Training",
  "Lack of Supervision",
  "Contact with Chemical",
  "Contact with flammable material",
  "Contact with foreign particles",
  "Contact with Hot Material",
  "Contact with moving object",
  "Contact with Sharp Edge",
  "Electrical Flash/Shock",
  "Exposure to Gas / Chemical/Dust/ Fumes",
  "Fall from Height",
  "Fall of Material",
  "Fall of Object",
  "Hit by Object",
  "Piercing of material",
  "Slip, Trip & Fall",
  "Struck in between/Entanglement",
  "Structural Collapse/Failure",
  "Vehicle Incident",
  "Material Handling",
  "Insect Bite",
  "Fire & Explosion",
  "Exposure with High pressure water/ Steam/ Gas/ etc.",
  "Exposure to Noise/Vibration/Temperature/ Radiation",
  "Manual Handling",
  "Musculoskeletal Disorder",
  "Other",
];

const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
console.log("Logged In User:", loggedInUser);

/* =========================
   STAT CARD
========================= */

function StatCard({ label, value, variant }) {
  return (
    <div className={`kpi-card kpi-${variant}`}>
      <span className="kpi-label">
        {label}
      </span>

      <span className="kpi-value">
        {value || 0}
      </span>
    </div>
  );
}

/* =========================
   FORM FIELD HELPERS
========================= */

function FieldLabel({ icon, children, required }) {
  return (
    <label className="field-label">
      {icon && <span className="field-label-icon">{icon}</span>}
      {children}
      {required && <span className="field-required">*</span>}
    </label>
  );
}

function SectionLabel({ children }) {
  return <p className="section-label">{children}</p>;
}

function Divider() {
  return <hr className="divider" />;
}

/* =========================
   MODAL
========================= */

function AuditModal({
  form,
  setForm,
  onChange,
  onImageChange,
  onSubmit,
  onClose,
  departments = [],
  sections = [],
  filteredEmployees = [],
}) {
  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-card">
        {/* HEADER */}
        <div className="modal-header">
          <div className="modal-icon">
            <AiOutlineFileAdd />
          </div>
          <div>
            <h3 className="modal-title">Add Observation Record</h3>
            <p className="modal-subtitle">
              Fill in all required fields to log a new audit record
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="modal-body">
          {/* SECTION: Observation Details */}
          <div>
            <SectionLabel>Observation Details</SectionLabel>

            <div className="form-grid">
              {/* Date */}
              <div>
                <FieldLabel required>Date</FieldLabel>
                <input
                  type="date"
                  name="date"
                  value={form.date || ""}
                  onChange={onChange}
                  className="field-input"
                />
              </div>

              {/* Division */}
              <div>
                <FieldLabel>Division</FieldLabel>
                <Select
                  placeholder="Search Division..."
                  isSearchable
                  options={DIVISIONS.map((d) => ({
                    value: d,
                    label: d,
                  }))}
                  value={
                    form.division
                      ? { value: form.division, label: form.division }
                      : null
                  }
                  onChange={(selected) =>
                    setForm((prev) => ({
                      ...prev,
                      division: selected?.value || "",
                    }))
                  }
                />
              </div>

              {/* Department */}
              <div>
                <FieldLabel required>Department</FieldLabel>

                <Select
                  placeholder="Search Department..."
                  isSearchable
                  options={
                    Array.isArray(departments)
                      ? departments.map((dept) => ({
                          value: dept.id,
                          label: dept.name,
                        }))
                      : []
                  }
                  value={
                    departments
                      .map((dept) => ({
                        value: dept.id,
                        label: dept.name,
                      }))
                      .find(
                        (option) =>
                          String(option.value) === String(form.departmentId)
                      ) || null
                  }
                  onChange={(selected) =>
                    onChange({
                      target: {
                        name: "departmentId",
                        value: selected?.value || "",
                      },
                    })
                  }
                />
              </div>

              {/* Section */}
              <div>
                <FieldLabel>Section</FieldLabel>

                <Select
                  placeholder="Search Section..."
                  isSearchable
                  options={
                    Array.isArray(sections)
                      ? sections.map((section) => ({
                          value: section.id,
                          label: section.name,
                        }))
                      : []
                  }
                  value={
                    sections
                      .map((section) => ({
                        value: section.id,
                        label: section.name,
                      }))
                      .find(
                        (option) =>
                          String(option.value) === String(form.sectionId)
                      ) || null
                  }
                  onChange={(selected) =>
                    onChange({
                      target: {
                        name: "sectionId",
                        value: selected?.value || "",
                      },
                    })
                  }
                />
              </div>

              {/* Observation */}
              <div className="field-full">
                <FieldLabel required>Observation</FieldLabel>
                <textarea
                  name="observation"
                  value={form.observation || ""}
                  onChange={onChange}
                  rows={3}
                  placeholder="Describe what was observed..."
                  className="field-textarea"
                />
              </div>

              {/* Severity/Priority */}
              <div>
                <FieldLabel required>Severity</FieldLabel>
                <select
                  name="priority"
                  value={form.priority || ""}
                  onChange={onChange}
                  className="field-select"
                >
                  <option value="">Select Severity</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {/* Type of Observation */}
              <div>
                <FieldLabel>Type of Observation</FieldLabel>

                <select
                  name="condition"
                  value={form.condition || ""}
                  onChange={onChange}
                  className="field-select"
                >
                  <option value="">Select Type of Observation</option>
                  <option value="Unsafe Act">Unsafe Act</option>
                  <option value="Unsafe Condition">Unsafe Condition</option>
                </select>
              </div>

              {/* Immediate Causes */}
              <div>
                <FieldLabel>Event Mechanism</FieldLabel>

                <Select
                  placeholder="Search Causes..."
                  isSearchable
                  options={CAUSE_OPTIONS.map((c) => ({
                    value: c,
                    label: c,
                  }))}
                  value={
                    form.immediateCauses
                      ? {
                          value: form.immediateCauses,
                          label: form.immediateCauses,
                        }
                      : null
                  }
                  onChange={(selected) =>
                    setForm((prev) => ({
                      ...prev,
                      immediateCauses: selected?.value || "",
                      otherImmediateCause:
                        selected?.value !== "Other"
                          ? ""
                          : prev.otherImmediateCause,
                    }))
                  }
                />

                {/* SHOW ONLY WHEN OTHER IS SELECTED */}
                {form.immediateCauses === "Other" && (
                  <div className="field-mt">
                    <FieldLabel>Specify Other Cause</FieldLabel>

                    <input
                      type="text"
                      name="otherImmediateCause"
                      value={form.otherImmediateCause || ""}
                      onChange={onChange}
                      placeholder="Enter actual cause"
                      className="field-input"
                    />
                  </div>
                )}
              </div>

              {/* Corrective Action */}
              <div className="field-full">
                <FieldLabel required>Corrective Action</FieldLabel>
                <textarea
                  name="correctiveAction"
                  value={form.correctiveAction || ""}
                  onChange={onChange}
                  rows={3}
                  placeholder="Describe corrective actions..."
                  className="field-textarea"
                />
              </div>

              {/* Responsible Person */}
              <div>
                <FieldLabel required>Responsible Person</FieldLabel>

                <Select
                  placeholder="Select Responsible Person"
                  options={filteredEmployees.map((emp) => ({
                    value: emp.name,
                    label: `${emp.name} (${emp.employeeId})`,
                  }))}
                  value={
                    form.responsiblePerson
                      ? {
                          value: form.responsiblePerson,
                          label: form.responsiblePerson,
                        }
                      : null
                  }
                  onChange={(selected) =>
                    setForm((prev) => ({
                      ...prev,
                      responsiblePerson: selected?.value || "",
                    }))
                  }
                />
              </div>

              {/* Target Date */}
              <div>
                <FieldLabel>Target Date</FieldLabel>
                <input
                  type="date"
                  name="targetDate"
                  value={form.targetDate || ""}
                  onChange={onChange}
                  className="field-input"
                />
              </div>

              {/* Image Upload */}
              <div className="field-full">
                <FieldLabel>Photos</FieldLabel>

                <div className="upload-box">

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={onImageChange}
                  className="upload-input"
                />

                <p className="upload-hint">
                  Click to select one or more images
                </p>

                {/* Selected Images */}
                {form.photos?.length > 0 && (
                  <div className="selected-images">

                    {form.photos.map((file, index) => (
                      <div className="selected-image" key={`${file.name}-${index}`}>

                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                        />

                        <button
                          type="button"
                          className="remove-image-btn"
                          onClick={() => {
                            setForm((prev) => ({
                              ...prev,
                              photos: prev.photos.filter(
                                (_, i) => i !== index
                              ),
                            }));
                          }}
                          title="Remove image"
                        >
                          <FiX size={14} />
                        </button>

                        <div className="image-name">
                          {file.name}
                        </div>

                      </div>
                    ))}

                  </div>
                )}

              </div>
              </div>

              {/* Source */}
              <div className="field-full">
                <FieldLabel>Mode of Observation</FieldLabel>

                <select
                  name="source"
                  value={form.source || ""}
                  onChange={onChange}
                  className="field-select"
                >
                  <option value="">Select Source</option>

                  {SOURCE_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {form.source === "Other" && (
                <div className="field-full">
                  <FieldLabel>Specify Other Source</FieldLabel>
                  <input
                    type="text"
                    name="otherSource"
                    value={form.otherSource || ""}
                    onChange={onChange}
                    placeholder="Enter source name"
                    className="field-input"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-save" onClick={onSubmit}>
            Save record
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================
   MAIN COMPONENT
========================= */

const EMPTY_FORM = {
  date: "",
  division: "",
  departmentId: "",
  sectionId: "",
  observation: "",
  correctiveAction: "",
  responsiblePerson: "",
  remark: "",
  targetDate: "",
  priority: "",
  //status: "",
  condition: "",
  immediateCauses: "",
  source: "",
  otherSource: "",
  photos: [],
  otherImmediateCause: "",
};

const monthlyTrend = [
  { month: "Mar", value: 18 },
  { month: "Apr", value: 24 },
  { month: "May", value: 15 },
  { month: "Jun", value: 31 },
  { month: "Jul", value: 27 },
];
export default function AuditInspection() {
  const [data, setData] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [deptData, setDeptData] = useState([]);
  const [divData, setDivData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [sections, setSections] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const fileInputRef = useRef(null);
  const [employees, setEmployees] = useState([]);

  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [remark, setRemark] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [completionTargetDate, setCompletionTargetDate] = useState("");
  const [completionPhotos, setCompletionPhotos] = useState([]);
  const [adminRemark, setAdminRemark] = useState("");

  const [divisionFilter, setDivisionFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [searchText, setSearchText] = useState("");
  
  const getToday = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getFirstDayOfMonth = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}-01`;
};

const [fromDate, setFromDate] = useState(getFirstDayOfMonth);
const [toDate, setToDate] = useState(getToday);
  //console.log("FORM =", form);
  //console.log("DEPARTMENTS =", departments);

  const [summary, setSummary] = useState({
    total: 0,
    open: 0,
    closed: 0,
    overdue: 0,
  });

  /* ---------- LOAD DATA ---------- */

  const loadData = async () => {
    try {
      const res = await API.get("/audit-inspection");
      const list = res?.data?.data || [];

      setData(list);

      let open = 0, closed = 0, overdue = 0;
      const deptMap = {};
      const divMap = {};
      const monthMap = {};

      list.forEach((item) => {
        if (item.status === "Open") open++;
        if (item.status === "Closed") closed++;

        if (item.date) {
          const date = new Date(item.date);

          const month = date.toLocaleString("default", {
            month: "short",
          });

          monthMap[month] = (monthMap[month] || 0) + 1;
        }

        if (
          item.targetDate &&
          new Date(item.targetDate) < new Date()
        ) {
          overdue++;
        }

        const deptName = item.department?.name || "Unknown";

        deptMap[deptName] =
          (deptMap[deptName] || 0) + 1;

        divMap[item.division] =
          (divMap[item.division] || 0) + 1;
      });

      setSummary({ total: list.length, open, closed, overdue });

      setDeptData(Object.keys(deptMap).map((k) => ({ name: k, value: deptMap[k] })));
      setDivData(Object.keys(divMap).map((k) => ({ name: k, value: divMap[k] })));

      const lastFiveMonths = Object.entries(monthMap)
  .map(([month, value]) => ({ month, value }))
  .slice(-5);

setMonthlyTrend(lastFiveMonths);

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadData();
    loadDepartments();
    loadSections();
    loadEmployees();
  }, []);

  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      await API.post("/audit-inspection/import", formData);

      alert("Excel imported successfully.");

      loadData();

    } catch (err) {
      console.log(err);
      alert("Import failed.");
    }
  };

  const handleUpdate = async () => {
    try {
      const formData = new FormData();

      formData.append("remark", remark);
      formData.append("completionStatus", newStatus);
      formData.append("completionTargetDate", completionTargetDate);

      completionPhotos.forEach((file) => {
        formData.append("completionPhotos", file);
      });

      await API.put(
        `/audit-inspection/${selectedAudit.id}/status`,
        formData
      );

      setShowUpdateModal(false);
      loadData();

    } catch (err) {
      console.log(err);
    }
  };

  const approveAudit = async (id) => {
    await API.put(`/audit-inspection/${id}/approve`);
    loadData();
  };

  const rejectAudit = async (id) => {
    const adminRemark = prompt("Enter rejection remark");

    if (!adminRemark) return;

    await API.put(`/audit-inspection/${id}/reject`, {
      adminRemark,
    });

    loadData();
  };

  const filteredEmployees = employees.filter((emp) => {
    const departmentMatch =
      !form.department || emp.department === form.department;

    return departmentMatch;
  });

  const loadEmployees = async () => {
    try {
      const res = await API.get("/employees");

      console.log("EMPLOYEES API =", res.data);
      console.log("EMPLOYEE LIST =", res.data.data);

      setEmployees(res.data.data || []);
    } catch (error) {
      console.error("EMPLOYEE ERROR =", error);
    }
  };

  const loadDepartments = async () => {
    try {
      const res = await API.get("/departments");

      console.log("Departments Response =", res.data);

      setDepartments(res.data.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const loadSections = async () => {
    try {
      const res = await API.get("/sections");

      console.log("FULL RESPONSE =", res);
      console.log("DATA =", res.data);

      setSections(res.data.data || res.data || []);
    } catch (error) {
      console.error(error);
    }
  };
  /* ---------- FORM HANDLERS ---------- */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (key !== "photos" && form[key] != null) {
          formData.append(key, form[key]);
        }
      });

      if (form.photos?.length > 0) {
        form.photos.forEach((file) => {
          formData.append("photos", file);
        });
      }

      // debug (optional)
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
      }

      await API.post("/audit-inspection", formData);

      setShowForm(false);
      setForm(EMPTY_FORM);
      loadData();
    } catch (err) {
      console.log(err);
    }
  };

  const handleClose = () => {
    setShowForm(false);
    setForm(EMPTY_FORM);
  };

  const handleSelectChange = (name, value) => {
    onChange({
      target: {
        name,
        value,
      },
    });
  };

  const handleImageChange = (e) => {
  const files = Array.from(e.target.files || []);

  if (!files.length) return;

  setForm((prev) => ({
    ...prev,
    photos: [...(prev.photos || []), ...files],
  }));

  // Allow selecting the same file again
  e.target.value = "";
};

  /* ---------- UI ---------- */
  console.log("DEPARTMENTS =", departments);
  console.log("SECTIONS =", sections);

  const filteredData = data.filter((item) => {
    const divisionMatch =
      !divisionFilter || item.division === divisionFilter;

    const departmentMatch =
      !departmentFilter ||
      item.department?.name === departmentFilter;

    const statusMatch =
      !statusFilter || item.status === statusFilter;

    const priorityMatch =
      !priorityFilter || item.priority === priorityFilter;

    const searchMatch =
      !searchText ||
      item.observation
        ?.toLowerCase()
        .includes(searchText.toLowerCase());

    const itemDate = item.date
      ? new Date(item.date).toISOString().split("T")[0]
      : "";

    const fromDateMatch =
      !fromDate || itemDate >= fromDate;

    const toDateMatch =
      !toDate || itemDate <= toDate;

    const getCurrentMonthRange = () => {
  const today = new Date();

  const firstDay = new Date(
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

  return {
    from: formatDate(firstDay),
    to: formatDate(today),
  };
};

const defaultDateRange = getCurrentMonthRange();
    

    return (
      divisionMatch &&
      departmentMatch &&
      statusMatch &&
      priorityMatch &&
      searchMatch &&
      fromDateMatch &&
      toDateMatch
    );
  });
  return (
    <div className="audit-page">

      {/* KPI */}
      <div className="kpi-grid">
        <StatCard label="Total" value={summary.total} variant="total" />
        <StatCard label="Open" value={summary.open} variant="open" />
        <StatCard label="Closed" value={summary.closed} variant="closed" />
        <StatCard label="Overdue" value={summary.overdue} variant="overdue" />
      </div>

      {/* TOOLBAR */}
      <div className="audit-toolbar">
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Add Audit
        </button>

        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          ref={fileInputRef}
          className="hidden-input"
          onChange={handleExcelUpload}
        />

        <button
          className="btn btn-import"
          onClick={() => fileInputRef.current.click()}
        >
          Import Excel
        </button>
      </div>

      {/* CHARTS */}
      
{/* =========================================================
    CHARTS
========================================================= */}

<div className="charts-grid">

  {/* Department Wise */}
  <div className="chart-card">
    <h3 className="chart-title">
      Department Wise
    </h3>

    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={deptData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="45%"
          outerRadius={78}
          innerRadius={38}
          paddingAngle={3}
          label
        >
          {deptData.map((_, i) => (
            <Cell
              key={i}
              fill={COLORS[i % COLORS.length]}
            />
          ))}
        </Pie>

        <Tooltip />

        <Legend
          verticalAlign="bottom"
          height={32}
        />
      </PieChart>
    </ResponsiveContainer>
  </div>


  {/* Division Wise */}
  <div className="chart-card">
    <h3 className="chart-title">
      Division Wise
    </h3>

    <ResponsiveContainer width="100%" height={250}>
      <BarChart
        data={divData}
        margin={{
          top: 10,
          right: 10,
          left: -15,
          bottom: 5,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#eef0f2"
        />

        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
        />

        <YAxis
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />

        <Tooltip />

        <Bar
          dataKey="value"
          fill="#7F1D1D"
          radius={[7, 7, 0, 0]}
          barSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>


  {/* Monthly Trend */}
  <div className="chart-card">
    <h3 className="chart-title">
      Monthly Trend
    </h3>

    <ResponsiveContainer width="100%" height={250}>
      <LineChart
        data={monthlyTrend}
        margin={{
          top: 10,
          right: 10,
          left: -15,
          bottom: 5,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#eef0f2"
        />

        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
        />

        <YAxis
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />

        <Tooltip />

        <Line
          type="monotone"
          dataKey="value"
          stroke="#7F1D1D"
          strokeWidth={3}
          dot={{
            r: 4,
            fill: "#7F1D1D",
            stroke: "#fff",
            strokeWidth: 2,
          }}
          activeDot={{
            r: 6,
            fill: "#953E2A",
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>

</div>



      {/* TABLE */}
      <div className="table-card">

        <div className="filters-bar">
          <select
            className="filter-select"
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
          >
            <option value="">All Divisions</option>

            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="">All Departments</option>

            {departments.map((dept) => (
              <option key={dept.id} value={dept.name}>
                {dept.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Closed">Closed</option>
          </select>

          {/* <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select> */}

          <input
            type="text"
            className="filter-input filter-search"
            placeholder="Search Observation..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <div className="filter-field">
            <label>From Date</label>

            <input
              type="date"
              className="filter-date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>To Date</label>

            <input
              type="date"
              className="filter-date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <button
            className="btn-clear"
            onClick={() => {
              setDivisionFilter("");
              setDepartmentFilter("");
              setStatusFilter("");
              //setPriorityFilter("");
              setSearchText("");
              setFromDate(defaultDateRange.from);
              setToDate(defaultDateRange.to);
            }}
          >
            Clear
          </button>
        </div>

        <h3 className="table-card-title">Audit Records</h3>

        <div className="table-scroll">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Division</th>
                <th>Department</th>
                <th>Section</th>
                <th>Observation</th>
                <th>Corrective Action</th>
                <th>Evidence</th>
                <th>Responsible</th>
                <th>Status</th>
                <th>User Action</th>
                <th>Completion Evidence</th>
                <th>Admin Remark</th>
                <th>Approval</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((r) => (
                <tr key={r.id}>

                  <td>{new Date(r.date).toLocaleDateString("en-CA")}</td>

                  <td>{r.division}</td>

                  <td>{r.department?.name || "-"}</td>

                  <td>{r.section?.name || "-"}</td>

                  <td>{r.observation}</td>

                  <td>{r.correctiveAction}</td>

                  <td className="cell-center">
  {r.photos && r.photos.length > 0 ? (
    <button
      type="button"
      className="icon-btn"
      title="View Evidence"
      onClick={() => {
        const img =
          "http://192.168.1.19:5000" + r.photos[0].url;

        window.open(img, "_blank", "noopener,noreferrer");
      }}
    >
      <FiImage size={18} />
    </button>
  ) : (
    <span>-</span>
  )}
</td>

                  <td>{r.responsiblePerson}</td>

                  <td>
                    <span
                      className={`badge ${
                        r.status === "Completed"
                          ? "badge-completed"
                          : "badge-open"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>

                  {/* User Remark */}
                  <td>
                    {r.remark || "-"}
                  </td>

                  <td className="cell-center">
  {r.completionPhotos && r.completionPhotos.length > 0 ? (
    <button
      type="button"
      className="icon-btn"
      title="View Completion Evidence"
      onClick={() => {
        const img =
          "http://192.168.1.19:5000" +
          r.completionPhotos[0].url;

        window.open(img, "_blank", "noopener,noreferrer");
      }}
    >
      <FiImage size={18} />
    </button>
  ) : (
    <span>-</span>
  )}
</td>

                  {/* Admin Remark */}
                  <td>
                    {r.adminRemark || "-"}
                  </td>

                  {/* Approval */}
                  <td>
                    <span
                      className={`badge ${
                        r.approvalStatus === "VERIFIED"
                          ? "badge-verified"
                          : r.approvalStatus === "REJECTED"
                          ? "badge-rejected"
                          : "badge-pending"
                      }`}
                    >
                      {r.approvalStatus}
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="row-actions">
                      {/* Update */}
                      {(
                        loggedInUser.name === r.responsiblePerson) &&
                        r.approvalStatus !== "VERIFIED" && (
                          <button
                            className="action-btn action-update"
                            onClick={() => {
                              setSelectedAudit(r);
                              setRemark(r.remark || "");
                              setNewStatus(r.status);
                              setCompletionTargetDate(
                                r.completionTargetDate
                                  ? r.completionTargetDate.substring(0, 10)
                                  : ""
                              );
                              setShowUpdateModal(true);
                            }}
                          >
                            Update
                          </button>
                        )}

                      {/* Admin Approve Reject */}
                      {loggedInUser.role === "ADMIN" &&
                        r.approvalStatus === "PENDING" && (
                          <>
                            <button
                              className="action-btn action-approve"
                              onClick={() => approveAudit(r.id)}
                            >
                              VERIFIED
                            </button>

                            <button
                              className="action-btn action-reject"
                              onClick={() => rejectAudit(r.id)}
                            >
                              Reject
                            </button>
                          </>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI */}
     {/* // <AIAssistant /> */}

      {showUpdateModal && (
        <div className="modal-overlay">
          <div className="modal-card modal-sm">
            <div className="modal-header">
              <div className="modal-icon">
                <AiOutlineFileAdd />
              </div>
              <div>
                <h3 className="modal-title">Update Audit</h3>
              </div>
            </div>

            <div className="modal-body">
              <div className="field-full">
                <label className="field-label">Remark</label>

                <textarea
                  className="field-textarea"
                  rows={4}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                />
              </div>

              <div className="field-full">
                <label className="field-label">Completion Target Date</label>

                <input
                  type="date"
                  className="field-input"
                  value={completionTargetDate}
                  onChange={(e) => setCompletionTargetDate(e.target.value)}
                />
              </div>

              <div className="field-full">
                <label className="field-label">Status</label>

                <select
                  className="field-select"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="Open">Open</option>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="field-full">
                <label className="field-label">Completion Evidence</label>

                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="upload-input"
                  onChange={(e) =>
                    setCompletionPhotos(Array.from(e.target.files))
                  }
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-cancel"
                onClick={() => setShowUpdateModal(false)}
              >
                Cancel
              </button>

              <button className="btn-save" onClick={handleUpdate}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL */}
      {showForm && (
        <AuditModal
          form={form}
          setForm={setForm}
          onChange={handleChange}
          onImageChange={handleImageChange}
          onSubmit={handleSubmit}
          onClose={handleClose}
          departments={departments}
          sections={sections}
          filteredEmployees={filteredEmployees}
        />
      )}
    </div>
  );
}