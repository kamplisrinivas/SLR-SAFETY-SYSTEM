import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NearMiss from "./pages/NearMiss";
import Audit from "./pages/Audit";
import CAPAList from "./pages/CAPAList";
import Reports from "./pages/Reports";
import AuditInspection from "./pages/AuditInspection";
import Findings from "./pages/Findings";
import Training from "./pages/Training";
import ChangePassword from "./pages/ChangePassword";
import Users from "./pages/Users";

import Layout from "./components/layout/Layout";

//
// ================= LOGIN ROUTE =================
//
const LoginRoute = () => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token) {
    return <Login />;
  }

  if (user?.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  return <Navigate to="/dashboard" replace />;
};

//
// ================= PROTECTED ROUTE =================
//
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user?.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  return children;
};

// ================= ADMIN ROUTE =================
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user?.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  if (user?.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

//
// ================= APP =================
//
export default function App() {
  return (
    <Routes>

      {/* LOGIN */}
      <Route path="/login" element={<LoginRoute />} />

      {/* CHANGE PASSWORD (PUBLIC BUT REQUIRED STEP) */}
      <Route path="/change-password" element={<ChangePassword />} />

      {/* PROTECTED APP */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="nearmiss" element={<NearMiss />} />
        <Route path="audit" element={<Audit />} />
        <Route path="capa" element={<CAPAList />} />
        <Route path="reports" element={<Reports />} />
        <Route path="audit-inspection" element={<AuditInspection />} />
        <Route path="findings" element={<Findings />} />
        <Route path="training" element={<Training />} />

        <Route
  path="users"
  element={
    <AdminRoute>
      <Users />
    </AdminRoute>
  }
/>

      </Route>

      {/* FALLBACK */}
      <Route
        path="*"
        element={
          localStorage.getItem("token")
            ? <Navigate to="/dashboard" replace />
            : <Navigate to="/login" replace />
        }
      />

    </Routes>
  );
}