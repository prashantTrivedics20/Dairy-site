import mongoose from 'mongoose'

/**
 * Deduction Model - Tracks items issued or cash deductions per customer
 * Types: itemIssue (Choker, Feed, etc.) or cashDeduction (direct amount)
 */
const deductionSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  dairyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },

  // Date of deduction
  date: { type: String, required: true }, // "YYYY-MM-DD"

  // Type of deduction
  deductionType: { type: String, enum: ['itemIssue', 'cashDeduction'], required: true },

  // For itemIssue type
  itemTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ItemType' }, // Required if itemIssue
  quantity: { type: Number }, // Units (e.g., 2 chokers)
  unitPrice: { type: Number }, // ₹ per unit at time of issue
  totalAmount: { type: Number }, // quantity × unitPrice

  // For cashDeduction type
  amount: { type: Number }, // Direct amount in ₹

  // Tracking & Notes
  notes: { type: String, default: '' },
  verified: { type: Boolean, default: false }, // Not verified until dairy owner confirms
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Who verified
  verifiedAt: { type: Date }, // When verified

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
})

// Indexes for performance
deductionSchema.index({ dairyId: 1, customerId: 1, date: -1 })
deductionSchema.index({ customerId: 1, verified: 1 })
deductionSchema.index({ dairyId: 1, date: 1 })

export const Deduction = mongoose.model('Deduction', deductionSchema)
