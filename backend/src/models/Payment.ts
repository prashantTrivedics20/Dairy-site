import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema({
  ownerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  dairyId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy',    required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },

  date:      { type: Date, required: true }, // when payment was recorded
  amount:    { type: Number, required: true }, // in paise (₹1 = 100 paise)
  method:    { type: String, enum: ['cash', 'upi', 'bank', 'other'], default: 'cash' },
  reference: { type: String }, // transaction ID, check number, etc.
  notes:     { type: String },
  status:    { type: String, enum: ['recorded', 'verified', 'failed'], default: 'recorded' },

  // Optional: link to specific deliveries being paid
  deliveryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Delivery' }],
}, { timestamps: true })

// Indexes
paymentSchema.index({ dairyId: 1, date: -1 })
paymentSchema.index({ customerId: 1, date: -1 })
paymentSchema.index({ dairyId: 1, customerId: 1, date: -1 })

export const Payment = mongoose.model('Payment', paymentSchema)
