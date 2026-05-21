# Chilldi - Project-Specific Instructions

## Project Overview

Chilldi is an ambient workspace web application similar to lifeat.io. Users can join virtual rooms with ambient video backgrounds and music to create a productive/cozy environment for work, study, or relaxation.

**Unique Feature**: Scheduled 30-minute room sessions where users can co-work and share their thoughts in a comment-stream style.

## Tech Stack

- **Frontend**: Next.js 14+ (App Router)
- **Backend**: Next.js API Routes
- **Database**: MongoDB + Mongoose
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Video/Audio**: YouTube embeds

---

## Core Features

### 1. Authentication System
- Email/password registration (no email verification required)
- Login/logout functionality
- Session-based authentication
- Profile creation required before accessing rooms (registration → profile → continue)

### 2. User Profile
**Required fields**:
- `username` (unique)
- `age` (number)
- `gender` (string)
- `career` (enum: Student, Developer, Designer, Writer, Teacher, Other)
- `avatar` (select from 8-12 preset cute minimalist avatars)

### 3. Room Categories
**Ghibli Inspired** (primary focus):
- Howl's Moving Castle Room
- Totoro's Forest Garden
- Spirited Away Bathhouse
- Kiki's Bakery Corner
- My Neighbor's Countryside
- Ponyo's Ocean View

**Cozy Interiors**:
- Rainy Window Cafe
- Warm Library
- Fireplace Lodge
- Attic Hideaway

**Nature**:
- Forest Path
- Mountain Lake
- Bamboo Grove
- Sakura Garden

**Urban Night**:
- Tokyo Night Street
- City Rain
- Neon Alley

### 4. Session System
**Scheduled 30-minute sessions** at:
- 8:00, 9:00, 10:00, 11:00, 12:00, 13:00, 14:00, 15:00, 16:00, 20:00, 21:00, 22:00, 23:00, 24:00

**Rules**:
- All rooms open together at session start time
- Users can join any room during active session
- Session remaining time displayed as countdown
- When session ends: all users auto-redirected to homepage
- Room closes/disables at session end
- Same rooms every session (no rotation)

### 5. Homepage
**Layout**:
- Hero room (featured) at top
- Grid of all other rooms below
- Countdown to next session when inactive
- Users can join any room if session is active
- When session ends → auto-redirect home

**Room card displays**:
- Thumbnail
- Room name
- Category
- Active user count

### 6. Room Experience
**Full-screen view with**:
- Ambient video background (YouTube embed)
- Ambient music player (YouTube embed)
- Active users list (Avatar + Username + Career + Age)
- Comment stream (newest first)
- Status input field
- Session countdown timer
- Leave room button

**Comment Stream**:
- YouTube livestream chat style
- Newest comments first
- Max 280 characters
- Helpful placeholders ("What's on your mind?", "Studying anything interesting?")
- Rate limited: 1 post per 30 seconds per user
- Cleared after each session (no persistence)

### 7. Active User Tracking
- Heartbeat every 2 minutes from client
- Server updates `lastHeartbeat` timestamp
- User is "active" if heartbeat within last 3 minutes
- Manual leave: user stays visible until heartbeat expires (2 min grace period)
- No WebSockets (polling-based approach)

---

## UI/UX Design Guidelines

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
- Avoid harsh contrasts or aggressive colors
- Glassmorphism or subtle gradients for depth

### Visual Inspiration
- Lifeat.io's clean, minimal aesthetic
- Scandinavian design principles
- Japanese zen aesthetics
- Studio Ghibli's peaceful environments

### Avatars
- 8-12 preset cute, minimalist illustrations
- No custom uploads
- Users select during profile creation

---

## File Organization

```
app/
  api/
    auth/           # Registration, login, logout
    rooms/          # Room listing, join, leave
    sessions/       # Session management, heartbeat
    comments/       # Comment posting, retrieval
  (auth)/           # Auth route group (login, register)
  profile/          # Profile creation/editing
  rooms/            # Room pages
    [id]/           # Individual room view
components/
  ui/               # Reusable UI components
    - Button.tsx
    - Input.tsx
    - Card.tsx
    - Avatar.tsx
  rooms/            # Room-specific components
    - RoomCard.tsx
    - RoomGrid.tsx
    - HeroRoom.tsx
    - CommentStream.tsx
    - ActiveUsersList.tsx
lib/
  db/               # Database utilities
    - connect.ts
    - client.ts
  models/           # MongoDB models
    - User.ts
    - Room.ts
    - Session.ts
    - RoomActivity.ts
    - Comment.ts
  auth/             # Auth utilities
    - session.ts
    - middleware.ts
    - utils.ts
  utils/            # Helper functions
    - session.ts    # Session scheduling logic
    - heartbeat.ts
types/              # TypeScript types
```

---

## MongoDB Models

### User Model
```typescript
{
  _id: ObjectId
  email: string (unique, indexed)
  password: string (hashed)
  username: string (unique)
  age: number
  gender: string
  career: enum (Student, Developer, Designer, Writer, Teacher, Other)
  avatar: string (preset avatar ID)
  createdAt: Date
  updatedAt: Date
}
```

### Room Model
```typescript
{
  _id: ObjectId
  name: string
  category: enum (Ghibli, Cozy, Nature, Urban)
  description: string
  videoId: string (YouTube video ID)
  audioId: string (YouTube video ID)
  thumbnail: string (YouTube thumbnail URL)
  isHero: boolean (for homepage featured room)
  order: number (display order)
  createdAt: Date
}
```

### Session Model
```typescript
{
  _id: ObjectId
  sessionTime: Date (start time)
  endTime: Date (start + 30 minutes)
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

## API Routes

### Auth Routes
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Profile Routes
- `POST /api/profile/create` - Create profile (after registration)
- `PUT /api/profile/update` - Update profile

### Room Routes
- `GET /api/rooms` - List all rooms with active session info
- `GET /api/rooms/:id` - Get room details
- `GET /api/rooms/:id/active-users` - Get active users in room
- `POST /api/rooms/:id/join` - Join a room
- `POST /api/rooms/:id/leave` - Leave a room
- `POST /api/rooms/:id/heartbeat` - Update user heartbeat

### Comment Routes
- `GET /api/rooms/:id/comments` - Get comments for current session (newest first)
- `POST /api/rooms/:id/comments` - Post a comment (rate limited)

### Session Routes
- `GET /api/sessions/current` - Get current/next session info
- `GET /api/sessions/active` - Check if session is currently active

---

## API Response Conventions

All API responses follow this shape:
```typescript
// Success
{
  success: true,
  data: T
}

// Error
{
  success: false,
  error: string
}
```

---

## Session Scheduling Logic

### Cron Job (runs every minute)
```typescript
// Check if new session should start
if (currentTime matches scheduled slot && !sessionExists) {
  createNewSession();
}

// Close expired sessions
sessions.forEach(session => {
  if (session.endTime < now && session.isActive) {
    closeSession(session);
  }
});

// Clean up old data (older than 24 hours)
cleanupOldSessions();
cleanupOldComments();
cleanupOldActivities();
```

### Scheduled Times
Hour: 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 21, 22, 23, 24
Minute: 0

---

## Rate Limiting

### Comment Posting
- 1 post per 30 seconds per user
- Store last post timestamp in Redis or memory
- Return error if rate limit exceeded

---

## Important Notes

- No email verification required
- Registration → Profile → Continue (enforced)
- Focus on MVP - keep features scoped
- Performance matters for video-heavy application
- Mobile responsiveness is important
- All sessions are 30 minutes exactly
- Comments cleared after each session
- Heartbeat every 2 minutes from client
- No WebSockets - use polling
