import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { productService } from '../services/api'
import type { Product } from '../types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.coerce.number().min(0, 'Price must be positive'),
  cost: z.coerce.number().min(0, 'Cost must be positive'),
  stock: z.coerce.number().int().min(0, 'Stock must be non-negative'),
  minStock: z.coerce.number().int().min(0),
  description: z.string().optional(),
  status: z.enum(['active', 'inactive']),
})

type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  product: Product | null
}

const categories = ['Electronics', 'Clothing', 'Sports', 'Home & Garden', 'Books', 'Beauty', 'Toys', 'Automotive']

export default function ProductModal({ open, onClose, product }: Props) {
  const queryClient = useQueryClient()
  const isEdit = !!product

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'active', minStock: 10, stock: 0, cost: 0, price: 0 },
  })

  useEffect(() => {
    if (product) {
      reset({ ...product })
    } else {
      reset({ name: '', sku: '', category: '', price: 0, cost: 0, stock: 0, minStock: 10, description: '', status: 'active' })
    }
  }, [product, reset])

  const mutation = useMutation({
    mutationFn: (data: FormData) => isEdit ? productService.update(product!.id, data) : productService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success(isEdit ? 'Product updated!' : 'Product created!')
      onClose()
    },
    onError: () => toast.error('Something went wrong'),
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-700/50 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700/50">
          <h2 className="section-title">{isEdit ? 'Edit Product' : 'Add Product'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Product Name</label>
              <input {...register('name')} className="input" placeholder="e.g. MacBook Pro" />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">SKU</label>
              <input {...register('sku')} className="input font-mono" placeholder="SKU-0001" />
              {errors.sku && <p className="text-xs text-red-400 mt-1">{errors.sku.message}</p>}
            </div>

            <div>
              <label className="label">Category</label>
              <select {...register('category')} className="input">
                <option value="">Select...</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-xs text-red-400 mt-1">{errors.category.message}</p>}
            </div>

            <div>
              <label className="label">Sale Price ($)</label>
              <input type="number" step="0.01" {...register('price')} className="input" />
              {errors.price && <p className="text-xs text-red-400 mt-1">{errors.price.message}</p>}
            </div>

            <div>
              <label className="label">Cost ($)</label>
              <input type="number" step="0.01" {...register('cost')} className="input" />
              {errors.cost && <p className="text-xs text-red-400 mt-1">{errors.cost.message}</p>}
            </div>

            <div>
              <label className="label">Stock Quantity</label>
              <input type="number" {...register('stock')} className="input" />
              {errors.stock && <p className="text-xs text-red-400 mt-1">{errors.stock.message}</p>}
            </div>

            <div>
              <label className="label">Min. Stock Alert</label>
              <input type="number" {...register('minStock')} className="input" />
            </div>

            <div className="col-span-2">
              <label className="label">Description</label>
              <textarea {...register('description')} className="input resize-none" rows={3} placeholder="Product description..." />
            </div>

            <div className="col-span-2">
              <label className="label">Status</label>
              <select {...register('status')} className="input">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
