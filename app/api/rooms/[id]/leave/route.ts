import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import { getCurrentSession } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import { ApiResponse } from '@/types'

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
      activity.leftAt = new Date()
      await activity.save()
    }

    return NextResponse.json<ApiResponse>({
      success: true,
    })
  } catch (error) {
    console.error('Leave room error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
