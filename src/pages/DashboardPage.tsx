import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { Clock, LogIn, LogOut } from 'lucide-react'

const safeFormat = (dt: string | undefined, fmt: string) => {
  if (!dt) return '-'
  const d = new Date(dt)
  return isNaN(d.getTime()) ? '-' : format(d, fmt)
}
import { getToday, checkIn, checkOut } from '../api/attendance.api'
import { getApiError } from '../types'
import { useAuthStore } from '../store/auth.store'
import PhotoCapture from '../components/PhotoCapture'
import StatusBadge from '../components/StatusBadge'

export default function DashboardPage() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const [now, setNow] = useState(new Date())
  const [action, setAction] = useState<'check-in' | 'check-out' | null>(null)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const { data: today, isPending } = useQuery({
    queryKey: ['today', user?.id],
    queryFn: getToday,
  })

  const mutation = useMutation({
    mutationFn: (file: File) => (action === 'check-in' ? checkIn(file) : checkOut(file)),
    onSuccess: () => {
      toast.success(action === 'check-in' ? 'Checked in!' : 'Checked out!')
      qc.invalidateQueries({ queryKey: ['today', user?.id] })
      setAction(null)
    },
    onError: (err: unknown) => {
      toast.error(getApiError(err, 'Failed'))
    },
  })

  if (isPending) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-40 bg-gray-100 rounded-xl" />
        <div className="h-12 bg-gray-100 rounded-xl" />
      </div>
    )
  }

  const checkedIn = !!today?.check_in
  const checkedOut = !!today?.check_out
  const done = checkedIn && checkedOut

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl shadow p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{format(now, 'EEEE, dd MMMM yyyy')}</p>
            <p className="text-4xl font-mono font-bold text-gray-900">{format(now, 'HH:mm:ss')}</p>
          </div>
          <Clock size={32} className="text-blue-500" />
        </div>

        {today?.status && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            <StatusBadge status={today.status} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div>
            <p className="text-xs text-gray-400">Check-In</p>
            <p className="font-medium">{safeFormat(today?.check_in, 'HH:mm')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Check-Out</p>
            <p className="font-medium">{safeFormat(today?.check_out, 'HH:mm')}</p>
          </div>
        </div>
      </div>

      {!done && (
        <div className="flex gap-3">
          {!checkedIn && (
            <button
              onClick={() => setAction('check-in')}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700"
            >
              <LogIn size={18} /> Check In
            </button>
          )}
          {checkedIn && !checkedOut && (
            <button
              onClick={() => setAction('check-out')}
              className="flex-1 flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600"
            >
              <LogOut size={18} /> Check Out
            </button>
          )}
        </div>
      )}

      {done && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-green-700 font-medium">All done for today!</p>
          <p className="text-sm text-green-600 mt-1">
            {safeFormat(today?.check_in, 'HH:mm')} → {safeFormat(today?.check_out, 'HH:mm')}
          </p>
        </div>
      )}

      {action && (
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="font-semibold text-gray-800 mb-4 capitalize">
            {action === 'check-in' ? 'Check In' : 'Check Out'} — Take a selfie
          </h2>
          <PhotoCapture
            onConfirm={(file) => mutation.mutate(file)}
            onCancel={() => setAction(null)}
          />
        </div>
      )}
    </div>
  )
}
