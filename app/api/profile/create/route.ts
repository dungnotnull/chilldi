import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { profileSchema } from '@/lib/utils/validation'
import { ApiResponse } from '@/types'

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request)
    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Not authenticated',
      }, { status: 401 })
    }

    const body = await request.json()

    // Validate input
    const result = profileSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: result.error.errors[0].message,
      }, { status: 400 })
    }

    await connectDB()

    // Check if username is already taken
    const existingUser = await UserModel.findOne({
      username: result.data.username,
      _id: { $ne: session.userId },
    })
    if (existingUser) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Username already taken',
      }, { status: 409 })
    }

    // Update user
    const user = await UserModel.findByIdAndUpdate(
      session.userId,
      result.data,
      { new: true }
    ).select('-password')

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
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { user: userResponse },
    })
  } catch (error) {
    console.error('Create profile error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
