import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

async function resetSessions() {
  const { default: mongoose } = await import('mongoose')

  await mongoose.connect(process.env.MONGODB_URI!)

  console.log('Deleting all sessions...')
  await mongoose.connection.db.collection('sessions').deleteMany({})

  console.log('Deleting all room activities...')
  await mongoose.connection.db.collection('roomactivities').deleteMany({})

  console.log('Deleting all comments...')
  await mongoose.connection.db.collection('comments').deleteMany({})

  console.log('Sessions reset successfully!')
  await mongoose.disconnect()
}

resetSessions()
