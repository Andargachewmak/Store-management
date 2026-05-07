// Product Types
export interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: number
  cost: number
  stock: number
  minStock: number
  imageUrl?: string
  description?: string
  status: 'active' | 'inactive' | 'archived'
  createdAt: string
  updatedAt: string
}

export interface CreateProductDto {
  name: string
  sku: string
  category: string
  price: number
  cost: number
  stock: number
  minStock: number
  imageUrl?: string
  description?: string
  status: 'active' | 'inactive'
}

// Order Types
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productSku: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  status: OrderStatus
  items: OrderItem[]
  subtotal: number
  tax: number
  shipping: number
  total: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateOrderDto {
  customerId: string
  items: { productId: string; quantity: number }[]
  notes?: string
}

// Customer Types
export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
  city?: string
  country?: string
  totalOrders: number
  totalSpent: number
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export interface CreateCustomerDto {
  name: string
  email: string
  phone?: string
  address?: string
  city?: string
  country?: string
}

// Dashboard Types
export interface DashboardStats {
  revenue: { value: number; change: number }
  orders: { value: number; change: number }
  customers: { value: number; change: number }
  products: { value: number; change: number }
}

export interface RevenueData {
  date: string
  revenue: number
  orders: number
}

export interface CategoryData {
  category: string
  value: number
  count: number
}

// Auth Types
export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'manager' | 'staff'
  avatar?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
