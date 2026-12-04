import { AuditLog } from '../models/AuditLog'
import { AuditAction } from '../config/constants'
import { AuthRequest } from '../middleware/auth'

export interface CreateAuditParams {
  req: AuthRequest
  action: AuditAction
  entityType?: string
  entityId?: string
  beforeData?: unknown
  afterData?: unknown
  description?: string
  overrideDairyId?: string
}

/**
 * Create an immutable audit log entry.
 * Call this after every important action.
 */
export async function createAudit(params: CreateAuditParams): Promise<void> {
  try {
    const {
      req, action, entityType, entityId,
      beforeData, afterData, description, overrideDairyId
    } = params
    
    const { User } = await import('../models/User')
    const user = await User.findById(req.userId)
    if (!user) return
    
    await AuditLog.create({
      userId:      req.userId,
      userEmail:   user.email,
      userRole:    req.userRole,
      impersonatedBy: (req as AuthRequest & { impersonatingFor?: string }).impersonatingFor
                     ? req.userId : null,
      dairyId:     overrideDairyId || req.dairyId || user.dairyId || null,
      action,
      entityType:  entityType || '',
      entityId:    entityId   || null,
      beforeData:  beforeData || null,
      afterData:   afterData  || null,
      description: description || '',
      ipAddress:   req.ip || '',
    })
  } catch (err) {
    // Audit errors should NOT break the main operation
    console.error('Audit log creation failed:', err)
  }
}
