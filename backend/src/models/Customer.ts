import mongoose from 'mongoose'
import { ANIMAL_TYPES, AnimalType, MILK_TYPES, MilkType } from '../config/constants'

/**
 * Customer Model - Farmers/milk providers + Milk buyers per dairy
 * Each customer belongs to exactly one dairy (tenant).
 * 
 * customerType:
 * - 'milk_provider': Supplies milk to dairy (traditional farmer)
 * - 'milk_buyer': Purchases milk from dairy (retail/wholesale)
 * - 'both': Can both supply and purchase
 */
const customerSchema = new mongoose.Schema({
  // Multi-tenancy fields (REQUIRED on every dairy-owned document)
  dairyId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy', required: true },
  
  // Basic info
  name:         { type: String, required: true, trim: true },
  code:         { type: String, required: true, trim: true }, // Unique within dairy (e.g., "101")
  phone:        { type: String, default: '' },                // 10 digits
  village:      { type: String, default: '' },
  
  // Customer type: milk provider (farmer) or milk buyer (retail/supplier)
  customerType: {
    type: String,
    enum: ['milk_provider', 'milk_buyer', 'both'],
    default: 'milk_provider',
  },
  
  // Animal type: cow, buffalo, mixed (only for milk_provider type)
  animalType:   { 
    type: String, 
    enum: Object.values(ANIMAL_TYPES), 
    required: true,
    default: ANIMAL_TYPES.COW 
  },
  
  // Photo URL
  photo:        { type: String, default: '' },
  
  // Financial
  // Opening balance in paise: positive = we owe them (advance), negative = they owe us (bakaya)
  openingBalance: { type: Number, default: 0 }, // Integer paise
  
  // Bank/payment details
  upiId:        { type: String, default: '' },
  bankName:     { type: String, default: '' },
  accountNumber:{ type: String, default: '' },
  ifsc:         { type: String, default: '' },
  
  // Procurement settings (for milk_buyer or both types)
  procurementSettings: {
    // Default milk type for purchases (can override per procurement record)
    defaultMilkType: {
      type: String,
      enum: Object.values(MILK_TYPES),
      default: MILK_TYPES.COW,
    },
    // Rate per liter (can override per procurement)
    ratePerLiter: { type: Number, default: 0 }, // in paise
    // Track quality metrics for this supplier
    enableQuality: { type: Boolean, default: false },
  },
  
  // Optional
  aadhaar:      { type: String, default: '' }, // Stored masked
  notes:        { type: String, default: '' },
  
  active:       { type: Boolean, default: true },
  
  createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

// Customer code is unique within a dairy (not globally)
customerSchema.index({ dairyId: 1, code: 1 }, { unique: true })
customerSchema.index({ dairyId: 1, active: 1 })
customerSchema.index({ dairyId: 1, name: 1 })
customerSchema.index({ dairyId: 1, phone: 1 })
customerSchema.index({ dairyId: 1, customerType: 1 }) // Filter by type (provider, buyer, both)

export const Customer = mongoose.model('Customer', customerSchema)
