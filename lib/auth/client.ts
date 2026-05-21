import { getToken, deleteSession } from './session'

const TOKEN_KEY = 'chilldi_token'
const USER_KEY = 'chilldi_user'

export interface AuthUser {
  _id: string
  email: string
  username: string | null
  age: number | null
  gender: string | null
  career: string | null
  avatar: string | null
  hasProfile: boolean
}

export interface LoginResponse {
  success: boolean
  data?: {
    user: AuthUser & { token: string }
  }
  error?: string
}

// Helper to make authenticated API requests
export async function authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return fetch(url, {
    ...options,
    headers,
  })
}

// Login and store token
export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (data.success && data.data?.user?.token) {
    // Store token in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, data.data.user.token)
      // Store user data for immediate access
      const { token, ...userWithoutToken } = data.data.user
      localStorage.setItem(USER_KEY, JSON.stringify(userWithoutToken))
    }
  }

  return data
}

// Register and store token
export async function register(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  // Note: Register doesn't return a token, user needs to complete profile first
  return data
}

// Logout and clear token
export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' })
  deleteSession()
  if (typeof window !== 'undefined') {
    localStorage.removeItem(USER_KEY)
  }
}

// Get current user from API
export async function getCurrentUser(): Promise<{ success: boolean; data?: { user: AuthUser }; error?: string }> {
  const response = await authenticatedFetch('/api/auth/me')
  return response.json()
}

// Get current user from localStorage (synchronous, for immediate access)
export function getCurrentUserSync(): AuthUser | null {
  if (typeof window === 'undefined') {
    return null
  }
  const userStr = localStorage.getItem(USER_KEY)
  if (!userStr) {
    return null
  }
  try {
    return JSON.parse(userStr) as AuthUser
  } catch {
    return null
  }
}

// Check if user has completed profile
export function hasProfile(user: AuthUser | null): boolean {
  return user ? user.hasProfile : false
}
