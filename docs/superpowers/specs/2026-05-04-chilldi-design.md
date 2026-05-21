# Chilldi - Design Specification

**Date**: 2026-05-04
**Status**: Approved
**Version**: 1.0

---

## 1. Overview

Chilldi is an ambient workspace web application where users join scheduled 30-minute co-working sessions in virtual rooms. Each room features ambient video backgrounds and music, with a comment stream for sharing thoughts with others in the same room.

**Inspired by**: lifeat.io with Ghibli aesthetics and scheduled sessions

---

## 2. Core Features

### 2.1 Authentication
- Email/password registration (no email verification)
- Session-based authentication
- Profile completion required before room access

### 2.2 User Profile
- Fields: username, age, gender, career (enum), avatar (preset)
- Career options: Student, Developer, Designer, Writer, Teacher, Other
- 8-12 preset cute minimalist avatars (no custom uploads)

### 2.3 Room Categories
- **Ghibli Inspired**: Howl's Castle, Totoro Forest, Spirited Bathhouse, Kiki's Bakery, Countryside, Ponyo Ocean
- **Cozy Interiors**: Rainy Window, Warm Library, Fireplace Lodge, Attic Hideaway
- **Nature**: Forest Path, Mountain Lake, Bamboo Grove, Sakura Garden
- **Urban Night**: Tokyo Night, City Rain, Neon Alley

### 2.4 Session System
- Scheduled 30-minute sessions at: 8:00, 9:00, 10:00, 11:00, 12:00, 13:00, 14:00, 15:00, 16:00, 20:00, 21:00, 22:00, 23:00, 24:00
- All rooms open together at session start
- Session countdown displayed
- Auto-redirect to homepage when session ends
- Same rooms every session (no rotation)

### 2.5 Comment System
- YouTube livestream chat style (newest first)
- Max 280 characters
- Rate limited: 1 post per 30 seconds
- Cleared after each session (no persistence)
- Helpful placeholders rotate: "What's on your mind?", "Studying anything interesting?"

---

## 3. Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB + Mongoose
- **Video/Audio**: YouTube embeds

---

## 4. Data Models

### User Model
```typescript
{
  _id: ObjectId
  email: string (unique, indexed)
  password: string (bcrypt hashed)
  username: string (unique)
  age: number
  gender: string
  career: 'Student' | 'Developer' | 'Designer' | 'Writer' | 'Teacher' | 'Other'
  avatar: string
  createdAt: Date
  updatedAt: Date
}
```

### Room Model
```typescript
{
  _id: ObjectId
  name: string
  category: 'Ghibli' | 'Cozy' | 'Nature' | 'Urban'
  description: string
  videoId: string (YouTube video ID)
  audioId: string (YouTube video ID)
  thumbnail: string
  isHero: boolean
  order: number
  createdAt: Date
}
```

### Session Model
```typescript
{
  _id: ObjectId
  sessionTime: Date
  endTime: Date
  isActive: boolean
  createdAt: Date
}
```

### RoomActivity Model
```typescript
{
  _id: ObjectId
  sessionId: ObjectId (ref Session)
  roomId: ObjectId (ref Room)
  userId: ObjectId (ref User)
  joinedAt: Date
  lastHeartbeat: Date
  leftAt: Date (optional)
  createdAt: Date
}
```

### Comment Model
```typescript
{
  _id: ObjectId
  sessionId: ObjectId (ref Session)
  roomId: ObjectId (ref Room)
  userId: ObjectId (ref User)
  message: string (max 280 chars)
  createdAt: Date
}
```

---

## 5. API Routes

### Authentication
| Route | Method | Description |
|-------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/logout` | POST | User logout |
| `/api/auth/me` | GET | Get current user |

### Profile
| Route | Method | Description |
|-------|--------|-------------|
| `/api/profile/create` | POST | Create profile |
| `/api/profile/update` | PUT | Update profile |

### Rooms
| Route | Method | Description |
|-------|--------|-------------|
| `/api/rooms` | GET | List all rooms |
| `/api/rooms/:id` | GET | Get room details |
| `/api/rooms/:id/join` | POST | Join a room |
| `/api/rooms/:id/leave` | POST | Leave a room |
| `/api/rooms/:id/heartbeat` | POST | Update heartbeat |
| `/api/rooms/:id/comments` | GET/POST | Comment operations |

### Sessions
| Route | Method | Description |
|-------|--------|-------------|
| `/api/sessions/current` | GET | Get current/next session |
| `/api/sessions/active` | GET | Check if session active |

---

## 6. Component Architecture

### Pages
```
app/
├── layout.tsx              # Root layout
├── page.tsx                # Homepage
├── login/page.tsx          # Login
├── register/page.tsx       # Register
├── profile/create/page.tsx # Profile creation
├── profile/edit/page.tsx   # Profile edit
└── rooms/[id]/page.tsx     # Room experience
```

### Key Components
```
components/
├── ui/
│   ├── Button, Input, Card, Avatar
│   ├── Countdown (session timer)
│   └── Toast (notifications)
├── rooms/
│   ├── RoomCard, RoomGrid, HeroRoom
│   └── CategoryFilter
├── comments/
│   ├── CommentStream, CommentItem
│   └── CommentInput (with rate limit)
└── users/
    ├── ActiveUsersList
    └── UserBadge (Avatar + name + career + age)
```

---

## 7. UI/UX Guidelines

### Design Aesthetic
- **Vibe**: Chilling, fresh, relaxing, Ghibli-inspired
- **Primary Color**: White (#FFFFFF)
- **Supporting Colors**: Soft pastels, light grays, muted tones
- **Feel**: Minimalist, airy, peaceful

### Design Principles
- Generous whitespace
- Subtle shadows and borders
- Smooth, gentle animations
- Clean sans-serif typography
- Glassmorphism or subtle gradients for depth

### Homepage Layout
- Hero room (featured) at top
- Grid of all other rooms below
- Countdown timer when no active session
- Room cards: thumbnail, name, category, active count

### Room Experience Layout
- Full-screen YouTube video background
- Hidden/minimized YouTube audio embed
- Overlay UI with:
  - Room name and description
  - Session countdown
  - Active users list (Avatar + Username + Career + Age)
  - Comment stream (newest first)
  - Comment input
  - Leave button

---

## 8. Key User Flows

### New User Onboarding
1. Visit homepage → see rooms + countdown
2. Click "Join" → redirect to /login
3. Register → redirect to /profile/create
4. Complete profile → redirect to homepage
5. Join room (if session active)

### Joining a Room
1. User on homepage, session active
2. Click room card → navigate to /rooms/[id]
3. Backend creates RoomActivity record
4. Client starts heartbeat (2 min interval)
5. Client polls comments (15-20 sec interval)
6. User experiences full room view

### Session Expiration
1. Countdown reaches 0:00
2. Frontend detects session ended
3. Show "Session ended" message
4. Auto-redirect to homepage (2 sec delay)
5. Backend cron marks session inactive

---

## 9. Technical Specifications

### Heartbeat System
- Client sends heartbeat every 2 minutes
- Server updates `lastHeartbeat` timestamp
- User is "active" if heartbeat within last 3 minutes
- Manual leave: user stays visible until heartbeat expires (2 min grace)

### Rate Limiting
- Comments: 1 post per 30 seconds per user
- Store last post timestamp
- Return error with countdown if exceeded

### Session Scheduling (Cron)
- Runs every minute
- Creates new session records at scheduled times
- Closes expired sessions (marks inactive)
- Cleans up data older than 24 hours

### Scheduled Times
Hours: 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21, 22, 23, 24
Minutes: 0

---

## 10. Error Handling

### API Error Responses
- 400: Validation error (show inline)
- 401: Not authenticated → redirect to login
- 409: Conflict (duplicate email/username)
- 429: Rate limited → show countdown
- 500: Server error → show friendly message

### Client Error Handling
- YouTube embed fails → show fallback image
- Network error on heartbeat → retry with backoff
- Session expires → redirect home

---

## 11. Success Criteria

The implementation is successful when:

1. Users can register, create profile, and login
2. Homepage displays all rooms with session status
3. Users can join rooms during active sessions
4. Room view shows video, music, active users, and comments
5. Users can post comments (rate limited)
6. Session countdown works accurately
7. Users are redirected when session ends
8. Heartbeat system tracks active users correctly
9. Comments clear after each session
10. UI matches the "chilling, fresh, white" aesthetic

---

## 12. Out of Scope (Future Enhancements)

- Real-time WebSocket updates
- User favorite rooms
- Room ratings
- Custom room creation
- User statistics
- Ambient sound mixer
- Pomodoro timer
- Dark/light theme toggle
- Mobile app
