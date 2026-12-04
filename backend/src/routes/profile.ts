import { Router, Response } from 'express'
import { User } from '../models/User'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authMiddleware)

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select('-password')
    if (!user) { res.status(404).json({ error: 'User nahi mila.' }); return }
    res.json({ name: user.name, email: user.email, role: user.role, phone: user.phone })
  } catch {
    res.status(500).json({ error: 'Profile load nahi hua.' })
  }
})

router.put('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone } = req.body
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
      },
      { new: true }
    ).select('-password')
    res.json({ name: user?.name, email: user?.email, role: user?.role, phone: user?.phone })
  } catch {
    res.status(500).json({ error: 'Profile save nahi hua.' })
  }
})

// Also support PATCH for the same operation
router.patch('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone } = req.body
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
      },
      { new: true }
    ).select('-password')
    res.json({ name: user?.name, email: user?.email, role: user?.role, phone: user?.phone })
  } catch {
    res.status(500).json({ error: 'Profile save nahi hua.' })
  }
})

export default router
