import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { ROLES } from '../services/mockData';
import { useAuth } from '../context/AuthContext';
import { getRoleHomeRoute } from '../services/authService';

// Common Pages
import LandingPage from '../pages/common/LandingPage';
import LoginPage from '../pages/common/LoginPage';
import RegisterPage from '../pages/common/RegisterPage';
import UnauthorizedPage from '../pages/common/UnauthorizedPage';

// Learner Pages
import LearnerDashboard from '../pages/learner/LearnerDashboard';
import ExploreResources from '../pages/learner/ExploreResources';
import ResourceDetails from '../pages/learner/ResourceDetails';
import LearningPaths from '../pages/learner/LearningPaths';
import MyBookmarks from '../pages/learner/MyBookmarks';
import MyProgress from '../pages/learner/MyProgress';

// Contributor Pages
import ContributorDashboard from '../pages/contributor/ContributorDashboard';
import SubmitResource from '../pages/contributor/SubmitResource';
import MySubmissions from '../pages/contributor/MySubmissions';

// Reviewer Pages
import ReviewerDashboard from '../pages/reviewer/ReviewerDashboard';
import PendingReviews from '../pages/reviewer/PendingReviews';
import ReviewDetails from '../pages/reviewer/ReviewDetails';
import ReviewHistory from '../pages/reviewer/ReviewHistory';
import AdminDashboard from '../pages/admin/AdminDashboard';

function GuestOnlyRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <GuestOnlyRoute>
            <LandingPage />
          </GuestOnlyRoute>
        }
      />
      <Route path="/explore" element={<ExploreResources />} />
      <Route path="/resources/:id" element={<ResourceDetails />} />
      <Route
        path="/login"
        element={
          <GuestOnlyRoute>
            <LoginPage />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnlyRoute>
            <RegisterPage />
          </GuestOnlyRoute>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Learner Protected Routes */}
      <Route
        path="/learner/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.LEARNER]}>
            <LearnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learner/explore"
        element={
          <ProtectedRoute allowedRoles={[ROLES.LEARNER]}>
            <ExploreResources />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learner/resources/:id"
        element={
          <ProtectedRoute allowedRoles={[ROLES.LEARNER]}>
            <ResourceDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learner/paths"
        element={
          <ProtectedRoute allowedRoles={[ROLES.LEARNER]}>
            <LearningPaths />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learner/bookmarks"
        element={
          <ProtectedRoute allowedRoles={[ROLES.LEARNER]}>
            <MyBookmarks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/learner/progress"
        element={
          <ProtectedRoute allowedRoles={[ROLES.LEARNER]}>
            <MyProgress />
          </ProtectedRoute>
        }
      />

      {/* Contributor Protected Routes */}
      <Route
        path="/contributor/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CONTRIBUTOR]}>
            <ContributorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contributor/submit"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CONTRIBUTOR]}>
            <SubmitResource />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contributor/submissions"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CONTRIBUTOR]}>
            <MySubmissions />
          </ProtectedRoute>
        }
      />

      {/* Reviewer Protected Routes */}
      <Route
        path="/reviewer/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.REVIEWER]}>
            <ReviewerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviewer/pending"
        element={
          <ProtectedRoute allowedRoles={[ROLES.REVIEWER]}>
            <PendingReviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviewer/reviews/:id"
        element={
          <ProtectedRoute allowedRoles={[ROLES.REVIEWER]}>
            <ReviewDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviewer/history"
        element={
          <ProtectedRoute allowedRoles={[ROLES.REVIEWER]}>
            <ReviewHistory />
          </ProtectedRoute>
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
