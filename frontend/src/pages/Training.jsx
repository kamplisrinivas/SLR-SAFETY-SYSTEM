import { useEffect, useMemo, useState } from "react";
import API from "../api/api";
import Select from "react-select";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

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
  ChevronLeft,
  ChevronRight,
  PieChart as PieChartIcon,
  BarChart3,
} from "lucide-react";

import "./Training.css";

// How many employees to show per page in the attendance table
const EMPLOYEES_PER_PAGE = 15;

// Colors used for the department pie chart slices (kept for any future multi-slice charts)
const PIE_COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

// Fixed colors for Present / Absent so they read consistently across every chart
const PRESENT_COLOR = "#16a34a";
const ABSENT_COLOR = "#ef4444";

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
  const [employeeStats, setEmployeeStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);

  

  // ADDED: current page for the attendance table (15 employees per page)
  const [currentPage, setCurrentPage] = useState(1);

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

  // Fetch per-employee attendance percentage across all programs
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
    fetchEmployeeStats();
  }, []);

  // Reload attendance any time the selected program changes
  useEffect(() => {
    fetchAttendanceForProgram(selectedProgram);
    setCurrentPage(1); // ADDED: jump back to page 1 whenever the program changes
  }, [selectedProgram]);

  // ADDED: jump back to page 1 whenever the visible employee list changes shape
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedEmployee]);

  // =========================
  // FILTER EMPLOYEES
  // =========================

  // Figure out which departments are "active" right now - the ones picked in
  // the open New Program form take priority (live preview while building a
  // program), otherwise fall back to the selected program's own departments.
  // Empty array means "no department filter, show everyone".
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

    // Only show employees belonging to the active departments, if any are set
    const departmentMatch =
      activeDepartmentIds.length === 0 || activeDepartmentIds.includes(emp.departmentId);

    return textMatch && employeeMatch && departmentMatch;
  });

  // ADDED: paginate the filtered list, 15 employees per page
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / EMPLOYEES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEmployees = filteredEmployees.slice(
    (safePage - 1) * EMPLOYEES_PER_PAGE,
    safePage * EMPLOYEES_PER_PAGE
  );

  const goToPage = (page) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  // ADDED: only show employees with a completion percentage greater than 1%
  // (hides employees sitting at 0% / not yet trained)
  const visibleEmployeeStats = employeeStats.filter((s) => s.percentage > 1);

  // ADDED: overall Present vs Absent totals across every employee/program,
  // used by the "Attendance Overview" pie chart so present/absent is visible at a glance
  const overallAttendanceData = useMemo(() => {
    let present = 0;
    let absent = 0;

    employeeStats.forEach((s) => {
      const applicable = s.applicableCount || 0;
      const attended = s.attendedCount || 0;

      present += attended;
      absent += Math.max(applicable - attended, 0);
    });

    return [
      { name: "Present", value: present },
      { name: "Absent", value: absent },
    ];
  }, [employeeStats]);

  const hasOverallAttendanceData =
    overallAttendanceData[0].value > 0 || overallAttendanceData[1].value > 0;

  // CHANGED: department-wise Present vs Absent counts (was completion % only),
  // used by the grouped bar chart so both present and absent are visible per department
  const departmentChartData = useMemo(() => {
    const byDept = {};

    employeeStats.forEach((s) => {
      const key = s.department || "Unassigned";
      if (!byDept[key]) {
        byDept[key] = { present: 0, absent: 0 };
      }

      const applicable = s.applicableCount || 0;
      const attended = s.attendedCount || 0;

      byDept[key].present += attended;
      byDept[key].absent += Math.max(applicable - attended, 0);
    });

    return Object.entries(byDept)
      .map(([name, { present, absent }]) => ({ name, present, absent }))
      .filter((d) => d.present > 0 || d.absent > 0);
  }, [employeeStats]);

  // ADDED: training trend - number of training programs conducted per month
  const trainingTrendData = useMemo(() => {
    const byMonth = {};

    programs.forEach((p) => {
      if (!p.trainingDate) return;
      const d = new Date(p.trainingDate);
      if (Number.isNaN(d.getTime())) return;

      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });

      if (!byMonth[key]) {
        byMonth[key] = { key, label, count: 0 };
      }
      byMonth[key].count += 1;
    });

    return Object.values(byMonth).sort((a, b) => (a.key > b.key ? 1 : -1));
  }, [programs]);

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
      fetchEmployeeStats();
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

  const departmentOptions = departments.map((dept) => ({
  value: dept.id,
  label: dept.name,
}));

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
  <div
    className="training-modal-overlay"
    onClick={() => setShowProgramForm(false)}
  >
    <div
      className="training-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="training-modal-header">
        <h3>Create Training Program</h3>

        <button
          type="button"
          className="training-close-btn"
          onClick={() => setShowProgramForm(false)}
        >
          ?
        </button>
      </div>

      <form className="program-form" onSubmit={createProgram}>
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

          <Select
    isMulti
    isSearchable
    closeMenuOnSelect={false}
    hideSelectedOptions={false}
    placeholder="?? Search departments..."
    options={departmentOptions}
    className="department-select"
    classNamePrefix="react-select"
    value={departmentOptions.filter(option =>
        programForm.departmentIds.includes(option.value)
    )}
    onChange={(selected) =>
        setProgramForm({
            ...programForm,
            departmentIds: selected
                ? selected.map(item => item.value)
                : [],
        })
    }
/>

          <input
            type="date"
            value={programForm.trainingDate}
            onChange={(e) =>
              setProgramForm({
                ...programForm,
                trainingDate: e.target.value,
              })
            }
            required
          />

          <input
            type="text"
            placeholder="Venue"
            value={programForm.venue}
            onChange={(e) =>
              setProgramForm({
                ...programForm,
                venue: e.target.value,
              })
            }
          />

          <select
            value={programForm.trainerName}
            onChange={(e) =>
              setProgramForm({
                ...programForm,
                trainerName: e.target.value,
              })
            }
          >
            <option value="">Select Trainer</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.name}>
                {emp.name} ({emp.employeeId})
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Remarks"
            value={programForm.remarks}
            onChange={(e) =>
              setProgramForm({
                ...programForm,
                remarks: e.target.value,
              })
            }
          />
        </div>

        <div className="training-modal-footer">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setShowProgramForm(false)}
          >
            Cancel
          </button>

          <button className="primary-btn" type="submit">
            <Save size={15} />
            Save Program
          </button>
        </div>
      </form>
    </div>
  </div>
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

{/* CHARTS: overall present/absent pie + present/absent by department bar + training trend bar */}
      <div className="charts-grid">
        <div className="training-table-card chart-card">
          <h3 className="stats-heading">
            <PieChartIcon size={18} />
            Attendance Overview
          </h3>

          {!hasOverallAttendanceData ? (
            <div className="table-loading">No attendance data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={overallAttendanceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={2}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                  >
                    <Cell fill={PRESENT_COLOR} />
                    <Cell fill={ABSENT_COLOR} />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="chart-legend">
                <span className="legend-chip">
                  <span
                    className="legend-swatch"
                    style={{ background: PRESENT_COLOR }}
                  />
                  Present ({overallAttendanceData[0].value})
                </span>
                <span className="legend-chip">
                  <span
                    className="legend-swatch"
                    style={{ background: ABSENT_COLOR }}
                  />
                  Absent ({overallAttendanceData[1].value})
                </span>
              </div>
            </>
          )}
        </div>

        <div className="training-table-card chart-card">
          <h3 className="stats-heading">
            <BarChart3 size={18} />
            Present vs Absent by Department
          </h3>

          {departmentChartData.length === 0 ? (
            <div className="table-loading">No department data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={departmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="present"
                    name="Present"
                    fill={PRESENT_COLOR}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="absent"
                    name="Absent"
                    fill={ABSENT_COLOR}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>

              <div className="chart-legend">
                <span className="legend-chip">
                  <span
                    className="legend-swatch"
                    style={{ background: PRESENT_COLOR }}
                  />
                  Present
                </span>
                <span className="legend-chip">
                  <span
                    className="legend-swatch"
                    style={{ background: ABSENT_COLOR }}
                  />
                  Absent
                </span>
              </div>
            </>
          )}
        </div>

        <div className="training-table-card chart-card">
          <h3 className="stats-heading">
            <BarChart3 size={18} />
            Training Trend (Programs / Month)
          </h3>

          {trainingTrendData.length === 0 ? (
            <div className="table-loading">No training programs yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={trainingTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Programs" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      

      {/* TABLE */}
      <div className="training-table-card">
        {loadingAttendance && (
          <div className="table-loading">Loading attendance…</div>
        )}

        {!selectedProgram && !loadingAttendance && (
          <div className="training-empty">
            Select a training program above to mark attendance.
          </div>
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

        {(selectedProgram || activeDepartmentIds.length > 0) && (
          <>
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
                {paginatedEmployees.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", opacity: 0.6 }}>
                      No employees match the current filters.
                    </td>
                  </tr>
                )}

                {paginatedEmployees.map((emp) => (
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

            {/* ADDED: pagination controls - 15 employees per page */}
            {filteredEmployees.length > EMPLOYEES_PER_PAGE && (
              <div className="pagination-bar">
                <span className="pagination-info">
                  Showing {(safePage - 1) * EMPLOYEES_PER_PAGE + 1}–
                  {Math.min(safePage * EMPLOYEES_PER_PAGE, filteredEmployees.length)} of{" "}
                  {filteredEmployees.length} employees
                </span>

                <div className="pagination-controls">
                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                  >
                    <ChevronLeft size={16} />
                    Prev
                  </button>

                  <span className="page-indicator">
                    Page {safePage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* SAVE (directly below the attendance table + pagination) */}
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

      

      {/* EMPLOYEE COMPLETION PERCENTAGE (across all programs, not just the selected one) */}
      <div className="training-table-card">
        <h3 className="stats-heading">Employee Training Completion</h3>
        <p className="stats-subnote">
          Only employees with completion above 1% are listed below.
        </p>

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
            {visibleEmployeeStats.length === 0 && !loadingStats && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", opacity: 0.6 }}>
                  No attendance data yet
                </td>
              </tr>
            )}

            {visibleEmployeeStats.map((s) => (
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
    </div>
  );
}