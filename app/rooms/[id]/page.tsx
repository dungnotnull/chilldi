'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Avatar from '@/components/ui/Avatar'
import Countdown from '@/components/ui/Countdown'
import { authenticatedFetch } from '@/lib/auth/client'
import type { Room, User, CommentWithUser } from '@/types'
import { Volume2, VolumeX, Users, MessageSquare, X, ChevronDown } from 'lucide-react'

export default function RoomPage() {
  const params = useParams()
  const router = useRouter()
  const heartbeatInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const commentsInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const activeUsersInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const audioRef = useRef<HTMLIFrameElement>(null)

  const [room, setRoom] = useState<Room | null>(null)
  const [activeUsers, setActiveUsers] = useState<User[]>([])
  const [comments, setComments] = useState<CommentWithUser[]>([])
  const [message, setMessage] = useState('')
  const [isActive, setIsActive] = useState(false)
  const [endTime, setEndTime] = useState<Date | null>(null)
  const [rateLimit, setRateLimit] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [audioMuted, setAudioMuted] = useState(true)
  const [showUI, setShowUI] = useState(true)
  const [showUsers, setShowUsers] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [audioKey, setAudioKey] = useState(0)

  useEffect(() => {
    fetchData()

    return () => {
      cleanup()
    }
  }, [])

  useEffect(() => {
    if (isActive && room) {
      joinRoom()
      startHeartbeat()
      startPolling()
    }
  }, [isActive, room])

  // Auto-hide UI after 5 seconds of inactivity
  useEffect(() => {
    const handleMouseMove = () => {
      setShowUI(true)
      if (hideTimeout.current) {
        clearTimeout(hideTimeout.current)
      }
      hideTimeout.current = setTimeout(() => {
        setShowUI(false)
        // Keep panels visible if they're open
        if (showUsers || showComments) return
      }, 5000)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('click', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('click', handleMouseMove)
      if (hideTimeout.current) {
        clearTimeout(hideTimeout.current)
      }
    }
  }, [showUsers, showComments])

  function cleanup() {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current)
    }
    if (commentsInterval.current) {
      clearInterval(commentsInterval.current)
    }
    if (activeUsersInterval.current) {
      clearInterval(activeUsersInterval.current)
    }
    leaveRoom()
  }

  async function fetchData() {
    try {
      const response = await authenticatedFetch(`/api/rooms/${params.id}`)
      const data = await response.json()

      if (data.success) {
        setRoom(data.data.room)
        setActiveUsers(data.data.activeUsers)
        setIsActive(data.data.isActive)

        if (data.data.isActive) {
          const sessionResponse = await fetch('/api/sessions/current')
          const sessionData = await sessionResponse.json()
          if (sessionData.success && sessionData.data.session) {
            setEndTime(new Date(sessionData.data.session.endTime))
          }
        }
      } else if (data.error === 'Not authenticated') {
        router.push('/login')
      }
    } catch (error) {
      console.error('Error fetching room:', error)
    } finally {
      setLoading(false)
    }
  }

  async function joinRoom() {
    try {
      await authenticatedFetch(`/api/rooms/${params.id}/join`, { method: 'POST' })
      fetchActiveUsers()
    } catch (error) {
      console.error('Error joining room:', error)
    }
  }

  async function leaveRoom() {
    try {
      await authenticatedFetch(`/api/rooms/${params.id}/leave`, { method: 'POST' })
    } catch (error) {
      console.error('Error leaving room:', error)
    }
  }

  function startHeartbeat() {
    heartbeatInterval.current = setInterval(async () => {
      try {
        const response = await authenticatedFetch(`/api/rooms/${params.id}/heartbeat`, {
          method: 'POST',
        })
        const data = await response.json()

        if (!data.success && data.error === 'No active session') {
          handleSessionEnd()
        }
      } catch (error) {
        console.error('Heartbeat error:', error)
      }
    }, 2 * 60 * 1000)
  }

  function startPolling() {
    commentsInterval.current = setInterval(fetchComments, 15 * 1000)
    fetchActiveUsers()
    activeUsersInterval.current = setInterval(fetchActiveUsers, 10 * 1000)
  }

  async function fetchComments() {
    try {
      const response = await authenticatedFetch(`/api/rooms/${params.id}/comments`)
      const data = await response.json()

      if (data.success) {
        setComments(data.data.comments)
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  async function fetchActiveUsers() {
    try {
      const response = await authenticatedFetch(`/api/rooms/${params.id}`)
      const data = await response.json()

      if (data.success && data.data.activeUsers) {
        setActiveUsers(data.data.activeUsers)
      }
    } catch (error) {
      console.error('Error fetching active users:', error)
    }
  }

  async function postComment(e: React.FormEvent) {
    e.preventDefault()

    if (!message.trim()) return

    try {
      const response = await authenticatedFetch(`/api/rooms/${params.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ message }),
      })

      const data = await response.json()

      if (data.success) {
        setMessage('')
        fetchComments()
      } else if (response.status === 429) {
        const match = data.error.match(/wait (\d+) seconds/)
        if (match) {
          setRateLimit(parseInt(match[1]))
          setTimeout(() => setRateLimit(null), parseInt(match[1]) * 1000)
        }
      }
    } catch (error) {
      console.error('Error posting comment:', error)
    }
  }

  function handleSessionEnd() {
    cleanup()
    router.push('/')
  }

  function toggleAudio() {
    setAudioMuted(!audioMuted)
    setAudioKey(prev => prev + 1) // Force iframe reload
  }

  function toggleUsers() {
    setShowUsers(!showUsers)
    setShowComments(false)
  }

  function toggleComments() {
    setShowComments(!showComments)
    setShowUsers(false)
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
          <p className="text-white">Loading room...</p>
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <p className="text-white">Room not found</p>
      </div>
    )
  }

  // Pre-build video URLs to avoid template literal complexity
  const videoUrl = `https://www.youtube.com/embed/${room.videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${room.videoId}&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&playsinline=1`
  const audioUrl = `https://www.youtube.com/embed/${room.audioId}?autoplay=1&mute=${audioMuted ? 1 : 0}&controls=0&loop=1&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0`

  return (
    <div className="relative h-screen overflow-hidden bg-black">
      {/* Enhanced Brightness Video Background */}
      <iframe
        className="absolute inset-0 h-full w-full room-video-background"
        src={videoUrl}
        allow="autoplay; encrypted-media; fullscreen"
        allowFullScreen
      />

      {/* Subtle overlay */}
      <div className="pointer-events-none absolute inset-0 bg-black/10" />

      {/* Audio Player - Hidden iframe for background music */}
      <iframe
        key={audioKey}
        ref={audioRef}
        className="absolute -z-10 h-0 w-0"
        src={audioUrl}
        allow="autoplay; encrypted-media; fullscreen"
      />

      {/* Top Control Bar - Auto hides */}
      <div
        className={`absolute top-0 left-0 right-0 z-20 transition-opacity duration-300 ${
          showUI ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 text-white hover:text-white/80 transition-colors"
            >
              <img src="/logo/chilldi-logo.png" alt="Chilldi" className="h-8 w-8 rounded-lg" />
              <span className="font-semibold">{room.name}</span>
            </button>
            <span className="hidden sm:inline text-white/60">•</span>
            <span className="hidden sm:inline text-sm text-white/80">{room.category}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-white transition-all ${
                audioMuted
                  ? 'bg-white/10 hover:bg-white/20'
                  : 'bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 shadow-lg shadow-violet-500/30'
              }`}
              title={audioMuted ? 'Click to enable background music' : 'Click to mute music'}
            >
              {audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="hidden sm:inline text-xs font-medium">
                {audioMuted ? 'Music Off' : 'Playing'}
              </span>
            </button>

            {/* Users Toggle */}
            <button
              onClick={toggleUsers}
              className={`relative flex items-center gap-2 rounded-full px-3 py-2 text-white transition-all ${
                showUsers ? 'bg-white/20' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <Users className="h-4 w-4" />
              <span className="text-xs font-medium">{activeUsers.length}</span>
            </button>

            {/* Comments Toggle */}
            <button
              onClick={toggleComments}
              className={`relative flex items-center gap-2 rounded-full px-3 py-2 text-white transition-all ${
                showComments ? 'bg-white/20' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span className="text-xs font-medium">{comments.length}</span>
            </button>

            {/* Session Timer */}
            {endTime && (
              <div className="hidden sm:block rounded-full bg-white/10 px-3 py-2">
                <p className="text-xs text-white/80">Session ends:</p>
                <Countdown targetTime={endTime} onExpire={handleSessionEnd} className="text-sm font-mono font-medium text-white" />
              </div>
            )}

            {/* Leave Button */}
            <button
              onClick={handleSessionEnd}
              className="rounded-full bg-red-500/80 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 transition-all"
            >
              Leave
            </button>
          </div>
        </div>
      </div>

      {/* Users Panel - Slide in from left */}
      <div
        className={`absolute left-0 top-0 bottom-0 z-30 w-80 transform overflow-hidden bg-black/80 backdrop-blur-md transition-transform duration-300 ${
          showUsers ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <h2 className="font-semibold text-white">Active Users ({activeUsers.length})</h2>
            <button
              onClick={() => setShowUsers(false)}
              className="rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {activeUsers.map((user) => (
              <div key={user._id} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                <Avatar src={user.avatar} alt={user.username} size="sm" />
                <div>
                  <p className="text-sm font-medium text-white">{user.username}</p>
                  <p className="text-xs text-white/60">{user.career}, {user.age}</p>
                </div>
              </div>
            ))}
            {activeUsers.length === 0 && (
              <p className="text-center text-white/40">No active users yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Comments Panel - Slide in from right */}
      <div
        className={`absolute right-0 top-0 bottom-0 z-30 w-96 transform overflow-hidden bg-black/80 backdrop-blur-md transition-transform duration-300 ${
          showComments ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <h2 className="font-semibold text-white">Comments ({comments.length})</h2>
            <button
              onClick={() => setShowComments(false)}
              className="rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Comments Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {comments.map((comment) => (
              <div key={comment._id} className="rounded-xl bg-white/5 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Avatar src={comment.user.avatar} alt={comment.user.username} size="sm" />
                  <span className="text-xs font-medium text-white">{comment.user.username}</span>
                  <span className="text-xs text-white/40">
                    {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm text-white/90">{comment.message}</p>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-center text-white/40">No comments yet</p>
            )}
          </div>

          {/* Comment Input */}
          <div className="border-t border-white/10 p-4">
            <form onSubmit={postComment} className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your thoughts..."
                disabled={!isActive || !!rateLimit}
                maxLength={280}
                className="flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-white/40 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/20 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!isActive || !message.trim() || !!rateLimit}
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50"
              >
                {rateLimit ? `${rateLimit}s` : 'Send'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom hint - auto hides */}
      {showUI && !showUsers && !showComments && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center space-y-2">
          <p className="text-xs text-white/40">Move your cursor to see controls</p>
          {audioMuted && (
            <button
              onClick={toggleAudio}
              className="animate-bounce inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg hover:shadow-xl transition-all"
            >
              <Volume2 className="h-4 w-4" />
              Enable Ambient Music
            </button>
          )}
        </div>
      )}
    </div>
  )
}
