import mongoose from 'mongoose'

/**
 * ItemType Model - Configurable items that dairy owners can issue to customers
 * Examples: Choker (₹100), Feed (₹500), Bus Fare (₹50), etc.
 * Each ItemType belongs to exactly one dairy (tenant).
 */
const itemTypeSchema = new mongoose.Schema({
  // Multi-tenancy (REQUIRED)
  dairyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy', required: true },

  // Item details
  name: { type: String, required: true, trim: true }, // e.g., "Choker", "Feed (20kg)", "Bus Fare"
  unitPrice: { type: Number, required: true }, // ₹ per unit
  description: { type: String, default: '' }, // Optional description

  // Status
  active: { type: Boolean, default: true },

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
})

// ItemType name must be unique within a dairy
itemTypeSchema.index({ dairyId: 1, name: 1 }, { unique: true })
itemTypeSchema.index({ dairyId: 1, active: 1 })

export const ItemType = mongoose.model('ItemType', itemTypeSchema)
