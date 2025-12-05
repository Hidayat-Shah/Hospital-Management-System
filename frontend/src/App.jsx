import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Header from "./components/Header";
import Layout from "./components/Layout";

// Public Pages
import Home from "./components/Home";
import About from "./components/About";
import Contact from "./components/Contact";

// Admin Pages
import AdminDashboard from "./Admin/AdminDashboard";
import ManageDoctors from "./Admin/ManageDoctors";
import ManageSpecialties from "./Admin/ManageSpecialties";
import AddSchedule from "./Admin/AddSchedule";
import ManageSchedules from "./Admin/ManageSchedules";
import AdminAppointments from "./Admin/AdminAppointments";
import ViewPatients from "./Admin/ViewPatients";

// Doctor Pages
import DoctorDashboard from "./DoctorSide/DoctorDashboard";
import DoctorProfile from "./DoctorSide/DoctorProfile";
import DoctorSchedule from "./DoctorSide/DoctorSchedule";
import DoctorAppointments from "./DoctorSide/DoctorAppointments";
import DoctorPatients from "./DoctorSide/DoctorPatients";

// Patient Pages
import PatientDashboard from "./Patient/PatientDashboard";
import BrowseDoctors from "./Patient/BrowseDoctors";
import DoctorAvailability from "./Patient/DoctorAvailability";
import PatientAppointments from "./Patient/PatientAppointments";

export default function App() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    const userRole = localStorage.getItem("role");
    setRole(userRole); // "admin", "doctor", "patient", or null
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ROUTES (Only Header) */}
        <Route
          path="/"
          element={
            <>
              <Header />
              <Home />
            </>
          }
        />
        <Route
          path="/about"
          element={
            <>
              <Header />
              <About />
            </>
          }
        />
        <Route
          path="/contact"
          element={
            <>
              <Header />
              <Contact />
            </>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:role/:token" element={<ResetPassword />} />

        {/* PROTECTED ROUTES (With Sidebar via Layout) */}
        {role && (
          <Route element={<Layout role={role} />}>
            {/* Admin */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/doctors" element={<ManageDoctors />} />
            <Route path="/admin/specialties" element={<ManageSpecialties />} />
            <Route path="/admin/schedule/add" element={<AddSchedule />} />
            <Route path="/admin/schedules" element={<ManageSchedules />} />
            <Route path="/admin/appointments" element={<AdminAppointments />} />
            <Route path="/admin/patients" element={<ViewPatients />} />

            {/* Doctor */}
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/profile" element={<DoctorProfile />} />
            <Route path="/doctor/schedule" element={<DoctorSchedule />} />
            <Route path="/doctor/appointments" element={<DoctorAppointments />} />
            <Route path="/doctor/patients" element={<DoctorPatients />} />

            {/* Patient */}
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route path="/patient/browse-doctors" element={<BrowseDoctors />} />
            <Route
              path="/patient/doctor/:doctorId/schedule"
              element={<DoctorAvailability />}
            />
            <Route path="/patient/appointments" element={<PatientAppointments />} />
          </Route>
        )}
      </Routes>
    </BrowserRouter>
  );
}
