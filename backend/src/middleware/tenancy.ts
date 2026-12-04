import { Response, NextFunction } from 'express'
import { AuthRequest } from './auth'
import { Dairy } from '../models/Dairy'
import { ROLES } from '../config/constants'

/**
 * Multi-Tenancy Enforcement Middleware
 * 
 * Rules:
 * 1. Every dairy-owned document MUST have dairyId field
 * 2. Owners and Staff can ONLY access their own dairy's data
 * 3. Super Admin can access ALL dairies (for support/audit)
 * 4. Suspended or expired dairy → block all access
 * 
 * This middleware:
 * - Fetches user's dairy
 * - Checks if dairy can be accessed
 * - Attaches dairyId to req object for downstream use
 */

export async function tenancyMiddleware(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userRole = req.userRole
    
    // Super Admin bypasses tenancy checks
    if (userRole === ROLES.SUPER_ADMIN) {
      req.dairyId = undefined // No specific dairy
      return next()
    }
    
    // For dairy_owner and staff: get their dairy
    if (userRole === ROLES.DAIRY_OWNER || userRole === ROLES.STAFF) {
      const userId = req.userId
      
      // Get user's dairy (from User.dairyId)
      const { User } = await import('../models/User')
      const user = await User.findById(userId)
      
      if (!user || !user.dairyId) {
        res.status(403).json({ error: 'Aapka account kisi dairy se linked nahi hai.' })
        return
      }
      
      // Fetch dairy details
      const dairy = await Dairy.findById(user.dairyId)
      
      if (!dairy) {
        res.status(403).json({ error: 'Dairy nahi mili. Admin se sampark karo.' })
        return
      }
      
      // Check if dairy can be accessed
      const canAccess = dairy.active && 
        dairy.status !== 'suspended' &&
        !(dairy.planExpiryDate && dairy.planExpiryDate < new Date())
      
      if (!canAccess) {
        if (dairy.status === 'suspended') {
          res.status(403).json({ error: 'Aapka account suspend hai. Admin se sampark karo.' })
          return
        }
        if (dairy.planExpiryDate && dairy.planExpiryDate < new Date()) {
          res.status(403).json({ error: 'Plan khatam ho gaya hai. Renew ke liye sampark karo.' })
          return
        }
        res.status(403).json({ error: 'Dairy access nahi hai.' })
        return
      }
      
      // Attach dairyId to request for downstream use
      req.dairyId = String(dairy._id)
      return next()
    }
    
    // Customer role (Phase 2) - will have similar logic
    if (userRole === ROLES.CUSTOMER) {
      // TODO Phase 2: customer can only view their own passbook
      res.status(403).json({ error: 'Customer access coming in Phase 2.' })
      return
    }
    
    // Unknown role
    res.status(403).json({ error: 'Invalid role.' })
  } catch (err) {
    console.error('Tenancy middleware error:', err)
    res.status(500).json({ error: 'Server error in tenancy check.' })
  }
}

/**
 * Helper: Add dairyId filter to query automatically
 * Use this in route handlers to ensure user can't access other dairy's data
 * 
 * Example:
 * const customers = await Customer.find(withTenantFilter(req, { active: true }))
 */
export function withTenantFilter(req: AuthRequest, baseFilter: Record<string, unknown> = {}): Record<string, unknown> {
  // Super Admin can query across dairies (no filter added)
  if (req.userRole === ROLES.SUPER_ADMIN) {
    return baseFilter
  }
  
  // Owner/Staff: enforce dairyId
  if (req.dairyId) {
    return { ...baseFilter, dairyId: req.dairyId }
  }
  
  // Should not reach here if middleware is used correctly
  throw new Error('withTenantFilter: dairyId not set on request!')
}
