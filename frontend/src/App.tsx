import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import PrivateRoute from './routes/PrivateRoute';

// Donor Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import CreateDonation from './pages/donor/CreateDonation';
import DonationTracker from './pages/donor/DonationTracker';
import ImpactPanel from './pages/donor/ImpactPanel';

// NGO Pages
import NGODashboard from './pages/ngo/NGODashboard';
import IncomingRequests from './pages/ngo/IncomingRequests';
import CapacitySettings from './pages/ngo/CapacitySettings';
import PickupPlanner from './pages/ngo/PickupPlanner';
import MyPickups from './pages/ngo/MyPickups';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Donor Routes */}
      <Route path="/donor-dashboard" element={<PrivateRoute requiredRole="donor"><DonorDashboard /></PrivateRoute>} />
      <Route path="/donor/create-donation" element={<PrivateRoute requiredRole="donor"><CreateDonation /></PrivateRoute>} />
      <Route path="/donor/tracker" element={<PrivateRoute requiredRole="donor"><DonationTracker /></PrivateRoute>} />
      <Route path="/donor/impact" element={<PrivateRoute requiredRole="donor"><ImpactPanel /></PrivateRoute>} />

      {/* NGO Routes */}
      <Route path="/ngo-dashboard" element={<PrivateRoute requiredRole="ngo"><NGODashboard /></PrivateRoute>} />
      <Route path="/ngo/incoming" element={<PrivateRoute requiredRole="ngo"><IncomingRequests /></PrivateRoute>} />
      <Route path="/ngo/capacity" element={<PrivateRoute requiredRole="ngo"><CapacitySettings /></PrivateRoute>} />
      <Route path="/ngo/planner" element={<PrivateRoute requiredRole="ngo"><PickupPlanner /></PrivateRoute>} />
      <Route path="/ngo/pickups" element={<PrivateRoute requiredRole="ngo"><MyPickups /></PrivateRoute>} />
    </Routes>
  );
}

export default App;