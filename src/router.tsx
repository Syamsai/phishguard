import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/app-shell';
import { AdminGuard } from '@/components/layout/admin-guard';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// Lazy-loaded pages
const LoginPage = lazy(() => import('@/pages/login'));
const RegisterPage = lazy(() => import('@/pages/register'));
const DashboardPage = lazy(() => import('@/pages/dashboard'));
const AnalyzePage = lazy(() => import('@/pages/analyze'));
const HistoryPage = lazy(() => import('@/pages/history'));
const SubmissionDetailPage = lazy(() => import('@/pages/submission-detail'));
const QuizListPage = lazy(() => import('@/pages/quiz-list'));
const QuizPage = lazy(() => import('@/pages/quiz'));
const LeaderboardPage = lazy(() => import('@/pages/leaderboard'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/dashboard'));
const UserManagementPage = lazy(() => import('@/pages/admin/users'));
const AdminSubmissionsPage = lazy(() => import('@/pages/admin/submissions'));
const DomainListPage = lazy(() => import('@/pages/admin/domains'));
const TrainingMaterialsPage = lazy(() => import('@/pages/admin/materials'));
const AuditLogPage = lazy(() => import('@/pages/admin/audit'));
const QuizManagementPage = lazy(() => import('@/pages/admin/quizzes'));

function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner text="Loading page..." />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

export const router = createBrowserRouter([
  // Public routes
  {
    path: '/login',
    element: <LazyPage><LoginPage /></LazyPage>,
  },
  {
    path: '/register',
    element: <LazyPage><RegisterPage /></LazyPage>,
  },

  // Protected routes
  {
    element: <AppShell />,
    children: [
      {
        path: '/dashboard',
        element: <LazyPage><DashboardPage /></LazyPage>,
      },
      {
        path: '/analyze',
        element: <LazyPage><AnalyzePage /></LazyPage>,
      },
      {
        path: '/history',
        element: <LazyPage><HistoryPage /></LazyPage>,
      },
      {
        path: '/history/:id',
        element: <LazyPage><SubmissionDetailPage /></LazyPage>,
      },
      {
        path: '/quizzes',
        element: <LazyPage><QuizListPage /></LazyPage>,
      },
      {
        path: '/quizzes/:id',
        element: <LazyPage><QuizPage /></LazyPage>,
      },
      {
        path: '/leaderboard',
        element: <LazyPage><LeaderboardPage /></LazyPage>,
      },

      // Admin routes
      {
        element: <AdminGuard />,
        children: [
          {
            path: '/admin',
            element: <LazyPage><AdminDashboardPage /></LazyPage>,
          },
          {
            path: '/admin/users',
            element: <LazyPage><UserManagementPage /></LazyPage>,
          },
          {
            path: '/admin/submissions',
            element: <LazyPage><AdminSubmissionsPage /></LazyPage>,
          },
          {
            path: '/admin/domains',
            element: <LazyPage><DomainListPage /></LazyPage>,
          },
          {
            path: '/admin/materials',
            element: <LazyPage><TrainingMaterialsPage /></LazyPage>,
          },
          {
            path: '/admin/quizzes',
            element: <LazyPage><QuizManagementPage /></LazyPage>,
          },
          {
            path: '/admin/audit',
            element: <LazyPage><AuditLogPage /></LazyPage>,
          },
        ],
      },
    ],
  },

  // Catch-all redirect
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
