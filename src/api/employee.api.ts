import api from './axios'

export interface EmployeePayload {
  nik: string
  full_name: string
  email: string
  password?: string
  department?: string
  position?: string
  role: 'EMPLOYEE' | 'HRD_ADMIN'
}

export const getEmployees = (page = 1, limit = 10, search?: string, isActive?: boolean) =>
  api
    .get('/api/employees', {
      params: { page, limit, search, is_active: isActive },
    })
    .then((r) => r.data)

export const getEmployee = (id: string) =>
  api.get(`/api/employees/${id}`).then((r) => r.data)

export const createEmployee = (data: EmployeePayload) =>
  api.post('/api/employees', data).then((r) => r.data)

export const updateEmployee = (id: string, data: Partial<EmployeePayload>) =>
  api.put(`/api/employees/${id}`, data).then((r) => r.data)

export const deleteEmployee = (id: string) =>
  api.delete(`/api/employees/${id}`).then((r) => r.data)
