import { Router, Response } from 'express'
import { Dairy } from '../models/Dairy'
import { Customer } from '../models/Customer'
import { Delivery } from '../models/Delivery'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/dairies/stats - Get dashboard statistics with REAL customer data
router.get('/stats', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairyId = req.dairyId

    if (!dairyId) {
      res.status(400).json({ error: 'Dairy ID not found' })
      return
    }

    // 1. Count active customers
    const totalCustomers = await Customer.countDocuments({ dairyId, active: true })

    // 2. Get all customers with their milk data
    const customers = await Customer.find({ dairyId, active: true }).lean()

    // 3. For each customer, fetch their current stats
    const customerStats: any = {}
    let totalMilk = 0
    let totalMilkAmount = 0

    for (const customer of customers) {
      const customerId = (customer as any)._id.toString()
      const thirtyDaysAgo = new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000)
      const today = new Date()
      const fromDate = thirtyDaysAgo.toISOString().split('T')[0]
      const toDate = today.toISOString().split('T')[0]

      // Get deliveries for this customer
      const deliveries = await Delivery.find({
        customerId,
        dairyId,
        date: { $gte: fromDate, $lte: toDate },
      }).lean()

      let customerMilk = 0
      let customerMilkAmount = 0

      deliveries.forEach((d: any) => {
        if (d.morning?.quantity) customerMilk += d.morning.quantity
        if (d.evening?.quantity) customerMilk += d.evening.quantity
        if (d.morning?.quantity && d.morning?.rate) customerMilkAmount += d.morning.quantity * d.morning.rate
        if (d.evening?.quantity && d.evening?.rate) customerMilkAmount += d.evening.quantity * d.evening.rate
      })

      customerStats[customerId] = {
        name: (customer as any).name,
        milk: parseFloat(customerMilk.toFixed(2)),
        amount: parseFloat(customerMilkAmount.toFixed(2)),
      }

      totalMilk += customerMilk
      totalMilkAmount += customerMilkAmount
    }

    // 4. Get today's deliveries count (deliveries with any quantity)
    const today = new Date().toISOString().split('T')[0]
    const todayDeliveries = await Delivery.countDocuments({
      dairyId,
      date: today,
      $or: [
        { 'morning.quantity': { $exists: true, $ne: null, $gt: 0 } },
        { 'evening.quantity': { $exists: true, $ne: null, $gt: 0 } }
      ]
    })

    // 5. Calculate monthly revenue (current month)
    const now = new Date()
    const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const monthlyDeliveries = await Delivery.find({
      dairyId,
      date: { $regex: monthStr },
    }).lean()

    let monthlyRevenue = 0
    monthlyDeliveries.forEach((d: any) => {
      if (d.morning?.quantity && d.morning?.rate) {
        monthlyRevenue += d.morning.quantity * d.morning.rate
      }
      if (d.evening?.quantity && d.evening?.rate) {
        monthlyRevenue += d.evening.quantity * d.evening.rate
      }
    })

    // 6. Calculate total sales (all time)
    const allDeliveries = await Delivery.find({ dairyId }).lean()
    let totalSales = 0
    allDeliveries.forEach((d: any) => {
      if (d.morning?.quantity && d.morning?.rate) {
        totalSales += d.morning.quantity * d.morning.rate
      }
      if (d.evening?.quantity && d.evening?.rate) {
        totalSales += d.evening.quantity * d.evening.rate
      }
    })

    res.json({
      totalCustomers,
      todayDeliveries,
      monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
      totalSales: parseFloat(totalSales.toFixed(2)),
      // NEW: Include aggregated customer data
      totalMilk: parseFloat(totalMilk.toFixed(2)),
      totalMilkAmount: parseFloat(totalMilkAmount.toFixed(2)),
      customerStats, // For dashboard to show per-customer data
    })
  } catch (err) {
    console.error('GET /dairies/stats error:', err)
    res.status(500).json({ error: 'Stats load नहीं हुए।' })
  }
})

// GET /api/dairies
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const list = await Dairy.find({ ownerId: req.userId }).sort({ name: 1 })
    res.json(list)
  } catch {
    res.status(500).json({ error: 'Dairies load nahi hui.' })
  }
})

// POST /api/dairies
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, address, phone } = req.body
    if (!name?.trim()) { res.status(400).json({ error: 'Dairy ka naam zaroori hai.' }); return }
    const dairy = await Dairy.create({ ownerId: req.userId, name: name.trim(), address, phone })
    res.json(dairy)
  } catch {
    res.status(500).json({ error: 'Dairy add nahi hui.' })
  }
})

// PUT /api/dairies/:id
router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairy = await Dairy.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      req.body, { new: true }
    )
    if (!dairy) { res.status(404).json({ error: 'Dairy nahi mili.' }); return }
    res.json(dairy)
  } catch {
    res.status(500).json({ error: 'Update nahi hua.' })
  }
})

// DELETE /api/dairies/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await Dairy.findOneAndDelete({ _id: req.params.id, ownerId: req.userId })
    res.json({ ok: true })
  } catch {
    res.status(500).json({ error: 'Delete nahi hua.' })
  }
})

export default router
