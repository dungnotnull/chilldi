import { SignJWT, jwtVerify } from 'jose'

const SESSION_SECRET = new TextEncoder().encode(process.env.SESSION_SECRET || 'fallback-secret-key')
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days
const TOKEN_KEY = 'chilldi_token'

export interface SessionPayload {
  userId: string
  email: string
  exp?: number
  [key: string]: any
}

export async function createSession(userId: string, email: string): Promise<string> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION)

  const session = await new SignJWT({ userId, email, expiresAt } as SessionPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SESSION_SECRET)

  // Store in localStorage (client-side only)
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, session)
  }

  return session
}

export async function getSession(): Promise<SessionPayload | null> {
  // This function should only be called on the client
  if (typeof window === 'undefined') {
    return null
  }

  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) {
    return null
  }

  try {
    const { payload } = await jwtVerify(token, SESSION_SECRET)

    // Check if token is expired
    if (payload.expiresAt && new Date(payload.expiresAt as any) < new Date()) {
      localStorage.removeItem(TOKEN_KEY)
      return null
    }

    return payload as unknown as SessionPayload
  } catch {
    // Invalid token, remove it
    localStorage.removeItem(TOKEN_KEY)
    return null
  }
}

export async function deleteSession(): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY)
  }
}

// For API routes - get session from Authorization header
export async function getSessionFromRequest(request: Request): Promise<SessionPayload | null> {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)

  try {
    const { payload } = await jwtVerify(token, SESSION_SECRET)

    // Check if token is expired
    if (payload.expiresAt && new Date(payload.expiresAt as any) < new Date()) {
      return null
    }

    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

// Helper to get token for API requests
export function getToken(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  return localStorage.getItem(TOKEN_KEY)
}
