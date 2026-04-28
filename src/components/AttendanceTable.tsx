import { format } from 'date-fns'
import StatusBadge from './StatusBadge'
import Pagination from './Pagination'


interface Photo {
  photo_url: string
  photo_type: 'CHECK_IN' | 'CHECK_OUT'
}

interface Record {
  work_date?: string
  date?: string
  check_in?: string
  check_out?: string
  status: string
  photos?: Photo[]
  employee_name?: string
}

interface Props {
  records: Record[]
  currentPage: number
  totalPages: number
  totalItems: number
  limit: number
  onPageChange: (p: number) => void
  onLimitChange: (l: number) => void
  showEmployee?: boolean
}

const safeDate = (dt?: string) => {
  if (!dt) return null
  const d = new Date(dt)
  return isNaN(d.getTime()) ? null : d
}

const fmt = (dt?: string) => {
  const d = safeDate(dt)
  return d ? format(d, 'HH:mm') : '-'
}

const photoUrl = (url: string) =>
  url.startsWith('http') ? url : `/${url}`

function PhotoThumb({ photos, type }: { photos?: Photo[]; type: 'CHECK_IN' | 'CHECK_OUT' }) {
  const photo = photos?.find((p) => p.photo_type === type)
  if (!photo) return <span className="text-gray-300">—</span>
  return (
    <a href={photoUrl(photo.photo_url)} target="_blank" rel="noreferrer">
      <img
        src={photoUrl(photo.photo_url)}
        alt={type}
        className="w-10 h-10 rounded object-cover border hover:opacity-80"
      />
    </a>
  )
}

export default function AttendanceTable({ records, currentPage, totalPages, totalItems, limit, onPageChange, onLimitChange, showEmployee }: Props) {
  if (!records.length) {
    return <p className="text-center text-gray-400 py-10">No attendance records found.</p>
  }
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              {showEmployee && <th className="pb-2 pr-4">Employee</th>}
              <th className="pb-2 pr-4">Date</th>
              <th className="pb-2 pr-4">Check-In</th>
              <th className="pb-2 pr-4">Check-Out</th>
              <th className="pb-2 pr-4">Status</th>
              <th className="pb-2">Photos</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r, i) => (
              <tr key={i} className="border-b last:border-0">
                {showEmployee && (
                  <td className="py-2 pr-4 font-medium">{r.employee_name ?? '-'}</td>
                )}
                <td className="py-2 pr-4">{safeDate(r.work_date ?? r.date) ? format(safeDate(r.work_date ?? r.date)!, 'dd MMM yyyy') : '-'}</td>
                <td className="py-2 pr-4">{fmt(r.check_in)}</td>
                <td className="py-2 pr-4">{fmt(r.check_out)}</td>
                <td className="py-2 pr-4"><StatusBadge status={r.status} /></td>
                <td className="py-2">
                  <div className="flex gap-1">
                    <PhotoThumb photos={r.photos} type="CHECK_IN" />
                    <PhotoThumb photos={r.photos} type="CHECK_OUT" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} limit={limit} onPageChange={onPageChange} onLimitChange={onLimitChange} />
    </div>
  )
}
