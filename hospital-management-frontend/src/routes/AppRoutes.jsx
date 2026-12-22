import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import ProtectedRoute from '../components/common/ProtectedRoute';
import NotFound from '../components/common/NotFound';
import DashboardLayout from '../components/layout/DashboardLayout';
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import DoctorDashboard from '../pages/doctor/Dashboard';
import RegisterDoctor from '../pages/doctor/RegisterDoctor';
import DoctorList from '../pages/doctor/DoctorList';
import DoctorProfile from '../pages/doctor/DoctorProfile';
import EditDoctor from '../pages/doctor/EditDoctor';
import TechnicianDashboard from '../pages/technician/Dashboard';
import PatientDashboard from '../pages/patient/Dashboard';
import UnitsDashboard from '../pages/units/Dashboard';
import Hospital from '../pages/Hospital';

function RootRedirect() {
  const auth = useAuth();
  return <Navigate to={auth?.dashboardUrl || '/login'} replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin/:section" element={<Hospital />} />
            </Route>
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/register" element={<RegisterDoctor />} />
            <Route path="/doctor/list" element={<DoctorList />} />
            <Route path="/doctor/profile" element={<DoctorProfile />} />
            <Route path="/doctor/edit/:docid" element={<EditDoctor />} />
            <Route path="/technician/dashboard" element={<TechnicianDashboard />} />
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route path="/units/dashboard" element={<UnitsDashboard />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
