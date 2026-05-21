import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { hashPassword } from '@/lib/auth/password'
import { registerSchema } from '@/lib/utils/validation'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const result = registerSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: result.error.errors[0].message,
      }, { status: 400 })
    }

    const { email, password } = result.data

    await connectDB()

    // Check if user already exists
    const existingUser = await UserModel.findOne({ email })
    if (existingUser) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Email already registered',
      }, { status: 409 })
    }

    // Hash password and create user
    const hashedPassword = await hashPassword(password)
    const user = await UserModel.create({
      email,
      password: hashedPassword,
    })

    // Return user without password
    const userResponse = {
      _id: user._id.toString(),
      email: user.email,
      createdAt: user.createdAt,
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { user: userResponse },
    })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
