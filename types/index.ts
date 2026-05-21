export interface User {
  _id: string
  email: string
  password: string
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

export type RoomCategory = 'Ghibli' | 'Cozy' | 'Nature' | 'Urban' | 'Jazz Rap' | 'Chill Cutie' | 'Healing Soul'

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

// Mongoose document types (used in schema definitions)
export interface CommentDocument {
  _id: any
  sessionId: any
  roomId: any
  userId: any
  message: string
  createdAt: Date
  updatedAt: Date
}

export interface CommentWithUser {
  _id: string
  message: string
  createdAt: Date
  user: {
    username: string
    avatar: string
  }
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}
