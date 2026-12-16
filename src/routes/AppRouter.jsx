import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";

import ProtectedRoute from "./ProtectedRoute";
import PublicOnlyRoute from "./PublicOnlyRoute";

import Home from "../pages/public/Home";
import Booking from "../pages/public/Booking";
import ManageAppointment from "../pages/public/ManageAppointment";
import Privacy from "../pages/public/Privacy";

// El panel se carga recién al entrar a /admin: el cliente que reserva no
// descarga el panel, jsPDF ni socket.io.
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const Login = lazy(() => import("../pages/admin/Login"));
const Dashboard = lazy(() => import("../pages/admin/Dashboard"));
const Calendar = lazy(() => import("../pages/admin/Calendar"));
const Clients = lazy(() => import("../pages/admin/Clients"));
const Cashbox = lazy(() => import("../pages/admin/Cashbox"));
const Settings = lazy(() => import("../pages/admin/Settings"));
const Exports = lazy(() => import("../pages/admin/Exports"));
const MonthlyReport = lazy(() => import("../pages/admin/MonthlyReport"));

import NotFound from "../pages/NotFound";

export default function AppRouter() {
  return (
    <Suspense fallback={null}>
    <Routes>
      {/* ================= PUBLIC ================= */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="reservar" element={<Booking />} />

        <Route path="turno" element={<ManageAppointment />} />
        <Route path="privacidad" element={<Privacy />} />
      </Route>

      {/* ================= ADMIN LOGIN ================= */}
      <Route
        path="/admin/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />

      {/* ================= ADMIN PANEL ================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="clients" element={<Clients />} />
        <Route path="cashbox" element={<Cashbox />} />
        <Route path="settings" element={<Settings />} />
        <Route path="exports" element={<Exports />} />
        <Route path="monthly" element={<MonthlyReport />} />
      </Route>

      {/* ================= 404 ================= */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  );
}