import { ImgHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg'
}

const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, size = 'md', alt, src, ...props }, ref) => {
    return (
      <img
        ref={ref}
        alt={alt || ''}
        src={src || ''}
        className={cn(
          'rounded-full object-cover',
          {
            'h-8 w-8': size === 'sm',
            'h-12 w-12': size === 'md',
            'h-16 w-16': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)

Avatar.displayName = 'Avatar'

export default Avatar
