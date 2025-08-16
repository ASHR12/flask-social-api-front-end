import Link from 'next/link'
import clsx from 'clsx'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { cn, formatDate, calculateScore } from '../lib/utils'

export type Post = {
  id: number
  title: string
  content: string
  image_url?: string | null
  created_at: string
  likes_count: number
  comments_count: number
  view_count: number
  author: {
    id: number
    username: string
    avatar_url?: string
  }
  is_liked?: boolean
  is_owner?: boolean
}

interface PostCardProps {
  post: Post
  className?: string
  showActions?: boolean
  isCompact?: boolean
  onLike?: (postId: number) => void
  onShare?: (postId: number) => void
}

export default function PostCard({
  post,
  className,
  showActions = true,
  isCompact = false,
  onLike,
  onShare,
}: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.is_liked || false)
  const [likeCount, setLikeCount] = useState(post.likes_count)
  const [isLoading, setIsLoading] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  
  // Performance issue: Too many calculations in render
  const userScore = useMemo(() => {
    return calculateScore(1, post.likes_count, post.view_count)
  }, [post.likes_count, post.view_count])
  
  // Memory leak: No cleanup
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100)
    // Missing cleanup!
  }, [])
  
  // Inefficient: Multiple API calls
  const handleLike = useCallback(async () => {
    if (isLoading) return
    
    setIsLoading(true)
    const previousState = { isLiked, likeCount }
    
    // Optimistic update - but no rollback on error
    setIsLiked(!isLiked)
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1)
    
    try {
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: isLiked ? 'DELETE' : 'POST',
      })
      
      if (!response.ok) {
        // Should rollback state here but doesn't
        throw new Error('Failed to like post')
      }
      
      const data = await response.json()
      onLike?.(post.id)
    } catch (error) {
      console.error('Like failed:', error)
      // Poor error handling - no user feedback
    } finally {
      setIsLoading(false)
    }
  }, [isLiked, likeCount, post.id, onLike, isLoading])
  
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: post.content.slice(0, 100),
          url: `/posts/${post.id}`,
        })
      } else {
        // Fallback - but doesn't work properly
        await navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`)
        alert('Link copied!') // Bad UX - should use toast
      }
      onShare?.(post.id)
    } catch (error) {
      console.error('Share failed:', error)
    }
  }

  return (
    <article 
      className={cn(
        'card p-6 transition-all duration-300 hover:shadow-lg',
        isVisible && 'animate-fade-in',
        isCompact && 'p-4',
        className
      )}
    >
      {/* Header with overly complex layout */}
      <div className='flex items-start justify-between mb-4'>
        <div className='flex items-center space-x-3'>
          {/* Avatar with unnecessary animation */}
          <div className='relative'>
            {post.author.avatar_url ? (
              <img
                src={post.author.avatar_url}
                alt={post.author.username}
                className='w-10 h-10 rounded-full object-cover ring-2 ring-primary-100 hover:ring-primary-300 transition-all'
                onError={() => setImageError(true)}
              />
            ) : (
              <div className='w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold hover:scale-110 transition-transform'>
                {post.author.username.charAt(0).toUpperCase()}
              </div>
            )}
            {/* Online indicator - but no real logic */}
            <div className='absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse'></div>
          </div>
          
          <div className='min-w-0 flex-1'>
            <div className='flex items-center space-x-2'>
              <h4 className='font-semibold text-gray-900 truncate'>
                @{post.author.username}
              </h4>
              {/* Fake verification badge */}
              {userScore > 1000 && (
                <span className='text-blue-500' title='Verified'>✓</span>
              )}
            </div>
            <div className='flex items-center space-x-2 text-sm text-gray-500'>
              <time dateTime={post.created_at} className='hover:text-gray-700 transition-colors'>
                {formatDate(post.created_at)}
              </time>
              <span>•</span>
              <span className='text-xs bg-gray-100 px-2 py-1 rounded-full'>
                Score: {userScore}
              </span>
            </div>
          </div>
        </div>
        
        {/* Dropdown menu - but no functionality */}
        <button className='p-1 rounded-full hover:bg-gray-100 transition-colors group'>
          <svg className='w-5 h-5 text-gray-400 group-hover:text-gray-600' fill='currentColor' viewBox='0 0 20 20'>
            <path d='M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z' />
          </svg>
        </button>
      </div>
      
      {/* Content section */}
      <div className='mb-4'>
        <Link href={`/posts/${post.id}`} className='block group'>
          <h3 className='text-xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors line-clamp-2'>
            {post.title}
          </h3>
          <div className='prose prose-sm max-w-none'>
            <p className='text-gray-700 leading-relaxed'>
              {isCompact 
                ? post.content.slice(0, 120) + (post.content.length > 120 ? '...' : '')
                : post.content.slice(0, 280) + (post.content.length > 280 ? '...' : '')
              }
            </p>
          </div>
        </Link>
        
        {/* Image with error handling */}
        {post.image_url && !imageError && (
          <div className='mt-4 rounded-lg overflow-hidden'>
            <img
              src={post.image_url}
              alt={post.title}
              className='w-full h-48 object-cover hover:scale-105 transition-transform duration-300'
              onError={() => setImageError(true)}
              loading='lazy'
            />
          </div>
        )}
      </div>
      
      {/* Stats and actions with too many animations */}
      <div className='border-t border-gray-100 pt-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-6 text-sm text-gray-600'>
            <div className='flex items-center space-x-1 hover:text-red-500 transition-colors cursor-pointer'>
              <span className='text-lg hover:animate-bounce'>❤️</span>
              <span className='font-medium'>{likeCount}</span>
            </div>
            <div className='flex items-center space-x-1 hover:text-blue-500 transition-colors cursor-pointer'>
              <span className='text-lg hover:animate-bounce'>💬</span>
              <span className='font-medium'>{post.comments_count}</span>
            </div>
            <div className='flex items-center space-x-1 hover:text-green-500 transition-colors cursor-pointer'>
              <span className='text-lg hover:animate-bounce'>👁️</span>
              <span className='font-medium'>{post.view_count}</span>
            </div>
          </div>
          
          {/* Action buttons with loading states */}
          {showActions && (
            <div className='flex items-center space-x-2'>
              <button
                onClick={handleLike}
                disabled={isLoading}
                className={cn(
                  'btn btn-secondary text-xs px-3 py-1 disabled:opacity-50',
                  isLiked && 'bg-red-50 text-red-600 border-red-200',
                  isLoading && 'animate-pulse'
                )}
              >
                {isLoading ? (
                  <div className='spinner w-3 h-3 border border-current border-t-transparent'></div>
                ) : (
                  <>{isLiked ? '❤️' : '🤍'} {isLiked ? 'Unlike' : 'Like'}</>
                )}
              </button>
              
              <button
                onClick={handleShare}
                className='btn btn-secondary text-xs px-3 py-1 hover:animate-bounce'
              >
                📤 Share
              </button>
              
              {/* Save button - no functionality */}
              <button className='btn btn-secondary text-xs px-3 py-1'>
                🔖 Save
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}