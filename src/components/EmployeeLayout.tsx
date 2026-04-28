import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LayoutDashboard, Clock, LogOut } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../store/auth.store'
import { logout } from '../api/auth.api'

export default function EmployeeLayout() {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const handleLogout = async () => {
    try { await logout() } catch { /* ignore */ }
    clearAuth()
    qc.clear()
    toast.success('Logged out')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-blue-600 text-lg">ClockIn</span>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-1.5 text-sm ${isActive ? 'text-blue-600 font-medium' : 'text-gray-500 hover:text-gray-800'}`
            }
          >
            <LayoutDashboard size={15} /> Dashboard
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-1.5 text-sm ${isActive ? 'text-blue-600 font-medium' : 'text-gray-500 hover:text-gray-800'}`
            }
          >
            <Clock size={15} /> History
          </NavLink>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user?.full_name}</span>
          <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-400 hover:text-red-500">
            <LogOut size={15} />
          </button>
        </div>
      </nav>
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
