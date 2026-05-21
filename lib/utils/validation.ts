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
