import mongoose from 'mongoose'

/**
 * RetailCustomer Model - Retail/End consumers
 * गाँव के लोग जो दूध अपने use के लिए लेते हैं
 * Each customer belongs to exactly one dairy
 */
const retailCustomerSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  dairyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy', required: true },
  
  // Basic info
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, default: '' }, // 10 digits
  village:  { type: String, default: '' },
  address:  { type: String, default: '' }, // Street address for delivery
  
  // Financial
  // Opening balance in paise: positive = we owe them (advance), negative = they owe us (bakaya)
  openingBalance: { type: Number, default: 0 },
  
  // Rate configuration
  // Can have different rates for cow/buffalo milk or seasonal rates
  ratePerLiter: { type: Number, default: 0 }, // Default rate in paise per liter
  
  // Auto-delivery configuration (optional)
  autoDelivery: {
    enabled:   { type: Boolean, default: false }, // Does customer want daily delivery?
    quantity:  { type: Number, default: 0 }, // Liters per day
    milkType:  { type: String, default: 'cow' }, // cow or buffalo
    daysPerWeek: [{ type: String }], // ['monday', 'tuesday', ...]
  },
  
  // Status
  active:   { type: Boolean, default: true },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

// Indexes
retailCustomerSchema.index({ dairyId: 1, active: 1 })
retailCustomerSchema.index({ dairyId: 1, name: 1 })
retailCustomerSchema.index({ dairyId: 1, phone: 1 })

export const RetailCustomer = mongoose.model('RetailCustomer', retailCustomerSchema)
