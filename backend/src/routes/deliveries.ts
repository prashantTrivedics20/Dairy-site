import { Router, Response } from 'express'
import { Delivery } from '../models/Delivery'
import { Customer } from '../models/Customer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/deliveries?customerId=...&date=...
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, date } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }
    if (customerId) filter.customerId = customerId
    if (date) filter.date = date
    
    const list = await Delivery.find(filter).sort({ date: -1, shift: 1 })
    res.json(list)
  } catch (err) {
    console.error('GET /deliveries error:', err)
    res.status(500).json({ error: 'डिलीवरी load नहीं हुई।' })
  }
})

// GET /api/deliveries/:id
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const delivery = await Delivery.findOne({ _id: req.params.id, dairyId: req.dairyId })
    if (!delivery) { res.status(404).json({ error: 'डिलीवरी नहीं मिली।' }); return }
    res.json(delivery)
  } catch {
    res.status(500).json({ error: 'डिलीवरी load नहीं हुई।' })
  }
})

// POST /api/deliveries - Add new delivery
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, date, quantity, rate, shift, notes } = req.body

    // Validate required fields
    if (!customerId || !date || !quantity || !rate) {
      res.status(400).json({ error: 'ग्राहक, तारीख, मात्रा और दर सभी जरूरी हैं।' })
      return
    }

    // Verify customer belongs to this dairy
    const customer = await Customer.findOne({ _id: customerId, dairyId: req.dairyId })
    if (!customer) {
      res.status(404).json({ error: 'ग्राहक नहीं मिला।' })
      return
    }

    // Create delivery record
    const delivery = await Delivery.create({
      ownerId: req.userId,
      dairyId: req.dairyId,
      customerId,
      date,
      quantity: parseFloat(quantity),
      rate: parseFloat(rate),
      shift: shift || 'other',
      notes: notes || '',
      status: 'pending',
    })

    res.status(201).json(delivery)
  } catch (err) {
    console.error('POST /deliveries error:', err)
    res.status(500).json({ error: 'डिलीवरी add नहीं हुई।' })
  }
})

// PATCH /api/deliveries/:id - Update delivery
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, quantity, rate, shift, notes } = req.body

    const delivery = await Delivery.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...(status && { status }),
        ...(quantity !== undefined && { quantity: parseFloat(quantity) }),
        ...(rate !== undefined && { rate: parseFloat(rate) }),
        ...(shift && { shift }),
        ...(notes !== undefined && { notes }),
      },
      { new: true }
    )

    if (!delivery) {
      res.status(404).json({ error: 'डिलीवरी नहीं मिली।' })
      return
    }

    res.json(delivery)
  } catch (err) {
    console.error('PATCH /deliveries error:', err)
    res.status(500).json({ error: 'डिलीवरी update नहीं हुई।' })
  }
})

// DELETE /api/deliveries/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const delivery = await Delivery.findOneAndDelete({ _id: req.params.id, dairyId: req.dairyId })
    if (!delivery) {
      res.status(404).json({ error: 'डिलीवरी नहीं मिली।' })
      return
    }
    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /deliveries error:', err)
    res.status(500).json({ error: 'डिलीवरी delete नहीं हुई।' })
  }
})

export default router
