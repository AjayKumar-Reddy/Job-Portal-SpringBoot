import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import CreateJob from './pages/CreateJob';
import CreateCompany from './pages/CreateCompany';
import MyApplications from './pages/MyApplications';
import MyJobs from './pages/MyJobs';
import AdminDashboard from './pages/AdminDashboard';
import JobApplications from './pages/JobApplications';
import OAuthCallback from './pages/OAuthCallback';
import Profile from './pages/Profile';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
      </Route>

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/oauth-success" element={<OAuthCallback />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
         <Route path="/" element={<MainLayout />}>
            {/* Candidate Routes */}
            <Route element={<ProtectedRoute allowedRoles={['CANDIDATE']} />}>
                 <Route path="my-applications" element={<MyApplications />} />
                 <Route path="profile" element={<Profile />} />
            </Route>

            {/* Recruiter Routes */}
            <Route element={<ProtectedRoute allowedRoles={['RECRUITER']} />}>
                <Route path="recruiter/create-job" element={<CreateJob />} />
                <Route path="recruiter/companies" element={<CreateCompany />} />
                <Route path="recruiter/jobs" element={<MyJobs />} />
                <Route path="recruiter/job/:jobId/applications" element={<JobApplications />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="admin" element={<AdminDashboard />} />
            </Route>
         </Route>
      </Route>
    </Routes>
  );
}

export default App;
