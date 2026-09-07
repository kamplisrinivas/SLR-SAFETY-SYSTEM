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
  Users as UsersIcon,
} from "lucide-react";

import { useState, useEffect } from "react";
import API from "../../api/api";
import RespondModal from "../../pages/RespondModal";
import "./Layout.css";
import logo from "../../utils/new_one.png";

/* =========================================================
   NAVIGATION ITEMS
========================================================= */
const user = JSON.parse(localStorage.getItem("user") || "{}");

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

  // Only ADMIN can see Users
  ...(user?.role === "ADMIN"
    ? [
        {
          to: "/users",
          label: "Users",
          icon: <UsersIcon size={16} />,
        },
      ]
    : []),
];

/* =========================================================
   BREADCRUMB
========================================================= */

function Breadcrumb() {
  const location = useLocation();

  const parts = location.pathname.split("/").filter(Boolean);

  return (
    <div className="breadcrumb">
      <span className="bc-root">Home</span>

      {parts.map((part, i) => (
        <div key={i} className="bc-item">
          <ChevronRight size={14} />

          <span className={i === parts.length - 1 ? "bc-current" : "bc-link"}>
            {part.charAt(0).toUpperCase() + part.slice(1)}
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

  const [search, setSearch] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [showHDPopup, setShowHDPopup] = useState(false);
  const [showNearMissPopup, setShowNearMissPopup] = useState(false);

  const [selectedNotification, setSelectedNotification] = useState(null);

  const [hdRemark, setHdRemark] = useState("");
  const [hdStatus, setHdStatus] = useState("");

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notification) => {
    await markAsRead(notification.id);

    if (notification.type === "HORIZONTAL_DEPLOYMENT") {
      const res = await API.get(
        `/horizontal-deployment/deployment/${notification.referenceId}`
      );

      setSelectedNotification(res.data.data);
      setShowHDPopup(true);
      return;
    }

    if (notification.type === "NEAR_MISS") {
      const res = await API.get(`/near-miss/${notification.referenceId}`);

      setSelectedNotification(res.data.data);
      setShowNearMissPopup(true);
      return;
    }

    // NEAR_MISS_RESPONDED and any other types: just mark as read, no popup
  };

  const submitHDResponse = async () => {
  if (hdStatus === "REJECTED" && !hdRemark.trim()) {
    alert("Remark is mandatory.");
    return;
  }

  try {
    const res = await API.patch(
      `/horizontal-deployment/${selectedNotification.id}/respond`,
      {
        responseStatus: hdStatus, // was: status
        responseRemark: hdRemark, // was: remark
      }
    );

    console.log("API Response:", res.data);

    alert("Response Submitted");

    setShowHDPopup(false);
    setHdStatus("");
    setHdRemark("");
  } catch (err) {
    console.log("Error:", err.response?.data);
    alert(err.response?.data?.message || "Failed");
  }
};

  const user = JSON.parse(localStorage.getItem("user") || "{}");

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

      <header
  className="topbar"
  style={{
    background:
      "linear-gradient(110deg, #292d32 0%, #41464d 38%, #5a3030 70%, #7f1d1d 100%)",
  }}
>
        {/* LEFT SECTION */}

        <div className="topbar-left">
          {/* BRAND */}

          <div className="brand-wrap">
            <div className="brand-logo">
              <img src={logo} alt="SLR Metaliks Logo" className="logo-img" />
            </div>

            <div className="brand-meta">
              <span className="brand-name">SLR Metaliks Limited.</span>

              <small>Enterprise Safety System</small>
            </div>
          </div>

          {/* NAVIGATION */}

          <nav className="top-navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* RIGHT SECTION */}

        <div className="topbar-right">
          {/* SEARCH */}  

          <div className="search-box">
            <Search size={15} className="search-icon" />

            <input
              type="text"
              placeholder="Search safety records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* LIVE STATUS */}

          <div className="live-chip">
            <Activity size={14} />
            <span>Live Monitoring</span>
          </div>

          {/* ACTION BUTTONS */}

          <div style={{ position: "relative" }}>
            <button
              className="icon-btn"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={17} />

              {notifications.some((n) => !n.isRead) && (
                <span className="notif-dot" />
              )}
            </button>

            {showNotifications && (
              <div className="notification-dropdown">
                {notifications.filter((n) => !n.isRead).length === 0 ? (
                  <div style={{ padding: 15 }}>No notifications</div>
                ) : (
                  notifications
                    .filter((n) => !n.isRead)
                    .map((n) => (
                      <div
                        key={n.id}
                        className="notification-item unread"
                        onClick={() => handleNotificationClick(n)}
                      >
                        <strong>{n.title}</strong>

                        <div>{n.message}</div>

                        <small>
                          {new Date(n.createdAt).toLocaleString()}
                        </small>
                      </div>
                    ))
                )}
              </div>
            )}
            

            
          </div>

          <button className="icon-btn">
            <HelpCircle size={17} />
          </button>

          {/* USER */}

          <div className="user-box">
            <div className="avatar">{initials}</div>

            <div className="user-meta">
              <span>{user?.name || "Admin"}</span>

              <small>Enterprise User</small>
            </div>
          </div>

          {/* LOGOUT */}

          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* ================================================= */}
      {/* PAGE CONTENT */}
      {/* ================================================= */}

      <main className="page-content">
        <Outlet />
      </main>

      {showHDPopup && (
              <div className="modal-overlay">
                <div className="modal-card">
                  <h2>Horizontal Deployment</h2>

                  <p>
                    <strong>CAPA :</strong>{" "}
                    {selectedNotification?.capa?.capaNumber}
                  </p>

                  <p>
                    <strong>Caution :</strong> {selectedNotification?.caution}
                  </p>

                  <div style={{ display: "flex", gap: 10, marginTop:20 }}>
                    <button
                      className={hdStatus === "ACCEPTED" ? "active-btn" : ""}
                      onClick={() => setHdStatus("ACCEPTED")}
                    >
                      Accept
                    </button>

                    <button
                      className={hdStatus === "REJECTED" ? "reject-btn" : ""}
                      onClick={() => setHdStatus("REJECTED")}
                    >
                      Reject
                    </button>
                  </div>

                  {hdStatus === "REJECTED" && (
                    <textarea
                      placeholder="Enter Remark"
                      value={hdRemark}
                      onChange={(e) => setHdRemark(e.target.value)}
                    />
                  )}

                  <div
                    style={{
                      marginTop: 20,
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 10,
                    }}
                  >
                    <button onClick={() => setShowHDPopup(false)}>Cancel</button>

                    <button onClick={submitHDResponse}>Submit</button>
                  </div>
                </div>
              </div>
            )}
            
            {showNearMissPopup && (
              <RespondModal
                nearMiss={selectedNotification}
                onClose={() => setShowNearMissPopup(false)}
                onSubmitted={loadNotifications}
              />
            )}
            
    </div>
  );
}

