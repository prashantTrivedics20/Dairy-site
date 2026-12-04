import { Router, Response } from 'express'
import { RetailSale } from '../models/RetailSale'
import { RetailCustomer } from '../models/RetailCustomer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/retail-sales - Get sales with filters
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { retailCustomerId, startDate, endDate, milkType } = req.query
    const filter: Record<string, any> = { dairyId: req.dairyId }

    if (retailCustomerId) filter.retailCustomerId = retailCustomerId
    if (milkType) filter.milkType = milkType

    // Handle date range
    if (startDate || endDate) {
      const dateFilter: Record<string, any> = {}
      if (startDate) {
        const start = new Date(startDate as string)
        dateFilter.$gte = start.toISOString().split('T')[0]
      }
      if (endDate) {
        const end = new Date(endDate as string)
        dateFilter.$lte = end.toISOString().split('T')[0]
      }
      filter.date = dateFilter
    }

    const sales = await RetailSale.find(filter)
      .populate('retailCustomerId', 'name phone')
      .sort({ date: -1 })

    res.json(sales)
  } catch (err) {
    console.error('GET /retail-sales error:', err)
    res.status(500).json({ error: 'बिक्रय records load नहीं हुए।' })
  }
})

// GET /api/retail-sales/:id - Get single sale
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sale = await RetailSale.findOne({
      _id: req.params.id,
      dairyId: req.dairyId
    }).populate('retailCustomerId', 'name phone')

    if (!sale) {
      res.status(404).json({ error: 'बिक्रय record नहीं मिला।' })
      return
    }
    res.json(sale)
  } catch (err) {
    console.error('GET /retail-sales/:id error:', err)
    res.status(500).json({ error: 'बिक्रय record load नहीं हुआ।' })
  }
})

// POST /api/retail-sales - Record sale
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { retailCustomerId, date, quantity, ratePerLiter, milkType, notes } = req.body

    if (!retailCustomerId || !date || !quantity || ratePerLiter === undefined) {
      res.status(400).json({ error: 'ग्राहक, तारीख, मात्रा और दर जरूरी हैं।' })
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

    const qty = parseFloat(quantity)
    const rate = parseFloat(ratePerLiter)
    const amount = Math.round(qty * rate * 100) // Convert to paise

    const sale = await RetailSale.create({
      ownerId: req.userId,
      dairyId: req.dairyId,
      retailCustomerId,
      date: (date as string).split('T')[0], // Ensure YYYY-MM-DD format
      quantity: qty,
      ratePerLiter: rate,
      amount,
      milkType: milkType || 'cow',
      notes: notes || '',
      status: 'recorded',
    })

    const result = await sale.populate('retailCustomerId', 'name phone')
    res.status(201).json(result)
  } catch (err) {
    console.error('POST /retail-sales error:', err)
    res.status(500).json({ error: 'बिक्रय record नहीं हुई।' })
  }
})

// PATCH /api/retail-sales/:id - Update sale
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { quantity, ratePerLiter, milkType, notes, status } = req.body

    // If quantity or rate changed, recalculate amount
    let updateData: Record<string, any> = {}
    if (quantity !== undefined || ratePerLiter !== undefined) {
      const existing = await RetailSale.findById(req.params.id)
      if (!existing) {
        res.status(404).json({ error: 'बिक्रय record नहीं मिला।' })
        return
      }
      const qty = quantity ? parseFloat(quantity) : existing.quantity
      const rate = ratePerLiter !== undefined ? parseFloat(ratePerLiter) : existing.ratePerLiter
      const amount = Math.round(qty * rate * 100)

      updateData = { quantity: qty, ratePerLiter: rate, amount }
    }

    const sale = await RetailSale.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...updateData,
        ...(milkType && { milkType }),
        ...(notes !== undefined && { notes }),
        ...(status && { status }),
      },
      { new: true }
    ).populate('retailCustomerId', 'name phone')

    if (!sale) {
      res.status(404).json({ error: 'बिक्रय record नहीं मिला।' })
      return
    }

    res.json(sale)
  } catch (err) {
    console.error('PATCH /retail-sales/:id error:', err)
    res.status(500).json({ error: 'बिक्रय record update नहीं हुई।' })
  }
})

// DELETE /api/retail-sales/:id - Delete sale
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sale = await RetailSale.findOneAndDelete({
      _id: req.params.id,
      dairyId: req.dairyId
    })

    if (!sale) {
      res.status(404).json({ error: 'बिक्रय record नहीं मिला।' })
      return
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /retail-sales/:id error:', err)
    res.status(500).json({ error: 'बिक्रय record delete नहीं हुई।' })
  }
})

export default router
