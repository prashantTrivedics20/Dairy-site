// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SHARED TYPES - Mirror backend types
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type Role = 'super_admin' | 'dairy_owner' | 'staff' | 'customer'

export type DairyStatus = 'trial' | 'active' | 'expired' | 'suspended'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: Role
  mustChangePassword?: boolean
  dairyId?: string | null
  active?: boolean
  lastLoginAt?: string
}

export interface Dairy {
  _id: string
  ownerId: string
  name: string
  address?: string
  village?: string
  district?: string
  state?: string
  phone?: string
  logo?: string
  planId?: string | null
  planStartDate?: string
  planExpiryDate?: string | null
  status: DairyStatus
  settings?: {
    language?: 'hi' | 'en'
    rateMethod?: 'formula' | 'chart'
    snfEnabled?: boolean
    morningTime?: string
    eveningTime?: string
    billingCycle?: number
    cycleStartDay?: number
    carryForwardDue?: boolean
    billFooter?: string
  }
  adminNotes?: string
  active?: boolean
  createdAt?: string
  updatedAt?: string
  // Populated fields
  owner?: Partial<User>
  plan?: Partial<Plan>
  customerCount?: number
}

export interface Plan {
  _id: string
  name: string
  price: number  // in paise
  durationDays: number
  maxCustomers: number
  maxStaff: number
  features?: string[]
  description?: string
  active: boolean
  isDefault?: boolean
  createdAt?: string
}

export interface Announcement {
  _id: string
  title: string
  message: string
  targetAll: boolean
  targetDairyIds?: string[]
  expiresAt?: string | null
  active: boolean
  createdBy: string
  createdAt?: string
  // Populated
  creator?: Partial<User>
}

export interface AuditLog {
  _id: string
  userId: string
  userEmail: string
  userRole: string
  impersonatedBy?: string | null
  dairyId?: string | null
  action: string
  entityType?: string
  entityId?: string | null
  beforeData?: unknown
  afterData?: unknown
  description?: string
  ipAddress?: string
  createdAt?: string
  // Populated
  user?: Partial<User>
  dairy?: Partial<Dairy>
}

export interface Customer {
  _id: string
  dairyId: string
  name: string
  code: string
  phone?: string
  village?: string
  animalType: 'cow' | 'buffalo' | 'mixed'
  photo?: string
  openingBalance?: number  // paise
  upiId?: string
  bankName?: string
  accountNumber?: string
  ifsc?: string
  aadhaar?: string
  notes?: string
  active: boolean
  createdBy: string
  createdAt?: string
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// API RESPONSE TYPES
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface LoginResponse {
  ok: boolean
  user: User
  redirectTo: string
}

export interface DashboardStats {
  stats: {
    totalDairies: number
    activeDairies: number
    trialDairies: number
    expiredDairies: number
    suspendedDairies: number
    totalCustomers: number
    totalOwners: number
  }
  expiringDairies: Array<{
    _id: string
    name: string
    planExpiryDate: string
    status: string
  }>
  recentDairies: Array<Dairy>
  monthlyNewDairies: Array<{
    _id: { year: number; month: number }
    count: number
  }>
  planDistribution: Array<{
    _id: string
    count: number
  }>
}

export interface DairyListResponse {
  dairies: Dairy[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface DairyDetailResponse {
  dairy: Dairy
  counts: {
    customers: number
    staff: number
  }
  staff: User[]
  activity: AuditLog[]
}

export interface AuditLogResponse {
  logs: AuditLog[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// UTILITY TYPES
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface ApiError {
  error: string
}
