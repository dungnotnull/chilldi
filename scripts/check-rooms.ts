import dotenv from 'dotenv'
import mongoose from 'mongoose'

dotenv.config({ path: '.env.local' })

async function checkRooms() {
  await mongoose.connect(process.env.MONGODB_URI!)
  const rooms = await mongoose.connection.db!.collection('rooms').find({}).toArray()

  console.log('Rooms and their video IDs:')
  rooms.forEach((r: any) => {
    console.log(`- ${r.name}: videoId=${r.videoId}, audioId=${r.audioId}`)
  })

  await mongoose.disconnect()
}

checkRooms()
