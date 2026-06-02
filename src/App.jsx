import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import StudentLayout from './layouts/StudentLayout';

// Auth
import Login from './pages/Login';

// Admin pages
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Students from './pages/Students';
import Registrations from './pages/Registrations';
import Invoices from './pages/Invoices';
import Contracts from './pages/Contracts';
import AdminNotifications from './pages/AdminNotifications';
import Reports from './pages/Reports';
import TransferRequests from './pages/TransferRequests';

// Student pages
import StudentDashboard from './pages/StudentDashboard';
import StudentRooms from './pages/StudentRooms';
import StudentInvoices from './pages/StudentInvoices';
import StudentNotifications from './pages/StudentNotifications';
import StudentProfile from './pages/StudentProfile';
import StudentContracts from './pages/StudentContracts';

import './styles/html-ui.css';

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ className: 'react-hot-toast' }} />
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="registrations" element={<Registrations />} />
          <Route path="contracts" element={<Contracts />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="transfer-requests" element={<TransferRequests />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="rooms" element={<StudentRooms />} />
          <Route path="contracts" element={<StudentContracts />} />
          <Route path="invoices" element={<StudentInvoices />} />
          <Route path="notifications" element={<StudentNotifications />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
