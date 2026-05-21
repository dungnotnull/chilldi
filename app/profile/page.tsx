'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { getCurrentUser, getCurrentUserSync, authenticatedFetch, type AuthUser } from '@/lib/auth/client'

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

const CAREER_OPTIONS = ['Student', 'Developer', 'Designer', 'Writer', 'Teacher', 'Other']
const GENDER_OPTIONS = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    username: '',
    age: '',
    gender: '',
    career: '',
    avatar: AVATAR_OPTIONS[0],
  })

  useEffect(() => {
    fetchUser()
  }, [])

  async function fetchUser() {
    try {
      const localUser = getCurrentUserSync()
      if (localUser) {
        setUser(localUser)
        setFormData({
          username: localUser.username || '',
          age: localUser.age?.toString() || '',
          gender: localUser.gender || '',
          career: localUser.career || '',
          avatar: localUser.avatar || AVATAR_OPTIONS[0],
        })
      }

      const data = await getCurrentUser()
      if (data.success && data.data?.user) {
        setUser(data.data.user)
        setFormData({
          username: data.data.user.username || '',
          age: data.data.user.age?.toString() || '',
          gender: data.data.user.gender || '',
          career: data.data.user.career || '',
          avatar: data.data.user.avatar || AVATAR_OPTIONS[0],
        })
      } else {
        router.push('/login')
      }
    } catch (err) {
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const response = await authenticatedFetch('/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          age: parseInt(formData.age) || null,
          gender: formData.gender || null,
          career: formData.career || null,
          avatar: formData.avatar,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Update localStorage
        if (data.data?.user && typeof window !== 'undefined') {
          localStorage.setItem('chilldi_user', JSON.stringify(data.data.user))
          setUser(data.data.user)
        }
        router.push('/')
      } else {
        setError(data.error || 'Update failed')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-white">Chilldi</h1>
          <p className="text-white/80">Loading your profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onUserChange={setUser} />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Profile</h1>
          <p className="mt-2 text-gray-600">Update your personal information</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar Selection */}
            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700">
                Choose your avatar
              </label>
              <div className="grid grid-cols-4 gap-4 sm:grid-cols-8">
                {AVATAR_OPTIONS.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => setFormData({ ...formData, avatar })}
                    className={`relative flex aspect-square items-center justify-center rounded-lg border-2 transition-all ${
                      formData.avatar === avatar
                        ? 'border-violet-500 ring-2 ring-violet-500/20'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={avatar}
                      alt="Avatar option"
                      className="h-full w-full rounded-md object-cover"
                    />
                    {formData.avatar === avatar && (
                      <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-500">
                        <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Username */}
            <Input
              label="Username"
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              placeholder="Choose a unique username"
              minLength={3}
            />

            {/* Age */}
            <Input
              label="Age"
              type="number"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              required
              placeholder="Your age"
              min={13}
              max={120}
            />

            {/* Gender */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* Career */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Career
              </label>
              <select
                value={formData.career}
                onChange={(e) => setFormData({ ...formData, career: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              >
                <option value="">Select career</option>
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

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-violet-500 to-purple-600"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push('/')}
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </main>
    </div>
  )
}
