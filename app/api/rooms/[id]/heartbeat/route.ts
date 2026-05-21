import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import { getCurrentSession } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import { ApiResponse } from '@/types'

const HEARTBEAT_INTERVAL_MS = 2 * 60 * 1000 // 2 minutes

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(request)
    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Not authenticated',
      }, { status: 401 })
    }

    await connectDB()

    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No active session',
      }, { status: 400 })
    }

    // Update activity record
    const activity = await RoomActivityModel.findOne({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      leftAt: { $exists: false },
    })

    if (activity) {
      activity.lastHeartbeat = new Date()
      await activity.save()
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { nextHeartbeatIn: HEARTBEAT_INTERVAL_MS },
    })
  } catch (error) {
    console.error('Heartbeat error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
