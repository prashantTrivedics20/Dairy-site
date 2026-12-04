import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

async function fixIndex() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dairy-manager')
    
    console.log('🔧 Dropping old unique index on deliveries collection...')
    
    // Drop the old unique index
    await mongoose.connection.collection('deliveries').dropIndex('customerId_1_date_1')
    
    console.log('✅ Old index dropped successfully!')
    
    // Now create the new non-unique index
    await mongoose.connection.collection('deliveries').createIndex({ customerId: 1, date: 1 })
    
    console.log('✅ New non-unique index created!')
    
    await mongoose.connection.close()
    console.log('✅ Done!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Error:', err)
    process.exit(1)
  }
}

fixIndex()
