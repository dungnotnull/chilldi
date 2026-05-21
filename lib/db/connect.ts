import mongoose from 'mongoose'
import connectDB from './client'

export async function ensureConnected() {
  if (mongoose.connection.readyState === 1) {
    return
  }
  await connectDB()
}

export default connectDB
