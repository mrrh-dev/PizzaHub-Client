export type Role = "vendor" | "customer" | "admin"
export type ItemStatus = "pending" | "approved" | "rejected" | "inactive"
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled"

export interface VendorInfo {
  _id: string
  name: string
  businessName?: string | null
  image?: string | null
  isPremium?: boolean
}

export interface MenuItem {
  _id: string
  vendorId: string
  itemName: string
  category: string
  description: string
  price: number
  location: string
  images: string[]
  status: ItemStatus
  createdAt: string
  vendor?: VendorInfo
}

export interface Order {
  _id: string
  deliveryDate: string
  deliveryAddress: string
  message: string
  status: OrderStatus
  createdAt: string
  item: Pick<MenuItem, "_id" | "itemName" | "images" | "price" | "category">
  customer: { _id: string; name: string; email: string; image?: string | null }
  vendor: VendorInfo
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pages: number
}

export interface Transaction {
  _id: string
  vendorId: string
  plan: string
  amount: number
  currency: string
  status: "paid" | "failed"
  createdAt: string
  vendor?: {
    name: string
    email: string
    businessName?: string | null
    image?: string | null
  }
}

export interface AdminUser {
  id: string
  name: string
  email: string
  image: string | null
  role: Role
  isBlocked: boolean
  businessName: string | null
  subscriptionPlan: "free" | "premium"
  createdAt: string
  itemCount?: number
  orderCount?: number
}

export interface Subscription {
  plan: "free" | "premium"
  expiresAt: string | null
  cancelling: boolean
  activeItems: number
  itemLimit: number | null
  transactions: Transaction[]
}
