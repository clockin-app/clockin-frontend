import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Users, BarChart2, LogOut } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../store/auth.store'
import { logout } from '../api/auth.api'

export default function AdminLayout() {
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
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-56 bg-white border-r flex flex-col">
        <div className="px-5 py-4 border-b">
          <span className="font-bold text-blue-600 text-lg">ClockIn</span>
          <p className="text-xs text-gray-400 mt-0.5">HRD Admin</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          <NavLink
            to="/employees"
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`
            }
          >
            <Users size={16} /> Employees
          </NavLink>
          <NavLink
            to="/attendance"
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`
            }
          >
            <BarChart2 size={16} /> Attendance Monitor
          </NavLink>
        </nav>
        <div className="p-4 border-t">
          <p className="text-xs text-gray-500 truncate mb-2">{user?.full_name}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-500"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
