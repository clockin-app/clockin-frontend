import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/auth.store'

import { AuthGuard, AdminGuard } from './guards/AuthGuard'
import EmployeeLayout from './components/EmployeeLayout'
import AdminLayout from './components/AdminLayout'

import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import HistoryPage from './pages/HistoryPage'
import EmployeesPage from './pages/EmployeesPage'
import EmployeeDetailPage from './pages/EmployeeDetailPage'
import AttendanceMonitorPage from './pages/AttendanceMonitorPage'

const qc = new QueryClient()

function RootRedirect() {
  const { accessToken, user } = useAuthStore()
  if (!accessToken) return <Navigate to="/login" replace />
  if (!user) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>
  return <Navigate to={user.role === 'HRD_ADMIN' ? '/employees' : '/dashboard'} replace />
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <NuqsAdapter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RootRedirect />} />

          <Route element={<AuthGuard />}>
            <Route element={<EmployeeLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/history" element={<HistoryPage />} />
            </Route>
          </Route>

          <Route element={<AdminGuard />}>
            <Route element={<AdminLayout />}>
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/employees/:id" element={<EmployeeDetailPage />} />
              <Route path="/attendance" element={<AttendanceMonitorPage />} />
            </Route>
          </Route>

          <Route
            path="/403"
            element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-300">403</h1>
                  <p className="text-gray-500 mt-2">Access forbidden.</p>
                  <a href="/login" className="text-blue-600 text-sm mt-4 block hover:underline">
                    Back to login
                  </a>
                </div>
              </div>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </NuqsAdapter>
      </BrowserRouter>
      <Toaster position="top-right" />
    </QueryClientProvider>
  )
}
