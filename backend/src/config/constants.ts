// Role constants
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  DAIRY_OWNER: 'dairy_owner',
  STAFF:       'staff',
  CUSTOMER:    'customer', // Phase 2
} as const

export type Role = typeof ROLES[keyof typeof ROLES]

// Plan statuses for dairy
export const DAIRY_STATUS = {
  TRIAL:     'trial',
  ACTIVE:    'active',
  EXPIRED:   'expired',
  SUSPENDED: 'suspended',
} as const

export type DairyStatus = typeof DAIRY_STATUS[keyof typeof DAIRY_STATUS]

// Billing cycles
export const BILLING_CYCLES = {
  WEEKLY:      7,
  TEN_DAYS:    10,
  FORTNIGHTLY: 15,
  MONTHLY:     30,
} as const

// Rate calculation methods
export const RATE_METHODS = {
  FORMULA: 'formula', // Rate/L = FAT × rate_per_fat_point
  CHART:   'chart',   // Look up FAT in rate chart table
} as const

export type RateMethod = typeof RATE_METHODS[keyof typeof RATE_METHODS]

// Shift types
export const SHIFTS = {
  MORNING: 'morning',
  EVENING: 'evening',
} as const

export type Shift = typeof SHIFTS[keyof typeof SHIFTS]

// Animal types
export const ANIMAL_TYPES = {
  COW:     'cow',
  BUFFALO: 'buffalo',
  MIXED:   'mixed',
} as const

export type AnimalType = typeof ANIMAL_TYPES[keyof typeof ANIMAL_TYPES]

// Milk types (for procurement system)
export const MILK_TYPES = {
  COW:     'cow',
  buffalo: 'buffalo',
} as const

export type MilkType = typeof MILK_TYPES[keyof typeof MILK_TYPES]

// Bill status flow: draft → finalized → partial → paid
export const BILL_STATUS = {
  DRAFT:     'draft',
  FINALIZED: 'finalized',
  PARTIAL:   'partial',
  PAID:      'paid',
} as const

export type BillStatus = typeof BILL_STATUS[keyof typeof BILL_STATUS]

// Payment modes
export const PAYMENT_MODES = {
  CASH: 'cash',
  UPI:  'upi',
  BANK: 'bank',
} as const

export type PaymentMode = typeof PAYMENT_MODES[keyof typeof PAYMENT_MODES]

// Payment types
export const PAYMENT_TYPES = {
  PAYMENT: 'payment',      // Customer pays dairy
  ADVANCE: 'advance',      // Dairy gives advance to customer
  DEPOSIT: 'deposit',      // Customer deposits with dairy
} as const

export type PaymentType = typeof PAYMENT_TYPES[keyof typeof PAYMENT_TYPES]

// Audit action types
export const AUDIT_ACTIONS = {
  LOGIN:        'login',
  LOGOUT:       'logout',
  CREATE:       'create',
  UPDATE:       'update',
  DELETE:       'delete',
  IMPERSONATE:  'impersonate',
  END_IMPERSONATE: 'end_impersonate',
  RESET_PASSWORD: 'reset_password',
} as const

export type AuditAction = typeof AUDIT_ACTIONS[keyof typeof AUDIT_ACTIONS]

// Product units
export const UNITS = {
  KG:    'kg',
  LITER: 'liter',
  BAG:   'bag',
  PIECE: 'piece',
} as const

// FAT / Liter validation limits
export const VALIDATION = {
  LITER_MIN:   0.1,
  LITER_MAX:   500,
  FAT_MIN:     0.5,
  FAT_MAX:     15.0,
  FAT_WARN_LOW:  2.0,
  FAT_WARN_HIGH: 9.0,
  SNF_MIN:     5.0,
  SNF_MAX:     12.0,
} as const

// Default plan config
export const DEFAULT_PLAN = {
  TRIAL_DAYS:        15,
  MAX_CUSTOMERS:     0,   // 0 = unlimited
  MAX_STAFF:         1,
} as const
