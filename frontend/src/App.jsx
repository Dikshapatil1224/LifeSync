import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './components/auth/AuthGuards';
import { ToastContainer } from './components/common';
import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { CalendarPage } from './pages/calendar/CalendarPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { DocumentsPage } from './pages/documents/DocumentsPage';
import { DocumentVaultPage } from './pages/documents/DocumentVaultPage';
import { ModuleShellPage } from './pages/shared/ModuleShellPage';
import { TasksPage } from './pages/tasks/TasksPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Split-Screen Authentication Routes */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
        </Route>

        {/* Protected Workspace Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/planner" element={<ModuleShellPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/goals" element={<ModuleShellPage />} />
            <Route path="/habits" element={<ModuleShellPage />} />
            <Route path="/focus" element={<ModuleShellPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/documents/missing" element={<ModuleShellPage />} />
            <Route path="/documents/vault" element={<DocumentVaultPage />} />
            <Route path="/documents/expiry" element={<ModuleShellPage />} />
            <Route path="/workflows" element={<ModuleShellPage />} />
            <Route path="/requirements" element={<ModuleShellPage />} />
            <Route path="/opportunities" element={<ModuleShellPage />} />
            <Route path="/applications" element={<ModuleShellPage />} />
            <Route path="/assistant" element={<ModuleShellPage />} />
            <Route path="/insights" element={<ModuleShellPage />} />
            <Route path="/reports" element={<ModuleShellPage />} />
            <Route path="/notifications" element={<ModuleShellPage />} />
            <Route path="/profile" element={<ModuleShellPage />} />
            <Route path="/settings" element={<ModuleShellPage />} />
            <Route path="/help" element={<ModuleShellPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
