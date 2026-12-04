import { Router, Response } from 'express'
import { ItemType } from '../models/ItemType'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/itemtypes - List all item types for this dairy
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const list = await ItemType.find({ dairyId: req.dairyId }).sort({ name: 1 })
    res.json(list)
  } catch (err) {
    console.error('GET /itemtypes error:', err)
    res.status(500).json({ error: 'वस्तु प्रकार load नहीं हुए।' })
  }
})

// GET /api/itemtypes/:id
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const itemType = await ItemType.findOne({ _id: req.params.id, dairyId: req.dairyId })
    if (!itemType) {
      res.status(404).json({ error: 'वस्तु प्रकार नहीं मिला।' })
      return
    }
    res.json(itemType)
  } catch {
    res.status(500).json({ error: 'वस्तु load नहीं हुई।' })
  }
})

// POST /api/itemtypes - Create new item type
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, unitPrice, description } = req.body

    // Validation
    if (!name?.trim()) {
      res.status(400).json({ error: 'वस्तु का नाम जरूरी है।' })
      return
    }

    if (!unitPrice || unitPrice <= 0) {
      res.status(400).json({ error: 'दर सकारात्मक होनी चाहिए।' })
      return
    }

    // Check if name already exists for this dairy
    const existing = await ItemType.findOne({
      dairyId: req.dairyId,
      name: name.trim(),
    })

    if (existing) {
      res.status(400).json({ error: 'यह वस्तु पहले से मौजूद है।' })
      return
    }

    // Create item type
    const itemType = await ItemType.create({
      dairyId: req.dairyId,
      name: name.trim(),
      unitPrice: parseFloat(unitPrice),
      description: description?.trim() || '',
      active: true,
    })

    res.status(201).json(itemType)
  } catch (err) {
    console.error('POST /itemtypes error:', err)
    res.status(500).json({ error: 'वस्तु add नहीं हुई।' })
  }
})

// PATCH /api/itemtypes/:id - Update item type
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, unitPrice, description, active } = req.body

    // Validation
    if (unitPrice !== undefined && unitPrice <= 0) {
      res.status(400).json({ error: 'दर सकारात्मक होनी चाहिए।' })
      return
    }

    // If name is being updated, check for duplicates
    if (name?.trim()) {
      const existing = await ItemType.findOne({
        dairyId: req.dairyId,
        name: name.trim(),
        _id: { $ne: req.params.id }, // Exclude current item
      })

      if (existing) {
        res.status(400).json({ error: 'यह वस्तु पहले से मौजूद है।' })
        return
      }
    }

    const itemType = await ItemType.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...(name && { name: name.trim() }),
        ...(unitPrice !== undefined && { unitPrice: parseFloat(unitPrice) }),
        ...(description !== undefined && { description: description?.trim() || '' }),
        ...(active !== undefined && { active }),
        updatedAt: new Date(),
      },
      { new: true }
    )

    if (!itemType) {
      res.status(404).json({ error: 'वस्तु नहीं मिली।' })
      return
    }

    res.json(itemType)
  } catch (err) {
    console.error('PATCH /itemtypes error:', err)
    res.status(500).json({ error: 'अपडेट नहीं हुआ।' })
  }
})

// DELETE /api/itemtypes/:id (soft delete - mark inactive)
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const itemType = await ItemType.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      { active: false, updatedAt: new Date() },
      { new: true }
    )

    if (!itemType) {
      res.status(404).json({ error: 'वस्तु नहीं मिली।' })
      return
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /itemtypes error:', err)
    res.status(500).json({ error: 'Delete नहीं हुआ।' })
  }
})

export default router
