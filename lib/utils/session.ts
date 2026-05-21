import SessionModel from '@/lib/models/Session'

// Scheduled session times (hour: 0-23)
const SCHEDULED_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21, 22, 23, 24]
const SESSION_DURATION_MINUTES = 30

/**
 * Check if a given time matches a scheduled session time
 */
function isScheduledTime(date: Date): boolean {
  const hour = date.getHours()
  const minute = date.getMinutes()
  return SCHEDULED_HOURS.includes(hour) && minute === 0
}

/**
 * Get the next scheduled session time
 */
export async function getNextSessionTime(): Promise<Date> {
  const now = new Date()
  let nextTime = new Date(now)

  // Find next scheduled time
  while (true) {
    nextTime.setMinutes(0, 0, 0)

    if (isScheduledTime(nextTime) && nextTime > now) {
      return nextTime
    }

    // Move to next hour
    nextTime.setHours(nextTime.getHours() + 1)

    // If we've gone past 24, wrap to 8 AM next day
    if (nextTime.getHours() === 0) {
      nextTime.setDate(nextTime.getDate() + 1)
      nextTime.setHours(8)
    }
  }
}

/**
 * Get the current active session, if any
 */
export async function getCurrentSession() {
  const now = new Date()

  const session = await SessionModel.findOne({
    sessionTime: { $lte: now },
    endTime: { $gt: now },
    isActive: true,
  }).sort({ sessionTime: -1 })

  return session
}

/**
 * Create a new session record for the given time
 */
export async function createSessionForTime(sessionTime: Date) {
  const endTime = new Date(sessionTime)
  endTime.setMinutes(endTime.getMinutes() + SESSION_DURATION_MINUTES)

  const session = await SessionModel.create({
    sessionTime,
    endTime,
    isActive: true,
  })

  return session
}

/**
 * Close expired sessions
 */
export async function closeExpiredSessions() {
  const now = new Date()

  await SessionModel.updateMany(
    {
      endTime: { $lte: now },
      isActive: true,
    },
    { isActive: false }
  )
}

/**
 * Get or create session for a given time
 */
export async function getOrCreateSessionForTime(time: Date) {
  // Round to nearest hour
  const roundedTime = new Date(time)
  roundedTime.setMinutes(0, 0, 0)

  // Check if session exists
  let session = await SessionModel.findOne({
    sessionTime: roundedTime,
  })

  if (!session && isScheduledTime(roundedTime)) {
    session = await createSessionForTime(roundedTime)
  }

  return session
}

/**
 * Clean up old data (older than 24 hours)
 */
export async function cleanupOldData() {
  const cutoff = new Date()
  cutoff.setHours(cutoff.getHours() - 24)

  await SessionModel.deleteMany({
    createdAt: { $lt: cutoff },
    isActive: false,
  })
}
