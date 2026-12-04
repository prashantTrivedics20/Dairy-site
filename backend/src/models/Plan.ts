import mongoose from 'mongoose'

/**
 * Plan Model - Subscription plans created by Super Admin
 * Example: Trial (15 days, free), Monthly, Yearly
 */
const planSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true }, // "Trial", "Monthly", "Yearly"
  price:           { type: Number, default: 0 },                 // In paise (integer)
  durationDays:    { type: Number, required: true },             // Plan validity in days
  maxCustomers:    { type: Number, default: 0 },                 // 0 = unlimited
  maxStaff:        { type: Number, default: 1 },                 // 0 = unlimited
  
  active:          { type: Boolean, default: true },             // Inactive = hide from new dairies
  isDefault:       { type: Boolean, default: false },            // Default plan for new dairies
  
  features:        [{ type: String }],                           // Feature list (display only)
  description:     { type: String, default: '' },
}, { timestamps: true })

planSchema.index({ active: 1 })

export const Plan = mongoose.model('Plan', planSchema)
