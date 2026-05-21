import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import { getCurrentSession } from '@/lib/utils/session'
import CommentModel from '@/lib/models/Comment'
import RoomModel from '@/lib/models/Room'
import UserModel from '@/lib/models/User'
import { commentSchema } from '@/lib/utils/validation'
import { ApiResponse } from '@/types'

const RATE_LIMIT_MS = 30 * 1000 // 30 seconds
const MAX_COMMENTS = 50

// Rate limit storage (in production, use Redis)
const rateLimits = new Map<string, number>()

// GET comments
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()

    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: true,
        data: { comments: [] },
      })
    }

    // Get comments for current session
    const comments = await CommentModel.find({
      sessionId: currentSession._id,
      roomId: params.id,
    })
      .sort({ createdAt: -1 })
      .limit(MAX_COMMENTS)
      .populate('userId')

    const commentsResponse = await Promise.all(
      comments.map(async (comment) => {
        const user = await UserModel.findById(comment.userId).select('username avatar')
        return {
          _id: comment._id.toString(),
          message: comment.message,
          createdAt: comment.createdAt,
          user: {
            username: user.username,
            avatar: user.avatar,
          },
        }
      })
    )

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { comments: commentsResponse },
    })
  } catch (error) {
    console.error('Get comments error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}

// POST comment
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

    // Check rate limit
    const lastPost = rateLimits.get(session.userId)
    if (lastPost && Date.now() - lastPost < RATE_LIMIT_MS) {
      const remainingTime = Math.ceil((RATE_LIMIT_MS - (Date.now() - lastPost)) / 1000)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: `Please wait ${remainingTime} seconds before posting again`,
      }, { status: 429 })
    }

    const body = await request.json()

    // Validate input
    const result = commentSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: result.error.errors[0].message,
      }, { status: 400 })
    }

    // Get current session
    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No active session',
      }, { status: 400 })
    }

    // Check if room exists
    const room = await RoomModel.findById(params.id)
    if (!room) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Room not found',
      }, { status: 404 })
    }

    // Create comment
    const comment = await CommentModel.create({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      message: result.data.message,
    })

    // Update rate limit
    rateLimits.set(session.userId, Date.now())

    // Get user for response
    const user = await UserModel.findById(session.userId).select('username avatar')

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        comment: {
          _id: comment._id.toString(),
          message: comment.message,
          createdAt: comment.createdAt,
          user: {
            username: user.username,
            avatar: user.avatar,
          },
        },
      },
    })
  } catch (error) {
    console.error('Post comment error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
