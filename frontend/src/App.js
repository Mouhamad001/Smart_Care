import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './index.css';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';

// Layout Components
import AdminLayout from './components/layout/AdminLayout';
import DoctorLayout from './components/layout/DoctorLayout';
import PatientLayout from './components/layout/PatientLayout';

// Page Components
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import EmailVerification from './pages/auth/EmailVerification';
import PasswordReset from './pages/auth/PasswordReset';

// Dashboard Components
import Dashboard from './pages/Dashboard';
import Appointments from './pages/appointments/Appointments';
import AppointmentBooking from './pages/appointments/AppointmentBooking';
import DoctorSearch from './pages/appointments/DoctorSearch';

// Forum Components
import Forum from './pages/forum/Forum';
import QuestionDetail from './pages/forum/QuestionDetail';
import CreateQuestion from './pages/forum/CreateQuestion';

// Profile Components
import DoctorProfile from './pages/profile/DoctorProfile';
import PatientProfile from './pages/profile/PatientProfile';
import Notifications from './pages/Notifications';

// Admin Components
import AdminDashboard from './pages/admin/AdminDashboard';

// Doctor Components
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorSchedule from './pages/doctor/DoctorSchedule';

// Components
import PrivateRoute from './components/auth/PrivateRoute';
import RoleRoute from './components/auth/RoleRoute';
import SmartHome from './components/auth/SmartHome';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <div className="App">
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/verify-email" element={<EmailVerification />} />
                <Route path="/reset-password" element={<PasswordReset />} />

                {/* Protected Routes */}
                <Route
                  path="/"
                  element={
                    <PrivateRoute>
                      <SmartHome />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/dashboard"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <Dashboard />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />

                {/* Appointment Routes */}
                <Route
                  path="/appointments"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <Appointments />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/appointments/book"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <AppointmentBooking />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/book-appointment"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <AppointmentBooking />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/doctors"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <DoctorSearch />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />

                {/* Forum Routes */}
                <Route
                  path="/forum"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <Forum />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/forum/question/:id"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <QuestionDetail />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/forum/create"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <CreateQuestion />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />

                {/* Profile Routes */}
                <Route
                  path="/profile"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <PatientProfile />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />

                {/* Notifications Route */}
                <Route
                  path="/notifications"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <Notifications />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/doctor/:id"
                  element={
                    <PrivateRoute>
                      <PatientLayout>
                        <DoctorProfile />
                      </PatientLayout>
                    </PrivateRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <AdminLayout>
                        <AdminDashboard />
                      </AdminLayout>
                    </RoleRoute>
                  }
                />

                {/* Doctor Routes */}
                <Route
                  path="/doctor/dashboard"
                  element={
                    <RoleRoute allowedRoles={['doctor']}>
                      <DoctorLayout>
                        <DoctorDashboard />
                      </DoctorLayout>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/doctor/appointments"
                  element={
                    <RoleRoute allowedRoles={['doctor']}>
                      <DoctorLayout>
                        <DoctorAppointments />
                      </DoctorLayout>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/doctor/schedule"
                  element={
                    <RoleRoute allowedRoles={['doctor']}>
                      <DoctorLayout>
                        <DoctorSchedule />
                      </DoctorLayout>
                    </RoleRoute>
                  }
                />

                {/* Catch all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>

              {/* Toast notifications */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#10B981',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    duration: 5000,
                    iconTheme: {
                      primary: '#EF4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
