import mongoose from 'mongoose'
import { AuditAction, AUDIT_ACTIONS } from '../config/constants'

/**
 * AuditLog Model - Complete immutable audit trail
 * Records who, when, what changed on what entity.
 * Super Admin can view all logs; Owners see logs for their dairy.
 * NO edit or delete allowed - audit entries are sacred!
 */
const auditLogSchema = new mongoose.Schema({
  // Who performed the action
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userEmail: { type: String, required: true },
  userRole:  { type: String, required: true },
  
  // If impersonating: Super Admin's userId
  impersonatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  
  // Which dairy was involved (null for Super Admin actions like login)
  dairyId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Dairy', default: null },
  
  // What action was performed
  action:    { 
    type: String, 
    enum: Object.values(AUDIT_ACTIONS), 
    required: true 
  },
  
  // What type of entity was affected (e.g., 'milkEntry', 'customer', 'payment')
  entityType: { type: String, default: '' },
  entityId:   { type: mongoose.Schema.Types.ObjectId, default: null },
  
  // Before and after values for update/delete
  beforeData: { type: mongoose.Schema.Types.Mixed, default: null },
  afterData:  { type: mongoose.Schema.Types.Mixed, default: null },
  
  // Human-readable description
  description: { type: String, default: '' },
  
  // Request metadata
  ipAddress: { type: String, default: '' },
}, { 
  timestamps: true,
  // Important: prevent any middleware from modifying audit docs
})

// Indexes for filtering
auditLogSchema.index({ userId: 1 })
auditLogSchema.index({ dairyId: 1 })
auditLogSchema.index({ action: 1 })
auditLogSchema.index({ createdAt: -1 })
auditLogSchema.index({ entityType: 1, entityId: 1 })

export const AuditLog = mongoose.model('AuditLog', auditLogSchema)
