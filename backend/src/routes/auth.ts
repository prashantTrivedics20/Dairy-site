import { Router, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { User } from '../models/User'
import { ROLES } from '../config/constants'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { createAudit } from '../utils/audit'
import { AUDIT_ACTIONS } from '../config/constants'

const router = Router()

// ─── Token helpers ───────────────────────────────────────────────────────────

function makeAccessToken(userId: string, role: string): string {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET!,
    { expiresIn: '15m' }   // Short-lived: 15 minutes
  )
}

function makeRefreshToken(userId: string, role: string): string {
  return jwt.sign(
    { userId, role, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: '7d' }    // Long-lived: 7 days
  )
}

/** Set access + refresh tokens as httpOnly cookies */
function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const isProduction = process.env.NODE_ENV === 'production'

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure:   isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge:   15 * 60 * 1000,         // 15 minutes
  })

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure:   isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days
    path:     '/api/auth/refresh',      // Only sent on refresh endpoint
  })
}

function clearAuthCookies(res: Response) {
  res.clearCookie('accessToken')
  res.clearCookie('refreshToken', { path: '/api/auth/refresh' })
}

// ─── POST /api/auth/login  (S01) ─────────────────────────────────────────────
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      res.status(400).json({ error: 'Email aur password daalo.' })
      return
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Email ka format galat hai.' })
      return
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      res.status(400).json({ error: 'Email ya password galat hai.' })
      return
    }

    // Check if account is locked
    if ((user as any).isLocked()) {
      const unlockTime = user.lockedUntil
        ? new Date(user.lockedUntil).toLocaleTimeString('hi-IN')
        : 'kuch der mein'
      res.status(429).json({ error: `Bahut zyada galat koshish. Account ${unlockTime} tak lock hai.` })
      return
    }

    // Check if account is active
    if (!user.active) {
      res.status(403).json({ error: 'Aapka account block hai. Admin se sampark karo.' })
      return
    }

    // Verify password
    const isPasswordOk = await (user as any).comparePassword(password)
    if (!isPasswordOk) {
      await (user as any).incrementFailedAttempts()
      const remaining = Math.max(0, 5 - user.failedLoginAttempts - 1)
      res.status(400).json({
        error: `Email ya password galat hai.${remaining > 0 ? ` ${remaining} aur try kar sakte ho.` : ' Account lock ho jayega.'}`,
      })
      return
    }

    // --- Login successful ---
    await (user as any).resetFailedAttempts()

    // Check dairy status for owner/staff
    if (user.role === ROLES.DAIRY_OWNER || user.role === ROLES.STAFF) {
      if (user.dairyId) {
        const { Dairy } = await import('../models/Dairy')
        const dairy = await Dairy.findById(user.dairyId)
        if (dairy) {
          if (dairy.status === 'suspended') {
            res.status(403).json({ error: 'Aapka khata band hai. Admin se sampark karo.' })
            return
          }
          if (dairy.planExpiryDate && dairy.planExpiryDate < new Date()) {
            res.status(403).json({ error: 'Plan khatam ho gaya hai. Renew ke liye sampark karo.' })
            return
          }
        }
      }
    }

    const accessToken  = makeAccessToken(String(user._id), user.role)
    const refreshToken = makeRefreshToken(String(user._id), user.role)
    setAuthCookies(res, accessToken, refreshToken)

    // Audit: login event
    await createAudit({
      req: { userId: String(user._id), userRole: user.role, ip: req.ip } as AuthRequest,
      action: AUDIT_ACTIONS.LOGIN,
      description: `Login from ${req.ip}`,
      overrideDairyId: user.dairyId ? String(user.dairyId) : undefined,
    })

    // Role-based redirect hint
    const redirectTo =
      user.role === ROLES.SUPER_ADMIN ? '/admin' :
      user.mustChangePassword         ? '/set-password' :
      '/dashboard'

    res.json({
      ok: true,
      accessToken,
      refreshToken,
      user: {
        id:                 String(user._id),
        name:               user.name,
        email:              user.email,
        role:               user.role,
        mustChangePassword: user.mustChangePassword,
        dairyId:            user.dairyId ? String(user.dairyId) : null,
      },
      redirectTo,
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Kuch gadbad hui. Dobara try karo.' })
  }
})

// ─── POST /api/auth/refresh ───────────────────────────────────────────────────
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    // Try to get token from Authorization header or cookies
    let token = req.cookies?.refreshToken
    
    if (!token) {
      const authHeader = req.headers.authorization
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7)
      }
    }
    
    if (!token) {
      res.status(401).json({ error: 'Refresh token nahi mila. Login karo.' })
      return
    }

    const decoded = jwt.verify(
      token, process.env.JWT_REFRESH_SECRET!
    ) as { userId: string; role: string; type: string }

    if (decoded.type !== 'refresh') {
      res.status(401).json({ error: 'Invalid refresh token.' })
      return
    }

    // Verify user still exists and is active
    const user = await User.findById(decoded.userId)
    if (!user || !user.active) {
      clearAuthCookies(res)
      res.status(401).json({ error: 'User nahi mila. Login karo.' })
      return
    }

    const newAccessToken  = makeAccessToken(decoded.userId, decoded.role)
    const newRefreshToken = makeRefreshToken(decoded.userId, decoded.role)
    setAuthCookies(res, newAccessToken, newRefreshToken)

    res.json({ ok: true, accessToken: newAccessToken, refreshToken: newRefreshToken })
  } catch {
    clearAuthCookies(res)
    res.status(401).json({ error: 'Session expire ho gaya. Login karo.' })
  }
})

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
router.post('/logout', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  await createAudit({
    req,
    action: AUDIT_ACTIONS.LOGOUT,
    description: 'User logged out',
  })
  clearAuthCookies(res)
  res.json({ ok: true })
})

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select('-password -failedLoginAttempts -lockedUntil')
    if (!user) {
      res.status(404).json({ error: 'User nahi mila.' })
      return
    }
    res.json({
      id:                 String(user._id),
      name:               user.name,
      email:              user.email,
      phone:              user.phone,
      role:               user.role,
      mustChangePassword: user.mustChangePassword,
      dairyId:            user.dairyId ? String(user.dairyId) : null,
    })
  } catch {
    res.status(500).json({ error: 'User data load nahi hua.' })
  }
})

// ─── POST /api/auth/set-password  (S03 - forced change) ──────────────────────
router.post('/set-password', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { newPassword, confirmPassword } = req.body

    if (!newPassword || newPassword.length < 8) {
      res.status(400).json({ error: 'Password kam se kam 8 characters ka hona chahiye.' })
      return
    }
    if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(newPassword)) {
      res.status(400).json({ error: 'Password mein akshar aur ank dono hone chahiye.' })
      return
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'Dono passwords alag hain.' })
      return
    }

    const user = await User.findById(req.userId)
    if (!user) { res.status(404).json({ error: 'User nahi mila.' }); return }

    user.password           = newPassword   // pre-save hook hashes it
    user.mustChangePassword = false
    await user.save()

    await createAudit({ req, action: AUDIT_ACTIONS.RESET_PASSWORD, description: 'Force password change completed' })

    res.json({ ok: true, message: 'Password badal gaya.' })
  } catch {
    res.status(500).json({ error: 'Password change nahi hua.' })
  }
})

// ─── POST /api/auth/forgot-password  (S02) ───────────────────────────────────
router.post('/forgot-password', async (req: Request, res: Response): Promise<void> => {
  // Always return same message to avoid email enumeration
  const SUCCESS_MSG = 'Agar yeh email registered hai toh link bhej diya gaya hai.'

  try {
    const { email } = req.body
    if (!email) { res.json({ message: SUCCESS_MSG }); return }

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (user) {
      // Generate a secure random token
      const resetToken = crypto.randomBytes(32).toString('hex')
      const tokenHash  = crypto.createHash('sha256').update(resetToken).digest('hex')

      // Store hashed token + expiry (30 minutes)
      ;(user as any).passwordResetToken  = tokenHash
      ;(user as any).passwordResetExpiry = new Date(Date.now() + 30 * 60 * 1000)
      await user.save()

      // TODO: Send email with reset link
      // For now, log the token (in production, send email)
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`
      console.log(`🔑 Password reset link for ${email}:`, resetUrl)
      // await sendResetEmail(user.email, resetUrl)
    }

    res.json({ message: SUCCESS_MSG })
  } catch {
    res.json({ message: SUCCESS_MSG }) // Never reveal errors
  }
})

// ─── POST /api/auth/reset-password  (S03) ────────────────────────────────────
router.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, newPassword, confirmPassword } = req.body

    if (!token || !newPassword) {
      res.status(400).json({ error: 'Token aur password zaroori hain.' })
      return
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'Password kam se kam 8 characters ka hona chahiye.' })
      return
    }
    if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(newPassword)) {
      res.status(400).json({ error: 'Password mein akshar aur ank dono hone chahiye.' })
      return
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'Dono passwords alag hain.' })
      return
    }

    // Hash the incoming token to compare with stored hash
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

    const user = await User.findOne({
      passwordResetToken:  tokenHash,
      passwordResetExpiry: { $gt: new Date() }, // Not expired
    })

    if (!user) {
      res.status(400).json({ error: 'Link expire ho gaya ya galat hai. Dobara request karo.' })
      return
    }

    user.password = newPassword
    ;(user as any).passwordResetToken  = undefined
    ;(user as any).passwordResetExpiry = undefined
    user.mustChangePassword            = false
    await user.save()

    // Invalidate all existing sessions by clearing cookies (user must re-login)
    clearAuthCookies(res)

    res.json({ ok: true, message: 'Password reset ho gaya. Ab login karo.' })
  } catch {
    res.status(500).json({ error: 'Password reset nahi hua.' })
  }
})

export default router
