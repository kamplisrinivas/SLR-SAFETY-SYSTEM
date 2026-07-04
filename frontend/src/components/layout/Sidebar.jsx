import { Link, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  ShieldAlert,
  ClipboardList,
  AlertTriangle,
  SearchCheck,
  FileText
} from "lucide-react";

export default function Sidebar() {

  const location = useLocation();

  const menus = [
    {
      name: " Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={20} />
    },
    {
      name: " Near Miss",
      path: "/nearmiss",
      icon: <ShieldAlert size={20} />
    },
    {
      name: " Audit",
      path: "/audit",
      icon: <ClipboardList size={20} />
    },
    {
      name: " CAPA",
      path: "/capa",
      icon: <AlertTriangle size={20} />
    },
    {
      name: " Findings",
      path: "/findings",
      icon: <SearchCheck size={20} />
    },
    {
  name: " Audit & Inspection",
  path: "/audit-inspection",
  icon: <SearchCheck size={20} />
},
    {
      name: " Reports",
      path: "/reports",
      icon: <FileText size={20} />
    }
  ];

  return (
    <div className="sidebar">

      {/* LOGO */}

      <div className="sidebar-logo">
        <h2>SLR Safety</h2>
        <p>Management System</p>
      </div>

      {/* MENU */}

      <div className="sidebar-menu">

        {menus.map((menu) => (

          <Link
            key={menu.path}
            to={menu.path}
            className={
              location.pathname === menu.path
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >

            <span className="icon">
              {menu.icon}
            </span>

            <span>
              {menu.name}
            </span>

          </Link>

        ))}

      </div>

    </div>
  );
}