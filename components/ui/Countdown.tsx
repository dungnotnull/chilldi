'use client'

import { useEffect, useState, useRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface CountdownProps {
  targetTime: Date
  className?: string
  onExpire?: () => void
}

export default function Countdown({ targetTime, className, onExpire }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const onExpireRef = useRef(onExpire)
  const hasExpiredRef = useRef(false)

  // Keep the callback ref updated
  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = targetTime.getTime() - new Date().getTime()
      const seconds = Math.floor(difference / 1000)
      setTimeLeft(Math.max(0, seconds))

      if (difference <= 0 && !hasExpiredRef.current) {
        hasExpiredRef.current = true
        onExpireRef.current?.()
      }
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [targetTime])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className={cn('font-mono text-white font-bold', className)}>
     {formatTime(timeLeft)}
    </div>
  )
}
