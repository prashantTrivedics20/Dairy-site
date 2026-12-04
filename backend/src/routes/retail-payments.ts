import { Router, Response } from 'express'
import { RetailPayment } from '../models/RetailPayment'
import { RetailSale } from '../models/RetailSale'
import { RetailCustomer } from '../models/RetailCustomer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/retail-payments - Get payments with filters
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { retailCustomerId, startDate, endDate } = req.query
    const filter: Record<string, any> = { dairyId: req.dairyId }

    if (retailCustomerId) filter.retailCustomerId = retailCustomerId

    // Handle date range
    if (startDate || endDate) {
      filter.date = {}
      if (startDate) (filter.date as any).$gte = new Date(startDate as string)
      if (endDate) (filter.date as any).$lte = new Date(endDate as string)
    }

    const payments = await RetailPayment.find(filter)
      .populate('retailCustomerId', 'name phone')
      .sort({ date: -1 })

    res.json(payments)
  } catch (err) {
    console.error('GET /retail-payments error:', err)
    res.status(500).json({ error: 'भुगतान records load नहीं हुए।' })
  }
})

// GET /api/retail-payments/:id - Get single payment
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await RetailPayment.findOne({
      _id: req.params.id,
      dairyId: req.dairyId
    }).populate('retailCustomerId', 'name phone')

    if (!payment) {
      res.status(404).json({ error: 'भुगतान record नहीं मिला।' })
      return
    }
    res.json(payment)
  } catch (err) {
    console.error('GET /retail-payments/:id error:', err)
    res.status(500).json({ error: 'भुगतान record load नहीं हुआ।' })
  }
})

// POST /api/retail-payments - Record payment
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { retailCustomerId, amount, date, method, reference, notes, saleIds } = req.body

    if (!retailCustomerId || !amount) {
      res.status(400).json({ error: 'ग्राहक और राशि जरूरी हैं।' })
      return
    }

    // Verify customer exists
    const customer = await RetailCustomer.findOne({
      _id: retailCustomerId,
      dairyId: req.dairyId
    })

    if (!customer) {
      res.status(404).json({ error: 'खुदरा ग्राहक नहीं मिला।' })
      return
    }

    const payment = await RetailPayment.create({
      ownerId: req.userId,
      dairyId: req.dairyId,
      retailCustomerId,
      date: date ? new Date(date) : new Date(),
      amount: Math.round(parseFloat(amount) * 100), // Convert to paise
      method: method || 'cash',
      reference: reference || '',
      notes: notes || '',
      saleIds: saleIds || [],
      status: 'recorded',
    })

    // If saleIds provided, mark those sales as billed
    if (saleIds && saleIds.length > 0) {
      await RetailSale.updateMany(
        { _id: { $in: saleIds }, dairyId: req.dairyId },
        { status: 'billed' }
      )
    }

    const result = await payment.populate('retailCustomerId', 'name phone')
    res.status(201).json(result)
  } catch (err) {
    console.error('POST /retail-payments error:', err)
    res.status(500).json({ error: 'भुगतान record नहीं हुई।' })
  }
})

// PATCH /api/retail-payments/:id - Update payment
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, method, reference, notes, status } = req.body

    const payment = await RetailPayment.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...(amount && { amount: Math.round(parseFloat(amount) * 100) }),
        ...(method && { method }),
        ...(reference !== undefined && { reference }),
        ...(notes !== undefined && { notes }),
        ...(status && { status }),
      },
      { new: true }
    ).populate('retailCustomerId', 'name phone')

    if (!payment) {
      res.status(404).json({ error: 'भुगतान record नहीं मिला।' })
      return
    }

    res.json(payment)
  } catch (err) {
    console.error('PATCH /retail-payments/:id error:', err)
    res.status(500).json({ error: 'भुगतान record update नहीं हुई।' })
  }
})

// DELETE /api/retail-payments/:id - Delete payment
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await RetailPayment.findOneAndDelete({
      _id: req.params.id,
      dairyId: req.dairyId
    })

    if (!payment) {
      res.status(404).json({ error: 'भुगतान record नहीं मिला।' })
      return
    }

    // Revert sales to recorded status if they were marked as billed
    if (payment.saleIds && payment.saleIds.length > 0) {
      await RetailSale.updateMany(
        { _id: { $in: payment.saleIds } },
        { status: 'recorded' }
      )
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /retail-payments/:id error:', err)
    res.status(500).json({ error: 'भुगतान record delete नहीं हुई।' })
  }
})

export default router
