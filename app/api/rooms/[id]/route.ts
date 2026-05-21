import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db/connect'
import RoomModel from '@/lib/models/Room'
import { getCurrentSession } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import UserModel from '@/lib/models/User'
import { ApiResponse } from '@/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()

    const room = await RoomModel.findById(params.id)
    if (!room) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Room not found',
      }, { status: 404 })
    }

    // Get current session
    const currentSession = await getCurrentSession()

    // Get active users
    interface ActiveUser {
      _id: string
      username: string
      age: number
      gender: string
      career: string
      avatar: string
    }

    let activeUsers: ActiveUser[] = []
    if (currentSession) {
      const activities = await RoomActivityModel.find({
        sessionId: currentSession._id,
        roomId: params.id,
        leftAt: { $exists: false },
        lastHeartbeat: { $gte: new Date(Date.now() - 3 * 60 * 1000) },
      }).populate('userId')

      activeUsers = await Promise.all(
        activities.map(async (activity) => {
          const user = await UserModel.findById(activity.userId).select('-password -email')
          return {
            _id: user._id.toString(),
            username: user.username,
            age: user.age,
            gender: user.gender,
            career: user.career,
            avatar: user.avatar,
          }
        })
      )
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        room: {
          ...room.toObject(),
          _id: room._id.toString(),
        },
        activeUsers,
        isActive: !!currentSession,
      },
    })
  } catch (error) {
    console.error('Get room error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
