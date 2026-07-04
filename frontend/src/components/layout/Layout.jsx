// Layout.jsx — Enterprise Corporate Top Navigation Layout

import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  ShieldAlert,
  ClipboardList,
  AlertTriangle,
  SearchCheck,
  FileText,
  Bell,
  HelpCircle,
  LogOut,
  Search,
  Activity,
  ChevronRight,
} from "lucide-react";

import { useState } from "react";

import "./Layout.css";
import logo from "../../utils/SLR_Logo-removebg-preview.png";

/* =========================================================
   NAVIGATION ITEMS
========================================================= */

const NAV_ITEMS = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard size={16} />,
  },
  {
    to: "/nearmiss",
    label: "Near Miss",
    icon: <ShieldAlert size={16} />,
  },
  // {
  //   to: "/audit",
  //   label: "Audit",
  //   icon: <ClipboardList size={16} />,
  // },
  {
    to: "/capa",
    label: "CAPA",
    icon: <AlertTriangle size={16} />,
  },
  {
     to: "/Training",
     label: "Trainings Details",
     icon: <SearchCheck size={16} />,
   },
   {
  to: "/audit-inspection",
  label: "Audit & Inspection",
  icon: <SearchCheck size={16} />,
},
  // {
  //   to: "/findings",
  //   label: "Findings",
  //   icon: <SearchCheck size={16} />,
  // },
  {
    to: "/reports",
    label: "Reports",
    icon: <FileText size={16} />,
  },
];

/* =========================================================
   BREADCRUMB
========================================================= */

function Breadcrumb() {

  const location = useLocation();

  const parts =
    location.pathname
      .split("/")
      .filter(Boolean);

  return (
    <div className="breadcrumb">

      <span className="bc-root">
        Home
      </span>

      {parts.map((part, i) => (

        <div
          key={i}
          className="bc-item"
        >

          <ChevronRight size={14} />

          <span
            className={
              i === parts.length - 1
                ? "bc-current"
                : "bc-link"
            }
          >
            {part.charAt(0).toUpperCase() +
              part.slice(1)}
          </span>

        </div>

      ))}

    </div>
  );
}

/* =========================================================
   MAIN LAYOUT
========================================================= */

export default function Layout() {

  const navigate = useNavigate();

  const [search, setSearch] =
    useState("");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SA";

  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="layout-shell">

      {/* ================================================= */}
      {/* TOP NAVBAR */}
      {/* ================================================= */}

      <header className="topbar">

        {/* LEFT SECTION */}

        <div className="topbar-left">

          {/* BRAND */}

          <div className="brand-wrap">
  <div className="brand-logo">
    <img src={logo} alt="SLR Metaliks Logo" className="logo-img" />
  </div>

  <div className="brand-meta">
    <span className="brand-name">
      SLR METALIKS
    </span>

    <small>
      Enterprise Safety System
    </small>
  </div>
</div>

          {/* NAVIGATION */}

          <nav className="top-navigation">

            {NAV_ITEMS.map((item) => (

              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `nav-link ${
                    isActive ? "active" : ""
                  }`
                }
              >

                {item.icon}

                <span>
                  {item.label}
                </span>

              </NavLink>

            ))}

          </nav>

        </div>

        {/* RIGHT SECTION */}

        <div className="topbar-right">

          {/* SEARCH */}

          <div className="search-box">

            <Search
              size={15}
              className="search-icon"
            />

            <input
              type="text"
              placeholder="Search safety records..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />

          </div>

          {/* LIVE STATUS */}

          <div className="live-chip">

            <Activity size={14} />

            <span>
              Live Monitoring
            </span>

          </div>

          {/* ACTION BUTTONS */}

          <button className="icon-btn">

            <Bell size={17} />

            <span className="notif-dot" />

          </button>

          <button className="icon-btn">

            <HelpCircle size={17} />

          </button>

          {/* USER */}

          <div className="user-box">

            <div className="avatar">
              {initials}
            </div>

            <div className="user-meta">

              <span>
                {user?.name ||
                  "Admin"}
              </span>

              <small>
                Enterprise User
              </small>

            </div>

          </div>

          {/* LOGOUT */}

          <button
            className="logout-btn"
            onClick={handleLogout}
          >

            <LogOut size={16} />

          </button>

        </div>

      </header>

      {/* ================================================= */}
      {/* PAGE HEADER */}
      {/* ================================================= */}

      

      {/* ================================================= */}
      {/* PAGE CONTENT */}
      {/* ================================================= */}

      <main className="page-content">

        <Outlet />

      </main>

    </div>
  );
}