import { Router, Response } from 'express'
import { MilkProcurement } from '../models/MilkProcurement'
import { Customer } from '../models/Customer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/procurements - Get procurement history with filters
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { supplierId, milkType, startDate, endDate } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (supplierId) filter.supplierId = supplierId
    if (milkType) filter.milkType = milkType

    // Handle date range
    if (startDate || endDate) {
      const dateFilter: Record<string, any> = {}
      if (startDate) {
        const start = new Date(startDate as string)
        // Convert to YYYY-MM-DD format for string comparison
        dateFilter.$gte = start.toISOString().split('T')[0]
      }
      if (endDate) {
        const end = new Date(endDate as string)
        const endStr = end.toISOString().split('T')[0]
        dateFilter.$lte = endStr
      }
      filter.date = dateFilter
    }

    const procurements = await MilkProcurement.find(filter)
      .populate('supplierId', 'name code')
      .sort({ date: -1 })

    res.json(procurements)
  } catch (err) {
    console.error('GET /procurements error:', err)
    res.status(500).json({ error: 'दूध खरीद रिकॉर्ड load नहीं हुए।' })
  }
})

// GET /api/procurements/:id - Get single procurement
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const procurement = await MilkProcurement.findOne({ _id: req.params.id, dairyId: req.dairyId })
      .populate('supplierId', 'name code phone village')

    if (!procurement) {
      res.status(404).json({ error: 'दूध खरीद रिकॉर्ड नहीं मिला।' })
      return
    }
    res.json(procurement)
  } catch {
    res.status(500).json({ error: 'दूध खरीद रिकॉर्ड load नहीं हुआ।' })
  }
})

// POST /api/procurements - Create procurement record
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { supplierId, date, milkType, quantity, ratePerLiter, quality, notes } = req.body

    // Validate required fields
    if (!supplierId || !date || !milkType || !quantity || ratePerLiter === undefined) {
      res.status(400).json({ error: 'आपूर्तिकर्ता, तारीख, दूध प्रकार, मात्रा और दर जरूरी हैं।' })
      return
    }

    // Verify supplier exists and is a milk_buyer or both type
    const supplier = await Customer.findOne({ _id: supplierId, dairyId: req.dairyId })
    if (!supplier) {
      res.status(404).json({ error: 'आपूर्तिकर्ता नहीं मिला।' })
      return
    }

    if (supplier.customerType !== 'milk_buyer' && supplier.customerType !== 'both') {
      res.status(400).json({ error: 'यह ग्राहक दूध विक्रेता नहीं है।' })
      return
    }

    // Parse quantity and rate
    const qty = parseFloat(quantity)
    const rate = parseFloat(ratePerLiter)
    const amount = Math.round(qty * rate * 100) // Convert to paise

    // Create procurement record
    const procurement = await MilkProcurement.create({
      ownerId: req.userId,
      dairyId: req.dairyId,
      supplierId,
      date: (date as string).split('T')[0], // Ensure YYYY-MM-DD format
      milkType,
      quantity: qty,
      ratePerLiter: rate,
      amount,
      quality: quality ? {
        fat: quality.fat ? parseFloat(quality.fat) : undefined,
        snf: quality.snf ? parseFloat(quality.snf) : undefined,
        grade: quality.grade || undefined,
      } : undefined,
      notes: notes || '',
      status: 'recorded',
    })

    const result = await procurement.populate('supplierId', 'name code')
    res.status(201).json(result)
  } catch (err) {
    console.error('POST /procurements error:', err)
    res.status(500).json({ error: 'दूध खरीद रिकॉर्ड add नहीं हुआ।' })
  }
})

// PATCH /api/procurements/:id - Update procurement
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { quantity, ratePerLiter, milkType, quality, status, notes } = req.body

    // If quantity or rate changed, recalculate amount
    let updateData: Record<string, any> = {}
    if (quantity !== undefined || ratePerLiter !== undefined) {
      const existing = await MilkProcurement.findById(req.params.id)
      if (!existing) {
        res.status(404).json({ error: 'दूध खरीद रिकॉर्ड नहीं मिला।' })
        return
      }
      const qty = quantity ? parseFloat(quantity) : existing.quantity
      const rate = ratePerLiter !== undefined ? parseFloat(ratePerLiter) : existing.ratePerLiter
      const amount = Math.round(qty * rate * 100)

      updateData = { quantity: qty, ratePerLiter: rate, amount }
    }

    const procurement = await MilkProcurement.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...updateData,
        ...(milkType && { milkType }),
        ...(quality && { quality }),
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
      },
      { new: true }
    ).populate('supplierId', 'name code')

    if (!procurement) {
      res.status(404).json({ error: 'दूध खरीद रिकॉर्ड नहीं मिला।' })
      return
    }

    res.json(procurement)
  } catch (err) {
    console.error('PATCH /procurements error:', err)
    res.status(500).json({ error: 'दूध खरीद रिकॉर्ड update नहीं हुआ।' })
  }
})

// DELETE /api/procurements/:id - Delete procurement
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const procurement = await MilkProcurement.findOneAndDelete({ _id: req.params.id, dairyId: req.dairyId })

    if (!procurement) {
      res.status(404).json({ error: 'दूध खरीद रिकॉर्ड नहीं मिला।' })
      return
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /procurements error:', err)
    res.status(500).json({ error: 'दूध खरीद रिकॉर्ड delete नहीं हुआ।' })
  }
})

export default router
