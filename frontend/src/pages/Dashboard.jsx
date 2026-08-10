import React, { useEffect, useState } from "react";
import "./Dashboard.css";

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
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from "recharts";

import {
  AlertTriangle,
  Activity,
  CheckCircle2,
  Clock3,
  Factory,
} from "lucide-react";

import API from "../api/api";
import AIAssistant from "./AIAssistant";

const COLORS = [
  "#7F1D1D",
  "#B45309",
  "#1D4ED8",
  "#166534",
  "#7C3AED",
  "#0F766E",
];

/* =========================
   KPI CARD
========================= */

function KPI({ title, value, icon: Icon, growth }) {
  return (
    <div className="kpi-card">
      <div className="kpi-header">
        <span>{title}</span>

        <small className="good">
          {growth}
        </small>
      </div>

      <h2>{value ?? 0}</h2>

      <div className="kpi-icon">
        <Icon size={24} />
      </div>
    </div>
  );
}

/* =========================
   DASHBOARD
========================= */

export default function Dashboard() {
  const [summary, setSummary] = useState({});
  const [departmentData, setDepartmentData] = useState([]);
  const [severityData, setSeverityData] = useState([]);
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  /* =========================
     NORMALIZE API COUNTS
  ========================= */

  const normalizeCount = (d) =>
    d?._count?._all ??
    d?._count ??
    d?.count ??
    0;

  /* =========================
     LOAD DASHBOARD DATA
  ========================= */

  const loadDashboard = async () => {
    try {
      const [
        summaryRes,
        deptRes,
        sevRes,
        statusRes,
      ] = await Promise.all([
        API.get("/analytics/summary"),
        API.get("/analytics/department"),
        API.get("/analytics/severity"),
        API.get("/analytics/status"),
      ]);

      setSummary(summaryRes.data?.data || {});

      setDepartmentData(
        (deptRes.data?.data || []).map((d) => ({
          name:
            d.department?.name ||
            d.department ||
            "Unknown",
          value: normalizeCount(d),
        }))
      );

      setSeverityData(
        (sevRes.data?.data || []).map((d) => ({
          name: d.severity || "Unknown",
          value: normalizeCount(d),
        }))
      );

      setStatusData(
        (statusRes.data?.data || []).map((d) => ({
          name: d.status || "Unknown",
          value: normalizeCount(d),
        }))
      );
    } catch (err) {
      console.error(
        "Dashboard loading error:",
        err
      );
    }
  };

  /* =========================
     KPI DATA
  ========================= */

  const cards = [
    {
      title: "Total Reports",
      value: summary.totalReports,
      icon: AlertTriangle,
      growth: "All Reports",
    },
    {
      title: "Open Reports",
      value: summary.openReports,
      icon: Clock3,
      growth: "Pending Review",
    },
    {
      title: "Under Review",
      value: summary.underReview,
      icon: Activity,
      growth: "Investigation",
    },
    {
      title: "Closed Reports",
      value: summary.closedReports,
      icon: CheckCircle2,
      growth: "Completed",
    },
    {
      title: "Findings",
      value: summary.findings,
      icon: AlertTriangle,
      growth: "Identified",
    },
    {
      title: "Index",
      value: summary.index,
      icon: Activity,
      growth: "Safety Index",
    },
  ];

  return (
    <div className="dashboard">

      {/* =========================
          HEADER
      ========================= */}

      <div className="hero">
        <div>
          <h1>Safety Management System</h1>

          <p>
            Enterprise-wide operational safety
            analytics & compliance overview
          </p>
        </div>

        <div className="status-card">
          <Factory size={22} />

          <div>
            <small>STATUS</small>
            <h4>SYSTEM ACTIVE</h4>
          </div>
        </div>
      </div>

      {/* =========================
          KPI SECTION
          SIX CARDS IN ONE ROW
      ========================= */}

      <div
        className="kpi-grid"
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(6, minmax(0, 1fr))",
          gap: "14px",
          width: "100%",
        }}
      >
        {cards.map((card, index) => (
          <KPI
            key={index}
            {...card}
          />
        ))}
      </div>

      {/* =========================
          MAIN LAYOUT
      ========================= */}

      <div className="main-layout">

        {/* =========================
            LEFT PANEL
        ========================= */}

        <div className="left-panel">

          {/* =========================
              TOP ROW
          ========================= */}

          <div className="top-row">

            {/* DEPARTMENT RISK */}

            <div className="card dept">

              <h3>
                Department Risk Distribution
              </h3>

              <ResponsiveContainer
                width="100%"
                height={320}
              >
                <PieChart>

                  <Pie
                    data={departmentData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    innerRadius={60}
                    paddingAngle={3}
                  >
                    {departmentData.map(
                      (_, index) => (
                        <Cell
                          key={index}
                          fill={
                            COLORS[
                              index %
                                COLORS.length
                            ]
                          }
                        />
                      )
                    )}
                  </Pie>

                  <Tooltip />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* =========================
                SEVERITY
            ========================= */}

            <div className="card severity">

              <h3>
                Severity Analytics
              </h3>

              <ResponsiveContainer
                width="100%"
                height={320}
              >
                <BarChart
                  data={severityData}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="name"
                  />

                  <YAxis />

                  <Tooltip />

                  <Bar
                    dataKey="value"
                    fill="#2563eb"
                    radius={[
                      10,
                      10,
                      0,
                      0,
                    ]}
                  />

                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* =========================
              CAPA
          ========================= */}

          <div className="card capa">

            <h3>
              CAPA Lifecycle Performance
            </h3>

            <ResponsiveContainer
              width="100%"
              height={360}
            >
              <AreaChart
                data={statusData}
              >

                <defs>

                  <linearGradient
                    id="gradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="5%"
                      stopColor="#7F1D1D"
                      stopOpacity={0.5}
                    />

                    <stop
                      offset="95%"
                      stopColor="#7F1D1D"
                      stopOpacity={0}
                    />

                  </linearGradient>

                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="name"
                />

                <YAxis />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#7F1D1D"
                  strokeWidth={4}
                  fill="url(#gradient)"
                />

              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* =========================
            AI ASSISTANT
        ========================= */}

        <div className="ai">
          <AIAssistant />
        </div>

      </div>
    </div>
  );
}