import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { ROLES } from '../config/constants'

export interface AuthRequest extends Request {
  userId?: string
  userRole?: string
  dairyId?: string  // Set by tenancy middleware
}

/**
 * JWT Authentication Middleware
 * Extracts and verifies JWT from Authorization header or cookies.
 * Attaches userId and userRole to req.
 */
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  // Try Authorization header first
  let token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : undefined
  
  // Fall back to cookie (for browser requests)
  if (!token && req.cookies?.accessToken) {
    token = req.cookies.accessToken
  }
  
  if (!token) {
    res.status(401).json({ error: 'Token nahi mila. Login karo.' })
    return
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string; role: string }
    req.userId   = decoded.userId
    req.userRole = decoded.role
    next()
  } catch {
    res.status(401).json({ error: 'Token galat hai. Dobara login karo.' })
  }
}

/**
 * Middleware: Super Admin only
 */
export function adminOnly(req: AuthRequest, res: Response, next: NextFunction): void {
  if (req.userRole !== ROLES.SUPER_ADMIN) {
    res.status(403).json({ error: 'Super Admin access required.' })
    return
  }
  next()
}

/**
 * Middleware: Owner only (not staff, not admin)
 */
export function ownerOnly(req: AuthRequest, res: Response, next: NextFunction): void {
  if (req.userRole !== ROLES.DAIRY_OWNER) {
    res.status(403).json({ error: 'Owner access required.' })
    return
  }
  next()
}

/**
 * Middleware: Owner or Staff
 */
export function ownerOrStaff(req: AuthRequest, res: Response, next: NextFunction): void {
  if (req.userRole !== ROLES.DAIRY_OWNER && req.userRole !== ROLES.STAFF) {
    res.status(403).json({ error: 'Owner ya Staff access required.' })
    return
  }
  next()
}
