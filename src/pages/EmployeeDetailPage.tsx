import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useQueryState, parseAsInteger } from 'nuqs'
import { ArrowLeft } from 'lucide-react'
import { getEmployee } from '../api/employee.api'
import { getMonitorById } from '../api/attendance.api'
import AttendanceTable from '../components/AttendanceTable'

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [limit, setLimit] = useQueryState('limit', parseAsInteger.withDefault(10))

  const { data: emp, isPending: empLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => getEmployee(id!),
  })

  const { data: attendance, isPending: attLoading } = useQuery({
    queryKey: ['employee-attendance', id, page, limit],
    queryFn: () => getMonitorById(id!, page, limit),
    retry: false,
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6 max-w-3xl">
      <button
        onClick={() => navigate('/employees')}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft size={14} /> Back to Employees
      </button>

      {empLoading ? (
        <div className="h-40 bg-gray-100 rounded-2xl animate-pulse" />
      ) : (
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['NIK', emp?.nik],
              ['Full Name', emp?.full_name],
              ['Email', emp?.email],
              ['Department', emp?.department ?? '-'],
              ['Position', emp?.position ?? '-'],
              ['Role', emp?.role],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-gray-400 text-xs">{label}</p>
                <p className="font-medium">{value}</p>
              </div>
            ))}
            <div>
              <p className="text-gray-400 text-xs">Status</p>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${emp?.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {emp?.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Attendance History</h2>
        {attLoading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(4)].map((_, i) => <div key={i} className="h-8 bg-gray-100 rounded" />)}
          </div>
        ) : (
          <AttendanceTable
            records={attendance?.data ?? []}
            currentPage={page}
            totalPages={Math.max(1, Math.ceil((attendance?.total ?? 0) / limit))}
            totalItems={attendance?.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
        )}
      </div>
    </div>
  )
}
