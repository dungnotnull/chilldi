'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Card from '@/components/ui/Card'
import Countdown from '@/components/ui/Countdown'
import Button from '@/components/ui/Button'
import { authenticatedFetch, getCurrentUser, getCurrentUserSync, logout, hasProfile, type AuthUser } from '@/lib/auth/client'
import { Clock, Users, Sparkles, Heart, Flame, ArrowRight, Coffee, BookOpen, HeadphonesIcon } from 'lucide-react'

interface Room {
  _id: string
  name: string
  category: string
  description: string
  thumbnail: string
  activeUsers: number
  isHero: boolean
}

interface SessionData {
  isActive: boolean
  endTime?: Date
  nextSessionTime: Date
}

// Modern Loading Component
function PageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700">
      <div className="text-center">
        {/* Loading Text */}
        <h1 className="mb-4 text-2xl font-bold text-white">Chilldi</h1>
        <p className="mb-8 text-white/80">Chilling your soul, bro...</p>

        {/* Progress Bar */}
        <div className="mx-auto h-1 w-48 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-full animate-progress bg-white" />
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>([])
  const [sessionData, setSessionData] = useState<SessionData | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<AuthUser | null>(null)

  const categories = ['all', 'Ghibli', 'Cozy', 'Nature', 'Urban', 'Jazz Rap', 'Chill Cutie', 'Healing Soul']

  useEffect(() => {
    fetchUser()
    fetchData()
  }, [selectedCategory])

  async function fetchUser() {
    try {
      const localUser = getCurrentUserSync()
      if (localUser) {
        setUser(localUser)
      }

      const data = await getCurrentUser()
      if (data.success && data.data?.user) {
        setUser(data.data.user)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
      const localUser = getCurrentUserSync()
      if (localUser) {
        setUser(localUser)
      }
    }
  }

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

  if (loading && rooms.length === 0) {
    return <PageLoader />
  }

  const heroRoom = rooms.find(r => r.isHero) || rooms[0]
  const otherRooms = rooms.filter(r => r._id !== heroRoom?._id)

  return (
    <>
    <div className="min-h-screen bg-white">
      <Header user={user} onUserChange={setUser} />

      {/* Hero Section with Video Background */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
            style={{ position: 'absolute', top: 0, left: 0, minHeight: '600px' }}
          >
            <source src="/media/peace_bg_1.mp4" type="video/mp4" />
          </video>
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/5 via-purple-900/50 to-indigo-900/70" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
            <Sparkles className="h-4 w-4" />
            Your Peaceful Workspace Awaits
          </div>
          <h1 className="mb-6 text-5xl font-bold text-white sm:text-6xl lg:text-7xl">
            Find Your Focus
            <br />
            <span className="bg-gradient-to-r from-violet-300 to-pink-300 bg-clip-text text-transparent">
              in Ambiance
            </span>
          </h1>
          <p className="mb-8 text-lg text-white/90 sm:text-xl">
            Join virtual rooms with ambient backgrounds and music. Co-work with others in 30-minute focused sessions.
          </p>

          {/* Session Status */}
          {sessionData && (
            <div className="mb-8 inline-flex items-center gap-4 rounded-2xl bg-white/10 px-6 py-4 backdrop-blur-md">
              {sessionData.isActive ? (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500">
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-white/80">Session Active!</p>
                    <div className='flex items-end gap-2'>
                      <p className="text-lg font-semibold text-white">Ends in{' '}
                    </p>
                      {sessionData.endTime && (
                        <Countdown
                          targetTime={new Date(sessionData.endTime)}
                          onExpire={handleSessionExpire}
                        />
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-white/80">Next session in</p>
                    <p className="text-lg font-semibold text-white">
                      <Countdown targetTime={sessionData.nextSessionTime} onExpire={fetchData} />
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4">
            {user ? (
              <Link
                href={sessionData?.isActive ? `/rooms/${heroRoom?._id}` : '#'}
                className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-violet-600 shadow-xl hover:bg-gray-100 transition-all hover:scale-105"
              >
                {sessionData?.isActive ? 'Enter Workspace' : 'Sessions Closed'}
                <ArrowRight className="h-5 w-5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-violet-600 shadow-xl hover:bg-gray-100 transition-all hover:scale-105"
                >
                  Get Started Free
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white px-8 py-4 text-lg font-semibold text-white hover:bg-white/10 transition-all"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-gray-100 bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="mb-2 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600">
                  <Users className="h-7 w-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold text-gray-900">2,500+</p>
              <p className="text-gray-600">Active Users</p>
            </div>
            <div className="text-center">
              <div className="mb-2 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600">
                  <HeadphonesIcon className="h-7 w-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold text-gray-900">21</p>
              <p className="text-gray-600">Ambient Rooms</p>
            </div>
            <div className="text-center">
              <div className="mb-2 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600">
                  <Flame className="h-7 w-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold text-gray-900">10K+</p>
              <p className="text-gray-600">Sessions Completed</p>
            </div>
            <div className="text-center">
              <div className="mb-2 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600">
                  <Coffee className="h-7 w-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold text-gray-900">50K+</p>
              <p className="text-gray-600">Focus Hours</p>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms Section - Modern Creative Layout */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-4xl font-bold text-gray-900">
              Choose Your
              <span className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                {' '}Ambiance
              </span>
            </h2>
            <p className="text-lg text-gray-600">
              From cozy cafes to nature scenes, find the perfect backdrop for your focus
            </p>
          </div>

          {/* Category Filter - Modern Pills */}
          <div className="mb-12 flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`group relative overflow-hidden rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25 scale-105'
                    : 'bg-white text-gray-600 shadow-md ring-1 ring-gray-200 hover:shadow-lg hover:ring-violet-300 hover:scale-105'
                }`}
              >
                <span className="relative z-10 flex items-center gap-2">
                  {category === 'all' && <Sparkles className="h-4 w-4" />}
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <PageLoader />
            </div>
          ) : (
            <>
              {/* Hero Room - Featured Card */}
              {heroRoom && (
                <Link href={sessionData?.isActive ? `/rooms/${heroRoom._id}` : '#'} key={heroRoom._id} className="block mb-12">
                  <div className="group relative overflow-hidden rounded-3xl shadow-2xl">
                    {/* Image */}
                    <div className="relative h-[400px] overflow-hidden">
                      <img
                        src={heroRoom.thumbnail}
                        alt={heroRoom.name}
                        className="h-full w-full object-cover"
                      />
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                      {/* Floating Tags */}
                      <div className="absolute top-6 left-6 flex flex-wrap gap-2">
                        <span className="rounded-full bg-violet-500 px-4 py-1.5 text-sm font-medium text-white shadow-lg">
                          Featured
                        </span>
                        <span className="rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 text-sm font-medium text-white shadow-lg">
                          {heroRoom.category}
                        </span>
                      </div>

                      {/* Active Users Badge */}
                      <div className="absolute top-6 right-6 flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 shadow-lg">
                        <div className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-sm font-medium text-white">
                          {heroRoom.activeUsers} focusing now
                        </span>
                      </div>

                      {/* Content */}
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                        <h2 className="mb-3 text-4xl font-bold text-white">{heroRoom.name}</h2>
                        <p className="mb-6 text-lg text-gray-200">{heroRoom.description}</p>
                        <button
                          disabled={!sessionData?.isActive}
                          className={`inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-lg font-semibold transition-all ${
                            sessionData?.isActive
                              ? 'bg-white text-gray-900 hover:bg-gray-100 hover:scale-105 shadow-xl'
                              : 'bg-white/20 text-white cursor-not-allowed'
                          }`}
                        >
                          {sessionData?.isActive ? 'Enter Room' : 'Session Closed'}
                          <ArrowRight className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              )}

              {/* Modern Flip Card Grid */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {otherRooms.map((room, index) => (
                  <div key={room._id} className="flip-card perspective-1000 h-80">
                    <div className="flip-card-inner relative h-full w-full transition-transform duration-700 preserve-3d">
                      {/* Front of Card */}
                      <Link
                        href={sessionData?.isActive ? `/rooms/${room._id}` : '#'}
                        className="absolute inset-0 backface-hidden"
                      >
                        <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-lg transition-shadow duration-300">
                          {/* Image */}
                          <div className="relative aspect-[4/3] h-full overflow-hidden">
                            <img
                              src={room.thumbnail}
                              alt={room.name}
                              className="h-full w-full object-cover"
                            />

                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                            {/* Category Badge */}
                            <div className="absolute top-3 left-3">
                              <span className="rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white">
                                {room.category}
                              </span>
                            </div>

                            {/* Active Users */}
                            <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-2.5 py-1">
                              <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                              <span className="text-xs font-medium text-white">{room.activeUsers}</span>
                            </div>

                            {/* Content */}
                            <div className="absolute bottom-0 left-0 right-0 p-4">
                              <h3 className="mb-1 text-lg font-bold text-white">{room.name}</h3>
                              <div className="flex items-center gap-2">
                                {sessionData?.isActive ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-900">
                                    Join Room
                                    <ArrowRight className="h-3 w-3" />
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white">
                                    Closed
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>

                      {/* Back of Card (reveals on hover) */}
                      <div className="absolute inset-0 h-full w-full rotate-y-180 backface-hidden rounded-2xl shadow-xl overflow-hidden">
                        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-violet-600 to-purple-700 p-5 rounded-2xl">
                          <div>
                            <div className="mb-4">
                              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-white">
                                {room.category}
                              </span>
                            </div>
                            <h3 className="mb-2 text-xl font-bold text-white">{room.name}</h3>
                            <p className="mb-4 text-sm text-white/80 line-clamp-3">{room.description}</p>

                            {/* Details */}
                            <div className="space-y-2 text-sm text-white/70">
                              <div className="flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                <span>{room.activeUsers} people focusing</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <HeadphonesIcon className="h-4 w-4" />
                                <span>Ambient music</span>
                              </div>
                            </div>
                          </div>

                          {/* Action Button */}
                          <Link
                            href={sessionData?.isActive ? `/rooms/${room._id}` : '#'}
                            className={`w-full rounded-xl py-3 text-center text-sm font-semibold transition-all ${
                              sessionData?.isActive
                                ? 'bg-white text-violet-700 hover:bg-gray-100 shadow-lg'
                                : 'bg-white/20 text-white cursor-not-allowed'
                            }`}
                          >
                            {sessionData?.isActive ? 'Enter Room' : 'Session Closed'}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {rooms.length === 0 && (
                <div className="py-20 text-center">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                    <Coffee className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">No rooms found</h3>
                  <p className="mt-2 text-gray-600">Try selecting a different category</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-gray-100 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">Why Choose Chilldi?</h2>
            <p className="text-lg text-gray-600">Everything you need for productive co-working sessions</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="group rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-8 shadow-lg ring-1 ring-violet-100 transition-all hover:shadow-xl hover:-translate-y-1">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 group-hover:scale-110 transition-transform">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">30-Min Sessions</h3>
              <p className="text-gray-600">Focused sessions with scheduled breaks to maintain productivity</p>
            </div>
            <div className="group rounded-2xl bg-gradient-to-br from-pink-50 to-rose-50 p-8 shadow-lg ring-1 ring-pink-100 transition-all hover:shadow-xl hover:-translate-y-1">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 group-hover:scale-110 transition-transform">
                <Users className="h-6 w-6 text-white" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Co-Working Community</h3>
              <p className="text-gray-600">Connect with others working towards their goals in real-time</p>
            </div>
            <div className="group rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-8 shadow-lg ring-1 ring-emerald-100 transition-all hover:shadow-xl hover:-translate-y-1">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 group-hover:scale-110 transition-transform">
                <HeadphonesIcon className="h-6 w-6 text-white" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Ambient Environments</h3>
              <p className="text-gray-600">Curated rooms with beautiful backgrounds and soothing music</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand Section - Spans 2 columns */}
            <div className="sm:col-span-2 lg:col-span-2">
              <Link href="/" className="mb-4 inline-flex items-center gap-2">
                <img src="/logo/chilldi-logo.png" alt="Chilldi" className="h-16 w-16 rounded-lg object-cover" />
                <span className="text-xs text-gray-900 mt-2 italic text-blue-700">Developed by Hoang Dung</span>
              </Link>
              <p className="mb-4 max-w-sm text-sm text-gray-600">
                Your peaceful workspace for focused co-working sessions. Find your focus in ambiance with our curated virtual rooms.
              </p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>2,500+ Users</span>
                <span>•</span>
                <span>21 Rooms</span>
                <span>•</span>
                <span>10K+ Sessions</span>
              </div>
            </div>
            <div>
              <h4 className="mb-4 font-semibold text-gray-900">Product</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link href="/" className="hover:text-violet-600 transition-colors">Rooms</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Features</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Pricing</Link></li>
              </ul>
            </div>
            {/* <div>
              <h4 className="mb-4 font-semibold text-gray-900">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link href="#" className="hover:text-violet-600 transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Contact</Link></li>
              </ul>
            </div> */}
            <div>
              <h4 className="mb-4 font-semibold text-gray-900">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link href="#" className="hover:text-violet-600 transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Contact</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Privacy</Link></li>
                <li><Link href="#" className="hover:text-violet-600 transition-colors">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-gray-100 pt-8 text-center text-sm text-gray-500">
            <p>© 2026 Chilldi. All rights reserved. Made with ❤️ for productive minds.</p>
          </div>
        </div>
      </footer>
    </div>
    </>
  )
}
