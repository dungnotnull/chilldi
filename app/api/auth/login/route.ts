import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { verifyPassword } from '@/lib/auth/password'
import { createSession } from '@/lib/auth/session'
import { loginSchema } from '@/lib/utils/validation'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const result = loginSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: result.error.errors[0].message,
      }, { status: 400 })
    }

    const { email, password } = result.data

    await connectDB()

    // Find user
    const user = await UserModel.findOne({ email })
    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Invalid credentials',
      }, { status: 401 })
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password)
    if (!isValid) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Invalid credentials',
      }, { status: 401 })
    }

    // Check if profile is complete
    const hasProfile = user.username && user.age && user.gender && user.career && user.avatar

    // Create session and return token
    const token = await createSession(user._id.toString(), user.email)

    // Return user data with token
    const userResponse = {
      _id: user._id.toString(),
      email: user.email,
      username: user.username,
      age: user.age,
      gender: user.gender,
      career: user.career,
      avatar: user.avatar,
      hasProfile,
      token,
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { user: userResponse },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
