import api from './axios'

export interface LoginPayload {
  email: string
  password: string
}

export const login = (data: LoginPayload) =>
  api.post('/api/auth/login', data).then((r) => r.data)

export const logout = () =>
  api.post('/api/auth/logout').then((r) => r.data)

export const getMe = () =>
  api.get('/api/employees/me').then((r) => r.data)
