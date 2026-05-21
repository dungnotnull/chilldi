# Chilldi - Development Logs

Track all development progress, completed tasks, and milestones.

---

## 2026-05-04

### Project Initialization
- [x] Created CLAUDE.md - Project-specific instructions and guidelines
- [x] Created PLAN.md - Comprehensive development phases and roadmap
- [x] Created DEVELOPMENT-LOGS.md - This file for tracking progress

### Brainstorming Session - Requirements Defined

#### Core Decisions Made

**Tech Stack**
- Next.js 14+ with App Router
- MongoDB + Mongoose
- TypeScript
- Tailwind CSS
- YouTube embeds for video/audio

**UI/UX Design**
- Vibe: Chilling, fresh, relaxing, Ghibli-inspired
- Primary color: White (#FFFFFF)
- Supporting colors: Soft pastels, light grays
- Design: Minimalist, airy, peaceful
- 8-12 preset cute minimalist avatars (no custom uploads)

**Room Categories**
- Ghibli Inspired (primary): Howl's Castle, Totoro Forest, Spirited Bathhouse, Kiki's Bakery, Countryside, Ponyo Ocean
- Cozy Interiors: Rainy Window, Warm Library, Fireplace Lodge, Attic Hideaway
- Nature: Forest Path, Mountain Lake, Bamboo Grove, Sakura Garden
- Urban Night: Tokyo Night, City Rain, Neon Alley

**Session System**
- Scheduled 30-minute sessions at: 8:00, 9:00, 10:00, 11:00, 12:00, 13:00, 14:00, 15:00, 16:00, 20:00, 21:00, 22:00, 23:00, 24:00
- All rooms open together at session start
- Users can join any room during active session
- Session countdown displayed
- When session ends: all users auto-redirected to homepage
- Same rooms every session (no rotation)

**Homepage**
- Hero room (featured) at top
- Grid of all other rooms below
- Countdown to next session when inactive
- Room cards: thumbnail, name, category, active user count

**Room Experience**
- Full-screen ambient video background (YouTube embed)
- Ambient music player (YouTube embed)
- Active users list: Avatar + Username + Career + Age
- Comment stream (newest first, YouTube-style)
- Status/comment input with helpful placeholders
- Session countdown timer
- Leave room button

**Comment System**
- YouTube livestream chat style
- Newest comments first
- Max 280 characters
- Rate limited: 1 post per 30 seconds per user
- Cleared after each session (no persistence)
- Helpful placeholders: "What's on your mind?", "Studying anything interesting?"

**User Profile**
- Registration → Profile creation (enforced) → Continue
- Fields: username, age, gender, career (enum), avatar
- Career enum: Student, Developer, Designer, Writer, Teacher, Other

**Active User Tracking**
- Heartbeat every 2 minutes from client
- User is "active" if heartbeat within last 3 minutes
- Manual leave: user stays visible until heartbeat expires (2 min grace)
- No WebSockets (polling-based)

**Authentication**
- Email/password registration (no email verification)
- Session-based authentication
- Protected routes for logged-in users

---

## Completed Features

*This section will be updated as features are completed*

---

## Phase Progress

| Phase | Status | Completion Date |
|-------|--------|-----------------|
| Phase 0: Project Setup | In Progress | - |
| Phase 1: Foundation & Infrastructure | Not Started | - |
| Phase 2: Authentication System | Not Started | - |
| Phase 3: User Profile System | Not Started | - |
| Phase 4: Room Management System | Not Started | - |
| Phase 5: Session Scheduling System | Not Started | - |
| Phase 6: Homepage & Room Discovery | Not Started | - |
| Phase 7: Room Experience (Core) | Not Started | - |
| Phase 8: Comment System | Not Started | - |
| Phase 9: Polish & Optimization | Not Started | - |
| Phase 10: Testing & Bug Fixes | Not Started | - |

---

## Recent Changes

*Use this section to track recent commits and changes*

---

## Known Issues

*Track bugs and issues that need to be addressed*

---

## Notes

### Video Sources for MVP
- YouTube embeds for ambient videos
- Lofi Girl YouTube channel for music
- Studio Ghibli ambient/lofi videos
- Free stock videos from Pexels/Pixabay as backup

### MongoDB Models to Create
1. User - email, password, username, age, gender, career, avatar
2. Room - name, category, description, videoId, audioId, thumbnail
3. Session - sessionTime, endTime, isActive
4. RoomActivity - sessionId, roomId, userId, joinedAt, lastHeartbeat
5. Comment - sessionId, roomId, userId, message, createdAt

### API Routes to Implement
- Auth: /api/auth/register, /api/auth/login, /api/auth/logout
- Profile: /api/profile/create, /api/profile/update
- Rooms: /api/rooms, /api/rooms/:id
- Sessions: /api/sessions/current, /api/sessions/active
- Room Actions: /api/rooms/:id/join, /api/rooms/:id/leave, /api/rooms/:id/heartbeat
- Comments: /api/rooms/:id/comments

### Cron Job Tasks
- Run every minute
- Create new session records at scheduled times
- Close expired sessions (mark inactive)
- Cleanup data older than 24 hours
