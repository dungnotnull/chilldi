import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

async function createTestSession() {
  const { default: mongoose } = await import('mongoose')

  await mongoose.connect(process.env.MONGODB_URI!)

  const now = new Date()
  const endTime = new Date(now.getTime() + 30 * 60 * 1000) // 30 minutes from now

  const session = {
    sessionTime: now,
    endTime: endTime,
    isActive: true,
    createdAt: now,
  }

  const result = await mongoose.connection.db.collection('sessions').insertOne(session)

  console.log('Test session created!')
  console.log(`Session ID: ${result.insertedId}`)
  console.log(`Start Time: ${now.toISOString()}`)
  console.log(`End Time: ${endTime.toISOString()}`)
  console.log(`Duration: 30 minutes`)

  await mongoose.disconnect()
}

createTestSession()
