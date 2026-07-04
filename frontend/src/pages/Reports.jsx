export default function Reports() {
  return (
    <div className="page">
      <h1>Reports & Analytics</h1>

      <div className="card-grid">

        <div className="card">
          <h3>Weekly Reports</h3>
          <p>Created vs Closed Cases</p>
        </div>

        <div className="card">
          <h3>Monthly Scorecard</h3>
          <p>Department-wise Safety Performance</p>
        </div>

        <div className="card">
          <h3>CAPA Aging</h3>
          <p>Overdue and Pending Actions</p>
        </div>

        <div className="card">
          <h3>Trend Analysis</h3>
          <p>Unsafe Act / Unsafe Condition Trends</p>
        </div>

      </div>
    </div>
  );
}