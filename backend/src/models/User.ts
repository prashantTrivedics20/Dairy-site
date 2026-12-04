import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { ROLES, Role } from '../config/constants'

/**
 * User Model - Multi-role support
 * - super_admin: Platform owner (you)
 * - dairy_owner: Dairy business owner (tenant)
 * - staff: Owner's employee (limited access)
 * - customer: Farmer/milk provider (Phase 2 - passbook access only)
 */
const userSchema = new mongoose.Schema({
  email:    { type: String, required: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name:     { type: String, default: '' },
  phone:    { type: String, default: '' }, // 10 digits
  
  role:     { 
    type: String, 
    enum: Object.values(ROLES), 
    default: ROLES.DAIRY_OWNER,
    required: true 
  },
  
  // For dairy_owner and staff: which dairy do they belong to?
  dairyId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy', default: null },
  
  active:   { type: Boolean, default: true },
  
  // Force password change on first login (when Super Admin creates account)
  mustChangePassword: { type: Boolean, default: false },
  
  // Failed login tracking for rate limiting (5 attempts → 15min lock)
  failedLoginAttempts: { type: Number, default: 0 },
  lockedUntil:         { type: Date, default: null },
  
  // Password reset (hashed token + expiry)
  passwordResetToken:  { type: String, default: undefined },
  passwordResetExpiry: { type: Date,   default: undefined },
  
  lastLoginAt: { type: Date, default: null },
}, { timestamps: true })

// Hash password before save
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

// Compare password method
userSchema.methods.comparePassword = async function (plain: string): Promise<boolean> {
  return bcrypt.compare(plain, this.password)
}

// Check if account is locked
userSchema.methods.isLocked = function (): boolean {
  return this.lockedUntil && this.lockedUntil > new Date()
}

// Increment failed login attempts
userSchema.methods.incrementFailedAttempts = async function () {
  this.failedLoginAttempts += 1
  if (this.failedLoginAttempts >= 5) {
    // Lock for 15 minutes
    this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000)
  }
  await this.save()
}

// Reset failed login attempts
userSchema.methods.resetFailedAttempts = async function () {
  this.failedLoginAttempts = 0
  this.lockedUntil = null
  this.lastLoginAt = new Date()
  await this.save()
}

// Indexes
userSchema.index({ email: 1 }, { unique: true })
userSchema.index({ role: 1 })
userSchema.index({ dairyId: 1 })

export const User = mongoose.model('User', userSchema)
