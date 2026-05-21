import { NextResponse } from 'next/server'
import { getCurrentSession, getNextSessionTime } from '@/lib/utils/session'
import { ApiResponse } from '@/types'

export async function GET() {
  try {
    const currentSession = await getCurrentSession()
    const nextSessionTime = await getNextSessionTime()

    let countdownSeconds = 0
    let isActive = false

    if (currentSession) {
      isActive = true
      const now = new Date()
      const endTime = new Date(currentSession.endTime)
      countdownSeconds = Math.max(0, Math.floor((endTime.getTime() - now.getTime()) / 1000))
    } else {
      const now = new Date()
      countdownSeconds = Math.floor((nextSessionTime.getTime() - now.getTime()) / 1000)
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        session: currentSession ? {
          id: currentSession._id.toString(),
          endTime: currentSession.endTime,
          isActive: currentSession.isActive,
        } : null,
        nextSessionTime,
        countdownSeconds,
        isActive,
      },
    })
  } catch (error) {
    console.error('Current session error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
