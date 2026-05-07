import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2, Trash2, Users, Mail, Phone, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { customerService } from '../services/api'
import type { Customer } from '../types'
import clsx from 'clsx'
import CustomerModal from '../components/CustomerModal'

export default function CustomersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null)
  const [view, setView] = useState<'table' | 'grid'>('table')

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: () => customerService.getAll({ page, limit: 12, search }),
  })

  const deleteMutation = useMutation({
    mutationFn: customerService.delete,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['customers'] }); toast.success('Customer deleted') },
    onError: () => toast.error('Failed to delete customer'),
  })

  const handleEdit = (c: Customer) => { setEditCustomer(c); setModalOpen(true) }
  const handleAdd = () => { setEditCustomer(null); setModalOpen(true) }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Customers</h1>
          <p className="text-slate-500 text-sm mt-0.5">{data?.total ?? 0} total customers</p>
        </div>
        <button onClick={handleAdd} className="btn-primary">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="input pl-9"
          />
        </div>
        <div className="flex rounded-xl overflow-hidden border border-slate-700/50">
          {(['table', 'grid'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={clsx('px-4 py-2 text-sm capitalize transition-all', view === v ? 'bg-primary-500/15 text-primary-400' : 'bg-slate-800 text-slate-400 hover:text-slate-200')}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {isLoading ? (
            Array(8).fill(0).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse space-y-3">
                <div className="w-12 h-12 bg-slate-800 rounded-full" />
                <div className="h-4 bg-slate-800 rounded w-3/4" />
                <div className="h-3 bg-slate-800 rounded w-1/2" />
              </div>
            ))
          ) : data?.data.map((customer) => (
            <div key={customer.id} className="card card-hover p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-full bg-primary-500/15 border border-primary-500/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-400">
                    {customer.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </span>
                </div>
                <span className={customer.status === 'active' ? 'badge-green' : 'badge-slate'}>{customer.status}</span>
              </div>
              <div>
                <p className="font-medium text-slate-200">{customer.name}</p>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <Mail size={11} /> {customer.email}
                </p>
                {customer.city && (
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <MapPin size={11} /> {customer.city}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-700/30">
                <div>
                  <p className="text-xs text-slate-500">Orders</p>
                  <p className="text-sm font-semibold text-slate-200">{customer.totalOrders}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Spent</p>
                  <p className="text-sm font-semibold text-primary-400">${customer.totalSpent.toFixed(0)}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(customer)} className="btn-ghost p-1.5"><Edit2 size={13} /></button>
                  <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(customer.id) }} className="btn-ghost p-1.5 text-red-400 hover:bg-red-500/10"><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  {['Customer', 'Contact', 'Location', 'Orders', 'Total Spent', 'Status', ''].map((h) => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}>
                      {Array(7).fill(0).map((_, j) => (
                        <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-800 rounded animate-pulse w-20" /></td>
                      ))}
                    </tr>
                  ))
                ) : data?.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <Users size={32} className="mx-auto text-slate-600 mb-3" />
                      <p className="text-slate-500 text-sm">No customers found</p>
                    </td>
                  </tr>
                ) : data?.data.map((customer) => (
                  <tr key={customer.id} className="table-row-hover">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-500/15 border border-primary-500/20 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary-400">{customer.name.split(' ').map((n) => n[0]).join('').slice(0,2)}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-200">{customer.name}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm text-slate-400 flex items-center gap-1"><Mail size={12} />{customer.email}</p>
                      {customer.phone && <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><Phone size={11} />{customer.phone}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-slate-400">{customer.city || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-medium text-slate-200">{customer.totalOrders}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-semibold text-primary-400">${customer.totalSpent.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={customer.status === 'active' ? 'badge-green' : 'badge-slate'}>{customer.status}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => handleEdit(customer)} className="btn-ghost p-2"><Edit2 size={14} /></button>
                        <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(customer.id) }} className="btn-ghost p-2 text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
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
      )}

      <CustomerModal open={modalOpen} onClose={() => setModalOpen(false)} customer={editCustomer} />
    </div>
  )
}
