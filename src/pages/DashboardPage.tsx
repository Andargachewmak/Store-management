import { useQuery } from '@tanstack/react-query'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package, ArrowUpRight } from 'lucide-react'
import { dashboardService } from '../services/api'
import clsx from 'clsx'

function StatCard({ title, value, change, icon: Icon, prefix = '', suffix = '' }: {
  title: string; value: number; change: number; icon: React.ElementType; prefix?: string; suffix?: string
}) {
  const isUp = change >= 0
  return (
    <div className="stat-card card-hover">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center">
          <Icon size={18} className="text-primary-400" />
        </div>
        <span className={clsx('flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg', isUp ? 'bg-primary-500/10 text-primary-400' : 'bg-red-500/10 text-red-400')}>
          {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {Math.abs(change)}%
        </span>
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-slate-100">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </p>
        <p className="text-sm text-slate-500 mt-0.5">{title}</p>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700/50 rounded-xl p-3 shadow-xl">
        <p className="text-xs text-slate-400 mb-2 font-medium">{label}</p>
        {payload.map((p) => (
          <p key={p.name} className="text-sm font-semibold text-slate-100">
            {p.name === 'revenue' ? '$' : ''}{p.value.toLocaleString()}
            <span className="text-slate-400 font-normal ml-1 text-xs">{p.name}</span>
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getStats,
  })
  const { data: revenueData } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: dashboardService.getRevenueChart,
  })
  const { data: categoryData } = useQuery({
    queryKey: ['category-data'],
    queryFn: dashboardService.getCategoryData,
  })

  const recentActivity = [
    { action: 'New order placed', detail: 'ORD-10042 · $284.00', time: '2m ago', type: 'order' },
    { action: 'Product stock low', detail: 'MacBook Pro — 3 units left', time: '15m ago', type: 'warning' },
    { action: 'New customer signup', detail: 'jessica.tang@email.com', time: '32m ago', type: 'customer' },
    { action: 'Order delivered', detail: 'ORD-10039 · John Smith', time: '1h ago', type: 'success' },
    { action: 'Inventory updated', detail: '45 products restocked', time: '2h ago', type: 'info' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Welcome back! Here's what's happening.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Last updated</p>
          <p className="text-sm text-slate-300 font-medium">{new Date().toLocaleString()}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statsLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="stat-card animate-pulse">
              <div className="w-10 h-10 bg-slate-800 rounded-xl" />
              <div className="space-y-2">
                <div className="h-6 bg-slate-800 rounded w-24" />
                <div className="h-4 bg-slate-800 rounded w-16" />
              </div>
            </div>
          ))
        ) : stats ? (
          <>
            <StatCard title="Total Revenue" value={stats.revenue.value} change={stats.revenue.change} icon={DollarSign} prefix="$" />
            <StatCard title="Total Orders" value={stats.orders.value} change={stats.orders.change} icon={ShoppingCart} />
            <StatCard title="Customers" value={stats.customers.value} change={stats.customers.change} icon={Users} />
            <StatCard title="Products" value={stats.products.value} change={stats.products.change} icon={Package} />
          </>
        ) : null}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Revenue Overview</h2>
              <p className="text-sm text-slate-500">Monthly revenue this year</p>
            </div>
            <button className="btn-ghost text-xs">
              View report <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData || []} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} fill="url(#revenueGrad)" dot={false} activeDot={{ r: 4, fill: '#22c55e' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories */}
        <div className="card p-5">
          <div className="mb-5">
            <h2 className="section-title">Top Categories</h2>
            <p className="text-sm text-slate-500">Revenue by category</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData || []} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#22c55e" radius={[0, 4, 4, 0]} fillOpacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity feed */}
      <div className="card p-5">
        <h2 className="section-title mb-4">Recent Activity</h2>
        <div className="space-y-1">
          {recentActivity.map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-800/50 transition-colors">
              <div className={clsx('w-2 h-2 rounded-full flex-shrink-0', {
                'bg-primary-500': item.type === 'success' || item.type === 'order',
                'bg-yellow-500': item.type === 'warning',
                'bg-blue-500': item.type === 'customer' || item.type === 'info',
              })} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200">{item.action}</p>
                <p className="text-xs text-slate-500">{item.detail}</p>
              </div>
              <span className="text-xs text-slate-600 flex-shrink-0">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
