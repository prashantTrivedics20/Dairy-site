import { Router, Response } from 'express'
import { Delivery } from '../models/Delivery'
import { Payment } from '../models/Payment'
import { Customer } from '../models/Customer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// Helper to convert JSON to CSV
function jsonToCSV(data: any[]): string {
  if (data.length === 0) return ''

  const headers = Object.keys(data[0])
  const csvHeaders = headers.join(',')
  const csvRows = data.map(row =>
    headers.map(header => {
      const value = row[header]
      if (value === null || value === undefined) return ''
      if (typeof value === 'object') return JSON.stringify(value)
      return String(value).includes(',') ? `"${value}"` : value
    }).join(',')
  )

  return [csvHeaders, ...csvRows].join('\n')
}

// GET /api/reports/deliveries/export - Export deliveries as CSV
router.get('/deliveries/export', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate, customerId } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (startDate || endDate) {
      filter.$expr = {}
      if (startDate) {
        (filter.$expr as any).$gte = [{ $dateFromString: { dateString: '$date' } }, new Date(startDate as string)]
      }
      if (endDate) {
        (filter.$expr as any).$lte = [{ $dateFromString: { dateString: '$date' } }, new Date(endDate as string)]
      }
    }

    if (customerId) filter.customerId = customerId

    const deliveries = await Delivery.find(filter)
      .populate('customerId', 'name code phone')
      .sort({ date: -1 })

    // Format for CSV
    const csvData = deliveries.map((d: any) => ({
      date: d.date,
      customer: d.customerId?.name,
      customerCode: d.customerId?.code,
      morningQuantity: d.morning?.quantity || '',
      morningRate: d.morning?.rate || '',
      morningAmount: (d.morning?.quantity || 0) * (d.morning?.rate || 0),
      eveningQuantity: d.evening?.quantity || '',
      eveningRate: d.evening?.rate || '',
      eveningAmount: (d.evening?.quantity || 0) * (d.evening?.rate || 0),
      totalAmount: ((d.morning?.quantity || 0) * (d.morning?.rate || 0)) + ((d.evening?.quantity || 0) * (d.evening?.rate || 0)),
      status: d.status,
      notes: d.notes || '',
    }))

    const csv = jsonToCSV(csvData)
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="deliveries.csv"')
    res.send(csv)
  } catch (err) {
    console.error('GET /reports/deliveries/export error:', err)
    res.status(500).json({ error: 'Export fail नहीं हुई।' })
  }
})

// GET /api/reports/payments/export - Export payments as CSV
router.get('/payments/export', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate, customerId } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (startDate || endDate) {
      filter.date = {}
      if (startDate) (filter.date as any).$gte = new Date(startDate as string)
      if (endDate) (filter.date as any).$lte = new Date((endDate as string) + 'T23:59:59.999Z')
    }

    if (customerId) filter.customerId = customerId

    const payments = await Payment.find(filter)
      .populate('customerId', 'name code phone')
      .sort({ date: -1 })

    // Format for CSV
    const csvData = payments.map((p: any) => ({
      date: p.date.toISOString().split('T')[0],
      customer: p.customerId?.name,
      customerCode: p.customerId?.code,
      amount: (p.amount / 100).toFixed(2),
      method: p.method,
      reference: p.reference || '',
      status: p.status,
      notes: p.notes || '',
    }))

    const csv = jsonToCSV(csvData)
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="payments.csv"')
    res.send(csv)
  } catch (err) {
    console.error('GET /reports/payments/export error:', err)
    res.status(500).json({ error: 'Export fail नहीं हुई।' })
  }
})

// GET /api/reports/customers/export - Export customers list as CSV
router.get('/customers/export', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customers = await Customer.find({ dairyId: req.dairyId, active: true })
      .sort({ name: 1 })

    // Calculate totals for each customer
    const csvData = await Promise.all(customers.map(async (c: any) => {
      const deliveries = await Delivery.find({ customerId: c._id, dairyId: req.dairyId })
      
      let totalAmount = 0
      let totalQuantity = 0
      deliveries.forEach((d: any) => {
        if (d.morning?.quantity && d.morning?.rate) {
          totalAmount += d.morning.quantity * d.morning.rate
          totalQuantity += d.morning.quantity
        }
        if (d.evening?.quantity && d.evening?.rate) {
          totalAmount += d.evening.quantity * d.evening.rate
          totalQuantity += d.evening.quantity
        }
      })

      return {
        name: c.name,
        code: c.code,
        phone: c.phone || '',
        address: c.address || '',
        totalQuantity: totalQuantity.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        status: c.active ? 'active' : 'inactive',
      }
    }))

    const csv = jsonToCSV(csvData)
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="customers.csv"')
    res.send(csv)
  } catch (err) {
    console.error('GET /reports/customers/export error:', err)
    res.status(500).json({ error: 'Export fail नहीं हुई।' })
  }
})

// GET /api/reports/summary - Get financial summary
router.get('/summary', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { from, to, month } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    let fromDate = from as string
    let toDate = to as string

    console.log(`📊 Reports Summary - dairyId: ${req.dairyId}, from: ${fromDate}, to: ${toDate}, month: ${month}`)

    // Handle new date range params
    if (fromDate && toDate) {
      // For deliveries and deductions (STRING dates)
      filter.date = {
        $gte: fromDate,
        $lte: toDate
      }
    } else if (month) {
      // Fallback: Handle month filter - convert to date range
      const monthStr = month as string
      const [year, monthNum] = monthStr.split('-')
      fromDate = `${year}-${monthNum}-01`
      const lastDayOfMonth = new Date(parseInt(year), parseInt(monthNum), 0).getDate()
      toDate = `${year}-${monthNum}-${lastDayOfMonth}`
      
      filter.date = {
        $gte: fromDate,
        $lte: toDate
      }
    }

    console.log(`🔍 Delivery filter:`, filter)
    const deliveries = await Delivery.find(filter)
    console.log(`📦 Found ${deliveries.length} deliveries`)
    
    // For payments, need to handle DATE field separately
    let payments: any[] = []
    if (fromDate && toDate) {
      const paymentFilter = {
        dairyId: req.dairyId,
        date: { $gte: new Date(fromDate), $lte: new Date(toDate + 'T23:59:59.999Z') }
      }
      console.log(`💳 Payment filter:`, paymentFilter)
      payments = await Payment.find(paymentFilter)
      console.log(`💰 Found ${payments.length} payments`)
    } else if (month) {
      const monthStr = month as string
      const [year, monthNum] = monthStr.split('-')
      const startDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1)
      const endDate = new Date(parseInt(year), parseInt(monthNum), 0, 23, 59, 59)
      
      payments = await Payment.find({
        dairyId: req.dairyId,
        date: { $gte: startDate, $lte: endDate }
      })
    } else {
      payments = await Payment.find({ dairyId: req.dairyId })
    }

    const customers = await Customer.countDocuments({ dairyId: req.dairyId, active: true })

    let totalDeliveryAmount = 0
    let totalQuantity = 0

    deliveries.forEach((d: any) => {
      if (d.morning?.quantity && d.morning?.rate) {
        totalDeliveryAmount += d.morning.quantity * d.morning.rate
        totalQuantity += d.morning.quantity
      }
      if (d.evening?.quantity && d.evening?.rate) {
        totalDeliveryAmount += d.evening.quantity * d.evening.rate
        totalQuantity += d.evening.quantity
      }
    })

    const totalPaymentAmount = payments.reduce((sum, p: any) => sum + (p.amount / 100), 0)
    const balanceDue = totalDeliveryAmount - totalPaymentAmount

    console.log(`✅ Summary - Total Quantity: ${totalQuantity}, Total Amount: ${totalDeliveryAmount}, Payments: ${totalPaymentAmount}`)

    res.json({
      month: month || (fromDate && toDate ? `${fromDate} to ${toDate}` : new Date().toISOString().slice(0, 7)),
      totalCustomers: customers,
      totalDeliveries: deliveries.length,
      totalQuantity: totalQuantity.toFixed(1),
      totalDeliveryAmount: totalDeliveryAmount.toFixed(0),
      totalPaymentAmount: totalPaymentAmount.toFixed(0),
      balanceDue: balanceDue.toFixed(0),
    })
  } catch (err) {
    console.error('GET /reports/summary error:', err)
    res.status(500).json({ error: 'Summary load नहीं हुई।' })
  }
})

export default router
