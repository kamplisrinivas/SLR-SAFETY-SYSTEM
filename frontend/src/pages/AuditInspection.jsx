import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

import { useEffect, useState, useRef } from "react";
import API from "../api/api";
import AIAssistant from "../components/AIAssistant";
import Select from "react-select";
import { FiX } from "react-icons/fi";
import { AiOutlineFileAdd } from "react-icons/ai";
import { FiImage } from "react-icons/fi";


/* =========================
   DESIGN SYSTEM
========================= */




const P = {
  bg: "#F4F7FB",
  surface: "#FFFFFF",
  primary: "#7F1D1D",
  primaryLight: "#fcebeb",
  border: "#E5E7EB",
  borderMid: "#D1D5DB",
  muted: "#6B7280",
  mutedLight: "#9CA3AF",
  text: "#111827",
  sectionLabel: "#6B7280",
};


const KPI = [
  { label: "Total", color: "#6366F1", bg: "#EEF2FF" },
  { label: "Open", color: "#F59E0B", bg: "#FFFBEB" },
  { label: "Closed", color: "#10B981", bg: "#ECFDF5" },
  { label: "Overdue", color: "#EF4444", bg: "#FEF2F2" },
];


const COLORS = ["#7F1D1D", "#1D4ED8", "#166534", "#B45309"];

const DIVISIONS = [
  "CO","RMS","SMS","BF","BF02","SP","COKE","PP","MBF","PP02","SP02","MBF02",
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

function StatCard({ label, value }) {
  return (
    <div
      style={{
        background: P.surface,
        padding: 20,
        borderRadius: 16,
        border: `1px solid ${P.border}`,
      }}
    >
      <div style={{ fontSize: 12, color: P.muted }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: P.text }}>{value || 0}</div>
    </div>
  );
}

/* =========================
   FORM FIELD HELPERS
========================= */

function FieldLabel({ icon, children, required }) {
  return (
    <label
      style={{
        display: "block",
        fontSize: 12,
        color: P.muted,
        marginBottom: 5,
        fontWeight: 500,
      }}
    >
      {icon && (
        <span style={{ marginRight: 5, fontSize: 13 }}>{icon}</span>
      )}
      {children}
      {required && (
        <span style={{ color: P.primary, marginLeft: 2 }}>*</span>
      )}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "8px 12px",
  fontSize: 13,
  border: `1px solid ${P.border}`,
  borderRadius: 8,
  background: "#fff",
  color: P.text,
  outline: "none",
  transition: "border-color 0.15s",
};

const selectStyle = { ...inputStyle, cursor: "pointer" };

const textareaStyle = {
  ...inputStyle,
  resize: "vertical",
  lineHeight: 1.6,
};

function SectionLabel({ children }) {
  return (
    <p
      style={{
        margin: "0 0 12px",
        fontSize: 11,
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.07em",
        color: P.sectionLabel,
      }}
    >
      {children}
    </p>
  );
}

function Divider() {
  return (
    <hr
      style={{
        border: "none",
        borderTop: `1px solid ${P.border}`,
        margin: "4px 0",
      }}
    />
  );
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
}){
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
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
          overflow: "hidden",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            padding: "18px 24px 16px",
            borderBottom: `1px solid ${P.border}`,
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div
  style={{
    width: 38,
    height: 38,
    borderRadius: 10,
    background: P.primaryLight,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: P.primary,
    fontSize: 18,
  }}
>
  <AiOutlineFileAdd />
</div>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 700,
                color: P.text,
              }}
            >
              Add Observation Record
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: P.muted,
              }}
            >
              Fill in all required fields to log a new audit record
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              marginLeft: "auto",
              background: "none",
              border: `1px solid ${P.border}`,
              borderRadius: 8,
              width: 32,
              height: 32,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              color: P.muted,
              flexShrink: 0,
            }}
          >
              <FiX />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div
          style={{
            padding: "20px 24px",
            overflowY: "auto",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          {/* SECTION: Basic Info */}
          {/* SECTION: Observation Details */}
<div>
  <SectionLabel>Observation Details</SectionLabel>

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12,
    }}
  >
    

    {/* Date */}
    <div>
      <FieldLabel required>Date</FieldLabel>
      <input
        type="date"
        name="date"
        value={form.date || ""}
        onChange={onChange}
        style={inputStyle}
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
    <div style={{ gridColumn: "1 / span 2" }}>
      <FieldLabel required>Observation</FieldLabel>
      <textarea
        name="observation"
        value={form.observation || ""}
        onChange={onChange}
        rows={3}
        placeholder="Describe what was observed..."
        style={textareaStyle}
      />
    </div>

    {/* Severity/Priority */}
    <div>
      <FieldLabel required>Severity</FieldLabel>
      <select
        name="priority"
        value={form.priority || ""}
        onChange={onChange}
        style={selectStyle}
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
    style={selectStyle}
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
        ? { value: form.immediateCauses, label: form.immediateCauses }
        : null
    }
    onChange={(selected) =>
      setForm((prev) => ({
        ...prev,
        immediateCauses: selected?.value || "",
        otherImmediateCause:
          selected?.value !== "Other" ? "" : prev.otherImmediateCause,
      }))
    }
  />

  {/* ✅ SHOW ONLY WHEN OTHER IS SELECTED */}
  {form.immediateCauses === "Other" && (
    <div style={{ marginTop: 10 }}>
      <FieldLabel>Specify Other Cause</FieldLabel>

      <input
        type="text"
        name="otherImmediateCause"
        value={form.otherImmediateCause || ""}
        onChange={onChange}
        placeholder="Enter actual cause"
        style={{
          width: "100%",
          padding: "8px 12px",
          fontSize: 13,
          border: "1px solid #E5E7EB",
          borderRadius: 8,
        }}
      />
    </div>
  )}
</div>


    {/* Status */}
    {/* <div>
      <FieldLabel required>Status</FieldLabel>
      <select
        name="status"
        value={form.status || ""}
        onChange={onChange}
        style={selectStyle}
      >
        <option value="Open">Incomplete</option>
        <option value="Closed">Completed</option>
      </select>
    </div> */}


    {/* Corrective Action */}
    <div style={{ gridColumn: "1 / span 2" }}>
      <FieldLabel required>Corrective Action</FieldLabel>
      <textarea
        name="correctiveAction"
        value={form.correctiveAction || ""}
        onChange={onChange}
        rows={3}
        placeholder="Describe corrective actions..."
        style={textareaStyle}
      />
    </div>

    <div>
  <FieldLabel required>Responsible Person</FieldLabel>

  <Select
  placeholder="Select Responsible Person"
  options={filteredEmployees.map((emp) => ({
    value: emp.name,          // Save name instead of ID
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
        style={inputStyle}
      />
    </div>

    

    


    {/* Image Upload */}
<div style={{ gridColumn: "1 / span 2" }}>
  <FieldLabel>Photos</FieldLabel>

  <div
    style={{
      border: "2px dashed #D1D5DB",
      borderRadius: 10,
      padding: 20,
      textAlign: "center",
      background: "#FAFAFA",
    }}
  >
    <input
      type="file"
      accept="image/*"
      multiple
      onChange={onImageChange}
      style={{
        width: "100%",
      }}
    />

    <p
      style={{
        marginTop: 8,
        fontSize: 12,
        color: "#6B7280",
      }}
    >
      Upload one or more images
    </p>
  </div>
</div>

    
    

   

    {/* Source */}
    <div style={{ gridColumn: "1 / span 2" }}>
  <FieldLabel>Mode of Observation</FieldLabel>

  <select
    name="source"
    value={form.source || ""}
    onChange={onChange}
    style={selectStyle}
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
  <div style={{ gridColumn: "1 / span 2" }}>
    <FieldLabel>Specify Other Source</FieldLabel>
    <input
      type="text"
      name="otherSource"
      value={form.otherSource || ""}
      onChange={onChange}
      placeholder="Enter source name"
      style={inputStyle}
    />
  </div>
)}
  </div>
</div>
</div>

        {/* FOOTER */}
        <div
          style={{
            padding: "14px 24px",
            borderTop: `1px solid ${P.border}`,
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            flexShrink: 0,
            background: "#FAFAFA",
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "9px 20px",
              fontSize: 13,
              fontWeight: 500,
              borderRadius: 8,
              border: `1px solid ${P.borderMid}`,
              background: "#fff",
              color: P.muted,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            style={{
              padding: "9px 22px",
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 8,
              border: "none",
              background: P.primary,
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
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

export default function AuditInspection() {
  const [data, setData] = useState([]);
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
const [fromDate, setFromDate] = useState("");
const [toDate, setToDate] = useState("");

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

      list.forEach((item) => {
  if (item.status === "Open") open++;
  if (item.status === "Closed") closed++;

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

  setForm((prev) => ({
    ...prev,
    photos: files,
  }));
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
    <div style={{ background: P.bg, minHeight: "100vh", padding: 20 }}>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        <StatCard label="Total" value={summary.total} />
        <StatCard label="Open" value={summary.open} />
        <StatCard label="Closed" value={summary.closed} />
        <StatCard label="Overdue" value={summary.overdue} />
      </div>

      {/* ADD BUTTON */}
      <button
        onClick={() => setShowForm(true)}
        style={{
          marginTop: 15,
          padding: "10px 18px",
          background: P.primary,
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontWeight: 600,
          fontSize: 13,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        + Add Audit
      </button>

      <input
  type="file"
  accept=".xlsx,.xls,.csv"
  ref={fileInputRef}
  style={{ display: "none" }}
  onChange={handleExcelUpload}
/>

<button
  onClick={() => fileInputRef.current.click()}
  style={{
    marginLeft: 10,
    padding: "10px 18px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  }}
>
  Import Excel
</button>

      {/* CHARTS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
        <div style={{ background: "#fff", padding: 16, borderRadius: 12, border: `1px solid ${P.border}` }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: P.text }}>Department Wise</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={deptData} dataKey="value" label>
                {deptData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", padding: 16, borderRadius: 12, border: `1px solid ${P.border}` }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: P.text }}>Division Wise</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={divData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill={P.primary} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TABLE */}
      <div
        style={{
          marginTop: 20,
          background: "#fff",
          padding: 16,
          borderRadius: 12,
          border: `1px solid ${P.border}`,
        }}
      >

        <div
  style={{
    display: "flex",
    gap: 10,
    marginBottom: 15,
    flexWrap: "wrap",
  }}
>
  <select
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
    placeholder="Search Observation..."
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}
    style={{
      padding: "6px 10px",
      border: "1px solid #ddd",
      borderRadius: 6,
    }}
  />

  <div>
  <label
    style={{
      display: "block",
      fontSize: 12,
      marginBottom: 4,
    }}
  >
    From Date
  </label>

  <input
    type="date"
    value={fromDate}
    onChange={(e) => setFromDate(e.target.value)}
  />
</div>

<div>
  <label
    style={{
      display: "block",
      fontSize: 12,
      marginBottom: 4,
    }}
  >
    To Date
  </label>

  <input
    type="date"
    value={toDate}
    onChange={(e) => setToDate(e.target.value)}
  />
</div>

  <button
    onClick={() => {
      setDivisionFilter("");
      setDepartmentFilter("");
      setStatusFilter("");
      //setPriorityFilter("");
      setSearchText("");
      setFromDate("");
      setToDate("");
    }}
  >
    Clear
  </button>
</div>


        <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: P.text }}>Audit Records</h3>
        <table width="100%" border="1" cellPadding="6" style={{ borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
  <tr style={{ background: P.bg }}>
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

      <td style={{ textAlign: "center" }}>
        {r.photos?.length ? (
          <button
            onClick={() => {
              const img =
                "http://192.168.11.38:5000" + r.photos[0].url;

              window.open(img, "_blank");
            }}
            style={{
              border: "1px solid #ddd",
              background: "#fff",
              borderRadius: 6,
              cursor: "pointer",
              padding: 6,
            }}
          >
            <FiImage />
          </button>
        ) : (
          "-"
        )}
      </td>

      <td>{r.responsiblePerson}</td>

      <td>
        <span
          style={{
            padding: "4px 10px",
            borderRadius: 20,
            background:
              r.status === "Completed"
                ? "#dcfce7"
                : "#fee2e2",
            color:
              r.status === "Completed"
                ? "#166534"
                : "#991b1b",
            fontWeight: 600,
          }}
        >
          {r.status}
        </span>
      </td>

      {/* User Remark */}
      <td>
        {r.remark || "-"}
      </td>

      <td style={{ textAlign: "center" }}>
  {r.completionPhotos?.length > 0 ? (
    <button
      onClick={() => {
        const img =
          "http://192.168.11.38:5000" + r.completionPhotos[0].url;

        window.open(img, "_blank");
      }}
      style={{
        border: "1px solid #ddd",
        background: "#fff",
        borderRadius: 6,
        cursor: "pointer",
        padding: 6,
      }}
    >
      <FiImage />
    </button>
  ) : (
    "-"
  )}
</td>

      {/* Admin Remark */}
      <td>
        {r.adminRemark || "-"}
      </td>

      {/* Approval */}
      <td>
        <span
          style={{
            padding: "4px 10px",
            borderRadius: 20,
            fontWeight: 600,
            color:
              r.approvalStatus === "VERIFIED"
                ? "#166534"
                : r.approvalStatus === "REJECTED"
                ? "#991b1b"
                : "#92400e",
            background:
              r.approvalStatus === "VERIFIED"
                ? "#dcfce7"
                : r.approvalStatus === "REJECTED"
                ? "#fee2e2"
                : "#fef3c7",
          }}
        >
          {r.approvalStatus}
        </span>
      </td>

      {/* Actions */}
      <td>

        {/* Update */}

        {(
          loggedInUser.name === r.responsiblePerson) &&
          r.approvalStatus !== "VERIFIED" && (
            <button
              style={{
                background: "#2563eb",
                color: "#fff",
                border: "none",
                padding: "6px 12px",
                borderRadius: 6,
                cursor: "pointer",
                marginBottom: 5,
                display: "block",
              }}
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
                style={{
                  background: "#16a34a",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: 6,
                  cursor: "pointer",
                  marginBottom: 5,
                  display: "block",
                }}
                onClick={() => approveAudit(r.id)}
              >
                VERIFIED
              </button>

              <button
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: 6,
                  cursor: "pointer",
                  display: "block",
                }}
                onClick={() => rejectAudit(r.id)}
              >
                Reject
              </button>
            </>
          )}
      </td>
    </tr>
  ))}
</tbody>
        </table>
      </div>

      {/* AI */}
      <AIAssistant />

      {
  showUpdateModal && (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          width: 450,
          background: "#fff",
          borderRadius: 10,
          padding: 20,
        }}
      >
        <h3>Update Audit</h3>

<label>Remark</label>

<textarea
  rows={4}
  value={remark}
  onChange={(e) => setRemark(e.target.value)}
  style={{ width: "100%", marginBottom: 15 }}
/>

<label>Completion Target Date</label>

<input
  type="date"
  value={completionTargetDate}
  onChange={(e) => setCompletionTargetDate(e.target.value)}
  style={{
    width: "100%",
    marginBottom: 15,
  }}
/>

<label>Status</label>

<select
  value={newStatus}
  onChange={(e) => setNewStatus(e.target.value)}
  style={{
    width: "100%",
    marginBottom: 15,
  }}
>
  <option value="Open">Open</option>
  <option value="Pending">Pending</option>
  <option value="Completed">Completed</option>
</select>

<label>Completion Evidence</label>

<input
  type="file"
  multiple
  accept="image/*"
  onChange={(e) =>
    setCompletionPhotos(Array.from(e.target.files))
  }
/>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
          }}
        >
          <button
            onClick={() => setShowUpdateModal(false)}
          >
            Cancel
          </button>

          <button
            onClick={handleUpdate}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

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
