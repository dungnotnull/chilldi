import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

let client: typeof mongoose | null = null

async function connectDB() {
  if (client) {
    return client
  }

  client = await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  })

  return client
}

export default connectDB
