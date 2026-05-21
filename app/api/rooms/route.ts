import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db/connect'
import RoomModel from '@/lib/models/Room'
import { getCurrentSession, getNextSessionTime } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import { ApiResponse, Room } from '@/types'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    // Build query
    const query: any = {}
    if (category && category !== 'all') {
      query.category = category
    }

    // Get rooms
    const rooms = await RoomModel.find(query).sort({ order: 1 })

    // Get current session
    const currentSession = await getCurrentSession()
    const nextSessionTime = await getNextSessionTime()

    // Get active user counts for each room
    let activeUserCounts: Record<string, number> = {}
    if (currentSession) {
      const activities = await RoomActivityModel.aggregate([
        {
          $match: {
            sessionId: currentSession._id,
            leftAt: { $exists: false },
            lastHeartbeat: { $gte: new Date(Date.now() - 3 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: '$roomId',
            count: { $sum: 1 },
          },
        },
      ])
      activeUserCounts = Object.fromEntries(
        activities.map((a) => [a._id.toString(), a.count])
      )
    }

    // Format response
    const roomsResponse = rooms.map((room) => ({
      ...room.toObject(),
      _id: room._id.toString(),
      activeUsers: activeUserCounts[room._id.toString()] || 0,
    }))

    return NextResponse.json<ApiResponse<{ rooms: Room[]; activeSession: any; nextSessionTime: Date }>>({
      success: true,
      data: {
        rooms: roomsResponse,
        activeSession: currentSession ? {
          id: currentSession._id.toString(),
          endTime: currentSession.endTime,
        } : null,
        nextSessionTime,
      },
    })
  } catch (error) {
    console.error('List rooms error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
