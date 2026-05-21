# Chilldi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an ambient workspace web application with scheduled 30-minute co-working sessions, room-based video/audio backgrounds, and a YouTube-style comment stream.

**Architecture:** Next.js 14 App Router with MongoDB + Mongoose. Session-based authentication. Scheduled 30-minute room sessions with heartbeat tracking. YouTube embeds for video/audio. Polling-based updates (no WebSockets).

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, MongoDB, Mongoose, bcrypt, node-cron

---

## File Structure Overview

```
chilldi/
├── app/
│   ├── layout.tsx                    # Root layout with fonts, theme
│   ├── page.tsx                      # Homepage (hero + grid + countdown)
│   ├── login/
│   │   └── page.tsx                  # Login form
│   ├── register/
│   │   └── page.tsx                  # Register form
│   ├── profile/
│   │   ├── create/page.tsx           # Profile creation (enforced)
│   │   └── edit/page.tsx             # Profile editing
│   └── rooms/
│       └── [id]/
│           └── page.tsx              # Room experience view
├── app/api/
│   ├── auth/
│   │   ├── register/route.ts         # POST register
│   │   ├── login/route.ts            # POST login
│   │   ├── logout/route.ts           # POST logout
│   │   └── me/route.ts               # GET current user
│   ├── profile/
│   │   ├── create/route.ts           # POST create profile
│   │   └── update/route.ts           # PUT update profile
│   ├── rooms/
│   │   ├── route.ts                  # GET list rooms
│   │   ├── [id]/
│   │   │   ├── route.ts              # GET room details
│   │   │   ├── join/route.ts         # POST join room
│   │   │   ├── leave/route.ts        # POST leave room
│   │   │   ├── heartbeat/route.ts    # POST heartbeat
│   │   │   └── comments/
│   │   │       ├── route.ts          # GET/POST comments
│   │   │       └── route.test.ts     # Tests
│   └── sessions/
│       ├── current/route.ts          # GET current/next session
│       └── active/route.ts           # GET check if active
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Avatar.tsx
│   │   ├── Countdown.tsx
│   │   └── Toast.tsx
│   ├── rooms/
│   │   ├── RoomCard.tsx
│   │   ├── RoomGrid.tsx
│   │   ├── HeroRoom.tsx
│   │   └── CategoryFilter.tsx
│   ├── comments/
│   │   ├── CommentStream.tsx
│   │   ├── CommentItem.tsx
│   │   └── CommentInput.tsx
│   └── users/
│       ├── ActiveUsersList.tsx
│       └── UserBadge.tsx
├── lib/
│   ├── db/
│   │   ├── client.ts                 # MongoDB client
│   │   └── connect.ts                # Connection helper
│   ├── models/
│   │   ├── User.ts
│   │   ├── Room.ts
│   │   ├── Session.ts
│   │   ├── RoomActivity.ts
│   │   └── Comment.ts
│   ├── auth/
│   │   ├── session.ts                # Session utilities
│   │   ├── middleware.ts             # Auth middleware
│   │   └── password.ts               # Password hashing
│   ├── utils/
│   │   ├── session.ts                # Session scheduling logic
│   │   └── validation.ts             # Zod schemas
│   └── seed/
│       └── rooms.ts                  # Room seeding script
├── types/
│   └── index.ts                      # TypeScript types
├── public/
│   └── avatars/                      # Preset avatar images
└── cron.ts                           # Session scheduling cron job
```

---

## Task 1: Project Initialization

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.js`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `.env.local.example`

### Task 1.1: Initialize Next.js Project

- [ ] **Step 1: Create package.json**

Create `package.json`:

```json
{
  "name": "chilldi",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "seed": "tsx lib/seed/rooms.ts"
  },
  "dependencies": {
    "next": "14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "mongoose": "^8.4.0",
    "bcryptjs": "^2.4.3",
    "jose": "^5.3.0",
    "zod": "^3.23.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.3.0",
    "lucide-react": "^0.378.0",
    "node-cron": "^3.0.3"
  },
  "devDependencies": {
    "@types/node": "^20.12.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/bcryptjs": "^2.4.6",
    "@types/node-cron": "^3.0.11",
    "typescript": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.57.0",
    "eslint-config-next": "14.2.0",
    "tsx": "^4.7.0"
  }
}
```

- [ ] **Step 2: Create TypeScript config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create Next.js config**

Create `next.config.js`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['i.ytimg.com', 'img.youtube.com'],
  },
}

module.exports = nextConfig
```

- [ ] **Step 4: Create Tailwind config**

Create `tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FFFFFF',
          foreground: '#1a1a1a',
        },
        secondary: {
          DEFAULT: '#f5f5f5',
          foreground: '#1a1a1a',
        },
        accent: {
          DEFAULT: '#e8e8e8',
          foreground: '#1a1a1a',
        },
        muted: {
          DEFAULT: '#a3a3a3',
          foreground: '#fafafa',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
```

- [ ] **Step 5: Create PostCSS config**

Create `postcss.config.js`:

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 6: Create environment variables example**

Create `.env.local.example`:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/chilldi

# Auth
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

- [ ] **Step 7: Install dependencies**

Run: `npm install`

Expected: All packages installed successfully

- [ ] **Step 8: Create base app directory structure**

Run: `mkdir -p app api/components lib/{db,models,auth,utils,seed} types public/avatars`

Expected: Directory structure created

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "feat: initialize Next.js project with TypeScript and Tailwind"
```

---

## Task 2: Database Setup & Models

**Files:**
- Create: `lib/db/client.ts`
- Create: `lib/db/connect.ts`
- Create: `types/index.ts`
- Create: `lib/models/User.ts`
- Create: `lib/models/Room.ts`
- Create: `lib/models/Session.ts`
- Create: `lib/models/RoomActivity.ts`
- Create: `lib/models/Comment.ts`

### Task 2.1: Database Connection

- [ ] **Step 1: Create MongoDB client**

Create `lib/db/client.ts`:

```ts
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

let client: typeof mongoose | null = null

async function connectDB() {
  if (client) {
    return client
  }

  client = await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  })

  return client
}

export default connectDB
```

- [ ] **Step 2: Create connection helper**

Create `lib/db/connect.ts`:

```ts
import connectDB from './client'

export async function ensureConnected() {
  if (mongoose.connection.readyState === 1) {
    return
  }
  await connectDB()
}

export default connectDB
```

- [ ] **Step 3: Create TypeScript types**

Create `types/index.ts`:

```ts
export interface User {
  _id: string
  email: string
  username: string
  age: number
  gender: string
  career: Career
  avatar: string
  createdAt: Date
  updatedAt: Date
}

export type Career = 'Student' | 'Developer' | 'Designer' | 'Writer' | 'Teacher' | 'Other'

export interface Room {
  _id: string
  name: string
  category: RoomCategory
  description: string
  videoId: string
  audioId: string
  thumbnail: string
  isHero: boolean
  order: number
  createdAt: Date
}

export type RoomCategory = 'Ghibli' | 'Cozy' | 'Nature' | 'Urban'

export interface Session {
  _id: string
  sessionTime: Date
  endTime: Date
  isActive: boolean
  createdAt: Date
}

export interface RoomActivity {
  _id: string
  sessionId: string
  roomId: string
  userId: string
  joinedAt: Date
  lastHeartbeat: Date
  leftAt?: Date
  createdAt: Date
}

export interface Comment {
  _id: string
  sessionId: string
  roomId: string
  userId: string
  message: string
  createdAt: Date
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}
```

- [ ] **Step 4: Commit**

```bash
git add lib/db types
git commit -m "feat: add database connection utilities and TypeScript types"
```

### Task 2.2: User Model

- [ ] **Step 1: Create User schema and model**

Create `lib/models/User.ts`:

```ts
import mongoose, { Schema, models } from 'mongoose'
import { User, Career } from '@/types'

const UserSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 20,
    },
    age: {
      type: Number,
      required: true,
      min: 13,
      max: 120,
    },
    gender: {
      type: String,
      required: true,
    },
    career: {
      type: String,
      required: true,
      enum: ['Student', 'Developer', 'Designer', 'Writer', 'Teacher', 'Other'] as Career[],
    },
    avatar: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

const UserModel = models.User || mongoose.model<User>('User', UserSchema)

export default UserModel
```

- [ ] **Step 2: Commit**

```bash
git add lib/models/User.ts
git commit -m "feat: add User model with schema"
```

### Task 2.3: Room Model

- [ ] **Step 1: Create Room schema and model**

Create `lib/models/Room.ts`:

```ts
import mongoose, { Schema, models } from 'mongoose'
import { Room, RoomCategory } from '@/types'

const RoomSchema = new Schema<Room>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Ghibli', 'Cozy', 'Nature', 'Urban'] as RoomCategory[],
    },
    description: {
      type: String,
      required: true,
      maxlength: 200,
    },
    videoId: {
      type: String,
      required: true,
    },
    audioId: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    isHero: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

const RoomModel = models.Room || mongoose.model<Room>('Room', RoomSchema)

export default RoomModel
```

- [ ] **Step 2: Commit**

```bash
git add lib/models/Room.ts
git commit -m "feat: add Room model with schema"
```

### Task 2.4: Session Model

- [ ] **Step 1: Create Session schema and model**

Create `lib/models/Session.ts`:

```ts
import mongoose, { Schema, models } from 'mongoose'
import { Session } from '@/types'

const SessionSchema = new Schema<Session>(
  {
    sessionTime: {
      type: Date,
      required: true,
      index: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

const SessionModel = models.Session || mongoose.model<Session>('Session', SessionSchema)

export default SessionModel
```

- [ ] **Step 2: Commit**

```bash
git add lib/models/Session.ts
git commit -m "feat: add Session model with schema"
```

### Task 2.5: RoomActivity Model

- [ ] **Step 1: Create RoomActivity schema and model**

Create `lib/models/RoomActivity.ts`:

```ts
import mongoose, { Schema, models } from 'mongoose'
import { RoomActivity } from '@/types'

const RoomActivitySchema = new Schema<RoomActivity>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    joinedAt: {
      type: Date,
      required: true,
    },
    lastHeartbeat: {
      type: Date,
      required: true,
      index: true,
    },
    leftAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
)

// Compound index for efficient active user queries
RoomActivitySchema.index({ sessionId: 1, roomId: 1, lastHeartbeat: -1 })

const RoomActivityModel = models.RoomActivity || mongoose.model<RoomActivity>('RoomActivity', RoomActivitySchema)

export default RoomActivityModel
```

- [ ] **Step 2: Commit**

```bash
git add lib/models/RoomActivity.ts
git commit -m "feat: add RoomActivity model with compound indexes"
```

### Task 2.6: Comment Model

- [ ] **Step 1: Create Comment schema and model**

Create `lib/models/Comment.ts`:

```ts
import mongoose, { Schema, models } from 'mongoose'
import { Comment } from '@/types'

const CommentSchema = new Schema<Comment>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 280,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

// Compound index for efficient queries, sorted by createdAt desc
CommentSchema.index({ sessionId: 1, roomId: 1, createdAt: -1 })

const CommentModel = models.Comment || mongoose.model<Comment>('Comment', CommentSchema)

export default CommentModel
```

- [ ] **Step 2: Commit**

```bash
git add lib/models/Comment.ts
git commit -m "feat: add Comment model with schema"
```

---

## Task 3: Authentication Utilities

**Files:**
- Create: `lib/auth/password.ts`
- Create: `lib/auth/session.ts`
- Create: `lib/auth/middleware.ts`

### Task 3.1: Password Utilities

- [ ] **Step 1: Create password hashing utilities**

Create `lib/auth/password.ts`:

```ts
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/auth/password.ts
git commit -m "feat: add password hashing utilities"
```

### Task 3.2: Session Management

- [ ] **Step 1: Create JWT session utilities**

Create `lib/auth/session.ts`:

```ts
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const SESSION_SECRET = new TextEncoder().encode(process.env.SESSION_SECRET || 'fallback-secret-key')
const SESSION_COOKIE_NAME = 'session'
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days

export interface SessionPayload {
  userId: string
  email: string
  expiresAt: Date
}

export async function createSession(userId: string, email: string): Promise<string> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION)

  const session = await new SignJWT({ userId, email, expiresAt } as SessionPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SESSION_SECRET)

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })

  return session
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE_NAME)

  if (!session) {
    return null
  }

  try {
    const { payload } = await jwtVerify(session.value, SESSION_SECRET)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/auth/session.ts
git commit -m "feat: add JWT session management"
```

### Task 3.3: Auth Middleware

- [ ] **Step 1: Create auth middleware helper**

Create `lib/auth/middleware.ts`:

```ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSession } from './session'

const protectedPaths = ['/profile', '/rooms']
const authPaths = ['/login', '/register']

export async function authMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = await getSession()

  // Redirect to login if accessing protected route without session
  if (protectedPaths.some(path => pathname.startsWith(path)) && !session) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirect to home if accessing auth route with session
  if (authPaths.includes(pathname) && session) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) {
    throw new Error('Unauthorized')
  }
  return session
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/auth/middleware.ts
git commit -m "feat: add auth middleware helper"
```

---

## Task 4: Validation Schemas

**Files:**
- Create: `lib/utils/validation.ts`

### Task 4.1: Zod Validation Schemas

- [ ] **Step 1: Create validation schemas**

Create `lib/utils/validation.ts`:

```ts
import { z } from 'zod'
import { Career } from '@/types'

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const profileSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').max(20, 'Username must be at most 20 characters'),
  age: z.number().min(13, 'You must be at least 13 years old').max(120, 'Invalid age'),
  gender: z.string().min(1, 'Gender is required'),
  career: z.enum(['Student', 'Developer', 'Designer', 'Writer', 'Teacher', 'Other'] as const),
  avatar: z.string().min(1, 'Please select an avatar'),
})

export const commentSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(280, 'Message must be at most 280 characters'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ProfileInput = z.infer<typeof profileSchema>
export type CommentInput = z.infer<typeof commentSchema>
```

- [ ] **Step 2: Commit**

```bash
git add lib/utils/validation.ts
git commit -m "feat: add Zod validation schemas"
```

---

## Task 5: Authentication API Routes

**Files:**
- Create: `app/api/auth/register/route.ts`
- Create: `app/api/auth/login/route.ts`
- Create: `app/api/auth/logout/route.ts`
- Create: `app/api/auth/me/route.ts`

### Task 5.1: Register API

- [ ] **Step 1: Create register API route**

Create `app/api/auth/register/route.ts`:

```ts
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/auth/register
git commit -m "feat: add register API endpoint"
```

### Task 5.2: Login API

- [ ] **Step 1: Create login API route**

Create `app/api/auth/login/route.ts`:

```ts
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

    // Create session
    await createSession(user._id.toString(), user.email)

    // Return user data
    const userResponse = {
      _id: user._id.toString(),
      email: user.email,
      username: user.username,
      age: user.age,
      gender: user.gender,
      career: user.career,
      avatar: user.avatar,
      hasProfile,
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/auth/login
git commit -m "feat: add login API endpoint"
```

### Task 5.3: Logout API

- [ ] **Step 1: Create logout API route**

Create `app/api/auth/logout/route.ts`:

```ts
import { NextResponse } from 'next/server'
import { deleteSession } from '@/lib/auth/session'
import { ApiResponse } from '@/types'

export async function POST() {
  try {
    await deleteSession()

    return NextResponse.json<ApiResponse>({
      success: true,
    })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/auth/logout
git commit -m "feat: add logout API endpoint"
```

### Task 5.4: Get Current User API

- [ ] **Step 1: Create me API route**

Create `app/api/auth/me/route.ts`:

```ts
import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { ApiResponse } from '@/types'

export async function GET() {
  try {
    const session = await getSession()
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/auth/me
git commit -m "feat: add get current user API endpoint"
```

---

## Task 6: Profile API Routes

**Files:**
- Create: `app/api/profile/create/route.ts`
- Create: `app/api/profile/update/route.ts`

### Task 6.1: Create Profile API

- [ ] **Step 1: Create profile API route**

Create `app/api/profile/create/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { profileSchema } from '@/lib/utils/validation'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/profile/create
git commit -m "feat: add create profile API endpoint"
```

### Task 6.2: Update Profile API

- [ ] **Step 1: Create update profile API route**

Create `app/api/profile/update/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import UserModel from '@/lib/models/User'
import { profileSchema } from '@/lib/utils/validation'
import { ApiResponse } from '@/types'

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession()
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
    console.error('Update profile error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/profile/update
git commit -m "feat: add update profile API endpoint"
```

---

## Task 7: Session Scheduling Utility

**Files:**
- Create: `lib/utils/session.ts`
- Create: `cron.ts`

### Task 7.1: Session Scheduling Logic

- [ ] **Step 1: Create session scheduling utility**

Create `lib/utils/session.ts`:

```ts
import SessionModel from '@/lib/models/Session'

// Scheduled session times (hour: 0-23)
const SCHEDULED_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21, 22, 23, 24]
const SESSION_DURATION_MINUTES = 30

/**
 * Check if a given time matches a scheduled session time
 */
function isScheduledTime(date: Date): boolean {
  const hour = date.getHours()
  const minute = date.getMinutes()
  return SCHEDULED_HOURS.includes(hour) && minute === 0
}

/**
 * Get the next scheduled session time
 */
export async function getNextSessionTime(): Promise<Date> {
  const now = new Date()
  let nextTime = new Date(now)

  // Find next scheduled time
  while (true) {
    nextTime.setMinutes(0, 0, 0)

    if (isScheduledTime(nextTime) && nextTime > now) {
      return nextTime
    }

    // Move to next hour
    nextTime.setHours(nextTime.getHours() + 1)

    // If we've gone past 24, wrap to 8 AM next day
    if (nextTime.getHours() === 0) {
      nextTime.setDate(nextTime.getDate() + 1)
      nextTime.setHours(8)
    }
  }
}

/**
 * Get the current active session, if any
 */
export async function getCurrentSession() {
  const now = new Date()

  const session = await SessionModel.findOne({
    sessionTime: { $lte: now },
    endTime: { $gt: now },
    isActive: true,
  }).sort({ sessionTime: -1 })

  return session
}

/**
 * Create a new session record for the given time
 */
export async function createSessionForTime(sessionTime: Date) {
  const endTime = new Date(sessionTime)
  endTime.setMinutes(endTime.getMinutes() + SESSION_DURATION_MINUTES)

  const session = await SessionModel.create({
    sessionTime,
    endTime,
    isActive: true,
  })

  return session
}

/**
 * Close expired sessions
 */
export async function closeExpiredSessions() {
  const now = new Date()

  await SessionModel.updateMany(
    {
      endTime: { $lte: now },
      isActive: true,
    },
    { isActive: false }
  )
}

/**
 * Get or create session for a given time
 */
export async function getOrCreateSessionForTime(time: Date) {
  // Round to nearest hour
  const roundedTime = new Date(time)
  roundedTime.setMinutes(0, 0, 0)

  // Check if session exists
  let session = await SessionModel.findOne({
    sessionTime: roundedTime,
  })

  if (!session && isScheduledTime(roundedTime)) {
    session = await createSessionForTime(roundedTime)
  }

  return session
}

/**
 * Clean up old data (older than 24 hours)
 */
export async function cleanupOldData() {
  const cutoff = new Date()
  cutoff.setHours(cutoff.getHours() - 24)

  await SessionModel.deleteMany({
    createdAt: { $lt: cutoff },
    isActive: false,
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/utils/session.ts
git commit -m "feat: add session scheduling utility"
```

### Task 7.2: Cron Job

- [ ] **Step 1: Create cron job for session management**

Create `cron.ts`:

```ts
import cron from 'node-cron'
import { closeExpiredSessions, getOrCreateSessionForTime, cleanupOldData } from './lib/utils/session'

// Run every minute
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date()

    // Check if we need to create a new session (at :00 of scheduled hours)
    if (now.getMinutes() === 0) {
      await getOrCreateSessionForTime(now)
    }

    // Close expired sessions
    await closeExpiredSessions()

    // Cleanup old data (run once per hour at minute 5)
    if (now.getMinutes() === 5) {
      await cleanupOldData()
    }

    console.log(`Cron job executed at ${now.toISOString()}`)
  } catch (error) {
    console.error('Cron job error:', error)
  }
})

console.log('Session scheduling cron job started')

// Keep process alive
process.stdin.resume()
```

- [ ] **Step 2: Update package.json with cron script**

Edit `package.json`, add to scripts:

```json
{
  "scripts": {
    "cron": "tsx cron.ts"
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add cron.ts package.json
git commit -m "feat: add cron job for session management"
```

---

## Task 8: Session API Routes

**Files:**
- Create: `app/api/sessions/current/route.ts`
- Create: `app/api/sessions/active/route.ts`

### Task 8.1: Current Session API

- [ ] **Step 1: Create current session API route**

Create `app/api/sessions/current/route.ts`:

```ts
import { NextResponse } from 'next/server'
import { getCurrentSession, getNextSessionTime } from '@/lib/utils/session'
import { ApiResponse } from '@/types'

export async function GET() {
  try {
    const currentSession = await getCurrentSession()
    const nextSessionTime = await getNextSessionTime()

    let countdownSeconds = 0
    let isActive = false

    if (currentSession) {
      isActive = true
      const now = new Date()
      const endTime = new Date(currentSession.endTime)
      countdownSeconds = Math.max(0, Math.floor((endTime.getTime() - now.getTime()) / 1000))
    } else {
      const now = new Date()
      countdownSeconds = Math.floor((nextSessionTime.getTime() - now.getTime()) / 1000)
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        session: currentSession ? {
          id: currentSession._id.toString(),
          endTime: currentSession.endTime,
          isActive: currentSession.isActive,
        } : null,
        nextSessionTime,
        countdownSeconds,
        isActive,
      },
    })
  } catch (error) {
    console.error('Current session error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/sessions/current
git commit -m "feat: add current session API endpoint"
```

### Task 8.2: Check Active Session API

- [ ] **Step 1: Create active session check API route**

Create `app/api/sessions/active/route.ts`:

```ts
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/sessions/active
git commit -m "feat: add active session check API endpoint"
```

---

## Task 9: Room Seeding

**Files:**
- Create: `lib/seed/rooms.ts`

### Task 9.1: Room Seed Script

- [ ] **Step 1: Create room seed script**

Create `lib/seed/rooms.ts`:

```ts
import connectDB from '../db/connect'
import RoomModel from '../models/Room'

const rooms = [
  // Ghibli Inspired
  {
    name: "Howl's Moving Castle",
    category: 'Ghibli',
    description: 'A magical floating castle through the clouds',
    videoId: 'youtube_video_id_here', // Replace with actual YouTube video ID
    audioId: 'youtube_audio_id_here', // Replace with actual YouTube lofi video ID
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: true,
    order: 1,
  },
  {
    name: 'Totoro Forest',
    category: 'Ghibli',
    description: 'A peaceful forest with giant camphor trees',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 2,
  },
  {
    name: 'Spirited Bathhouse',
    category: 'Ghibli',
    description: 'A mysterious bathhouse for spirits',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 3,
  },
  {
    name: "Kiki's Bakery",
    category: 'Ghibli',
    description: 'A cozy bakery in a seaside town',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 4,
  },
  {
    name: 'Countryside',
    category: 'Ghibli',
    description: 'A peaceful countryside landscape',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 5,
  },
  {
    name: 'Ponyo Ocean',
    category: 'Ghibli',
    description: 'Underwater view of a magical ocean',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 6,
  },
  // Cozy Interiors
  {
    name: 'Rainy Window',
    category: 'Cozy',
    description: 'Rain falling against a cozy window',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 7,
  },
  {
    name: 'Warm Library',
    category: 'Cozy',
    description: 'A quiet library with warm lighting',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 8,
  },
  {
    name: 'Fireplace Lodge',
    category: 'Cozy',
    description: 'A cozy lodge with crackling fireplace',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 9,
  },
  {
    name: 'Attic Hideaway',
    category: 'Cozy',
    description: 'A peaceful attic room with soft light',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 10,
  },
  // Nature
  {
    name: 'Forest Path',
    category: 'Nature',
    description: 'A peaceful path through a dense forest',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 11,
  },
  {
    name: 'Mountain Lake',
    category: 'Nature',
    description: 'A serene lake surrounded by mountains',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 12,
  },
  {
    name: 'Bamboo Grove',
    category: 'Nature',
    description: 'A peaceful bamboo forest',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 13,
  },
  {
    name: 'Sakura Garden',
    category: 'Nature',
    description: 'A Japanese garden with cherry blossoms',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 14,
  },
  // Urban Night
  {
    name: 'Tokyo Night',
    category: 'Urban',
    description: 'City lights of Tokyo at night',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 15,
  },
  {
    name: 'City Rain',
    category: 'Urban',
    description: 'Rain falling on a city at night',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 16,
  },
  {
    name: 'Neon Alley',
    category: 'Urban',
    description: 'A neon-lit alleyway at night',
    videoId: 'youtube_video_id_here',
    audioId: 'youtube_audio_id_here',
    thumbnail: 'https://img.youtube.com/vi/youtube_video_id_here/maxresdefault.jpg',
    isHero: false,
    order: 17,
  },
]

async function seedRooms() {
  try {
    await connectDB()

    console.log('Clearing existing rooms...')
    await RoomModel.deleteMany({})

    console.log('Seeding rooms...')
    await RoomModel.insertMany(rooms)

    console.log(`Successfully seeded ${rooms.length} rooms!`)
    process.exit(0)
  } catch (error) {
    console.error('Error seeding rooms:', error)
    process.exit(1)
  }
}

seedRooms()
```

- [ ] **Step 2: Commit**

```bash
git add lib/seed/rooms.ts
git commit -m "feat: add room seed script"
```

---

## Task 10: Room API Routes

**Files:**
- Create: `app/api/rooms/route.ts`
- Create: `app/api/rooms/[id]/route.ts`

### Task 10.1: List Rooms API

- [ ] **Step 1: Create list rooms API route**

Create `app/api/rooms/route.ts`:

```ts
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/rooms/route.ts
git commit -m "feat: add list rooms API endpoint"
```

### Task 10.2: Get Room Details API

- [ ] **Step 1: Create get room details API route**

Create `app/api/rooms/[id]/route.ts`:

```ts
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
    let activeUsers = []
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/rooms/[id]/route.ts
git commit -m "feat: add get room details API endpoint"
```

---

## Task 11: Room Activity API Routes

**Files:**
- Create: `app/api/rooms/[id]/join/route.ts`
- Create: `app/api/rooms/[id]/leave/route.ts`
- Create: `app/api/rooms/[id]/heartbeat/route.ts`

### Task 11.1: Join Room API

- [ ] **Step 1: Create join room API route**

Create `app/api/rooms/[id]/join/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import RoomModel from '@/lib/models/Room'
import { getCurrentSession } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import { ApiResponse } from '@/types'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Not authenticated',
      }, { status: 401 })
    }

    await connectDB()

    // Check if room exists
    const room = await RoomModel.findById(params.id)
    if (!room) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Room not found',
      }, { status: 404 })
    }

    // Get current session
    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No active session',
      }, { status: 400 })
    }

    // Check if already joined
    const existingActivity = await RoomActivityModel.findOne({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      leftAt: { $exists: false },
    })

    if (existingActivity) {
      return NextResponse.json<ApiResponse>({
        success: true,
        data: { alreadyJoined: true },
      })
    }

    // Create activity record
    await RoomActivityModel.create({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      joinedAt: new Date(),
      lastHeartbeat: new Date(),
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { joined: true },
    })
  } catch (error) {
    console.error('Join room error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/rooms/[id]/join
git commit -m "feat: add join room API endpoint"
```

### Task 11.2: Leave Room API

- [ ] **Step 1: Create leave room API route**

Create `app/api/rooms/[id]/leave/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import { getCurrentSession } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import { ApiResponse } from '@/types'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Not authenticated',
      }, { status: 401 })
    }

    await connectDB()

    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No active session',
      }, { status: 400 })
    }

    // Update activity record
    const activity = await RoomActivityModel.findOne({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      leftAt: { $exists: false },
    })

    if (activity) {
      activity.leftAt = new Date()
      await activity.save()
    }

    return NextResponse.json<ApiResponse>({
      success: true,
    })
  } catch (error) {
    console.error('Leave room error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/rooms/[id]/leave
git commit -m "feat: add leave room API endpoint"
```

### Task 11.3: Heartbeat API

- [ ] **Step 1: Create heartbeat API route**

Create `app/api/rooms/[id]/heartbeat/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import connectDB from '@/lib/db/connect'
import { getCurrentSession } from '@/lib/utils/session'
import RoomActivityModel from '@/lib/models/RoomActivity'
import { ApiResponse } from '@/types'

const HEARTBEAT_INTERVAL_MS = 2 * 60 * 1000 // 2 minutes

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Not authenticated',
      }, { status: 401 })
    }

    await connectDB()

    const currentSession = await getCurrentSession()
    if (!currentSession) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No active session',
      }, { status: 400 })
    }

    // Update activity record
    const activity = await RoomActivityModel.findOne({
      sessionId: currentSession._id,
      roomId: params.id,
      userId: session.userId,
      leftAt: { $exists: false },
    })

    if (activity) {
      activity.lastHeartbeat = new Date()
      await activity.save()
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { nextHeartbeatIn: HEARTBEAT_INTERVAL_MS },
    })
  } catch (error) {
    console.error('Heartbeat error:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Internal server error',
    }, { status: 500 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/rooms/[id]/heartbeat
git commit -m "feat: add heartbeat API endpoint"
```

---

## Task 12: Comments API Routes

**Files:**
- Create: `app/api/rooms/[id]/comments/route.ts`

### Task 12.1: Comments API

- [ ] **Step 1: Create comments API route**

Create `app/api/rooms/[id]/comments/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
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
  request: NextRequest,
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
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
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
```

- [ ] **Step 2: Commit**

```bash
git add app/api/rooms/[id]/comments
git commit -m "feat: add comments API endpoints"
```

---

## Task 13: UI Components

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/ui/Input.tsx`
- Create: `components/ui/Card.tsx`
- Create: `components/ui/Avatar.tsx`
- Create: `components/ui/Countdown.tsx`
- Create: `lib/utils/cn.ts`

### Task 13.1: Utility Functions

- [ ] **Step 1: Create class name utility**

Create `lib/utils/cn.ts`:

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/utils/cn.ts
git commit -m "feat: add class name utility function"
```

### Task 13.2: Button Component

- [ ] **Step 1: Create Button component**

Create `components/ui/Button.tsx`:

```tsx
import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-primary text-primary-foreground hover:bg-accent': variant === 'primary',
            'bg-secondary text-secondary-foreground hover:bg-muted': variant === 'secondary',
            'hover:bg-accent': variant === 'ghost',
          },
          {
            'h-8 px-3 text-sm': size === 'sm',
            'h-10 px-4': size === 'md',
            'h-12 px-6 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/Button.tsx
git commit -m "feat: add Button component"
```

### Task 13.3: Input Component

- [ ] **Step 1: Create Input component**

Create `components/ui/Input.tsx`:

```tsx
import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type = 'text', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="mb-1 block text-sm font-medium text-muted-foreground">
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'flex h-10 w-full rounded-lg border border-accent bg-white px-3 py-2 text-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-red-500 focus:ring-red-500',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/Input.tsx
git commit -m "feat: add Input component"
```

### Task 13.4: Card Component

- [ ] **Step 1: Create Card component**

Create `components/ui/Card.tsx`:

```tsx
import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl border border-accent bg-white shadow-sm',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'

export default Card
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/Card.tsx
git commit -m "feat: add Card component"
```

### Task 13.5: Avatar Component

- [ ] **Step 1: Create Avatar component**

Create `components/ui/Avatar.tsx`:

```tsx
import { ImgHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  size?: 'sm' | 'md' | 'lg'
}

const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, size = 'md', alt, src, ...props }, ref) => {
    return (
      <img
        ref={ref}
        alt={alt}
        src={src}
        className={cn(
          'rounded-full object-cover',
          {
            'h-8 w-8': size === 'sm',
            'h-12 w-12': size === 'md',
            'h-16 w-16': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)

Avatar.displayName = 'Avatar'

export default Avatar
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/Avatar.tsx
git commit -m "feat: add Avatar component"
```

### Task 13.6: Countdown Component

- [ ] **Step 1: Create Countdown component**

Create `components/ui/Countdown.tsx`:

```tsx
'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils/cn'

interface CountdownProps {
  targetTime: Date
  className?: string
  onExpire?: () => void
}

export default function Countdown({ targetTime, className, onExpire }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = targetTime.getTime() - new Date().getTime()
      setTimeLeft(Math.max(0, difference))

      if (difference <= 0 && !isExpired) {
        setIsExpired(true)
        onExpire?.()
      }
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [targetTime, isExpired, onExpire])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className={cn('font-mono', className)}>
      {formatTime(Math.floor(timeLeft / 1000))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/Countdown.tsx
git commit -m "feat: add Countdown component"
```

---

## Task 14: Root Layout & Pages

**Files:**
- Create: `app/layout.tsx`
- Create: `app/globals.css`
- Create: `app/page.tsx`
- Create: `app/login/page.tsx`
- Create: `app/register/page.tsx`
- Create: `app/profile/create/page.tsx`
- Create: `app/rooms/[id]/page.tsx`

### Task 14.1: Global Styles

- [ ] **Step 1: Create global styles**

Create `app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 0 0% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 0 0% 3.9%;
    --primary: 0 0% 100%;
    --primary-foreground: 0 0% 9%;
    --secondary: 0 0% 96.1%;
    --secondary-foreground: 0 0% 9%;
    --muted: 0 0% 96.1%;
    --muted-foreground: 0 0% 45.1%;
    --accent: 0 0% 96.1%;
    --accent-foreground: 0 0% 9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 89.8%;
    --input: 0 0% 89.8%;
    --ring: 0 0% 3.9%;
    --radius: 0.5rem;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/globals.css
git commit -m "feat: add global styles"
```

### Task 14.2: Root Layout

- [ ] **Step 1: Create root layout**

Create `app/layout.tsx`:

```tsx
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Chilldi - Ambient Workspace',
  description: 'Co-working sessions in ambient virtual rooms',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: add root layout"
```

### Task 14.3: Homepage

- [ ] **Step 1: Create homepage**

Create `app/page.tsx`:

```tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Countdown from '@/components/ui/Countdown'
import Button from '@/components/ui/Button'

interface Room {
  _id: string
  name: string
  category: string
  description: string
  thumbnail: string
  activeUsers: number
}

interface SessionData {
  isActive: boolean
  endTime?: Date
  nextSessionTime: Date
}

export default function HomePage() {
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>([])
  const [sessionData, setSessionData] = useState<SessionData | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  const categories = ['all', 'Ghibli', 'Cozy', 'Nature', 'Urban']

  useEffect(() => {
    fetchData()
  }, [selectedCategory])

  async function fetchData() {
    try {
      setLoading(true)
      const response = await fetch(`/api/rooms?category=${selectedCategory}`)
      const data = await response.json()

      if (data.success) {
        setRooms(data.data.rooms)
        setSessionData({
          isActive: data.data.activeSession !== null,
          endTime: data.data.activeSession?.endTime,
          nextSessionTime: new Date(data.data.nextSessionTime),
        })
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  function handleSessionExpire() {
    router.push('/')
    fetchData()
  }

  const heroRoom = rooms.find(r => r.isHero) || rooms[0]
  const otherRooms = rooms.filter(r => r._id !== heroRoom?._id)

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-accent px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-2xl font-semibold">Chilldi</h1>
          <nav className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Session Status */}
        {sessionData && (
          <div className="mb-8 text-center">
            {sessionData.isActive ? (
              <div>
                <p className="mb-2 text-lg text-muted-foreground">Session active!</p>
                <p className="text-sm text-muted-foreground">
                  Time remaining:{' '}
                  {sessionData.endTime && (
                    <Countdown
                      targetTime={new Date(sessionData.endTime)}
                      onExpire={handleSessionExpire}
                    />
                  )}
                </p>
              </div>
            ) : (
              <div>
                <p className="mb-2 text-lg text-muted-foreground">Next session starts in:</p>
                <Countdown
                  targetTime={sessionData.nextSessionTime}
                  onExpire={fetchData}
                />
              </div>
            )}
          </div>
        )}

        {/* Category Filter */}
        <div className="mb-8 flex gap-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-lg px-4 py-2 capitalize ${
                selectedCategory === category
                  ? 'bg-secondary text-secondary-foreground'
                  : 'bg-white text-muted-foreground hover:bg-accent'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <>
            {/* Hero Room */}
            {heroRoom && (
              <Link href={`/rooms/${heroRoom._id}`} key={heroRoom._id}>
                <Card className="mb-8 overflow-hidden">
                  <div className="relative h-96">
                    <img
                      src={heroRoom.thumbnail}
                      alt={heroRoom.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-8 text-white">
                      <span className="mb-2 inline-block rounded-full bg-white/20 px-3 py-1 text-sm">
                        {heroRoom.category} • Featured
                      </span>
                      <h2 className="mb-2 text-3xl font-semibold">{heroRoom.name}</h2>
                      <p className="mb-4 text-lg opacity-90">{heroRoom.description}</p>
                      <div className="flex items-center gap-4">
                        <span>{heroRoom.activeUsers} active</span>
                        {sessionData?.isActive ? (
                          <Button>Join Room</Button>
                        ) : (
                          <Button disabled>Session Closed</Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            )}

            {/* Room Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {otherRooms.map(room => (
                <Link href={`/rooms/${room._id}`} key={room._id}>
                  <Card className="overflow-hidden transition-shadow hover:shadow-lg">
                    <div className="relative h-48">
                      <img
                        src={room.thumbnail}
                        alt={room.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-2 right-2 rounded-full bg-white/90 px-2 py-1 text-xs">
                        {room.activeUsers} active
                      </div>
                    </div>
                    <div className="p-4">
                      <span className="mb-1 inline-block text-sm text-muted-foreground">
                        {room.category}
                      </span>
                      <h3 className="mb-2 text-lg font-semibold">{room.name}</h3>
                      <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                        {room.description}
                      </p>
                      {sessionData?.isActive ? (
                        <Button className="w-full">Join</Button>
                      ) : (
                        <Button className="w-full" disabled>Closed</Button>
                      )}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/page.tsx
git commit -m "feat: add homepage with room listing"
```

### Task 14.4: Login Page

- [ ] **Step 1: Create login page**

Create `app/login/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success) {
        if (data.data.user.hasProfile) {
          router.push('/')
        } else {
          router.push('/profile/create')
        }
      } else {
        setError(data.error || 'Login failed')
      }
    } catch (error) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-2xl font-semibold">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </Card>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/login/page.tsx
git commit -m "feat: add login page"
```

### Task 14.5: Register Page

- [ ] **Step 1: Create register page**

Create `app/register/page.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/profile/create')
      } else {
        setError(data.error || 'Registration failed')
      }
    } catch (error) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-2xl font-semibold">Create an account</h1>
          <p className="text-muted-foreground">Start your chill journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            minLength={8}
          />

          <Input
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="••••••••"
            minLength={8}
          />

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/register/page.tsx
git commit -m "feat: add register page"
```

### Task 14.6: Profile Creation Page

- [ ] **Step 1: Create profile creation page**

Create `app/profile/create/page.tsx`:

```tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import type { Career } from '@/types'

const AVATAR_OPTIONS = [
  '/avatars/avatar1.png',
  '/avatars/avatar2.png',
  '/avatars/avatar3.png',
  '/avatars/avatar4.png',
  '/avatars/avatar5.png',
  '/avatars/avatar6.png',
  '/avatars/avatar7.png',
  '/avatars/avatar8.png',
]

const CAREER_OPTIONS: Career[] = ['Student', 'Developer', 'Designer', 'Writer', 'Teacher', 'Other']

export default function CreateProfilePage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [career, setCareer] = useState<Career>('Student')
  const [avatar, setAvatar] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Check if user is logged in
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (!data.success || data.data.user.hasProfile) {
          router.push('/')
        }
      })
  }, [router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!avatar) {
      setError('Please select an avatar')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/profile/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          age: parseInt(age),
          gender,
          career,
          avatar,
        }),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/')
      } else {
        setError(data.error || 'Profile creation failed')
      }
    } catch (error) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-8">
      <Card className="w-full max-w-lg p-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-2xl font-semibold">Complete your profile</h1>
          <p className="text-muted-foreground">Tell us a bit about yourself</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Selection */}
          <div>
            <label className="mb-3 block text-sm font-medium text-muted-foreground">
              Choose your avatar
            </label>
            <div className="grid grid-cols-4 gap-3">
              {AVATAR_OPTIONS.map((avatarOption) => (
                <button
                  key={avatarOption}
                  type="button"
                  onClick={() => setAvatar(avatarOption)}
                  className={`rounded-lg border-2 p-2 transition-all ${
                    avatar === avatarOption
                      ? 'border-primary bg-accent'
                      : 'border-accent hover:border-muted'
                  }`}
                >
                  <img
                    src={avatarOption}
                    alt="Avatar option"
                    className="h-16 w-16"
                  />
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="Your username"
            minLength={2}
            maxLength={20}
          />

          <Input
            label="Age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
            placeholder="Your age"
            min={13}
            max={120}
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-muted-foreground">
              Gender
            </label>
            <input
              type="text"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              required
              placeholder="Your gender"
              className="flex h-10 w-full rounded-lg border border-accent bg-white px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-muted-foreground">
              Career
            </label>
            <select
              value={career}
              onChange={(e) => setCareer(e.target.value as Career)}
              required
              className="flex h-10 w-full rounded-lg border border-accent bg-white px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {CAREER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating profile...' : 'Complete Profile'}
          </Button>
        </form>
      </Card>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/profile/create/page.tsx
git commit -m "feat: add profile creation page"
```

### Task 14.7: Room Page

- [ ] **Step 1: Create room page**

Create `app/rooms/[id]/page.tsx`:

```tsx
'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Avatar from '@/components/ui/Avatar'
import Countdown from '@/components/ui/Countdown'
import Button from '@/components/ui/Button'
import type { Room, User, Comment as CommentType } from '@/types'

export default function RoomPage() {
  const params = useParams()
  const router = useRouter()
  const heartbeatInterval = useRef<NodeJS.Timeout | null>(null)
  const commentsInterval = useRef<NodeJS.Timeout | null>(null)

  const [room, setRoom] = useState<Room | null>(null)
  const [activeUsers, setActiveUsers] = useState<User[]>([])
  const [comments, setComments] = useState<CommentType[]>([])
  const [message, setMessage] = useState('')
  const [isActive, setIsActive] = useState(false)
  const [endTime, setEndTime] = useState<Date | null>(null)
  const [rateLimit, setRateLimit] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()

    return () => {
      cleanup()
    }
  }, [])

  useEffect(() => {
    if (isActive && room) {
      joinRoom()
      startHeartbeat()
      startCommentsPolling()
    }
  }, [isActive, room])

  function cleanup() {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current)
    }
    if (commentsInterval.current) {
      clearInterval(commentsInterval.current)
    }
    leaveRoom()
  }

  async function fetchData() {
    try {
      const response = await fetch(`/api/rooms/${params.id}`)
      const data = await response.json()

      if (data.success) {
        setRoom(data.data.room)
        setActiveUsers(data.data.activeUsers)
        setIsActive(data.data.isActive)
      }
    } catch (error) {
      console.error('Error fetching room:', error)
    } finally {
      setLoading(false)
    }
  }

  async function joinRoom() {
    try {
      await fetch(`/api/rooms/${params.id}/join`, { method: 'POST' })
    } catch (error) {
      console.error('Error joining room:', error)
    }
  }

  async function leaveRoom() {
    try {
      await fetch(`/api/rooms/${params.id}/leave`, { method: 'POST' })
    } catch (error) {
      console.error('Error leaving room:', error)
    }
  }

  function startHeartbeat() {
    heartbeatInterval.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/rooms/${params.id}/heartbeat`, {
          method: 'POST',
        })
        const data = await response.json()

        if (!data.success && data.error === 'No active session') {
          handleSessionEnd()
        }
      } catch (error) {
        console.error('Heartbeat error:', error)
      }
    }, 2 * 60 * 1000) // 2 minutes
  }

  function startCommentsPolling() {
    commentsInterval.current = setInterval(fetchComments, 15 * 1000) // 15 seconds
  }

  async function fetchComments() {
    try {
      const response = await fetch(`/api/rooms/${params.id}/comments`)
      const data = await response.json()

      if (data.success) {
        setComments(data.data.comments)
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  async function postComment(e: React.FormEvent) {
    e.preventDefault()

    if (!message.trim()) return

    try {
      const response = await fetch(`/api/rooms/${params.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })

      const data = await response.json()

      if (data.success) {
        setMessage('')
        fetchComments()
      } else if (response.status === 429) {
        // Rate limited
        const match = data.error.match(/wait (\d+) seconds/)
        if (match) {
          setRateLimit(parseInt(match[1]))
          setTimeout(() => setRateLimit(null), parseInt(match[1]) * 1000)
        }
      }
    } catch (error) {
      console.error('Error posting comment:', error)
    }
  }

  function handleSessionEnd() {
    cleanup()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!room) {
    return (
      <div className="flex h-screen items-center justify-center">
        Room not found
      </div>
    )
  }

  return (
    <div className="relative h-screen overflow-hidden bg-black">
      {/* Video Background */}
      <iframe
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube.com/embed/${room.videoId}?autoplay=1&mute=0&controls=0&loop=1&playlist=${room.videoId}&showinfo=0&rel=0&modestbranding=1`}
        allow="autoplay; encrypted-media"
        allowFullScreen
      />

      {/* Audio Player (hidden) */}
      <iframe
        className="absolute -z-10 h-0 w-0"
        src={`https://www.youtube.com/embed/${room.audioId}?autoplay=1&mute=0&controls=0`}
        allow="autoplay"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/20" />

      {/* UI Overlay */}
      <div className="absolute inset-0 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-white/20 bg-black/40 px-6 py-4 backdrop-blur-sm">
          <div>
            <h1 className="text-xl font-semibold text-white">{room.name}</h1>
            <p className="text-sm text-white/80">{room.category}</p>
          </div>
          <div className="flex items-center gap-4">
            {endTime && (
              <div className="text-right text-white">
                <p className="text-xs opacity-80">Session ends in</p>
                <Countdown
                  targetTime={endTime}
                  onExpire={handleSessionEnd}
                  className="text-lg font-mono"
                />
              </div>
            )}
            <Button
              variant="ghost"
              onClick={handleSessionEnd}
              className="bg-white/20 text-white hover:bg-white/30"
            >
              Leave
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - Active Users */}
          <div className="w-80 border-r border-white/20 bg-black/40 p-4 backdrop-blur-sm">
            <h2 className="mb-4 text-sm font-semibold text-white">Active Users ({activeUsers.length})</h2>
            <div className="space-y-3 overflow-y-auto">
              {activeUsers.map((user) => (
                <div key={user._id} className="flex items-center gap-3 rounded-lg bg-white/10 p-2">
                  <Avatar src={user.avatar} alt={user.username} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-white">{user.username}</p>
                    <p className="text-xs text-white/70">{user.career}, {user.age}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel - Comments */}
          <div className="flex flex-1 flex-col">
            {/* Comments Feed */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="max-w-2xl space-y-3">
                {comments.map((comment) => (
                  <div key={comment._id} className="rounded-lg bg-white/10 p-3 backdrop-blur-sm">
                    <div className="mb-1 flex items-center gap-2">
                      <Avatar src={comment.user.avatar} alt={comment.user.username} size="sm" />
                      <span className="text-sm font-medium text-white">{comment.user.username}</span>
                      <span className="text-xs text-white/50">
                        {new Date(comment.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-white">{comment.message}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Comment Input */}
            <div className="border-t border-white/20 bg-black/40 p-4 backdrop-blur-sm">
              <form onSubmit={postComment} className="flex gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What's on your mind?"
                  disabled={!isActive || !!rateLimit}
                  maxLength={280}
                  className="flex-1 rounded-lg bg-white/20 px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50"
                />
                <Button
                  type="submit"
                  disabled={!isActive || !message.trim() || !!rateLimit}
                  className="bg-white text-black hover:bg-white/90"
                >
                  {rateLimit ? `${rateLimit}s` : 'Send'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/rooms/[id]/page.tsx
git commit -m "feat: add room experience page"
```

---

## Task 15: Avatar Assets

**Files:**
- Create placeholder avatar images in `public/avatars/`

### Task 15.1: Create Avatar Placeholders

- [ ] **Step 1: Create placeholder avatars**

For now, create simple colored placeholder images. In production, replace with actual cute avatar illustrations.

Create a simple script or use image editing tools to create 8 avatar images:
- `public/avatars/avatar1.png` through `public/avatars/avatar8.png`

For MVP, you can use placeholder services or simple SVG files.

- [ ] **Step 2: Commit**

```bash
git add public/avatars/
git commit -m "feat: add preset avatar images"
```

---

## Task 16: Final Testing & Polish

### Task 16.1: Test Core User Flows

- [ ] **Step 1: Test registration flow**

1. Start MongoDB: `mongod` or use MongoDB Atlas
2. Set environment variables in `.env.local`
3. Start dev server: `npm run dev`
4. Visit http://localhost:3000
5. Click "Sign Up"
6. Fill registration form
7. Should redirect to profile creation

- [ ] **Step 2: Test profile creation**

1. Fill profile form with all fields
2. Select an avatar
3. Submit
4. Should redirect to homepage

- [ ] **Step 3: Test room joining**

Note: For testing without waiting for scheduled sessions, temporarily modify the session scheduling or manually create a session in MongoDB.

1. Start the cron job: `npm run cron`
2. Or manually create a session in MongoDB with current time
3. Visit homepage
4. Click on a room
5. Should see room experience page

- [ ] **Step 4: Test comments**

1. In room page, type a message
2. Click Send
3. Should see comment appear
4. Try posting again immediately (should see rate limit)

### Task 16.2: Update YouTube Video IDs

- [ ] **Step 1: Replace placeholder video IDs**

Update `lib/seed/rooms.ts` with actual YouTube video IDs for:
- Ambient Ghibli-style videos
- Lofi music videos

Re-run seed script: `npm run seed`

- [ ] **Step 2: Commit**

```bash
git add lib/seed/rooms.ts
git commit -m "fix: add actual YouTube video IDs for rooms"
```

### Task 16.3: Final Commit

- [ ] **Step 1: Final review**

Check all files are committed:
```bash
git status
```

- [ ] **Step 2: Final commit**

```bash
git add .
git commit -m "feat: complete Chilldi MVP implementation"
```

---

## Implementation Complete

Once all tasks are completed, you should have a fully functional Chilldi application with:

1. User authentication (register/login)
2. Profile creation with avatar selection
3. Scheduled 30-minute room sessions
4. Room browsing by category
5. Full-screen room experience with video/audio
6. Active user tracking via heartbeat
7. YouTube-style comment stream
8. Rate limiting on comments
9. Session expiration and auto-redirect

### Next Steps for Production:

1. Replace placeholder avatars with actual illustrations
2. Add actual YouTube video IDs for rooms
3. Set up MongoDB Atlas for production database
4. Configure environment variables for production
5. Deploy to Vercel or similar platform
6. Set up cron job for session scheduling (use Vercel Cron or similar)
7. Add proper error logging and monitoring
8. Add analytics
9. Test with multiple users
10. Optimize images and video loading
