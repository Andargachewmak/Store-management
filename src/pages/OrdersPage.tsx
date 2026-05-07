import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, ShoppingCart, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { orderService } from '../services/api'
import type { OrderStatus } from '../types'
import clsx from 'clsx'
import { format } from 'date-fns'

const statusColors: Record<OrderStatus, string> = {
  pending: 'badge-yellow',
  processing: 'badge-blue',
  shipped: 'badge-slate',
  delivered: 'badge-green',
  cancelled: 'badge-red',
}

const statusOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'All Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function OrdersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['orders', page, search, statusFilter],
    queryFn: () => orderService.getAll({ page, limit: 10, search, status: statusFilter }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => orderService.updateStatus(id, status),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['orders'] }); toast.success('Order status updated') },
    onError: () => toast.error('Failed to update order'),
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Orders</h1>
          <p className="text-slate-500 text-sm mt-0.5">{data?.total ?? 0} total orders</p>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {statusOptions.map((s) => (
          <button
            key={s.value}
            onClick={() => { setStatusFilter(s.value); setPage(1) }}
            className={clsx('px-4 py-2 rounded-xl text-sm font-medium flex-shrink-0 transition-all', statusFilter === s.value
              ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30'
              : 'bg-slate-800 text-slate-400 hover:text-slate-100 border border-transparent'
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by order number or customer..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="input pl-9"
          />
        </div>
      </div>

      {/* Orders table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['Order', 'Customer', 'Date', 'Items', 'Total', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(7).fill(0).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 bg-slate-800 rounded animate-pulse w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data?.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <ShoppingCart size={32} className="mx-auto text-slate-600 mb-3" />
                    <p className="text-slate-500 text-sm">No orders found</p>
                  </td>
                </tr>
              ) : (
                data?.data.map((order) => (
                  <>
                    <tr key={order.id} className="table-row-hover cursor-pointer" onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}>
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-sm text-primary-400">{order.orderNumber}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-medium text-slate-200">{order.customerName}</p>
                        <p className="text-xs text-slate-500">{order.customerEmail}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm text-slate-400">{format(new Date(order.createdAt), 'MMM d, yyyy')}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm text-slate-400">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm font-semibold text-slate-200">${order.total.toFixed(2)}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={statusColors[order.status]}>{order.status}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <ChevronDown size={16} className={clsx('text-slate-500 transition-transform', expandedId === order.id && 'rotate-180')} />
                      </td>
                    </tr>
                    {expandedId === order.id && (
                      <tr key={`${order.id}-detail`} className="bg-slate-800/30">
                        <td colSpan={7} className="px-8 py-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Order Items</p>
                              <div className="space-y-2">
                                {order.items.map((item) => (
                                  <div key={item.id} className="flex items-center justify-between text-sm">
                                    <span className="text-slate-300">{item.productName} × {item.quantity}</span>
                                    <span className="text-slate-400">${item.unitPrice.toFixed(2)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Update Status</p>
                              <div className="flex flex-wrap gap-2">
                                {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => (
                                  <button
                                    key={s}
                                    onClick={() => updateMutation.mutate({ id: order.id, status: s })}
                                    disabled={order.status === s}
                                    className={clsx('text-xs px-3 py-1.5 rounded-lg border transition-all capitalize', order.status === s
                                      ? 'bg-primary-500/20 text-primary-400 border-primary-500/30 cursor-not-allowed'
                                      : 'bg-slate-700/50 text-slate-400 border-slate-600/30 hover:bg-slate-700 hover:text-slate-200'
                                    )}
                                  >
                                    {s}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-700/50">
            <p className="text-xs text-slate-500">Page {page} of {data.totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(page - 1)} disabled={page === 1} className="btn-secondary py-1.5 px-3 disabled:opacity-40">Prev</button>
              <button onClick={() => setPage(page + 1)} disabled={page === data.totalPages} className="btn-secondary py-1.5 px-3 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
