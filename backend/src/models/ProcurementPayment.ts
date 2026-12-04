import mongoose from 'mongoose'

/**
 * ProcurementPayment Model - Payments to milk suppliers
 * Records payments made by dairy to suppliers for purchased milk
 * Parallel structure to Payment but for outgoing payments to suppliers
 */
const procurementPaymentSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  ownerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  dairyId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy',    required: true },
  
  // Supplier (the milk_buyer or both type customer)
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },

  // Payment date
  date:       { type: Date, required: true }, // when payment was recorded
  
  // Amount
  amount:     { type: Number, required: true }, // in paise (₹1 = 100 paise)
  
  // Payment method
  method:     { type: String, enum: ['cash', 'upi', 'bank', 'other'], default: 'cash' },
  
  // Reference details
  reference:  { type: String }, // transaction ID, check number, etc.
  notes:      { type: String },
  
  // Status
  status:     { type: String, enum: ['recorded', 'verified', 'failed'], default: 'recorded' },

  // Optional: link to specific procurement records being paid
  procurementIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MilkProcurement' }],
  
}, { timestamps: true })

// Indexes
procurementPaymentSchema.index({ dairyId: 1, date: -1 })
procurementPaymentSchema.index({ supplierId: 1, date: -1 })
procurementPaymentSchema.index({ dairyId: 1, supplierId: 1, date: -1 })
procurementPaymentSchema.index({ ownerId: 1, date: -1 })

export const ProcurementPayment = mongoose.model('ProcurementPayment', procurementPaymentSchema)
