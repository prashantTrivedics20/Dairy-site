import { Router, Response } from 'express'
import { Payment } from '../models/Payment'
import { Delivery } from '../models/Delivery'
import { Customer } from '../models/Customer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/payments - Get payment history with filters
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, month, startDate, endDate } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (customerId) filter.customerId = customerId

    // Handle month filter (e.g., "2024-12")
    if (month) {
      const [year, monthNum] = (month as string).split('-')
      const start = new Date(parseInt(year), parseInt(monthNum) - 1, 1)
      const end = new Date(parseInt(year), parseInt(monthNum), 0, 23, 59, 59)
      filter.date = { $gte: start, $lte: end }
    }

    // Handle date range
    if (startDate || endDate) {
      filter.date = {}
      if (startDate) (filter.date as any).$gte = new Date(startDate as string)
      if (endDate) (filter.date as any).$lte = new Date(endDate as string)
    }

    const payments = await Payment.find(filter)
      .populate('customerId', 'name code')
      .sort({ date: -1 })

    res.json(payments)
  } catch (err) {
    console.error('GET /payments error:', err)
    res.status(500).json({ error: 'भुगतान load नहीं हुए।' })
  }
})

// GET /api/payments/summary - Get payment summary stats
router.get('/summary', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, month } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (customerId) filter.customerId = customerId

    // Handle month filter
    if (month) {
      const [year, monthNum] = (month as string).split('-')
      const start = new Date(parseInt(year), parseInt(monthNum) - 1, 1)
      const end = new Date(parseInt(year), parseInt(monthNum), 0, 23, 59, 59)
      filter.date = { $gte: start, $lte: end }
    }

    // Get all deliveries for the filtered period
    const deliveryFilter: Record<string, unknown> = { dairyId: req.dairyId }
    if (customerId) deliveryFilter.customerId = customerId
    if (month) {
      const [year, monthNum] = (month as string).split('-')
      const monthStr = `${year}-${String(parseInt(monthNum)).padStart(2, '0')}`
      // Filter deliveries by YYYY-MM format in date field
      deliveryFilter.$expr = {
        $eq: [
          { $substr: ['$date', 0, 7] },
          monthStr
        ]
      }
    }

    const deliveries = await Delivery.find(deliveryFilter)
    
    // Calculate totals from deliveries
    let totalDue = 0
    let totalCollected = 0

    deliveries.forEach((d: any) => {
      let deliveryAmount = 0
      if (d.morning?.quantity && d.morning?.rate) {
        deliveryAmount += d.morning.quantity * d.morning.rate
      }
      if (d.evening?.quantity && d.evening?.rate) {
        deliveryAmount += d.evening.quantity * d.evening.rate
      }

      if (d.status === 'paid') {
        totalCollected += deliveryAmount
      } else {
        totalDue += deliveryAmount
      }
    })

    const summary = {
      totalDue,
      totalCollected,
      monthlyEarnings: totalCollected,
      totalAmount: totalDue + totalCollected,
    }

    res.json(summary)
  } catch (err) {
    console.error('GET /payments/summary error:', err)
    res.status(500).json({ error: 'भुगतान summary load नहीं हुई।' })
  }
})

// GET /api/payments/:id - Get single payment
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, dairyId: req.dairyId })
      .populate('customerId', 'name code')
      .populate('deliveryIds')

    if (!payment) {
      res.status(404).json({ error: 'भुगतान नहीं मिला।' })
      return
    }
    res.json(payment)
  } catch {
    res.status(500).json({ error: 'भुगतान load नहीं हुआ।' })
  }
})

// POST /api/payments - Create payment record
// POST /api/payments - Create payment record
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, amount, date, method, reference, notes, deliveryIds } = req.body

    if (!customerId || !amount) {
      res.status(400).json({ error: 'ग्राहक और राशि जरूरी हैं।' })
      return
    }

    // Verify customer exists in this dairy
    const customer = await Customer.findOne({ _id: customerId, dairyId: req.dairyId })
    if (!customer) {
      res.status(404).json({ error: 'ग्राहक नहीं मिला।' })
      return
    }

    // Create payment
    const payment = await Payment.create({
      ownerId: req.userId,
      dairyId: req.dairyId,
      customerId,
      date: date ? new Date(date) : new Date(),
      amount: Math.round(parseFloat(amount) * 100), // Convert to paise
      method: method || 'cash',
      reference: reference || '',
      notes: notes || '',
      deliveryIds: deliveryIds || [],
    })

    // If deliveryIds provided, mark those deliveries as paid
    if (deliveryIds && deliveryIds.length > 0) {
      await Delivery.updateMany(
        { _id: { $in: deliveryIds }, dairyId: req.dairyId },
        { status: 'paid' }
      )
    }

    const result = await payment.populate('customerId', 'name code')
    res.status(201).json(result)
  } catch (err) {
    console.error('POST /payments error:', err)
    res.status(500).json({ error: 'भुगतान record नहीं हुआ।' })
  }
})

// PATCH /api/payments/:id - Update payment
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, method, reference, notes, status, deliveryIds } = req.body

    const payment = await Payment.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...(amount && { amount: Math.round(parseFloat(amount) * 100) }),
        ...(method && { method }),
        ...(reference !== undefined && { reference }),
        ...(notes !== undefined && { notes }),
        ...(status && { status }),
      },
      { new: true }
    ).populate('customerId', 'name code')

    if (!payment) {
      res.status(404).json({ error: 'भुगतान नहीं मिला।' })
      return
    }

    res.json(payment)
  } catch (err) {
    console.error('PATCH /payments error:', err)
    res.status(500).json({ error: 'भुगतान update नहीं हुआ।' })
  }
})

// DELETE /api/payments/:id - Delete payment (soft delete or reverse)
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await Payment.findOneAndDelete({ _id: req.params.id, dairyId: req.dairyId })

    if (!payment) {
      res.status(404).json({ error: 'भुगतान नहीं मिला।' })
      return
    }

    // Revert delivery status to pending if they were marked as paid
    if (payment.deliveryIds && payment.deliveryIds.length > 0) {
      await Delivery.updateMany(
        { _id: { $in: payment.deliveryIds } },
        { status: 'pending' }
      )
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /payments error:', err)
    res.status(500).json({ error: 'भुगतान delete नहीं हुआ।' })
  }
})

export default router
