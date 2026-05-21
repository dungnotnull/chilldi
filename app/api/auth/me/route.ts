import { NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { ApiResponse } from '@/types'

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request)
    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Not authenticated',
      }, { status: 401 })
    }

    await connectDB()

    const user = await UserModel.findById(session.userId).select('-password')
    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'User not found',
      }, { status: 404 })
    }

    const userResponse = {
      _id: user._id.toString(),
      email: user.email,
      username: user.username,
      age: user.age,
      gender: user.gender,
      career: user.career,
      avatar: user.avatar,
      hasProfile: !!(user.username && user.age && user.gender && user.career && user.avatar),
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { user: userResponse },
    })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
