import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Box, CssBaseline } from '@mui/material';


import { AuthProvider } from './context/AuthContext';
import { ThemeProviderWrapper } from './context/ThemeContext';


import Sidebar from './components/Sidebar'; 
import PrivateRoute from './components/PrivateRoute';
import CompleteProfileModal from './components/CompleteProfileModal'; 


import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/home'; 
import CompleteProfile from './pages/CompleteProfile';
import Profile from './pages/Profile';
import MedicalRecords from './pages/patient/MedicalRecords';
import AdminDashboard from './pages/admin/AdminDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PatientDashboard from './pages/patient/PatientDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import DocumentPermissions from './pages/patient/DocumentPermissions'; 
import MyAppointments from './pages/patient/MyAppointments';
import PatientEmergency from './pages/patient/PatientEmergency';


import AdminDoctors from './pages/admin/AdminDoctors';
import AdminUsers from './pages/admin/AdminUsers';
import AdminVerifications from './pages/admin/AdminVerifications';
import MySchedule from './pages/doctor/MySchedule';
import MyPatients from './pages/doctor/MyPatients';
import DoctorEmergency from './pages/doctor/DoctorEmergency';
import MyReviews from './pages/doctor/MyReviews';


const Placeholder = ({ title }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', opacity: 0.7 }}>
        <h2>{title} Page</h2>
        <p>This feature is under development.</p>
        <button onClick={() => window.history.back()} style={{ padding: '10px 20px', marginTop: '20px', cursor: 'pointer' }}>Go Back</button>
    </div>
);


const AppLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
            <CssBaseline />
            
            {/* Sidebar Mounts ONCE here */}
            <Sidebar 
                open={sidebarOpen} 
                onToggle={() => setSidebarOpen(!sidebarOpen)} // Toggles state
                onVerifyClick={() => setModalOpen(true)}
            />

            {/* Pages load here without refreshing Sidebar */}
            <Box component="main" sx={{ flexGrow: 1, p: 0, transition: '0.3s', width: '100%' }}>
                <Outlet /> {/* This is where the page content loads */}
            </Box>

            <CompleteProfileModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </Box>
    );
};

function App() {
  return (
    <AuthProvider>
      <ThemeProviderWrapper>
        <Router>
            <Routes>
              {/* --- PUBLIC ROUTES (No Sidebar) --- */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />

              {/* --- PROTECTED ROUTES (WRAPPED IN LAYOUT) --- */}
              {/* This is the key: All these pages share the same AppLayout */}
              <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
                  
                  {/* PATIENT */}
                  <Route path="/patient/dashboard" element={<PatientDashboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/medical-records" element={<MedicalRecords />} />
                  <Route path="/patient/book-appointment" element={<BookAppointment />} />
                  <Route path="/patient/my-appointments" element={<MyAppointments />} />
                  <Route path="/patient/permissions" element={<DocumentPermissions />} />
                  <Route path="/patient/emergency" element={<PatientEmergency />} />
                  
                  {/* Legacy Redirects */}
                  <Route path="/patient-dashboard" element={<PatientDashboard />} /> 
                  <Route path="/appointments" element={<MyAppointments />} />

                  {/* DOCTOR */}
                  <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
                  <Route path="/doctor/schedule" element={<MySchedule />} />
                  <Route path="/doctor/patients" element={<MyPatients />} />
                  <Route path="/doctor/emergency" element={<DoctorEmergency />} />
                  <Route path="/doctor/reviews" element={<MyReviews />} />

                  {/* ADMIN */}
                  <Route path="/admin-dashboard" element={<AdminDashboard />} />
                  <Route path="/admin-verifications" element={<AdminVerifications />} />
                  <Route path="/admin-doctors" element={<AdminDoctors />} />
                  <Route path="/admin-users" element={<AdminUsers />} />

                  {/* SHARED / EXTRAS */}
                  <Route path="/prescriptions" element={<Placeholder title="Prescriptions" />} />
                  <Route path="/billing" element={<Placeholder title="Billing" />} />
                  <Route path="/chat" element={<Placeholder title="Chat" />} />
                  <Route path="/settings" element={<Placeholder title="Settings" />} />

              </Route>

              <Route path="*" element={<Login />} />
            </Routes>
        </Router>
      </ThemeProviderWrapper>
    </AuthProvider>
  );
}

export default App;