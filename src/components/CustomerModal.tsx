import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { customerService } from '../services/api'
import type { Customer } from '../types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props { open: boolean; onClose: () => void; customer: Customer | null }

export default function CustomerModal({ open, onClose, customer }: Props) {
  const queryClient = useQueryClient()
  const isEdit = !!customer

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (customer) reset({ ...customer })
    else reset({ name: '', email: '', phone: '', address: '', city: '', country: '' })
  }, [customer, reset])

  const mutation = useMutation({
    mutationFn: (data: FormData) => isEdit ? customerService.update(customer!.id, data) : customerService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      toast.success(isEdit ? 'Customer updated!' : 'Customer created!')
      onClose()
    },
    onError: () => toast.error('Something went wrong'),
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-700/50 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-scale-in shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-700/50">
          <h2 className="section-title">{isEdit ? 'Edit Customer' : 'Add Customer'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-5 space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input {...register('name')} className="input" placeholder="John Smith" />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" {...register('email')} className="input" placeholder="john@example.com" />
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Phone</label>
            <input {...register('phone')} className="input" placeholder="+1 (555) 000-0000" />
          </div>
          <div>
            <label className="label">Address</label>
            <input {...register('address')} className="input" placeholder="123 Main Street" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">City</label>
              <input {...register('city')} className="input" placeholder="New York" />
            </div>
            <div>
              <label className="label">Country</label>
              <input {...register('country')} className="input" placeholder="US" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving...' : isEdit ? 'Update' : 'Create Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
