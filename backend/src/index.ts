import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import { connectDB } from './db'

// Import models to register schemas
import { Customer } from './models/Customer'
import { Delivery } from './models/Delivery'
import { Payment } from './models/Payment'
import { MilkProcurement } from './models/MilkProcurement'
import { ProcurementPayment } from './models/ProcurementPayment'
import { RetailCustomer } from './models/RetailCustomer'
import { RetailSale } from './models/RetailSale'
import { RetailPayment } from './models/RetailPayment'

import authRoutes     from './routes/auth'
import adminRoutes    from './routes/admin'
import dairyRoutes    from './routes/dairy'
import customerRoutes from './routes/customers'
import deliveryRoutes from './routes/deliveries'
import paymentRoutes  from './routes/payments'
import reportsRoutes  from './routes/reports'
import profileRoutes  from './routes/profile'
import itemTypeRoutes from './routes/itemtypes'
import deductionRoutes from './routes/deductions'
import ledgerRoutes   from './routes/ledger'
import procurementRoutes from './routes/procurements'
import procurementPaymentRoutes from './routes/procurement-payments'
import suppliersRoutes from './routes/suppliers'
import retailCustomerRoutes from './routes/retail-customers'
import retailSalesRoutes from './routes/retail-sales'
import retailPaymentRoutes from './routes/retail-payments'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001

// CORS config - allow credentials for cookies
const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'https://dairy-hisaab.vercel.app',
      'https://*.vercel.app',
      process.env.FRONTEND_URL,
    ].filter(Boolean)
    
    if (!origin || allowedOrigins.some(allowed => {
      if (allowed?.includes('*')) {
        const regex = new RegExp(allowed.replace('*.', '.').replace(/\*/g, '.*'))
        return regex.test(origin)
      }
      return allowed === origin
    })) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Length', 'X-JSON-Response'],
  maxAge: 86400,
}

app.use(cors(corsOptions))
app.use(express.json())
app.use(cookieParser())

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'डेयरी मैनेजर API v2.0', ts: new Date() })
})

// Routes
app.use('/api/auth',                authRoutes)
app.use('/api/admin',               adminRoutes)
app.use('/api/dairies',             dairyRoutes)
app.use('/api/customers',           ledgerRoutes)  // Ledger FIRST (/:id/ledger)
app.use('/api/customers',           customerRoutes) // Then customers (/:id, /, POST, etc)
app.use('/api/deliveries',          deliveryRoutes)
app.use('/api/payments',            paymentRoutes)
app.use('/api/reports',             reportsRoutes)
app.use('/api/profile',             profileRoutes)
app.use('/api/itemtypes',           itemTypeRoutes)
app.use('/api/deductions',          deductionRoutes)
app.use('/api/procurements',        procurementRoutes)
app.use('/api/procurement-payments', procurementPaymentRoutes)
app.use('/api/suppliers',           suppliersRoutes)
app.use('/api/retail-customers',    retailCustomerRoutes)
app.use('/api/retail-sales',        retailSalesRoutes)
app.use('/api/retail-payments',     retailPaymentRoutes)

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Server error:', err)
  res.status(500).json({ error: 'Server mein koi gadbad hui.' })
})

connectDB().then(() => {
  app.listen(PORT, () => console.log(`✅ Server: http://localhost:${PORT}`))
}).catch(err => {
  console.error('❌ MongoDB connect nahi hua:', err)
  process.exit(1)
})
