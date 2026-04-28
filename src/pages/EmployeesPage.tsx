import { useState } from 'react'
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useQueryState, parseAsInteger } from 'nuqs'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { getEmployees, deleteEmployee } from '../api/employee.api'
import { getApiError, type Employee } from '../types'
import EmployeeModal from '../components/EmployeeModal'
import Pagination from '../components/Pagination'

export default function EmployeesPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [limit, setLimit] = useQueryState('limit', parseAsInteger.withDefault(10))
  const [modal, setModal] = useState<null | 'create' | Employee>(null)
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null)

  const { data, isPending } = useQuery({
    queryKey: ['employees', page, limit],
    queryFn: () => getEmployees(page, limit),
    placeholderData: keepPreviousData,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEmployee(id),
    onSuccess: () => {
      toast.success('Employee deleted')
      qc.invalidateQueries({ queryKey: ['employees'] })
      setDeleteTarget(null)
    },
    onError: (err: unknown) => toast.error(getApiError(err)),
  })

  const employees = data?.employees ?? data?.data ?? []
  const totalItems = data?.total ?? data?.meta?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / limit))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Employees</h1>
        <button
          onClick={() => setModal('create')}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
        >
          <Plus size={16} /> Add Employee
        </button>
      </div>

<div className="bg-white rounded-2xl shadow overflow-hidden">
        {isPending ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded" />)}
          </div>
        ) : employees.length === 0 ? (
          <p className="text-center text-gray-400 py-10">No employees found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500 bg-gray-50">
                <th className="px-4 py-3">NIK</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp: Employee) => (
                <tr
                  key={emp.id}
                  className="border-b last:border-0 hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/employees/${emp.id}`)}
                >
                  <td className="px-4 py-3 font-mono text-xs">{emp.nik}</td>
                  <td className="px-4 py-3 font-medium">{emp.full_name}</td>
                  <td className="px-4 py-3 text-gray-500">{emp.email}</td>
                  <td className="px-4 py-3 text-gray-500">{emp.department ?? '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${emp.role === 'HRD_ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                      {emp.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${emp.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {emp.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setModal(emp)}
                        className="p-1 text-gray-400 hover:text-blue-600"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(emp)}
                        className="p-1 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="p-4">
          <Pagination currentPage={page} totalPages={totalPages} totalItems={totalItems} limit={limit} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
      </div>

      {modal && (
        <EmployeeModal
          employee={modal === 'create' ? undefined : modal}
          onClose={() => setModal(null)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full space-y-4">
            <h2 className="font-semibold text-gray-900">Delete Employee</h2>
            <p className="text-sm text-gray-500">
              Are you sure you want to delete <strong>{deleteTarget.full_name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-lg py-2 text-sm hover:bg-gray-50">
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-600 text-white rounded-lg py-2 text-sm hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
