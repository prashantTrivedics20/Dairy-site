/**
 * Seed Script: Create Super Admin Account
 * Run once: npm run seed:admin
 */
import dotenv from 'dotenv'
import { connectDB } from './db'
import { User } from './models/User'
import { ROLES } from './config/constants'

dotenv.config()

async function seedSuperAdmin() {
  try {
    await connectDB()

    const email = process.env.SUPER_ADMIN_EMAIL || 'admin@dairymanager.com'
    const password = process.env.SUPER_ADMIN_PASSWORD || 'Admin@12345'

    // Check if already exists
    const existing = await User.findOne({ email: email.toLowerCase(), role: ROLES.SUPER_ADMIN })
    if (existing) {
      console.log('✅ Super Admin already exists:', email)
      process.exit(0)
    }

    // Create Super Admin
    const admin = await User.create({
      email:              email.toLowerCase(),
      password:           password,
      name:               'Super Admin',
      role:               ROLES.SUPER_ADMIN,
      active:             true,
      mustChangePassword: false,
    })

    console.log('✅ Super Admin created successfully!')
    console.log('📧 Email:   ', admin.email)
    console.log('🔑 Password:', password)
    console.log('\n⚠️  IMPORTANT: Change password after first login!')

    process.exit(0)
  } catch (err) {
    console.error('❌ Seed error:', err)
    process.exit(1)
  }
}

seedSuperAdmin()
