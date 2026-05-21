# Chilldi - Development Plan

## Project Overview

An ambient workspace app with scheduled 30-minute co-working sessions. Users join virtual rooms with ambient video/music and share comments in a YouTube-style stream.

**Tech Stack**: Next.js 14 + MongoDB + TypeScript + Tailwind CSS

---

## Development Phases

### Phase 0: Project Setup
- [x] Create project documentation (CLAUDE.md, PLAN.md, DEVELOPMENT-LOGS.md)
- [ ] Initialize Next.js 14+ project with TypeScript
- [ ] Install dependencies (Tailwind, Mongoose, etc.)
- [ ] Set up folder structure
- [ ] Configure environment variables (.env.local)
- [ ] Set up ESLint, Prettier
- [ ] Test build process

---

### Phase 1: Foundation & Infrastructure
**Goal**: Core infrastructure ready

#### 1.1 Database Setup
- Set up MongoDB (local or Atlas)
- Create database connection utility (`lib/db/connect.ts`)
- Test database connectivity
- Configure connection handling (reconnection, error handling)

#### 1.2 Base Models
- Create User model schema
- Create Room model schema
- Create Session model schema
- Create RoomActivity model schema
- Create Comment model schema
- Add necessary indexes
- Export TypeScript types

#### 1.3 API Response Helpers
- Create standardized response wrapper
- Create error handler middleware
- Create validation helpers (Zod schemas)

#### 1.4 Layout & Routing
- Root layout component
- Global styles (Tailwind config)
- 404 page
- Error boundary
- Navigation structure

---

### Phase 2: Authentication System
**Goal**: User registration and login

#### 2.1 Registration API
- `POST /api/auth/register`
- Validate email format, uniqueness
- Validate password strength
- Hash passwords (bcrypt)
- Create user in database
- Return user data (without password)

#### 2.2 Login API
- `POST /api/auth/login`
- Validate credentials
- Create session token
- Set httpOnly cookie
- Return user data

#### 2.3 Auth Utilities
- Session token generation/verification
- Password hashing utilities
- Auth middleware for protected routes
- Get current user helper

#### 2.4 Logout API
- `POST /api/auth/logout`
- Clear session cookie
- Return success

#### 2.5 Auth UI Pages
- Login page (`/login`)
- Register page (`/register`)
- Form validation
- Error display
- Redirect after login/register

---

### Phase 3: User Profile System
**Goal**: Profile creation and management

#### 3.1 Avatar System
- Create 8-12 preset avatar options
- Store avatar assets in `/public/avatars/`
- Create avatar selection component

#### 3.2 Profile Creation Flow
- Profile creation page (`/profile/create`)
- Redirect after registration (enforce)
- Form fields: username, age, gender, career, avatar
- Career enum: Student, Developer, Designer, Writer, Teacher, Other
- Form validation
- Cannot access other pages without profile

#### 3.3 Profile APIs
- `POST /api/profile/create` - Create initial profile
- `PUT /api/profile/update` - Update profile
- `GET /api/profile/me` - Get current profile

#### 3.4 Profile Edit Page
- Edit profile page (`/profile/edit`)
- Pre-fill with existing data
- Save changes

---

### Phase 4: Room Management System
**Goal**: Room data and seeding

#### 4.1 Room Seeding
- Create seed script with initial rooms:
  - **Ghibli**: Howl's Castle, Totoro Forest, Spirited Bathhouse, Kiki's Bakery, Countryside, Ponyo Ocean
  - **Cozy**: Rainy Window, Warm Library, Fireplace Lodge, Attic Hideaway
  - **Nature**: Forest Path, Mountain Lake, Bamboo Grove, Sakura Garden
  - **Urban**: Tokyo Night, City Rain, Neon Alley
- Use YouTube embed IDs for video/audio
- Set thumbnails (YouTube thumbnails)
- Mark hero room (featured)

#### 4.2 Room APIs
- `GET /api/rooms` - List all rooms with metadata
- `GET /api/rooms/:id` - Get room details

---

### Phase 5: Session Scheduling System
**Goal**: Automated session management

#### 5.1 Session Scheduling Logic
- Create session scheduling utility
- Scheduled times: 8:00, 9:00, 10:00, 11:00, 12:00, 13:00, 14:00, 15:00, 16:00, 20:00, 21:00, 22:00, 23:00, 24:00
- Session duration: 30 minutes
- Create session records at scheduled times
- Close expired sessions

#### 5.2 Session APIs
- `GET /api/sessions/current` - Get current or next session
- `GET /api/sessions/active` - Check if session is currently active
- Returns: session info, countdown, isActive status

#### 5.3 Cron Job
- Run every minute
- Check if new session should start
- Close expired sessions
- Cleanup old data (>24 hours)

---

### Phase 6: Homepage & Room Discovery
**Goal**: Browse and select rooms

#### 6.1 Homepage Layout
- Hero room section (featured room)
- Room grid section
- Countdown timer (when no active session)
- "Next session in X minutes" display
- Session active indicator

#### 6.2 Room Cards
- Thumbnail image
- Room name
- Category badge
- Active user count
- "Join" button (disabled if no active session)

#### 6.3 Room Categories Filter
- Filter by category
- "All" option
- Smooth filtering animation

---

### Phase 7: Room Experience (Core)
**Goal**: Full room view with all features

#### 7.1 Room Page Layout
- Full-screen video background (YouTube embed)
- Music player (YouTube embed, hidden/minimized)
- Overlay UI with:
  - Room name and description
  - Session countdown
  - Leave button

#### 7.2 Active Users Panel
- List of active users in room
- Display: Avatar + Username + Career + Age
- Auto-refresh every 30 seconds
- Loading states

#### 7.3 Join/Leave Logic
- `POST /api/rooms/:id/join` - Create RoomActivity record
- `POST /api/rooms/:id/leave` - Mark as left
- Redirect to home when session ends
- Auto-redirect on session expiration

#### 7.4 Heartbeat System
- Client sends heartbeat every 2 minutes
- `POST /api/rooms/:id/heartbeat` - Update lastHeartbeat
- Server tracks active users (heartbeat within 3 minutes)
- Handle graceful leave on missed heartbeats

---

### Phase 8: Comment System
**Goal**: YouTube-style comment stream

#### 8.1 Comment APIs
- `GET /api/rooms/:id/comments` - Get comments for current session
  - Newest first
  - Last 50 comments
  - Pagination support
- `POST /api/rooms/:id/comments` - Post new comment
  - Rate limited: 1 per 30 seconds
  - Max 280 characters
  - Returns posted comment

#### 8.2 Comment Stream Component
- Scrollable feed
- Newest comments at top
- Display: Avatar + Username + Message + Time
- Auto-refresh every 15-20 seconds
- "New comments" indicator
- Smooth loading animations

#### 8.3 Comment Input
- Textarea with character counter (280 max)
- Helpful placeholder rotation:
  - "What's on your mind?"
  - "Studying anything interesting?"
  - "How's your focus session going?"
  - "Share something positive!"
- Post button (disabled when rate limited)
- Rate limit countdown display

#### 8.4 Comment Storage
- Store per session (clears when session ends)
- No persistence across sessions
- Cleanup old comments with cron job

---

### Phase 9: Polish & Optimization
**Goal**: Performance and UX refinement

#### 9.1 Performance
- Lazy load YouTube embeds
- Image optimization for thumbnails
- API response caching (where safe)
- Database query optimization
- Add indexes to common queries

#### 9.2 UX Enhancements
- Loading skeletons for all lists
- Error states with retry options
- Toast notifications for actions
- Smooth page transitions
- Keyboard shortcuts (optional)
- Mobile responsive design

#### 9.3 Edge Cases
- Handle YouTube embed failures
- Handle database connection errors
- Handle session expiration gracefully
- Handle network errors on heartbeat
- Handle rate limit exceeded

---

### Phase 10: Testing & Bug Fixes
**Goal**: Ensure stability

#### 10.1 Critical Flow Testing
- Registration → Profile → Login → Join Room
- Session expiration and redirect
- Heartbeat during active session
- Comment posting and rate limiting
- Multi-user scenario testing

#### 10.2 Bug Fixes
- Fix any discovered issues
- Performance tuning
- Error handling improvements

---

## Tech Stack Details

### Core
- **Runtime**: Node.js 18+
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: MongoDB (Atlas or local)
- **ODM**: Mongoose 8+

### Frontend
- react, react-dom
- next
- tailwindcss
- lucide-react (icons)
- react-hook-form (forms)
- zod (validation)

### Backend
- mongoose
- bcryptjs (password hashing)
- jose or jsonwebtoken (JWT)

### Dev Tools
- ESLint
- Prettier
- TypeScript

---

## Environment Variables

```env
# Database
MONGODB_URI=mongodb://localhost:27017/chilldi
# or: MONGODB_URI=mongodb+srv://...

# Auth
JWT_SECRET=your-secret-key-here
SESSION_SECRET=your-session-secret

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

---

## Development Workflow

1. Follow phases sequentially
2. Complete and test each phase before moving to next
3. Update DEVELOPMENT-LOGS.md after each task
4. Test critical user flows before marking phase complete
5. Keep commits focused and descriptive

---

## Post-MVP Enhancements (Future)

- Real-time updates with WebSocket
- User favorite rooms
- Room ratings
- Custom room creation (admin)
- User statistics (sessions attended, etc.)
- Ambient sound mixer
- Pomodoro timer integration
- Dark/light theme toggle
- Mobile app (React Native)
- Multi-language support
- Room history/journal
