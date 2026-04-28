import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useQueryState, parseAsInteger } from 'nuqs'
import { format } from 'date-fns'
import { getMonitor } from '../api/attendance.api'
import { getEmployees } from '../api/employee.api'
import StatusBadge from '../components/StatusBadge'
import Pagination from '../components/Pagination'
import type { Employee, AttendanceRecord } from '../types'

const safeFormat = (dt: string | undefined, fmt: string) => {
  if (!dt) return '-'
  const d = new Date(dt)
  return isNaN(d.getTime()) ? '-' : format(d, fmt)
}

export default function AttendanceMonitorPage() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [limit, setLimit] = useQueryState('limit', parseAsInteger.withDefault(10))

  const { data, isPending } = useQuery({
    queryKey: ['monitor', page, limit],
    queryFn: () => getMonitor(page, limit),
    placeholderData: keepPreviousData,
  })

  const { data: empData } = useQuery({
    queryKey: ['employees-all'],
    queryFn: () => getEmployees(1, 1000),
  })

  const records = data?.data ?? []
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / limit))

  const empMap = new Map<string, Employee>(
    (empData?.data ?? empData?.employees ?? [] as Employee[]).map((e: Employee) => [e.id, e])
  )

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Attendance Monitor</h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        {isPending ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[...Array(6)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded" />)}
          </div>
        ) : records.length === 0 ? (
          <p className="text-center text-gray-400 py-10">No records found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500 bg-gray-50">
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">NIK</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Check-In</th>
                <th className="px-4 py-3">Check-Out</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r: AttendanceRecord, i: number) => {
                const emp = empMap.get(r.employee_id)
                return (
                  <tr key={i} className="border-b last:border-0">
                    <td className="px-4 py-3 font-medium">{emp?.full_name ?? r.employee_id}</td>
                    <td className="px-4 py-3 font-mono text-xs">{emp?.nik ?? '-'}</td>
                    <td className="px-4 py-3">{safeFormat(r.work_date, 'dd MMM yyyy')}</td>
                    <td className="px-4 py-3">{safeFormat(r.check_in, 'HH:mm')}</td>
                    <td className="px-4 py-3">{safeFormat(r.check_out, 'HH:mm')}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        <div className="p-4">
          <Pagination currentPage={page} totalPages={totalPages} totalItems={data?.total ?? 0} limit={limit} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
      </div>
    </div>
  )
}
