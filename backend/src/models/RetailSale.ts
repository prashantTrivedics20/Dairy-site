import mongoose from 'mongoose'

/**
 * RetailSale Model - Daily milk sales to retail customers
 * Records when dairy sells milk to end consumers
 */
const retailSaleSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  ownerId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User',           required: true },
  dairyId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy',          required: true },
  
  // Retail customer
  retailCustomerId: { type: mongoose.Schema.Types.ObjectId, ref: 'RetailCustomer', required: true },

  // Sale details
  date:            { type: String, required: true }, // "YYYY-MM-DD"
  quantity:        { type: Number, required: true }, // in liters
  ratePerLiter:    { type: Number, required: true }, // in paise
  amount:          { type: Number, required: true }, // quantity * rate (cached, in paise)
  
  // Milk type (cow or buffalo)
  milkType:        { type: String, enum: ['cow', 'buffalo'], default: 'cow' },
  
  // Status
  status:          { type: String, enum: ['recorded', 'billed', 'paid'], default: 'recorded' },
  
  // Notes
  notes:           { type: String },
  
}, { timestamps: true })

// Indexes
retailSaleSchema.index({ dairyId: 1, date: -1 })
retailSaleSchema.index({ retailCustomerId: 1, date: -1 })
retailSaleSchema.index({ dairyId: 1, retailCustomerId: 1, date: -1 })
retailSaleSchema.index({ ownerId: 1, date: -1 })

export const RetailSale = mongoose.model('RetailSale', retailSaleSchema)
