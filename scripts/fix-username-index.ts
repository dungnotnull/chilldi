import dotenv from 'dotenv'
import mongoose from 'mongoose'

// Load environment variables from .env.local FIRST
dotenv.config({ path: '.env.local' })

async function fixUsernameIndex() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI
    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable is not defined')
    }

    await mongoose.connect(mongoUri)
    console.log('Connected to MongoDB')

    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection not established')
    }

    const usersCollection = db.collection('users')

    // Check existing indexes
    const indexes = await usersCollection.indexes()
    console.log('Current indexes:', indexes)

    // Drop the existing username_1 index if it exists
    const usernameIndexExists = indexes.some(idx => idx.name === 'username_1')
    if (usernameIndexExists) {
      console.log('Dropping existing username_1 index...')
      await usersCollection.dropIndex('username_1')
      console.log('Dropped username_1 index')
    }

    // Create sparse unique index on username
    console.log('Creating sparse unique index on username...')
    await usersCollection.createIndex(
      { username: 1 },
      { unique: true, sparse: true }
    )
    console.log('Created sparse unique index on username')

    // Verify the new index
    const newIndexes = await usersCollection.indexes()
    console.log('Updated indexes:', newIndexes)

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
  }
}

fixUsernameIndex()
