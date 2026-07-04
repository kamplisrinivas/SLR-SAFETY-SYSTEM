import { useState, useEffect } from "react";
import API from "../api/api";
import {
  FileText,
  CheckCircle2,
  Clock
} from "lucide-react";
import "./NearMiss.css";

/* ============================= */

const EMPTY = {
  reportType: "",
  category: "",
  investigationRequirement: "",
  locationId: "",
  eventDate: "",
  eventTime: "",
  hazardDetails: "",
  causeDetails: "",
  causeOther: "",
  preventionAction: "",
  departmentId: "",
  divisionId: "",
sectionId: "",
  severity: "",
  incidentPhotos: [],
  closurePhotos: [],
  
};

const CAUSE_OPTIONS = [
  "Human Error",
  "Equipment Failure",
  "Process Deviation",
  "Poor Training",
  "Lack of Supervision",
  "Unsafe Condition",
  "Contact with Chemical",
  "Contact with Hot Material",
  "Electrical Flash/Shock",
  "Fall from Height",
  "Fall of Material",
  "Hit by Object",
  "Slip, Trip & Fall",
  "Vehicle Incident",
  "Material Handling",
  "Fire & Explosion",
  "Manual Handling",
  "Other",
];

const STEPS = ["Classification", "Location", "Details"];

/* ============================= */

export default function NearMiss() {

  const [form, setForm] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [errors, setErrors] = useState({});
  const [sections, setSections] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [stats, setStats] = useState({
  total: 0,
  pending: 0,
  resolved: 0,
});




useEffect(() => {

  API.get("/departments")
  .then(r =>
    setDepartments(r.data.data || [])
  );


  API.get("/locations")
  .then(r =>
    setLocations(r.data.data || [])
  );


  API.get("/sections")
  .then(r =>
    setSections(r.data.data || [])
  );


  API.get("/divisions")
.then((r)=>{
  console.log("DIVISION RESPONSE:", r.data);
  setDivisions(r.data.data || []);
})
.catch((err)=>{
  console.log("DIVISION ERROR:", err);
});


  loadStats();

}, []);

const loadStats = async () => {
  try {
    const res = await API.get("/near-miss/stats");

    setStats(res.data.data);
  } catch (err) {
    console.error(err);
  }
};



  /* ============================= */
  /* LOAD DATA */
  /* ============================= */

  useEffect(() => {
    API.get("/departments").then(r => setDepartments(r.data.data || []));
    API.get("/locations").then(r => setLocations(r.data.data || []));
  }, []);

  /* ============================= */
  /* AUTO SAVE */
  /* ============================= */

  useEffect(() => {
    const saved = localStorage.getItem("nearMissDraft");
    localStorage.removeItem("nearMissDraft");
    if (saved) {
      try {
        setForm({
  ...EMPTY,
  ...JSON.parse(saved),
});
      } catch {}
    }
  }, []);

  useEffect(() => {
  const {
    incidentPhotos,
    closurePhotos,
    ...draft
  } = form;

  localStorage.setItem(
    "nearMissDraft",
    JSON.stringify(draft)
  );
}, [form]);

  useEffect(() => {
  if (form.severity === "HIGH") {
    setForm((prev) => ({
      ...prev,
      investigationRequirement: "REQUIRED",
    }));
  }
}, [form.severity]);

useEffect(() => {
  if (form.causeDetails !== "Other") {
    setForm((prev) => ({
      ...prev,
      causeOther: "",
    }));
  }
}, [form.causeDetails]);

  /* ============================= */
  /* HANDLER */
  /* ============================= */

  const handleChange = (e) => {
  const { name, value, files } = e.target;

  if (files) {
    setForm({
      ...form,
      [name]: Array.from(files),
    });
  } else {
    setForm({
      ...form,
      [name]: value,
    });
  }
};

  /* ============================= */
  /* VALIDATION */
  /* ============================= */

  const validateStep = () => {
    let err = {};

    if (step === 0) {
      if (!form.reportType) err.reportType = "Required";
      if (!form.category) err.category = "Required";
      if (!form.severity) err.severity = "Required";
    }

    if (step === 2) {
  if (!form.hazardDetails)
    err.hazardDetails = "Required";

  if (
    form.severity === "HIGH" &&
    !form.investigationRequirement
  ) {
    err.investigationRequirement =
      "Investigation Required";
  }
}

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  /* ============================= */
  /* AI SUGGESTION */
  /* ============================= */

  const getSuggestion = () => {
    if (!form.hazardDetails) return "";

    const text = form.hazardDetails.toLowerCase();

    if (text.includes("slip"))
      return "Ensure floor cleaning and warning signage";

    if (text.includes("machine"))
      return "Check machine guards and maintenance schedule";

    if (text.includes("fall"))
      return "Use fall protection and secure platform";

    return "Ensure proper safety controls and supervision";
  };

  /* ============================= */
  /* SUBMIT */
  /* ============================= */

  const submit = async (e) => {
  e.preventDefault();
  setSubmitting(true);

  try {
    const formData = new FormData();

    formData.append("reportType", form.reportType);
    formData.append("category", form.category);
    formData.append(
      "investigationRequirement",
      form.investigationRequirement
    );
    formData.append("locationId", form.locationId);

    const eventDateTime =
  form.eventDate && form.eventTime
    ? `${form.eventDate}T${form.eventTime}:00`
    : "";

formData.append(
  "eventDate",
  eventDateTime
);

    formData.append(
      "causeDetails",
      form.causeDetails === "Other"
        ? form.causeOther
        : form.causeDetails
    );

    formData.append(
      "hazardDetails",
      form.hazardDetails
    );

    formData.append(
      "preventionAction",
      form.preventionAction
    );

    formData.append(
      "departmentId",
      form.departmentId
    );

    formData.append(
 "sectionId",
 form.sectionId
);


formData.append(
 "divisionId",
 form.divisionId
);
    formData.append("severity", form.severity);



    console.log("incidentPhotos", form.incidentPhotos);
console.log("closurePhotos", form.closurePhotos);
console.log("form", form);

    (form.incidentPhotos || []).forEach((file) => {
  formData.append("incidentPhotos", file);
});

(form.closurePhotos || []).forEach((file) => {
  formData.append("closurePhotos", file);
});

    console.log("=== FORM DATA ===");

for (let pair of formData.entries()) {
  console.log(pair[0], pair[1]);
}
    await API.post("/near-miss", formData, {
      headers: {
        "Content-Type":
          "multipart/form-data",
      },
    });

    setSubmitted(true);
    setForm(EMPTY);
    setStep(0);

    localStorage.removeItem(
      "nearMissDraft"
    );

    setTimeout(
      () => setSubmitted(false),
      4000
    );
  } catch (err) {
  console.log("STATUS:", err.response?.status);
  console.log("DATA:", JSON.stringify(err.response?.data, null, 2));
  console.log("HEADERS:", err.response?.headers);

  alert(
    err.response?.data?.message ||
    JSON.stringify(err.response?.data) ||
    err.message
  );
}
 finally {
  setSubmitting(false);
}
};

  const isUnsafeCondition =
  form.reportType === "UNSAFE_CONDITION";

useEffect(() => {
  if (isUnsafeCondition) {
    setForm((prev) => ({
      ...prev,
      investigationRequirement: "NOT_REQUIRED",
      causeDetails: "",
    }));
  }
}, [isUnsafeCondition]);

  /* ============================= */

  return (
    <div className={`nm-page severity-${form.severity}`}>

      {/* HEADER */}
      <div className="nm-header">


        <div>
          <h1 className="nm-title">Near Miss Reporting</h1>
          <p className="nm-subtitle">
            Safety • Risk • Environment Intelligence
          </p>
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
      </div>

      {/* SUCCESS */}
      {submitted && (
        <div className="nm-success-banner">
          <CheckCircle2 size={16} />
          Report submitted successfully
        </div>
      )}

<div className="nm-stepper-wrapper">

 

  {/* STEPPER */}
  <div className="nm-stepper">
    {STEPS.map((label, i) => (
      <div
        key={i}
        className={`nm-step ${step === i ? "active" : ""} ${step > i ? "done" : ""}`}
        onClick={() => setStep(i)}
      >
        <div className="nm-step-circle">{i + 1}</div>
        <span>{label}</span>
      </div>
    ))}
  </div>
   {/* PROGRESS BAR */}
  <div className="nm-progress">
    <div
      className="nm-progress-bar"
      style={{ width: `${(step + 1) * 33}%` }}
    />
  </div>

</div>
      {/* FORM */}
      <form className="nm-card" onSubmit={submit}>

        {/* STEP 1 */}
     {step === 0 && (
  <>
    <div className="nm-section-label">
  <span className="nm-section-icon">📋</span>
  Classification
</div>

    {/* ROW 1 */}
    <div className="nm-grid-3">

      <div className="nm-field">
        <label>Report Type</label>
        <select name="reportType" value={form.reportType} onChange={handleChange}>
          <option value="">Select</option>
          <option value="NEAR_MISS">Near Miss</option>
          <option value="UNSAFE_ACT">Unsafe Act</option>
          <option value="UNSAFE_CONDITION">Unsafe Condition</option>
        </select>
        {errors.reportType && <small className="nm-error">{errors.reportType}</small>}
      </div>

      <div className="nm-field">
        <label>Category</label>
        <select
  name="category"
  value={form.category}
  onChange={handleChange}
>
  <option value="">Select</option>

  <option value="WORKPLACE">
    Workplace
  </option>

  <option value="PROCESS_NEAR">
    Process
  </option>
</select>
        {errors.category && <small className="nm-error">{errors.category}</small>}
      </div>

      <div className="nm-field">
        <label>Severity</label>
        <select name="severity" value={form.severity} onChange={handleChange}>
          <option value="">Select</option>
          <option value="LOW">Low</option>
          <option value="HIGH">High</option>
        </select>
        {errors.severity && <small className="nm-error">{errors.severity}</small>}
      </div>

    </div>

    {/* ROW 2 (FULL WIDTH) */}
   <div className="nm-grid-3">

  <div className="nm-field nm-date-field">
    <label>Date</label>
    <input
      type="date"
      name="eventDate"
      value={form.eventDate}
      onChange={handleChange}
    />
  </div>

  <div className="nm-field nm-date-field">
    <label>Time</label>
    <input
      type="time"
      name="eventTime"
      value={form.eventTime || ""}
      onChange={handleChange}
    />
  </div>

</div>
  </>
)}
 {/* STEP 2 */}
{step === 1 && !isUnsafeCondition && (
  <>
    <div className="nm-section-label">
  <span className="nm-section-icon">📍</span>
  Location
</div>

    <div className="nm-grid-3">

      <div className="nm-field">

<label>Division</label>

<select
 name="divisionId"
 value={form.divisionId}
 onChange={handleChange}
>

<option value="">
Select Division
</option>


{divisions.map((d)=>(

<option
 key={d.id}
 value={d.id}
>
{d.name}
</option>

))}


</select>

</div>

      <div className="nm-field">
        <label>Department</label>
        <select
  name="departmentId"
  value={form.departmentId}
  onChange={handleChange}
>
  <option value="">Select</option>

  {departments.map((d) => (
    <option key={d.id} value={d.id}>
      {d.name}
    </option>
  ))}
</select>
      </div>

      <div className="nm-field">
        <label>Location</label>
        <select
  name="locationId"
  value={form.locationId}
  onChange={handleChange}
>
  <option value="">Select</option>

  {locations.map((l) => (
    <option key={l.id} value={l.id}>
      {l.name}
    </option>
  ))}
</select>
      </div>

      {/* ✅ ADD SECTION FIELD */}
      <div className="nm-field">
  <label>Section</label>

  <select
 name="sectionId"
 value={form.sectionId}
 onChange={handleChange}
>
    <option value="">Select Section</option>

    {sections.map((section) => (
      <option 
 key={section.id} 
 value={section.id}
>
        {section.name}
      </option>
    ))}

  </select>
</div>

    </div>
  </>
)}

{step === 2 && (
  <>
    <div className="nm-section-label">
        <span className="nm-section-icon">⚠️</span>
          Incident Details
      </div>

    {/* ROW 1 */}
    <div className="nm-grid-2 align-top">

      {/* DESCRIPTION */}
      <div className="nm-field nm-desc">
        <label>Description</label>

        <textarea
          name="hazardDetails"
          value={form.hazardDetails}
          onChange={handleChange}
          placeholder="Describe incident..."
        />

        {form.hazardDetails && (
          <div className="nm-ai-box">
            💡 {getSuggestion()}
          </div>
        )}
      </div>

      {/* RIGHT SIDE STACK */}
      <div className="nm-stack">

        {/* CAUSE */}
        <div className="nm-field">
          <label>Cause Details</label>
          <select
  name="causeDetails"
  value={form.causeDetails}
  onChange={handleChange}
>
  <option value="">Select Cause</option>

  {CAUSE_OPTIONS.map((cause) => (
    <option
      key={cause}
      value={cause}
    >
      {cause}
    </option>
  ))}
</select>

        </div>
        {form.causeDetails === "Other" && (
  <div className="nm-field">
    <label>Specify Cause</label>

    <input
      type="text"
      name="causeOther"
      value={form.causeOther}
      onChange={handleChange}
      placeholder="Enter cause"
    />
  </div>
)}

        {/* IMMEDIATE ACTION */}
        <div className="nm-field">
          <label>Immediate Action</label>
          <textarea
            name="preventionAction"
            value={form.preventionAction}
            onChange={handleChange}
          />
        </div>

      </div>
    </div>

    {/* ROW 3 */}
    <div className="nm-grid-3">
      <div className="nm-field">
  <label>Incident Photos</label>

  <input
    type="file"
    name="incidentPhotos"
    multiple
    accept="image/*"
    onChange={handleChange}
  />
</div>

      {/* PHOTO */}
      <div className="nm-field">
        <label>Corrective Photo</label>
        <input
  type="file"
  name="closurePhotos"
  multiple
  accept="image/*"
  onChange={handleChange}
/>
      </div>

      {/* INVESTIGATION */}
      <div className="nm-field">
        <label>Investigation</label>
        <select
  name="investigationRequirement"
  value={form.investigationRequirement}
  onChange={handleChange}
  disabled={
  form.severity === "HIGH" ||
  isUnsafeCondition
}
>
  <option value="">
    Select
  </option>

  <option value="REQUIRED">
    Required
  </option>

  <option value="NOT_REQUIRED">
    Not Required
  </option>
</select>
      </div>

      {form.severity === "HIGH" && (
  <small className="nm-warning">
    Investigation mandatory for High Severity
  </small>
)}

      

    </div>
  </>
)}
        {/* ACTION BAR */}
        <div className="nm-actions">

        {step > 0 && (
             <button
                type="button"
               className="nm-btn-secondary nm-back-btn"
            onClick={() => setStep(step - 1)}
             >
             ← Back
            </button>
        )}

          {step < 2 ? (
            <button
              type="button"
              className="nm-btn-primary"
              onClick={() => {
  if (!validateStep()) return;

  if (
  step === 0 &&
  form.reportType === "UNSAFE_CONDITION"
) {
  setStep(2);
} else {
  setStep(step + 1);
}
}}
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="nm-btn-primary"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          )}

        </div>

      </form>
    </div>
  );
}