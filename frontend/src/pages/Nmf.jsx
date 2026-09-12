import { useState, useEffect, useRef } from "react";
import API from "../api/api";
import { CheckCircle2, X } from "lucide-react";
import "./NearMiss.css";

/* ============================= */

const EMPTY = {
  reportType: "",
  category: "",
  investigationRequirement: "",
  locationId: "",
  locationOther: "",
  eventDate: "",
  eventTime: "",
  hazardDetails: "",
  causeDetails: "",
  causeOther: "",
  preventionAction: "",
  departmentId: "",
  divisionId: "",
  sectionId: "",
  sectionOther: "",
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

const REPORT_TYPE_INFO = {
  NEAR_MISS: {
    title: "Near Miss",
    description:
      "An unplanned event that could have caused injury, damage, or loss, but did not result in an actual incident."
  },
  UNSAFE_ACT: {
    title: "Unsafe Act",
    description:
      "An unsafe action or behavior by a person that could potentially cause injury, damage, or an incident."
  },
  UNSAFE_CONDITION: {
    title: "Unsafe Condition",
    description:
      "A hazardous physical or environmental condition that could potentially cause injury, damage, or an incident."
  }
};

const STEPS = ["Classification", "Location", "Details"];

/* =============================
   NEAR MISS FORM
   Rendered inside a modal by NearMissDashboard.
   Props:
     onSuccess() -> called after a successful submit (dashboard closes modal + refreshes)
     onCancel()  -> called when the user closes the modal without submitting
============================= */

export default function NearMissForm({ onSuccess, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [sections, setSections] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [errors, setErrors] = useState({});

  const incidentPhotoRef = useRef(null);
const closurePhotoRef = useRef(null);

  /* ============================= */
  /* LOAD LOOKUP DATA */
  /* ============================= */

  useEffect(() => {
    API.get("/divisions")
  .then((r) => {
    console.log("DIVISION API RESPONSE:", r.data);
    console.log("DIVISION DATA:", r.data.data);
    setDivisions(r.data.data || []);
  })
  .catch((err) => {
    console.error(
      "DIVISION API ERROR:",
      err.response?.status,
      err.response?.data || err.message
    );
    setDivisions([]);
  });

  API.get("/departments")
  .then((r) => {
    console.log("DEPARTMENT RESPONSE:", r.data);
    console.log("DEPARTMENT DATA:", r.data.data);
    console.log("FIRST DEPARTMENT:", r.data.data?.[0]);

    setDepartments(r.data.data || []);
  })
  .catch((err) => {
    console.error("DEPARTMENT ERROR:", err.response?.data || err);
    setDepartments([]);
  });
    API.get("/locations").then((r) => setLocations(r.data.data || []));
    API.get("/sections").then((r) => setSections(r.data.data || []));
    API.get("/divisions")
      .then((r) => setDivisions(r.data.data || []))
      .catch(() => setDivisions([]));
  }, []);

  /* ============================= */
  /* AUTO SAVE DRAFT */
  /* ============================= */

  useEffect(() => {
    const saved = localStorage.getItem("nearMissDraft");
    if (saved) {
      try {
        setForm({ ...EMPTY, ...JSON.parse(saved) });
      } catch {}
    }
  }, []);

  useEffect(() => {
    const { incidentPhotos, closurePhotos, ...draft } = form;
    localStorage.setItem("nearMissDraft", JSON.stringify(draft));
  }, [form]);

  useEffect(() => {
    if (form.severity === "HIGH") {
      setForm((prev) => ({ ...prev, investigationRequirement: "REQUIRED" }));
    }
  }, [form.severity]);

  useEffect(() => {
    if (form.causeDetails !== "Other") {
      setForm((prev) => ({ ...prev, causeOther: "" }));
    }
  }, [form.causeDetails]);

  const isUnsafeCondition = form.reportType === "UNSAFE_CONDITION";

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
  /* HANDLERS */
  /* ============================= */

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files) {
      setForm({ ...form, [name]: Array.from(files) });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const removeFile = (field, index) => {
  setForm((prev) => {
    const updated = prev[field].filter((_, i) => i !== index);

    return {
      ...prev,
      [field]: updated,
    };
  });

  if (field === "incidentPhotos" && incidentPhotoRef.current) {
    incidentPhotoRef.current.value = "";
  }

  if (field === "closurePhotos" && closurePhotoRef.current) {
    closurePhotoRef.current.value = "";
  }
};



  const validateStep = () => {
  let err = {};

  if (step === 0) {

    if (!form.eventDate) {
  err.eventDate = "Event date is required";
} else if (
  form.eventDate < minDate ||
  form.eventDate > maxDate
) {
  err.eventDate = "Event date must be within 3 days before today and 1 day after today.";
}

    if (!form.reportType) {
      err.reportType = "Required";
    }

    if (form.reportType && form.reportType !== "NEAR_MISS") {
      err.reportType = "Only Near Miss reports can proceed.";
    }

    if (!form.category) {
      err.category = "Required";
    }

    if (!form.severity) {
      err.severity = "Required";
    }
  }

  if (step === 2) {
    if (!form.hazardDetails) {
      err.hazardDetails = "Required";
    }

    if (
      form.severity === "HIGH" &&
      !form.investigationRequirement
    ) {
      err.investigationRequirement = "Investigation Required";
    }
  }

  setErrors(err);
  return Object.keys(err).length === 0;
};

  const getSuggestion = () => {
    if (!form.hazardDetails) return "";

    const text = form.hazardDetails.toLowerCase();

    if (text.includes("slip")) return "Ensure floor cleaning and warning signage";
    if (text.includes("machine")) return "Check machine guards and maintenance schedule";
    if (text.includes("fall")) return "Use fall protection and secure platform";

    return "Ensure proper safety controls and supervision";
  };

  const handleClose = () => {
    onCancel && onCancel();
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
  form.investigationRequirement || ""
);

formData.append("locationId", form.locationId);
formData.append("locationOther", form.locationOther || "");

const eventDateTime =
  form.eventDate && form.eventTime
    ? `${form.eventDate}T${form.eventTime}:00`
    : "";

formData.append("eventDate", eventDateTime);

formData.append(
  "causeDetails",
  form.causeDetails === "Other"
    ? form.causeOther
    : form.causeDetails
);

formData.append("hazardDetails", form.hazardDetails);
formData.append("preventionAction", form.preventionAction);

formData.append("departmentId", form.departmentId);

formData.append("sectionId", form.sectionId || "");
formData.append("sectionOther", form.sectionOther || "");

formData.append("divisionId", form.divisionId || "");
formData.append("severity", form.severity);

(form.incidentPhotos || []).forEach((file) => {
  formData.append("incidentPhotos", file);
});

(form.closurePhotos || []).forEach((file) => {
  formData.append("closurePhotos", file);
});

      await API.post("/near-miss", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSubmitted(true);
      localStorage.removeItem("nearMissDraft");

      setTimeout(() => {
        onSuccess && onSuccess();
      }, 900);
    } catch (err) {
  console.error("NEAR MISS ERROR:", err.response?.data);
  console.error("STATUS:", err.response?.status);
  console.error("REQUEST DATA:", err.config?.data);

  alert(
    err.response?.data?.message ||
    JSON.stringify(err.response?.data) ||
    err.message
  );
}finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const currentDate = new Date();

// 3 days before today
const minEventDate = new Date(currentDate);
minEventDate.setDate(currentDate.getDate() - 3);

// 1 day after today
const maxEventDate = new Date(currentDate);
maxEventDate.setDate(currentDate.getDate() + 1);

const today = formatDate(currentDate);
const minDate = formatDate(minEventDate);
const maxDate = formatDate(maxEventDate);




  /* ============================= */

  return (
    <div className={`nm-modal-overlay severity-${form.severity}`}>
      <div className="nm-modal-panel">
        <div className="nm-modal-head">
          <div>
            <h2 className="nm-modal-title">Report Near Miss</h2>
            <p className="nm-modal-sub">Log a hazard, unsafe act or unsafe condition</p>
          </div>
          <button type="button" className="nm-modal-close" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="nm-success-banner">
            <CheckCircle2 size={16} />
            Report submitted successfully
          </div>
        ) : (
          <>
            <div className="nm-stepper-wrapper">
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
              <div className="nm-progress">
                <div className="nm-progress-bar" style={{ width: `${(step + 1) * 33}%` }} />
              </div>
            </div>

            <form className="nm-card" onSubmit={submit}>
             
{/* STEP 1 */}
{step === 0 && (
  <>
    <div className="nm-section-label">
      <span className="nm-section-icon">📋</span>
      Classification
    </div>

    <div className="nm-grid-3">

      {/* REPORT TYPE */}
      <div className="nm-field report-type-field">
        <label>Report Type</label>

        <select
          name="reportType"
          value={form.reportType}
          onChange={handleChange}
        >
          <option value="">Select</option>
          <option value="NEAR_MISS">Near Miss</option>
          <option value="UNSAFE_ACT">Unsafe Act</option>
          <option value="UNSAFE_CONDITION">
            Unsafe Condition
          </option>
        </select>

        {errors.reportType && (
          <small className="nm-error">
            {errors.reportType}
          </small>
        )}

        {/* MEANING */}
        {form.reportType &&
          REPORT_TYPE_INFO[form.reportType] && (
            <div className="nm-report-info">
              <div className="nm-report-info-icon">
                ⓘ
              </div>

              <div className="nm-report-info-content">
                <strong>
                  {REPORT_TYPE_INFO[form.reportType].title}
                </strong>

                <p>
                  {REPORT_TYPE_INFO[form.reportType].description}
                </p>
              </div>
            </div>
          )}
      </div>

      {/* CATEGORY */}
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

        {errors.category && (
          <small className="nm-error">
            {errors.category}
          </small>
        )}
      </div>

      {/* SEVERITY */}
      <div className="nm-field">
        <label>Severity</label>

        <select
          name="severity"
          value={form.severity}
          onChange={handleChange}
        >
          <option value="">Select</option>
          <option value="LOW">Low</option>
          <option value="HIGH">High</option>
        </select>

        {errors.severity && (
          <small className="nm-error">
            {errors.severity}
          </small>
        )}
      </div>

    </div>

    {/* DATE / TIME */}
    <div className="nm-grid-3">

      <div className="nm-field nm-date-field">
        <label>Date</label>

        <input
  type="date"
  name="eventDate"
  value={form.eventDate}
  onChange={handleChange}
  min={minDate}
  max={maxDate}
/>
{errors.eventDate && (
  <small className="nm-error">
    {errors.eventDate}
  </small>
)}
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
                      <select name="divisionId" value={form.divisionId} onChange={handleChange}>
                        <option value="">Select Division</option>
                        {divisions.map((d) => (
                          <option key={d.id} value={d.id}>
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
  <option value="">Select Department</option>

  {departments.map((d, index) => (
    <option
      key={d.id ?? index}
      value={d.id}
    >
      {d.name ?? "NO NAME"}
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

    <option value="OTHER">Other</option>

    {locations.map((l) => (
      <option key={l.id} value={l.id}>
        {l.name}
      </option>
    ))}
  </select>
</div>

{form.locationId === "OTHER" && (
  <div className="nm-field">
    <label>Specify Location</label>
    <input
      type="text"
      name="locationOther"
      value={form.locationOther}
      onChange={handleChange}
      placeholder="Enter location"
    />
  </div>
)}

                    <div className="nm-field">
  <label>Section</label>

  <select
    name="sectionId"
    value={form.sectionId}
    onChange={handleChange}
  >
    <option value="">Select Section</option>

    <option value="OTHER">Other</option>

    {sections.map((section) => (
      <option key={section.id} value={section.id}>
        {section.name}
      </option>
    ))}
  </select>
</div>

{form.sectionId === "OTHER" && (
  <div className="nm-field">
    <label>Specify Section</label>
    <input
      type="text"
      name="sectionOther"
      value={form.sectionOther}
      onChange={handleChange}
      placeholder="Enter section"
    />
  </div>
)}
                  </div>
                </>
              )}

              {/* STEP 3 */}
              {step === 2 && (
                <>
                  <div className="nm-section-label">
                    <span className="nm-section-icon">⚠️</span>
                    Incident Details
                  </div>

                  <div className="nm-grid-2 align-top">
                    <div className="nm-field nm-desc">
                      <label>Description</label>
                      <textarea
                        name="hazardDetails"
                        value={form.hazardDetails}
                        onChange={handleChange}
                        placeholder="Describe incident..."
                      />
                      {errors.hazardDetails && <small className="nm-error">{errors.hazardDetails}</small>}
                      {form.hazardDetails && <div className="nm-ai-box">💡 {getSuggestion()}</div>}
                    </div>

                    <div className="nm-stack">
                      <div className="nm-field">
                        <label>Cause Details</label>
                        <select name="causeDetails" value={form.causeDetails} onChange={handleChange}>
                          <option value="">Select Cause</option>
                          {CAUSE_OPTIONS.map((cause) => (
                            <option key={cause} value={cause}>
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

                  <div className="nm-grid-3">
                    <div className="nm-field">
                      <label>Incident Photos</label>
                      <input
  ref={incidentPhotoRef}
  type="file"
  name="incidentPhotos"
  multiple
  accept="image/*"
  onChange={handleChange}
/>


{form.incidentPhotos.length > 0 && (
  <div className="nm-file-list">
    {form.incidentPhotos.map((file, index) => (
      <div key={index} className="nm-file-item">
        <span>{file.name}</span>

        <button
          type="button"
          className="nm-file-remove"
          onClick={() => removeFile("incidentPhotos", index)}
        >
          Remove
        </button>
      </div>
    ))}
  </div>
)}

                    </div>

                    <div className="nm-field">
                      <label>Corrective Photo</label>
                      <input
  ref={closurePhotoRef}
  type="file"
  name="closurePhotos"
  multiple
  accept="image/*"
  onChange={handleChange}
/>


{form.closurePhotos.length > 0 && (
  <div className="nm-file-list">
    {form.closurePhotos.map((file, index) => (
      <div key={index} className="nm-file-item">
        <span>{file.name}</span>

        <button
          type="button"
          className="nm-file-remove"
          onClick={() => removeFile("closurePhotos", index)}
        >
          Remove
        </button>
      </div>
    ))}
  </div>
)}

                    </div>

                    <div className="nm-field">
                      <label>Investigation</label>
                      <select
                        name="investigationRequirement"
                        value={form.investigationRequirement}
                        onChange={handleChange}
                        disabled={form.severity === "HIGH" || isUnsafeCondition}
                      >
                        <option value="">Select</option>
                        <option value="REQUIRED">Required</option>
                        <option value="NOT_REQUIRED">Not Required</option>
                      </select>
                    </div>

                    {form.severity === "HIGH" && (
                      <small className="nm-warning">Investigation mandatory for High Severity</small>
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

    setStep(step + 1);
  }}
>
                    Next
                  </button>
                ) : (
                  <button type="submit" disabled={submitting} className="nm-btn-primary">
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}