import mongoose from 'mongoose'

// Multiple delivery records per customer per date allowed (morning, evening, multiple times, etc)
const deliverySchema = new mongoose.Schema({
  ownerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  dairyId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy',    required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },

  date:   { type: String, required: true }, // "YYYY-MM-DD"
  shift:  { type: String, enum: ['morning', 'evening', 'other'], default: 'other' }, // which shift
  status: { type: String, enum: ['pending', 'delivered', 'paid'], default: 'pending' },

  // Single delivery record per entry
  quantity: { type: Number, required: true }, // in liters
  rate:     { type: Number, required: true }, // per liter

  notes: { type: String },
}, { timestamps: true })

// Allow multiple deliveries per customer per date (no unique constraint)
deliverySchema.index({ customerId: 1, date: 1 })
deliverySchema.index({ dairyId: 1, date: 1 })
deliverySchema.index({ ownerId: 1, date: 1 })
deliverySchema.index({ customerId: 1, date: 1, shift: 1 })

export const Delivery = mongoose.model('Delivery', deliverySchema)
