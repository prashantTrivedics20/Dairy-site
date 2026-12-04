import mongoose from 'mongoose'
import { MILK_TYPES, MilkType } from '../config/constants'

/**
 * MilkProcurement Model - Milk purchases from suppliers
 * Records when dairy buys milk from milk buyers (suppliers)
 * Parallel structure to Delivery but records purchased milk instead of collected milk
 * 
 * Each procurement record = one transaction of buying milk from one supplier on one date
 */
const milkProcurementSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  ownerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  dairyId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy',    required: true },
  
  // Supplier (the milk_buyer or both type customer who sells milk)
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },

  // Date of purchase
  date:       { type: String, required: true }, // "YYYY-MM-DD"
  
  // Milk type: cow or buffalo (required - must differentiate)
  milkType:   {
    type: String,
    enum: Object.values(MILK_TYPES),
    required: true,
    default: MILK_TYPES.COW,
  },
  
  // Quantity and rate
  quantity:   { type: Number, required: true }, // in liters
  ratePerLiter: { type: Number, required: true }, // per liter in paise (₹1 = 100 paise)
  amount:     { type: Number, required: true }, // quantity * rate (cached, in paise)
  
  // Quality metrics (optional based on dairy.snfEnabled)
  quality: {
    fat:   { type: Number }, // FAT % (e.g., 4.5)
    snf:   { type: Number }, // SNF % (e.g., 8.5) - only if dairy.snfEnabled
    grade: { type: String }, // A, B, C, etc. (optional)
  },
  
  // Status of procurement
  status:     { type: String, enum: ['recorded', 'verified', 'paid'], default: 'recorded' },
  
  // Notes
  notes:      { type: String },
  
  // Track when paid
  paidDate:   { type: Date }, // When payment was made
  
}, { timestamps: true })

// Indexes
milkProcurementSchema.index({ dairyId: 1, date: -1 })
milkProcurementSchema.index({ supplierId: 1, date: -1 })
milkProcurementSchema.index({ dairyId: 1, supplierId: 1, date: -1 })
milkProcurementSchema.index({ dairyId: 1, milkType: 1, date: -1 })
milkProcurementSchema.index({ ownerId: 1, date: -1 })

export const MilkProcurement = mongoose.model('MilkProcurement', milkProcurementSchema)
