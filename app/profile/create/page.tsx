'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import { authenticatedFetch } from '@/lib/auth/client'
import type { Career } from '@/types'

const AVATAR_OPTIONS = [
  '/avatars/avatar1.svg',
  '/avatars/avatar2.svg',
  '/avatars/avatar3.svg',
  '/avatars/avatar4.svg',
  '/avatars/avatar5.svg',
  '/avatars/avatar6.svg',
  '/avatars/avatar7.svg',
  '/avatars/avatar8.svg',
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
    // Check if user is logged in and has profile
    async function checkAuth() {
      try {
        const response = await authenticatedFetch('/api/auth/me')
        const data = await response.json()

        if (!data.success) {
          router.push('/login')
        } else if (data.data.user.hasProfile) {
          router.push('/')
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        router.push('/login')
      }
    }

    checkAuth()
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
      const response = await authenticatedFetch('/api/profile/create', {
        method: 'POST',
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
