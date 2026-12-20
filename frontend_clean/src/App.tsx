import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { SuperAdminDashboard } from './pages/dashboards/SuperAdminDashboard';
import { InstitutionAdminDashboard } from './pages/dashboards/InstitutionAdminDashboard';
import { QuestionSetterDashboard } from './pages/dashboards/QuestionSetterDashboard';
import { TrusteeDashboard } from './pages/dashboards/TrusteeDashboard';
import { ExamCentreDashboard } from './pages/dashboards/ExamCentreDashboard';
import { InvestigatorDashboard } from './pages/dashboards/InvestigatorDashboard';
import { QuestionBankPage } from './pages/QuestionBankPage';
import { ExamManagementPage } from './pages/ExamManagementPage';
import { PaperManagementPage } from './pages/PaperManagementPage';
import { ApprovalPage } from './pages/ApprovalPage';
import { DistributionPage } from './pages/DistributionPage';
import { VerificationPage } from './pages/VerificationPage';
import { InvestigationPage } from './pages/InvestigationPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { ProfilePage } from './pages/ProfilePage';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/dashboard" element={<DashboardRouter />} />
                <Route path="/questions" element={<QuestionBankPage />} />
                <Route path="/exams" element={<ExamManagementPage />} />
                <Route path="/papers" element={<PaperManagementPage />} />
                <Route path="/approvals" element={<ApprovalPage />} />
                <Route path="/distributions" element={<DistributionPage />} />
                <Route path="/verification" element={<VerificationPage />} />
                <Route path="/investigations" element={<InvestigationPage />} />
                <Route path="/audit-logs" element={<AuditLogsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function DashboardRouter() {
  const { user } = useAuth();

  switch (user?.role) {
    case 'super_admin':
      return <SuperAdminDashboard />;
    case 'institution_admin':
      return <InstitutionAdminDashboard />;
    case 'question_setter':
      return <QuestionSetterDashboard />;
    case 'trustee':
      return <TrusteeDashboard />;
    case 'exam_centre':
      return <ExamCentreDashboard />;
    case 'investigator':
      return <InvestigatorDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return <AppRoutes />;
}