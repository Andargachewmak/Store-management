import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) useAuthStore.getState().logout()
    return Promise.reject(err)
  }
)

// Mock data helpers (for demo when backend not running)
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Auth
export const authService = {
  login: async (email: string, password: string) => {
    await delay(600)
    if (email === 'admin@store.com' && password === 'admin123') {
      return {
        user: { id: '1', name: 'Alex Morgan', email, role: 'admin' as const },
        token: 'mock-jwt-token',
      }
    }
    throw new Error('Invalid credentials')
  },
}

// Dashboard
export const dashboardService = {
  getStats: async () => {
    await delay(400)
    return {
      revenue: { value: 128450, change: 12.5 },
      orders: { value: 1284, change: 8.2 },
      customers: { value: 3421, change: 5.7 },
      products: { value: 284, change: -2.1 },
    }
  },
  getRevenueChart: async () => {
    await delay(500)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months.map((month, i) => ({
      date: month,
      revenue: Math.floor(8000 + Math.random() * 12000 + i * 800),
      orders: Math.floor(60 + Math.random() * 100 + i * 5),
    }))
  },
  getCategoryData: async () => {
    await delay(300)
    return [
      { category: 'Electronics', value: 42000, count: 85 },
      { category: 'Clothing', value: 28000, count: 120 },
      { category: 'Books', value: 12000, count: 200 },
      { category: 'Home & Garden', value: 18000, count: 65 },
      { category: 'Sports', value: 16000, count: 95 },
    ]
  },
}

// Products
const mockProducts = Array.from({ length: 30 }, (_, i) => ({
  id: `prod-${i + 1}`,
  name: ['MacBook Pro 16"', 'Nike Air Max 270', 'Wireless Headphones', 'Coffee Maker', 'Running Shoes', 'Smart Watch', 'Yoga Mat', 'Protein Shake'][i % 8],
  sku: `SKU-${String(i + 1).padStart(4, '0')}`,
  category: ['Electronics', 'Clothing', 'Sports', 'Home & Garden', 'Books'][i % 5],
  price: Math.floor(20 + Math.random() * 980),
  cost: Math.floor(10 + Math.random() * 400),
  stock: Math.floor(Math.random() * 200),
  minStock: 10,
  status: (['active', 'active', 'active', 'inactive'] as const)[i % 4],
  description: 'Premium quality product with excellent features.',
  createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  updatedAt: new Date().toISOString(),
}))

export const productService = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
    await delay(400)
    let data = [...mockProducts]
    if (params?.search) {
      const s = params.search.toLowerCase()
      data = data.filter((p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s))
    }
    const page = params?.page || 1
    const limit = params?.limit || 10
    const start = (page - 1) * limit
    return {
      data: data.slice(start, start + limit),
      total: data.length,
      page,
      limit,
      totalPages: Math.ceil(data.length / limit),
    }
  },
  getById: async (id: string) => {
    await delay(300)
    return mockProducts.find((p) => p.id === id) || null
  },
  create: async (dto: object) => {
    await delay(500)
    const product = { id: `prod-${Date.now()}`, ...dto, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    mockProducts.unshift(product as typeof mockProducts[0])
    return product
  },
  update: async (id: string, dto: object) => {
    await delay(400)
    const idx = mockProducts.findIndex((p) => p.id === id)
    if (idx !== -1) mockProducts[idx] = { ...mockProducts[idx], ...dto, updatedAt: new Date().toISOString() }
    return mockProducts[idx]
  },
  delete: async (id: string) => {
    await delay(300)
    const idx = mockProducts.findIndex((p) => p.id === id)
    if (idx !== -1) mockProducts.splice(idx, 1)
    return { success: true }
  },
}

// Orders
const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const
const mockOrders = Array.from({ length: 40 }, (_, i) => ({
  id: `ord-${i + 1}`,
  orderNumber: `ORD-${String(10000 + i).padStart(5, '0')}`,
  customerId: `cust-${(i % 15) + 1}`,
  customerName: ['John Smith', 'Emma Davis', 'Michael Lee', 'Sarah Kim', 'Robert Chen'][i % 5],
  customerEmail: `customer${i % 10 + 1}@example.com`,
  status: statuses[i % 5],
  items: [
    { id: `item-${i}-1`, productId: `prod-${i % 20 + 1}`, productName: 'Product Item', productSku: `SKU-${i + 1}`, quantity: Math.floor(1 + Math.random() * 3), unitPrice: Math.floor(20 + Math.random() * 200), total: 0 },
  ],
  subtotal: Math.floor(50 + Math.random() * 500),
  tax: Math.floor(5 + Math.random() * 50),
  shipping: 9.99,
  total: 0,
  createdAt: new Date(Date.now() - i * 86400000 * 0.5).toISOString(),
  updatedAt: new Date().toISOString(),
})).map((o) => ({ ...o, total: o.subtotal + o.tax + o.shipping }))

export const orderService = {
  getAll: async (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    await delay(400)
    let data = [...mockOrders]
    if (params?.search) {
      const s = params.search.toLowerCase()
      data = data.filter((o) => o.orderNumber.toLowerCase().includes(s) || o.customerName.toLowerCase().includes(s))
    }
    if (params?.status && params.status !== 'all') data = data.filter((o) => o.status === params.status)
    const page = params?.page || 1
    const limit = params?.limit || 10
    const start = (page - 1) * limit
    return { data: data.slice(start, start + limit), total: data.length, page, limit, totalPages: Math.ceil(data.length / limit) }
  },
  getById: async (id: string) => {
    await delay(300)
    return mockOrders.find((o) => o.id === id) || null
  },
  updateStatus: async (id: string, status: string) => {
    await delay(400)
    const idx = mockOrders.findIndex((o) => o.id === id)
    if (idx !== -1) mockOrders[idx] = { ...mockOrders[idx], status: status as typeof statuses[number], updatedAt: new Date().toISOString() }
    return mockOrders[idx]
  },
}

// Customers
const mockCustomers = Array.from({ length: 25 }, (_, i) => ({
  id: `cust-${i + 1}`,
  name: ['Alice Johnson', 'Bob Williams', 'Carol Martinez', 'David Brown', 'Eve Wilson'][i % 5],
  email: `user${i + 1}@example.com`,
  phone: `+1 (555) ${String(100 + i).padStart(3, '0')}-${String(1000 + i).padStart(4, '0')}`,
  address: `${100 + i} Main Street`,
  city: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'][i % 5],
  country: 'US',
  totalOrders: Math.floor(1 + Math.random() * 20),
  totalSpent: Math.floor(100 + Math.random() * 5000),
  status: (['active', 'active', 'active', 'inactive'] as const)[i % 4],
  createdAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  updatedAt: new Date().toISOString(),
}))

export const customerService = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
    await delay(400)
    let data = [...mockCustomers]
    if (params?.search) {
      const s = params.search.toLowerCase()
      data = data.filter((c) => c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s))
    }
    const page = params?.page || 1
    const limit = params?.limit || 10
    const start = (page - 1) * limit
    return { data: data.slice(start, start + limit), total: data.length, page, limit, totalPages: Math.ceil(data.length / limit) }
  },
  getById: async (id: string) => {
    await delay(300)
    return mockCustomers.find((c) => c.id === id) || null
  },
  create: async (dto: object) => {
    await delay(500)
    const customer = { id: `cust-${Date.now()}`, ...dto, totalOrders: 0, totalSpent: 0, status: 'active' as const, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    mockCustomers.unshift(customer as typeof mockCustomers[0])
    return customer
  },
  update: async (id: string, dto: object) => {
    await delay(400)
    const idx = mockCustomers.findIndex((c) => c.id === id)
    if (idx !== -1) mockCustomers[idx] = { ...mockCustomers[idx], ...dto, updatedAt: new Date().toISOString() }
    return mockCustomers[idx]
  },
  delete: async (id: string) => {
    await delay(300)
    const idx = mockCustomers.findIndex((c) => c.id === id)
    if (idx !== -1) mockCustomers.splice(idx, 1)
    return { success: true }
  },
}

export default api
