import mongoose from 'mongoose'
import { DAIRY_STATUS, DairyStatus, RATE_METHODS, RateMethod, BILLING_CYCLES } from '../config/constants'

/**
 * Dairy Model - Each dairy is a TENANT in multi-tenant system
 * Every dairy-owned data will have both tenantId (dairy._id) AND dairyId
 */
const dairySchema = new mongoose.Schema({
  // Owner who created this dairy (dairy_owner role)
  ownerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Basic info
  name:     { type: String, required: true, trim: true },
  address:  { type: String, default: '' },
  village:  { type: String, default: '' },
  district: { type: String, default: '' },
  state:    { type: String, default: '' },
  phone:    { type: String, default: '' },
  logo:     { type: String, default: '' }, // URL or base64
  
  // Subscription plan
  planId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
  planStartDate: { type: Date, default: Date.now },
  planExpiryDate: { type: Date, default: null },
  
  // Status: trial, active, expired, suspended
  status:   { 
    type: String, 
    enum: Object.values(DAIRY_STATUS), 
    default: DAIRY_STATUS.TRIAL 
  },
  
  // Settings
  settings: {
    // Language: 'hi' (default) or 'en'
    language: { type: String, default: 'hi', enum: ['hi', 'en'] },
    
    // Rate calculation method: 'formula' or 'chart'
    rateMethod: { 
      type: String, 
      enum: Object.values(RATE_METHODS), 
      default: RATE_METHODS.FORMULA 
    },
    
    // SNF tracking enabled?
    snfEnabled: { type: Boolean, default: false },
    
    // Shift timings (for auto-select)
    morningTime: { type: String, default: '06:00' }, // HH:mm
    eveningTime: { type: String, default: '18:00' },
    
    // Billing cycle (7, 10, 15, 30 days)
    billingCycle: { type: Number, default: BILLING_CYCLES.TEN_DAYS },
    
    // Cycle start day (1-31) - e.g., 1 means 1st of every month
    cycleStartDay: { type: Number, default: 1, min: 1, max: 31 },
    
    // Carry forward previous due in next bill?
    carryForwardDue: { type: Boolean, default: true },
    
    // Footer text for bills/slips
    billFooter: { type: String, default: '' },
  },
  
  // Admin notes (visible to Super Admin only)
  adminNotes: { type: String, default: '' },
  
  active: { type: Boolean, default: true },
}, { timestamps: true })

// Indexes
dairySchema.index({ ownerId: 1 })
dairySchema.index({ status: 1 })
dairySchema.index({ planExpiryDate: 1 })

// Virtual: is plan expired?
dairySchema.virtual('isPlanExpired').get(function () {
  if (!this.planExpiryDate) return false
  return this.planExpiryDate < new Date()
})

// Method: check if dairy can be accessed
dairySchema.methods.canAccess = function (): boolean {
  return this.active && this.status !== DAIRY_STATUS.SUSPENDED && !this.isPlanExpired
}

export const Dairy = mongoose.model('Dairy', dairySchema)
