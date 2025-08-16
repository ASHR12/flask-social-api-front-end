import Link from 'next/link'
import { useState, useCallback } from 'react'
import { cn, formatDate } from '../lib/utils'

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

  // Handle like with proper error handling and rollback
  const handleLike = useCallback(async () => {
    if (isLoading) return

    setIsLoading(true)
    const previousLiked = isLiked
    const previousCount = likeCount

    // Optimistic update
    setIsLiked(!isLiked)
    setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1))

    try {
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: isLiked ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to like post')
      }

      onLike?.(post.id)
    } catch (error) {
      // Rollback on error
      setIsLiked(previousLiked)
      setLikeCount(previousCount)
      console.error('Like failed:', error)
    } finally {
      setIsLoading(false)
    }
  }, [isLiked, likeCount, post.id, onLike, isLoading])

  // Handle share with better fallback
  const handleShare = useCallback(async () => {
    const shareData = {
      title: post.title,
      text:
        post.content.slice(0, 100) + (post.content.length > 100 ? '...' : ''),
      url: `${window.location.origin}/posts/${post.id}`,
    }

    try {
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare(shareData)
      ) {
        await navigator.share(shareData)
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(shareData.url)
        // Here you would show a toast notification instead of alert
        console.log('Link copied to clipboard!')
      }
      onShare?.(post.id)
    } catch (error) {
      console.error('Share failed:', error)
    }
  }, [post.id, post.title, post.content, onShare])

  const contentPreview = isCompact
    ? post.content.slice(0, 120) + (post.content.length > 120 ? '...' : '')
    : post.content.slice(0, 280) + (post.content.length > 280 ? '...' : '')

  return (
    <article
      className={cn(
        'card p-6 transition-shadow duration-150',
        isCompact && 'p-4',
        className
      )}
    >
      {/* Header */}
      <div className='flex items-start justify-between mb-4'>
        <div className='flex items-center space-x-3 min-w-0 flex-1'>
          {/* Avatar */}
          <Link href={`/users/${post.author.id}`} className='flex-shrink-0'>
            {post.author.avatar_url && !imageError ? (
              <img
                src={post.author.avatar_url}
                alt={`${post.author.username}'s avatar`}
                className='w-10 h-10 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700'
                onError={() => setImageError(true)}
              />
            ) : (
              <div className='w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold'>
                {post.author.username.charAt(0).toUpperCase()}
              </div>
            )}
          </Link>

          <div className='min-w-0 flex-1'>
            <div className='flex items-center space-x-2'>
              <Link
                href={`/users/${post.author.id}`}
                className='font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate'
              >
                @{post.author.username}
              </Link>
            </div>
            <time
              dateTime={post.created_at}
              className='text-sm text-gray-500 dark:text-gray-400'
              title={new Date(post.created_at).toLocaleString()}
            >
              {formatDate(post.created_at)}
            </time>
          </div>
        </div>

        {/* Options menu placeholder */}
        <button
          className='p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0'
          aria-label='Post options'
        >
          <svg
            className='w-5 h-5 text-gray-400'
            fill='currentColor'
            viewBox='0 0 20 20'
          >
            <path d='M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z' />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className='mb-4'>
        <Link href={`/posts/${post.id}`} className='block group'>
          <h3 className='text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors'>
            {post.title}
          </h3>
          <div className='prose prose-sm max-w-none'>
            <p className='text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap'>
              {contentPreview}
            </p>
          </div>
        </Link>

        {/* Image */}
        {post.image_url && !imageError && (
          <div className='mt-4 rounded-lg overflow-hidden'>
            <img
              src={post.image_url}
              alt={post.title}
              className='w-full h-48 object-cover'
              onError={() => setImageError(true)}
              loading='lazy'
            />
          </div>
        )}
      </div>

      {/* Stats and actions */}
      <div className='border-t border-gray-100 dark:border-gray-700 pt-4'>
        <div className='flex items-center justify-between'>
          {/* Stats */}
          <div className='flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400'>
            <div className='flex items-center space-x-1'>
              <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
                <path
                  fillRule='evenodd'
                  d='M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z'
                  clipRule='evenodd'
                />
              </svg>
              <span className='font-medium'>{likeCount}</span>
            </div>
            <div className='flex items-center space-x-1'>
              <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
                <path
                  fillRule='evenodd'
                  d='M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z'
                  clipRule='evenodd'
                />
              </svg>
              <span className='font-medium'>{post.comments_count}</span>
            </div>
            <div className='flex items-center space-x-1'>
              <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
                <path d='M10 12a2 2 0 100-4 2 2 0 000 4z' />
                <path
                  fillRule='evenodd'
                  d='M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z'
                  clipRule='evenodd'
                />
              </svg>
              <span className='font-medium'>{post.view_count}</span>
            </div>
          </div>

          {/* Action buttons */}
          {showActions && (
            <div className='flex items-center space-x-2'>
              <button
                onClick={handleLike}
                disabled={isLoading}
                className={cn(
                  'btn text-xs px-3 py-1.5 flex items-center space-x-1',
                  isLiked
                    ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                    : 'btn-secondary'
                )}
                aria-label={isLiked ? 'Unlike post' : 'Like post'}
              >
                {isLoading ? (
                  <div className='spinner w-3 h-3'></div>
                ) : (
                  <>
                    <svg
                      className={cn(
                        'w-4 h-4',
                        isLiked ? 'fill-current' : 'stroke-current fill-none'
                      )}
                      viewBox='0 0 20 20'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={isLiked ? 0 : 1.5}
                        d='M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z'
                      />
                    </svg>
                    <span className='hidden sm:inline'>
                      {isLiked ? 'Unlike' : 'Like'}
                    </span>
                  </>
                )}
              </button>

              <button
                onClick={handleShare}
                className='btn btn-secondary text-xs px-3 py-1.5 flex items-center space-x-1'
                aria-label='Share post'
              >
                <svg
                  className='w-4 h-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={1.5}
                    d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
                  />
                </svg>
                <span className='hidden sm:inline'>Share</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
