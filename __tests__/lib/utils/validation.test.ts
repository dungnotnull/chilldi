import {
  registerSchema,
  loginSchema,
  profileSchema,
  commentSchema,
  type RegisterInput,
  type LoginInput,
  type ProfileInput,
  type CommentInput,
} from '@/lib/utils/validation'

describe('Validation Schemas', () => {
  describe('registerSchema', () => {
    const validInput: RegisterInput = {
      email: 'test@example.com',
      password: 'password123',
    }

    it('should validate valid input', () => {
      const result = registerSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const result = registerSchema.safeParse({ ...validInput, email: 'invalid-email' })
      expect(result.success).toBe(false)
    })

    it('should reject short password', () => {
      const result = registerSchema.safeParse({ ...validInput, password: 'short' })
      expect(result.success).toBe(false)
    })
  })

  describe('loginSchema', () => {
    const validInput: LoginInput = {
      email: 'test@example.com',
      password: 'password123',
    }

    it('should validate valid input', () => {
      const result = loginSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject empty password', () => {
      const result = loginSchema.safeParse({ ...validInput, password: '' })
      expect(result.success).toBe(false)
    })
  })

  describe('profileSchema', () => {
    const validInput: ProfileInput = {
      username: 'testuser',
      age: 25,
      gender: 'female',
      career: 'Developer',
      avatar: '/avatars/avatar1.svg',
    }

    it('should validate valid input', () => {
      const result = profileSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject short username', () => {
      const result = profileSchema.safeParse({ ...validInput, username: 'a' })
      expect(result.success).toBe(false)
    })

    it('should reject age under 13', () => {
      const result = profileSchema.safeParse({ ...validInput, age: 12 })
      expect(result.success).toBe(false)
    })

    it('should reject invalid career', () => {
      const result = profileSchema.safeParse({ ...validInput, career: 'InvalidCareer' as any })
      expect(result.success).toBe(false)
    })
  })

  describe('commentSchema', () => {
    const validInput: CommentInput = {
      message: 'This is a test comment',
    }

    it('should validate valid input', () => {
      const result = commentSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject empty message', () => {
      const result = commentSchema.safeParse({ message: '' })
      expect(result.success).toBe(false)
    })

    it('should reject message over 280 characters', () => {
      const result = commentSchema.safeParse({ message: 'a'.repeat(281) })
      expect(result.success).toBe(false)
    })
  })
})
