import mongoose from 'mongoose'

/**
 * RetailPayment Model - Payments from retail customers
 * Records payments received from end consumers
 */
const retailPaymentSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  ownerId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User',           required: true },
  dairyId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy',          required: true },
  
  // Retail customer
  retailCustomerId: { type: mongoose.Schema.Types.ObjectId, ref: 'RetailCustomer', required: true },

  // Payment details
  date:            { type: Date, required: true }, // when payment was recorded
  amount:          { type: Number, required: true }, // in paise
  method:          { type: String, enum: ['cash', 'upi', 'bank', 'other'], default: 'cash' },
  reference:       { type: String }, // transaction ID, etc.
  notes:           { type: String },
  
  // Status
  status:          { type: String, enum: ['recorded', 'verified'], default: 'recorded' },

  // Optional: link to specific sales being paid
  saleIds:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'RetailSale' }],
  
}, { timestamps: true })

// Indexes
retailPaymentSchema.index({ dairyId: 1, date: -1 })
retailPaymentSchema.index({ retailCustomerId: 1, date: -1 })
retailPaymentSchema.index({ dairyId: 1, retailCustomerId: 1, date: -1 })

export const RetailPayment = mongoose.model('RetailPayment', retailPaymentSchema)
