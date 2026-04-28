import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createEmployee, updateEmployee } from '../api/employee.api'
import { getApiError, type Employee } from '../types'

const baseSchema = z.object({
  nik: z.string().min(1, 'NIK required'),
  full_name: z.string().min(1, 'Full name required'),
  email: z.string().email('Invalid email'),
  password: z.string().optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  role: z.enum(['EMPLOYEE', 'HRD_ADMIN']),
})
type Form = z.infer<typeof baseSchema>

interface Props {
  employee?: Employee
  onClose: () => void
}

export default function EmployeeModal({ employee, onClose }: Props) {
  const isEdit = !!employee
  const qc = useQueryClient()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(baseSchema),
    defaultValues: { role: 'EMPLOYEE' },
  })

  useEffect(() => {
    if (employee) reset({ ...employee, password: '' })
  }, [employee, reset])

  const mutation = useMutation({
    mutationFn: (data: Form) => {
      const payload = { ...data }
      if (isEdit && !payload.password) delete payload.password
      return isEdit ? updateEmployee(employee.id, payload) : createEmployee(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Employee updated' : 'Employee created')
      qc.invalidateQueries({ queryKey: ['employees'] })
      onClose()
    },
    onError: (err: unknown) => toast.error(getApiError(err)),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>
        <h2 className="text-lg font-semibold">{isEdit ? 'Edit Employee' : 'Add Employee'}</h2>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
          {[
            { name: 'nik', label: 'NIK' },
            { name: 'full_name', label: 'Full Name' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'password', label: isEdit ? 'Password (leave blank to keep)' : 'Password', type: 'password' },
            { name: 'department', label: 'Department' },
            { name: 'position', label: 'Position' },
          ].map(({ name, label, type = 'text' }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                {...register(name as keyof Form)}
                type={type}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors[name as keyof Form] && (
                <p className="text-red-500 text-xs mt-1">{errors[name as keyof Form]?.message}</p>
              )}
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              {...register('role')}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="HRD_ADMIN">HRD Admin</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border rounded-lg py-2 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
