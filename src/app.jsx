import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import ErrorBoundary from './components/ErrorBoundary';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import PublicLayout from './components/PublicLayout';
import StudentLayout from './components/StudentLayout';
import { AuthProvider } from './context/AuthContext';
import AboutPage from './pages/AboutPage';
import AccountPage from './pages/AccountPage';
import LandingPage from './pages/LandingPage';
import ListeningPage from './pages/ListeningPage';
import LoginPage from './pages/LoginPage';
import ProgressPage from './pages/ProgressPage';
import ReadingPage from './pages/ReadingPage';
import RegisterPage from './pages/RegisterPage';
import SpeakingPage from './pages/SpeakingPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminOverview from './pages/admin/AdminOverview';
import AdminQuestions from './pages/admin/AdminQuestions';
import AdminStudents from './pages/admin/AdminStudents';
import AdminTeam from './pages/admin/AdminTeam';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            {/* Public / Landing Layout */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Route>

            {/* Auth Pages */}
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>
              }
            />

            {/* Student Layout (Authenticated Header + 3-Line Hamburger Drawer) */}
            <Route
              element={
                <ProtectedRoute>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<StudentDashboard />} />
              <Route path="/listening" element={<ListeningPage />} />
              <Route path="/reading" element={<ReadingPage />} />
              <Route path="/speaking" element={<SpeakingPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/app-about" element={<AboutPage />} />
            </Route>

            {/* Admin Layout (Persistent Sidebar — Strict Admin Role Guard) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin disallowGuest>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverview />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="questions" element={<AdminQuestions />} />
              <Route path="team" element={<AdminTeam />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}