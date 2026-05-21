import dotenv from 'dotenv'

// Load environment variables from .env.local FIRST
dotenv.config({ path: '.env.local' })

// Use dynamic imports for modules that use process.env
async function startCron() {
  const { default: cron } = await import('node-cron')
  const sessionUtils = await import('./lib/utils/session')

  const { closeExpiredSessions, getOrCreateSessionForTime, cleanupOldData } = sessionUtils

  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date()

      // Check if we need to create a new session (at :00 of scheduled hours)
      if (now.getMinutes() === 0) {
        await getOrCreateSessionForTime(now)
      }

      // Close expired sessions
      await closeExpiredSessions()

      // Cleanup old data (run once per hour at minute 5)
      if (now.getMinutes() === 5) {
        await cleanupOldData()
      }

      console.log(`Cron job executed at ${now.toISOString()}`)
    } catch (error) {
      console.error('Cron job error:', error)
    }
  })

  console.log('Session scheduling cron job started')

  // Keep process alive
  process.stdin.resume()
}

startCron()
