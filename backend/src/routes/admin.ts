import { Router, Response } from 'express'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { User } from '../models/User'
import { Dairy } from '../models/Dairy'
import { Plan } from '../models/Plan'
import { Announcement } from '../models/Announcement'
import { AuditLog } from '../models/AuditLog'
import { Customer } from '../models/Customer'
import { authMiddleware, adminOnly, AuthRequest } from '../middleware/auth'
import { createAudit } from '../utils/audit'
import { ROLES, DAIRY_STATUS, AUDIT_ACTIONS } from '../config/constants'

const router = Router()
router.use(authMiddleware, adminOnly)

// ─── SA01: Dashboard Stats ────────────────────────────────────────────────────
router.get('/stats', async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const now = new Date()

    const [
      totalDairies, activeDairies, trialDairies,
      expiredDairies, suspendedDairies,
      totalCustomers, totalOwners,
    ] = await Promise.all([
      Dairy.countDocuments(),
      Dairy.countDocuments({ status: DAIRY_STATUS.ACTIVE }),
      Dairy.countDocuments({ status: DAIRY_STATUS.TRIAL }),
      Dairy.countDocuments({ status: DAIRY_STATUS.EXPIRED }),
      Dairy.countDocuments({ status: DAIRY_STATUS.SUSPENDED }),
      Customer.countDocuments({ active: true }),
      User.countDocuments({ role: ROLES.DAIRY_OWNER }),
    ])

    // Dairies expiring within next 7 days
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    const expiringDairies = await Dairy.find({
      planExpiryDate: { $gte: now, $lte: sevenDaysLater },
      status: { $in: [DAIRY_STATUS.ACTIVE, DAIRY_STATUS.TRIAL] },
    }).select('name planExpiryDate status').sort({ planExpiryDate: 1 }).limit(10)

    // Recently added dairies (last 5)
    const recentDairies = await Dairy.find()
      .select('name status createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('ownerId', 'name email')

    // New dairies per month (last 6 months)
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const monthlyNewDairies = await Dairy.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ])

    // Plan distribution
    const planDistribution = await Dairy.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ])

    res.json({
      stats: {
        totalDairies, activeDairies, trialDairies,
        expiredDairies, suspendedDairies,
        totalCustomers, totalOwners,
      },
      expiringDairies,
      recentDairies,
      monthlyNewDairies,
      planDistribution,
    })
  } catch (err) {
    console.error('Admin stats error:', err)
    res.status(500).json({ error: 'Stats load nahi hue.' })
  }
})

// ─── SA02: Dairy List ─────────────────────────────────────────────────────────
router.get('/dairies', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      search, status, planId,
      page = '1', limit = '20',
    } = req.query

    const filter: Record<string, unknown> = {}

    if (status)   filter.status  = status
    if (planId)   filter.planId  = planId

    // Search by dairy name or owner email/phone/village
    if (search) {
      const searchStr = String(search)
      const matchingOwners = await User.find({
        $and: [
          { role: ROLES.DAIRY_OWNER },
          { $or: [
            { name:  { $regex: searchStr, $options: 'i' } },
            { email: { $regex: searchStr, $options: 'i' } },
            { phone: { $regex: searchStr, $options: 'i' } },
          ]},
        ],
      }).select('_id') as Array<{ _id: unknown }>
      const ownerIds = matchingOwners.map(o => o._id)

      filter.$or = [
        { name:    { $regex: search, $options: 'i' } },
        { village: { $regex: search, $options: 'i' } },
        { ownerId: { $in: ownerIds } },
      ]
    }

    const pageNum  = Math.max(1, parseInt(String(page)))
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit))))
    const skip     = (pageNum - 1) * limitNum

    const [dairies, total] = await Promise.all([
      Dairy.find(filter)
        .populate('ownerId', 'name email phone')
        .populate('planId', 'name price durationDays')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Dairy.countDocuments(filter),
    ])

    // Attach customer count per dairy
    const dairiesWithCount = await Promise.all(dairies.map(async d => {
      const customerCount = await Customer.countDocuments({ dairyId: d._id, active: true })
      return { ...d.toObject(), customerCount }
    }))

    res.json({
      dairies: dairiesWithCount,
      pagination: {
        page: pageNum, limit: limitNum, total,
        pages: Math.ceil(total / limitNum),
      },
    })
  } catch (err) {
    console.error('Dairy list error:', err)
    res.status(500).json({ error: 'Dairies load nahi hui.' })
  }
})

// ─── SA03: Create Dairy + Owner ───────────────────────────────────────────────
router.post('/dairies', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      // Dairy info
      dairyName, village, district, state, address, phone: dairyPhone,
      // Owner info
      ownerName, ownerPhone, ownerEmail, ownerPassword,
      // Plan
      planId, planStartDate, planExpiryDate,
      // Options
      status = DAIRY_STATUS.TRIAL,
      sendCredentialsByEmail = false,
    } = req.body

    // Validate required fields
    if (!dairyName || !ownerName || !ownerEmail) {
      res.status(400).json({ error: 'Dairy ka naam, Owner ka naam aur email zaroori hain.' })
      return
    }

    // Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(ownerEmail)) {
      res.status(400).json({ error: 'Owner email ka format galat hai.' })
      return
    }

    // Email unique check
    const existingUser = await User.findOne({ email: ownerEmail.toLowerCase().trim() })
    if (existingUser) {
      res.status(400).json({ error: 'Yeh email pehle se registered hai.' })
      return
    }

    // Determine password
    const finalPassword = ownerPassword || crypto.randomBytes(6).toString('hex') + '1' // at least 1 digit

    // Plan details
    let planDoc = null
    let expiry  = planExpiryDate ? new Date(planExpiryDate) : null

    if (planId) {
      planDoc = await Plan.findById(planId)
      if (!planDoc) { res.status(400).json({ error: 'Plan nahi mila.' }); return }
      if (!expiry) {
        const start = planStartDate ? new Date(planStartDate) : new Date()
        expiry = new Date(start.getTime() + planDoc.durationDays * 24 * 60 * 60 * 1000)
      }
    } else {
      // Default: Trial 15 days
      expiry = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
    }

    // 1. Create dairy first (without ownerId - will update after owner creation)
    const dairy = await Dairy.create({
      ownerId:         '000000000000000000000000', // placeholder
      name:            dairyName,
      village:         village || '',
      district:        district || '',
      state:           state || '',
      address:         address || '',
      phone:           dairyPhone || '',
      planId:          planId || null,
      planStartDate:   planStartDate ? new Date(planStartDate) : new Date(),
      planExpiryDate:  expiry,
      status:          status,
    })

    // 2. Create owner user linked to this dairy
    const owner = await User.create({
      email:              ownerEmail.toLowerCase().trim(),
      password:           finalPassword,
      name:               ownerName,
      phone:              ownerPhone || '',
      role:               ROLES.DAIRY_OWNER,
      dairyId:            dairy._id,
      mustChangePassword: true, // Force password change on first login
      active:             true,
    })

    // 3. Update dairy with real ownerId
    dairy.ownerId = owner._id as any
    await dairy.save()

    // Audit
    await createAudit({
      req,
      action:      AUDIT_ACTIONS.CREATE,
      entityType:  'dairy',
      entityId:    String(dairy._id),
      afterData:   { dairyId: dairy._id, ownerId: owner._id, ownerEmail },
      description: `New dairy created: ${dairyName}`,
      overrideDairyId: String(dairy._id),
    })

    if (sendCredentialsByEmail) {
      // TODO: Send email with credentials
      console.log(`📧 Credentials for ${ownerEmail}: password=${finalPassword}`)
    }

    res.status(201).json({
      ok: true,
      dairy: dairy.toObject(),
      owner: {
        id:       String(owner._id),
        name:     owner.name,
        email:    owner.email,
        phone:    owner.phone,
        tempPassword: ownerPassword ? undefined : finalPassword,
      },
    })
  } catch (err) {
    console.error('Create dairy error:', err)
    res.status(500).json({ error: 'Dairy create nahi hui.' })
  }
})

// ─── SA03: Edit Dairy ─────────────────────────────────────────────────────────
router.put('/dairies/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairy = await Dairy.findById(req.params.id)
    if (!dairy) { res.status(404).json({ error: 'Dairy nahi mili.' }); return }

    const before = dairy.toObject()

    const {
      name, village, district, state, address, phone,
      planId, planExpiryDate, status, adminNotes,
      settings,
    } = req.body

    if (name)           dairy.name     = name
    if (village)        dairy.village  = village
    if (district)       dairy.district = district
    if (state)          dairy.state    = state
    if (address)        dairy.address  = address
    if (phone)          dairy.phone    = phone
    if (planId)         dairy.planId   = planId
    if (planExpiryDate) dairy.planExpiryDate = new Date(planExpiryDate)
    if (status)         dairy.status   = status
    if (adminNotes !== undefined) dairy.adminNotes = adminNotes
    if (settings)       dairy.settings = { ...dairy.settings, ...settings }

    await dairy.save()

    await createAudit({
      req,
      action:     AUDIT_ACTIONS.UPDATE,
      entityType: 'dairy',
      entityId:   String(dairy._id),
      beforeData: before,
      afterData:  dairy.toObject(),
      description: `Dairy updated: ${dairy.name}`,
      overrideDairyId: String(dairy._id),
    })

    res.json({ ok: true, dairy: dairy.toObject() })
  } catch (err) {
    console.error('Edit dairy error:', err)
    res.status(500).json({ error: 'Dairy update nahi hui.' })
  }
})

// ─── SA04: Dairy Detail ───────────────────────────────────────────────────────
router.get('/dairies/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairy = await Dairy.findById(req.params.id)
      .populate('ownerId', 'name email phone active lastLoginAt')
      .populate('planId', 'name price durationDays')

    if (!dairy) { res.status(404).json({ error: 'Dairy nahi mili.' }); return }

    // Counts only (privacy per spec: admin shouldn't see personal data by default)
    const [customerCount, staffCount] = await Promise.all([
      Customer.countDocuments({ dairyId: dairy._id, active: true }),
      User.countDocuments({ dairyId: dairy._id, role: ROLES.STAFF }),
    ])

    // Staff list (for Users tab)
    const staffList = await User.find({ dairyId: dairy._id, role: ROLES.STAFF })
      .select('name email phone active lastLoginAt')

    // Recent audit log (Activity tab) - last 20 entries for this dairy
    const recentActivity = await AuditLog.find({ dairyId: dairy._id })
      .sort({ createdAt: -1 })
      .limit(20)

    res.json({
      dairy:   dairy.toObject(),
      counts:  { customers: customerCount, staff: staffCount },
      staff:   staffList,
      activity: recentActivity,
    })
  } catch (err) {
    console.error('Dairy detail error:', err)
    res.status(500).json({ error: 'Dairy detail load nahi hua.' })
  }
})

// ─── SA04: Suspend / Activate Dairy ──────────────────────────────────────────
router.patch('/dairies/:id/status', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, reason } = req.body
    if (!status) { res.status(400).json({ error: 'Status zaroori hai.' }); return }

    const dairy = await Dairy.findById(req.params.id)
    if (!dairy) { res.status(404).json({ error: 'Dairy nahi mili.' }); return }

    const before = dairy.toObject()
    dairy.status = status
    await dairy.save()

    await createAudit({
      req,
      action:     AUDIT_ACTIONS.UPDATE,
      entityType: 'dairy',
      entityId:   String(dairy._id),
      beforeData: { status: before.status },
      afterData:  { status, reason },
      description: `Dairy status changed to ${status}. Reason: ${reason || 'N/A'}`,
      overrideDairyId: String(dairy._id),
    })

    res.json({ ok: true, status: dairy.status })
  } catch (err) {
    console.error('Status update error:', err)
    res.status(500).json({ error: 'Status update nahi hua.' })
  }
})

// ─── SA04: Reset Owner Password ───────────────────────────────────────────────
router.post('/dairies/:id/reset-password', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairy = await Dairy.findById(req.params.id)
    if (!dairy) { res.status(404).json({ error: 'Dairy nahi mili.' }); return }

    const owner = await User.findOne({ _id: dairy.ownerId, role: ROLES.DAIRY_OWNER })
    if (!owner) { res.status(404).json({ error: 'Owner nahi mila.' }); return }

    // Generate new temp password
    const tempPassword = crypto.randomBytes(6).toString('hex') + '1'
    owner.password           = tempPassword
    owner.mustChangePassword = true
    await owner.save()

    await createAudit({
      req,
      action:     AUDIT_ACTIONS.RESET_PASSWORD,
      entityType: 'user',
      entityId:   String(owner._id),
      description: `Admin reset password for owner: ${owner.email}`,
      overrideDairyId: String(dairy._id),
    })

    res.json({ ok: true, tempPassword, message: 'Password reset ho gaya. Owner ko naya password bata do.' })
  } catch (err) {
    console.error('Reset password error:', err)
    res.status(500).json({ error: 'Password reset nahi hua.' })
  }
})

// ─── SA04: Impersonate Owner ──────────────────────────────────────────────────
router.post('/impersonate/:dairyId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairy = await Dairy.findById(req.params.dairyId)
    if (!dairy) { res.status(404).json({ error: 'Dairy nahi mili.' }); return }

    const owner = await User.findOne({ _id: dairy.ownerId, role: ROLES.DAIRY_OWNER })
    if (!owner) { res.status(404).json({ error: 'Owner nahi mila.' }); return }

    // Create impersonation token with special flag
    const impersonateToken = jwt.sign(
      {
        userId: String(owner._id),
        role: ROLES.DAIRY_OWNER,
        impersonatedBy: req.userId,  // Track who is impersonating
      },
      process.env.JWT_SECRET!,
      { expiresIn: '4h' }
    )

    await createAudit({
      req,
      action:     AUDIT_ACTIONS.IMPERSONATE,
      entityType: 'dairy',
      entityId:   String(dairy._id),
      afterData:  { impersonatedOwnerId: owner._id, ownerEmail: owner.email },
      description: `Admin impersonating dairy: ${dairy.name} (owner: ${owner.email})`,
      overrideDairyId: String(dairy._id),
    })

    res.json({
      ok: true,
      impersonateToken,
      dairy: { id: String(dairy._id), name: dairy.name },
      owner: { id: String(owner._id), email: owner.email, name: owner.name },
    })
  } catch (err) {
    console.error('Impersonate error:', err)
    res.status(500).json({ error: 'Impersonate nahi ho saka.' })
  }
})

// ─── SA05: Plans ──────────────────────────────────────────────────────────────
router.get('/plans', async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const plans = await Plan.find().sort({ price: 1 })
    res.json(plans)
  } catch {
    res.status(500).json({ error: 'Plans load nahi hue.' })
  }
})

router.post('/plans', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, price, durationDays, maxCustomers, maxStaff, features, description } = req.body

    if (!name || !durationDays) {
      res.status(400).json({ error: 'Plan naam aur duration zaroori hai.' })
      return
    }

    const plan = await Plan.create({
      name,
      price:        price || 0,
      durationDays: parseInt(durationDays),
      maxCustomers: maxCustomers || 0,
      maxStaff:     maxStaff || 1,
      features:     features || [],
      description:  description || '',
    })

    await createAudit({ req, action: AUDIT_ACTIONS.CREATE, entityType: 'plan', entityId: String(plan._id), afterData: plan.toObject(), description: `Plan created: ${name}` })
    res.status(201).json(plan)
  } catch (err) {
    console.error('Create plan error:', err)
    res.status(500).json({ error: 'Plan create nahi hua.' })
  }
})

router.put('/plans/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const plan = await Plan.findById(req.params.id)
    if (!plan) { res.status(404).json({ error: 'Plan nahi mila.' }); return }

    const { name, price, durationDays, maxCustomers, maxStaff, active, features, description } = req.body

    if (name)              plan.name         = name
    if (price !== undefined) plan.price      = price
    if (durationDays)      plan.durationDays = parseInt(durationDays)
    if (maxCustomers !== undefined) plan.maxCustomers = maxCustomers
    if (maxStaff !== undefined)     plan.maxStaff     = maxStaff
    if (active !== undefined)       plan.active       = active
    if (features)          plan.features     = features
    if (description)       plan.description  = description

    await plan.save()
    await createAudit({ req, action: AUDIT_ACTIONS.UPDATE, entityType: 'plan', entityId: String(plan._id), afterData: plan.toObject(), description: `Plan updated: ${plan.name}` })
    res.json(plan)
  } catch (err) {
    console.error('Update plan error:', err)
    res.status(500).json({ error: 'Plan update nahi hua.' })
  }
})

// ─── SA06: Announcements ─────────────────────────────────────────────────────
router.get('/announcements', async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const announcements = await Announcement.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email')
    res.json(announcements)
  } catch {
    res.status(500).json({ error: 'Announcements load nahi hue.' })
  }
})

router.post('/announcements', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, message, targetAll = true, targetDairyIds, expiresAt } = req.body

    if (!title || !message) {
      res.status(400).json({ error: 'Title aur message zaroori hain.' })
      return
    }

    const announcement = await Announcement.create({
      title,
      message,
      targetAll,
      targetDairyIds: targetAll ? [] : (targetDairyIds || []),
      expiresAt:      expiresAt ? new Date(expiresAt) : null,
      createdBy:      req.userId,
    })

    await createAudit({ req, action: AUDIT_ACTIONS.CREATE, entityType: 'announcement', entityId: String(announcement._id), description: `Announcement: ${title}` })
    res.status(201).json(announcement)
  } catch (err) {
    console.error('Create announcement error:', err)
    res.status(500).json({ error: 'Announcement create nahi hua.' })
  }
})

router.delete('/announcements/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ann = await Announcement.findById(req.params.id)
    if (!ann) { res.status(404).json({ error: 'Announcement nahi mila.' }); return }
    await ann.deleteOne()
    await createAudit({ req, action: AUDIT_ACTIONS.DELETE, entityType: 'announcement', entityId: String(req.params.id), beforeData: ann.toObject(), description: `Announcement deleted: ${ann.title}` })
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Delete nahi hua.' })
  }
})

// ─── SA07: Audit Log ──────────────────────────────────────────────────────────
router.get('/audit', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      startDate, endDate, dairyId, userId, action,
      page = '1', limit = '50',
    } = req.query

    const filter: Record<string, unknown> = {}

    if (startDate || endDate) {
      filter.createdAt = {}
      if (startDate) (filter.createdAt as any).$gte = new Date(String(startDate))
      if (endDate)   (filter.createdAt as any).$lte = new Date(String(endDate))
    }
    if (dairyId) filter.dairyId = dairyId
    if (userId)  filter.userId  = userId
    if (action)  filter.action  = action

    const pageNum  = Math.max(1, parseInt(String(page)))
    const limitNum = Math.min(200, Math.max(1, parseInt(String(limit))))
    const skip     = (pageNum - 1) * limitNum

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'name email')
        .populate('dairyId', 'name'),
      AuditLog.countDocuments(filter),
    ])

    res.json({
      logs,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    })
  } catch (err) {
    console.error('Audit log error:', err)
    res.status(500).json({ error: 'Audit log load nahi hua.' })
  }
})

export default router
