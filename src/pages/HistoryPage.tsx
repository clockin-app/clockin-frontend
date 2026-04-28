import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useQueryState, parseAsInteger } from 'nuqs'
import { getHistory } from '../api/attendance.api'
import AttendanceTable from '../components/AttendanceTable'

export default function HistoryPage() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [limit, setLimit] = useQueryState('limit', parseAsInteger.withDefault(10))

  const { data, isPending } = useQuery({
    queryKey: ['history', page, limit],
    queryFn: () => getHistory(page, limit),
    retry: false,
    placeholderData: keepPreviousData,
  })

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Attendance History</h1>

      <div className="bg-white rounded-2xl shadow p-6">
        {isPending ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-8 bg-gray-100 rounded" />
            ))}
          </div>
        ) : (
          <AttendanceTable
            records={data?.data ?? []}
            currentPage={page}
            totalPages={Math.max(1, Math.ceil((data?.total ?? 0) / limit))}
            totalItems={data?.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
        )}
      </div>
    </div>
  )
}
