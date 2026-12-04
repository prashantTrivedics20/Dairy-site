import mongoose from 'mongoose'

/**
 * Announcement Model - Super Admin broadcasts to dairies
 * Like maintenance notices, new features, etc.
 */
const announcementSchema = new mongoose.Schema({
  title:    { type: String, required: true, trim: true },
  message:  { type: String, required: true },
  
  // Target: 'all' or specific dairy IDs
  targetAll: { type: Boolean, default: true },
  targetDairyIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Dairy' }],
  
  // Auto-hide after this date
  expiresAt: { type: Date, default: null },
  
  active:    { type: Boolean, default: true },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

announcementSchema.index({ active: 1 })
announcementSchema.index({ expiresAt: 1 })

// Virtual: is announcement still live?
announcementSchema.virtual('isLive').get(function () {
  if (!this.active) return false
  if (this.expiresAt && this.expiresAt < new Date()) return false
  return true
})

export const Announcement = mongoose.model('Announcement', announcementSchema)
