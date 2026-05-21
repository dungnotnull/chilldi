import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import RoomModel from '@/lib/models/Room'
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

    // Check if room exists
    const room = await RoomModel.findById(params.id)
    if (!room) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Room not found',
      }, { status: 404 })
    }

    // Get current session
    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No active session',
      }, { status: 400 })
    }

    // Check if already joined
    const existingActivity = await RoomActivityModel.findOne({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      leftAt: { $exists: false },
    })

    if (existingActivity) {
      return NextResponse.json<ApiResponse>({
        success: true,
        data: { alreadyJoined: true },
      })
    }

    // Create activity record
    await RoomActivityModel.create({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      joinedAt: new Date(),
      lastHeartbeat: new Date(),
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { joined: true },
    })
  } catch (error) {
    console.error('Join room error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
