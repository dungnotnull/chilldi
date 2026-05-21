import { NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/utils/session'
import { ApiResponse } from '@/types'

export async function GET() {
  try {
    const session = await getCurrentSession()

    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: true,
        data: { isActive: false },
      })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        isActive: true,
        session: {
          id: session._id.toString(),
          endTime: session.endTime,
        },
      },
    })
  } catch (error) {
    console.error('Active session check error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
