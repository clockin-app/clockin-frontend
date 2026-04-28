import api from './axios'

export const getToday = () =>
  api.get('/api/attendance/today').then((r) => r.data)

export const checkIn = (photo: File) => {
  const form = new FormData()
  form.append('photo', photo)
  return api.post('/api/attendance/check-in', form).then((r) => r.data)
}

export const checkOut = (photo: File) => {
  const form = new FormData()
  form.append('photo', photo)
  return api.post('/api/attendance/check-out', form).then((r) => r.data)
}

export const getHistory = (page = 1, limit = 10) =>
  api
    .get('/api/attendance/history', { params: { page, limit } })
    .then((r) => r.data)

export const getMonitor = (page = 1, limit = 10) =>
  api
    .get('/api/attendance/monitor', { params: { page, limit } })
    .then((r) => r.data)

export const getMonitorById = (id: string, page = 1, limit = 10) =>
  api
    .get(`/api/attendance/monitor/${id}`, { params: { page, limit } })
    .then((r) => r.data)
