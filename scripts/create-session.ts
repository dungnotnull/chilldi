import dotenv from 'dotenv'
import mongoose from 'mongoose'

// Load environment variables from .env.local FIRST
dotenv.config({ path: '.env.local' })

async function createCurrentSession() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI
    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable is not defined')
    }

    await mongoose.connect(mongoUri)
    console.log('Connected to MongoDB')

    // Get the current hour and create session time
    const now = new Date()
    const sessionTime = new Date(now)
    sessionTime.setMinutes(0, 0, 0) // Round to current hour

    const endTime = new Date(sessionTime)
    endTime.setMinutes(endTime.getMinutes() + 30)

    // Check if session already exists
    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }

    const existingSession = await db.collection('sessions').findOne({
      sessionTime,
    })

    if (existingSession) {
      console.log('Session already exists for', sessionTime.toISOString())
      console.log('Session is active:', existingSession.isActive)
      console.log('Session ends at:', new Date(existingSession.endTime).toISOString())
      return
    }

    // Create session
    const result = await db.collection('sessions').insertOne({
      sessionTime,
      endTime,
      isActive: true,
      createdAt: now,
    })

    console.log('Created session:', result.insertedId)
    console.log('Session time:', sessionTime.toISOString())
    console.log('End time:', endTime.toISOString())
    console.log('Active:', true)
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
  }
}

createCurrentSession()
