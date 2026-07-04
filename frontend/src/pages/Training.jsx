import { useEffect, useState } from "react";
import API from "../api/api";
import Select from "react-select";

import {
  GraduationCap,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  Save,
  RefreshCw,
} from "lucide-react";

import "./Training.css";

export default function Training() {
  // =========================
  // STATES
  // =========================
  const [employees, setEmployees] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState("");
  const [search, setSearch] = useState("");
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [trainingMasters, setTrainingMasters] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [employeeStats, setEmployeeStats] = useState([]); // ADDED: per-employee completion %
  const [loadingStats, setLoadingStats] = useState(false); // ADDED

  const [programForm, setProgramForm] = useState({
    trainingMasterId: "",
    departmentIds: [],
    trainingDate: "",
    venue: "",
    trainerName: "",
    remarks: "",
  });

  // =========================
  // FETCHERS
  // =========================
  const fetchEmployees = async () => {
    try {
      const res = await API.get("/employees");
      setEmployees(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTrainingMasters = async () => {
    try {
      const res = await API.get("/training-master");
      setTrainingMasters(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await API.get("/departments");
      setDepartments(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await API.get("/training");
      setPrograms(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // ADDED: fetch per-employee attendance percentage across all programs
  const fetchEmployeeStats = async () => {
    setLoadingStats(true);
    try {
      const res = await API.get("/training/employee-stats");
      setEmployeeStats(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Loads existing attendance whenever the selected program changes.
  // Clears attendance entirely when no program is selected.
  const fetchAttendanceForProgram = async (programId) => {
    if (!programId) {
      setAttendance({});
      return;
    }

    setLoadingAttendance(true);

    try {
      const res = await API.get(`/training/${programId}/report`);
      const records = res.data?.data?.attendance || [];

      const mapped = {};
      records.forEach((r) => {
        mapped[r.employeeId] = {
          applicable: r.applicable,
          attended: r.attended,
        };
      });

      setAttendance(mapped);
    } catch (err) {
      console.error(err);
      setAttendance({});
    } finally {
      setLoadingAttendance(false);
    }
  };

  // =========================
  // EFFECTS
  // =========================

  // Single init effect - runs once on mount only
  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
    fetchTrainingMasters();
    fetchPrograms();
    fetchEmployeeStats(); // ADDED
  }, []);

  // Reload attendance any time the selected program changes
  useEffect(() => {
    fetchAttendanceForProgram(selectedProgram);
  }, [selectedProgram]);

  // =========================
  // FILTER EMPLOYEES
  // =========================

  // ADDED: figure out which departments are "active" right now -
  // the ones picked in the open New Program form take priority (live preview
  // while building a program), otherwise fall back to the selected program's
  // own departments. Empty array means "no department filter, show everyone".
  const selectedProgramObj = programs.find((p) => p.id === selectedProgram);

  const activeDepartmentIds =
    showProgramForm && programForm.departmentIds.length > 0
      ? programForm.departmentIds
      : selectedProgramObj?.departmentIds || [];



  const filteredEmployees = employees.filter((emp) => {
    const textMatch =
      emp.name?.toLowerCase().includes(search.toLowerCase()) ||
      emp.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
      emp.department?.name?.toLowerCase().includes(search.toLowerCase());

    const employeeMatch = !selectedEmployee || emp.id === selectedEmployee.value;

    // ADDED: only show employees belonging to the active departments, if any are set
    const departmentMatch =
      activeDepartmentIds.length === 0 || activeDepartmentIds.includes(emp.departmentId);

    return textMatch && employeeMatch && departmentMatch;

    return textMatch && employeeMatch;
  });

  // =========================
  // CREATE PROGRAM
  // =========================
  const createProgram = async (e) => {
    e.preventDefault();

    if (!programForm.trainingMasterId) {
      return alert("Please select Training Type");
    }

    if (!programForm.departmentIds.length) {
      return alert("Please select Department(s)");
    }

    if (!programForm.trainingDate) {
      return alert("Please select Training Date");
    }

    try {
      await API.post("/training", {
        trainingMasterId: programForm.trainingMasterId,
        departmentIds: programForm.departmentIds,
        trainingDate: programForm.trainingDate,
        venue: programForm.venue,
        trainerName: programForm.trainerName,
        remarks: programForm.remarks,
      });

      alert("Program created");

      setProgramForm({
        trainingMasterId: "",
        departmentIds: [],
        trainingDate: "",
        venue: "",
        trainerName: "",
        remarks: "",
      });

      fetchPrograms();
      setShowProgramForm(false);
    } catch (err) {
      alert(err.response?.data?.message || "Program creation failed");
    }
  };

  // =========================
  // HANDLE ATTENDANCE
  // =========================
  const updateAttendance = (employeeId, field, value) => {
    setAttendance((prev) => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [field]: value,
      },
    }));
  };

  // =========================
  // SAVE ATTENDANCE
  // =========================
  const saveAttendance = async () => {
    if (!selectedProgram) {
      return alert("Please select training program");
    }

    setSaving(true);

    try {
      const payload = Object.keys(attendance).map((employeeId) => ({
        employeeId,
        trainingProgramId: selectedProgram,
        applicable: attendance[employeeId]?.applicable || false,
        attended: attendance[employeeId]?.attended || false,
      }));

      // NOTE: matches router.post("/attendance/bulk", ...) mounted under /training
      await API.post("/training/attendance/bulk", { records: payload });

      alert("Attendance saved");

      // Refresh from server so the UI reflects what was actually persisted
      fetchAttendanceForProgram(selectedProgram);
      fetchEmployeeStats(); // ADDED: percentages change after a save
    } catch (err) {
      alert(err.response?.data?.message || "Attendance save failed");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // COUNTS
  // =========================
  const applicableCount = Object.values(attendance).filter((a) => a.applicable).length;
  const attendedCount = Object.values(attendance).filter((a) => a.attended).length;
  const absentCount = applicableCount - attendedCount;

  return (
    <div className="training-page">
      {/* HEADER */}
      <div className="training-header">
        <div className="training-header-left">
          <div className="training-icon">
            <GraduationCap size={24} />
          </div>

          <div>
            <h1>Training Management</h1>
            <p>Safety Training Attendance System</p>
          </div>
        </div>

        <div className="training-actions">
          <button
            className="secondary-btn"
            onClick={() => {
              fetchEmployees();
              fetchPrograms();
            }}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <button
            className="primary-btn"
            onClick={() => setShowProgramForm(!showProgramForm)}
          >
            <Plus size={15} />
            New Program
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="training-stats">
        <div className="stat-card">
          <div className="stat-label">Total Employees</div>
          <div className="stat-value">{employees.length}</div>
          <Users size={20} />
        </div>

        <div className="stat-card green">
          <div className="stat-label">Attended</div>
          <div className="stat-value">{attendedCount}</div>
          <CheckCircle2 size={20} />
        </div>

        <div className="stat-card red">
          <div className="stat-label">Absent</div>
          <div className="stat-value">{absentCount}</div>
          <XCircle size={20} />
        </div>

        <div className="stat-card blue">
          <div className="stat-label">Applicable</div>
          <div className="stat-value">{applicableCount}</div>
          <Calendar size={20} />
        </div>
      </div>

      {/* PROGRAM FORM */}
      {showProgramForm && (
        <form className="program-form" onSubmit={createProgram}>
          <h3>Create Training Program</h3>

          <div className="program-grid">
            <select
              value={programForm.trainingMasterId}
              onChange={(e) =>
                setProgramForm({
                  ...programForm,
                  trainingMasterId: e.target.value,
                })
              }
              required
            >
              <option value="">Select Training Type</option>
              {trainingMasters.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.trainingTitle}
                </option>
              ))}
            </select>

            <select
              multiple
              value={programForm.departmentIds}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, (opt) => opt.value);
                setProgramForm({ ...programForm, departmentIds: values });
              }}
            >
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={programForm.trainingDate}
              onChange={(e) =>
                setProgramForm({ ...programForm, trainingDate: e.target.value })
              }
              required
            />

            <input
              type="text"
              placeholder="Venue"
              value={programForm.venue}
              onChange={(e) =>
                setProgramForm({ ...programForm, venue: e.target.value })
              }
            />

            <select
              value={programForm.trainerName}
              onChange={(e) =>
                setProgramForm({ ...programForm, trainerName: e.target.value })
              }
            >
              <option value="">Select Trainer</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.name}>
                  {emp.name} ({emp.employeeId})
                </option>
              ))}
            </select>

            {/* ADDED: free-text remarks/note on the training program */}
            <input
              type="text"
              placeholder="Remarks (e.g. annual refresher)"
              value={programForm.remarks}
              onChange={(e) =>
                setProgramForm({ ...programForm, remarks: e.target.value })
              }
            />
          </div>

          <button className="primary-btn" type="submit">
            <Save size={15} />
            Save Program
          </button>
        </form>
      )}

      {/* TOOLBAR */}
      <div className="training-toolbar">
        <div className="toolbar-left">
          <select
            value={selectedProgram}
            onChange={(e) => setSelectedProgram(e.target.value)}
          >
            <option value="">Select Training Program</option>
            {programs.map((program) => (
              <option key={program.id} value={program.id}>
                {program.title} - {program.department}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-search">
          <Search size={15} />
          <input
            type="text"
            placeholder="Filter by name, ID, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="toolbar-right" style={{ width: 320 }}>
          <Select
            placeholder="Search Employee..."
            isSearchable
            isClearable
            value={selectedEmployee}
            options={employees.map((emp) => ({
              value: emp.id,
              label: `${emp.name} (${emp.employeeId})`,
            }))}
            onChange={(selected) => setSelectedEmployee(selected)}
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="training-table-card">
        {loadingAttendance && (
          <div className="table-loading">Loading attendance…</div>
        )}

        {activeDepartmentIds.length > 0 && (
          <div className="department-filter-note">
            Showing employees from selected department(s) only —{" "}
            {departments
              .filter((d) => activeDepartmentIds.includes(d.id))
              .map((d) => d.name)
              .join(", ")}
          </div>
        )}

        <table className="training-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Applicable</th>
              <th>Attended</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.map((emp) => (
              <tr key={emp.id}>
                <td>
                  <div className="employee-info">
                    <div className="avatar">{emp.name?.charAt(0).toUpperCase()}</div>
                    <div>
                      <strong>{emp.name}</strong>
                      <small>{emp.email}</small>
                    </div>
                  </div>
                </td>

                <td>{emp.department?.name || "-"}</td>

                <td>
                  <input
                    type="checkbox"
                    checked={attendance[emp.id]?.applicable || false}
                    onChange={(e) =>
                      updateAttendance(emp.id, "applicable", e.target.checked)
                    }
                  />
                </td>

                <td>
                  <input
                    type="checkbox"
                    checked={attendance[emp.id]?.attended || false}
                    onChange={(e) =>
                      updateAttendance(emp.id, "attended", e.target.checked)
                    }
                    disabled={!attendance[emp.id]?.applicable}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADDED: EMPLOYEE COMPLETION PERCENTAGE (across all programs, not just the selected one) */}
      <div className="training-table-card">
        <h3 className="stats-heading">Employee Training Completion</h3>

        {loadingStats && <div className="table-loading">Loading stats…</div>}

        <table className="training-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Applicable</th>
              <th>Attended</th>
              <th>Completion %</th>
            </tr>
          </thead>

          <tbody>
            {employeeStats.length === 0 && !loadingStats && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", opacity: 0.6 }}>
                  No attendance data yet
                </td>
              </tr>
            )}

            {employeeStats.map((s) => (
              <tr key={s.employeeId}>
                <td>
                  <strong>{s.employeeName}</strong>{" "}
                  <small>({s.employeeCode})</small>
                </td>
                <td>{s.department}</td>
                <td>{s.applicableCount}</td>
                <td>{s.attendedCount}</td>
                <td>
                  <div className="completion-bar-wrap">
                    <div
                      className="completion-bar-fill"
                      style={{ width: `${s.percentage}%` }}
                    />
                    <span className="completion-bar-label">{s.percentage}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* SAVE */}
      <div className="training-footer">
        <button
          className="save-btn"
          onClick={saveAttendance}
          disabled={saving || !selectedProgram}
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Attendance"}
        </button>
      </div>
    </div>
  );
}