export interface Employee {
  id: string
  nik: string
  full_name: string
  email: string
  department?: string
  position?: string
  role: 'EMPLOYEE' | 'HRD_ADMIN'
  is_active: boolean
}

export interface AttendanceRecord {
  id: string
  employee_id: string
  check_in?: string
  check_out?: string
  work_date?: string
  date?: string
  status: string
  notes?: string
  photos?: { photo_url: string; photo_type: 'CHECK_IN' | 'CHECK_OUT' }[]
}

export const getApiError = (err: unknown, fallback = 'Error'): string => {
  if (err && typeof err === 'object' && 'response' in err) {
    const e = err as { response?: { data?: { message?: string } } }
    return e.response?.data?.message ?? fallback
  }
  return fallback
}
