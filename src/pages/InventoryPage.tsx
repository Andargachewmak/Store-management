import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, TrendingDown, Package, CheckCircle } from 'lucide-react'
import { productService } from '../services/api'
import clsx from 'clsx'

export default function InventoryPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['products-inventory'],
    queryFn: () => productService.getAll({ page: 1, limit: 50 }),
  })

  const products = data?.data || []
  const outOfStock = products.filter((p) => p.stock === 0)
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.minStock)
  const healthy = products.filter((p) => p.stock > p.minStock)

  const totalValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Inventory</h1>
        <p className="text-slate-500 text-sm mt-0.5">Monitor stock levels across all products</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: products.length, icon: Package, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Healthy Stock', value: healthy.length, icon: CheckCircle, color: 'text-primary-400', bg: 'bg-primary-500/10 border-primary-500/20' },
          { label: 'Low Stock', value: lowStock.length, icon: TrendingDown, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          { label: 'Out of Stock', value: outOfStock.length, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <div className={clsx('w-10 h-10 rounded-xl border flex items-center justify-center mb-3', s.bg)}>
              <s.icon size={18} className={s.color} />
            </div>
            <p className="text-2xl font-display font-bold text-slate-100">{s.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-400">Total Inventory Value</p>
          <p className="font-display text-xl font-bold text-primary-400">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Low & Out of Stock alerts */}
      {(lowStock.length > 0 || outOfStock.length > 0) && (
        <div className="space-y-3">
          <h2 className="section-title">Alerts</h2>
          <div className="space-y-2">
            {outOfStock.map((p) => (
              <div key={p.id} className="card p-4 border-red-500/20 bg-red-500/5 flex items-center gap-4">
                <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.sku} · {p.category}</p>
                </div>
                <span className="badge-red flex-shrink-0">Out of Stock</span>
              </div>
            ))}
            {lowStock.map((p) => (
              <div key={p.id} className="card p-4 border-yellow-500/20 bg-yellow-500/5 flex items-center gap-4">
                <TrendingDown size={16} className="text-yellow-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.sku} · {p.category}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-yellow-400">{p.stock} left</p>
                  <p className="text-xs text-slate-500">min: {p.minStock}</p>
                </div>
                <span className="badge-yellow flex-shrink-0">Low Stock</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-slate-700/50">
          <h2 className="section-title">All Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['Product', 'SKU', 'Category', 'In Stock', 'Min Stock', 'Value', 'Status'].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {isLoading ? (
                Array(8).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(7).fill(0).map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-800 rounded animate-pulse w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : products.map((p) => {
                const stockStatus = p.stock === 0 ? 'out' : p.stock <= p.minStock ? 'low' : 'ok'
                return (
                  <tr key={p.id} className="table-row-hover">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-slate-200">{p.name}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs text-slate-400">{p.sku}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-slate-400">{p.category}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={clsx('h-full rounded-full transition-all', stockStatus === 'out' ? 'bg-red-500' : stockStatus === 'low' ? 'bg-yellow-500' : 'bg-primary-500')}
                            style={{ width: `${Math.min(100, (p.stock / Math.max(p.minStock * 3, 1)) * 100)}%` }}
                          />
                        </div>
                        <span className={clsx('text-sm font-medium', stockStatus === 'out' ? 'text-red-400' : stockStatus === 'low' ? 'text-yellow-400' : 'text-slate-200')}>
                          {p.stock}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-slate-400">{p.minStock}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-medium text-slate-200">${(p.stock * p.cost).toFixed(2)}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      {stockStatus === 'out' && <span className="badge-red">Out of Stock</span>}
                      {stockStatus === 'low' && <span className="badge-yellow">Low Stock</span>}
                      {stockStatus === 'ok' && <span className="badge-green">In Stock</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
