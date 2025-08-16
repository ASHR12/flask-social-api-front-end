import Link from 'next/link'
import useSWR from 'swr'
import { api } from '../lib/api'
import { useEffect } from 'react'
import { useAuthStore } from '../lib/auth'
import PostCard, { Post } from '../components/PostCard'

// Loading skeleton component
function PostSkeleton() {
  return (
    <div className='card p-6 animate-pulse'>
      <div className='flex items-start space-x-3 mb-4'>
        <div className='w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full'></div>
        <div className='flex-1'>
          <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2'></div>
          <div className='h-3 bg-gray-200 dark:bg-gray-700 rounded w-16'></div>
        </div>
      </div>
      <div className='space-y-3'>
        <div className='h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4'></div>
        <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded w-full'></div>
        <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3'></div>
      </div>
      <div className='mt-4 pt-4 border-t border-gray-100 dark:border-gray-700'>
        <div className='flex justify-between items-center'>
          <div className='flex space-x-6'>
            <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded w-12'></div>
            <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded w-12'></div>
            <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded w-12'></div>
          </div>
          <div className='flex space-x-2'>
            <div className='h-8 bg-gray-200 dark:bg-gray-700 rounded w-16'></div>
            <div className='h-8 bg-gray-200 dark:bg-gray-700 rounded w-16'></div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Error state component
function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className='text-center py-12'>
      <div className='mb-4'>
        <svg className='w-16 h-16 text-gray-400 mx-auto' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1} d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z' />
        </svg>
      </div>
      <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
        Something went wrong
      </h3>
      <p className='text-gray-600 dark:text-gray-400 mb-4'>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className='btn btn-primary'>
          Try Again
        </button>
      )}
    </div>
  )
}

// Empty state component
function EmptyState({ user }: { user: any }) {
  return (
    <div className='text-center py-12'>
      <div className='mb-4'>
        <svg className='w-16 h-16 text-gray-400 mx-auto' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1} d='M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z' />
        </svg>
      </div>
      <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
        {user ? 'Your feed is empty' : 'No posts yet'}
      </h3>
      <p className='text-gray-600 dark:text-gray-400 mb-4'>
        {user 
          ? 'Follow some users or create your first post to see content here.'
          : 'Be the first to share something with the community!'
        }
      </p>
      {user && (
        <Link href='/create' className='btn btn-primary'>
          Create Your First Post
        </Link>
      )}
    </div>
  )
}

export default function HomePage() {
  const { hydrate, user } = useAuthStore()
  
  useEffect(() => {
    hydrate()
  }, [hydrate])

  const { data: feedData, error: feedError, mutate: mutateFeed } = useSWR(
    user ? ['/api/posts/feed', 'feed'] : null,
    () => api.feed({ page: 1, per_page: 10 }),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  )
  
  const { data: postsData, error: postsError, mutate: mutatePosts } = useSWR(
    !user ? ['/api/posts', 'list'] : null,
    () => api.listPosts({ page: 1, per_page: 10 }),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  )

  const isLoading = user ? (!feedData && !feedError) : (!postsData && !postsError)
  const error = user ? feedError : postsError
  const data = user ? feedData : postsData
  const posts = data?.posts || []

  const handleRetry = () => {
    if (user) {
      mutateFeed()
    } else {
      mutatePosts()
    }
  }

  return (
    <div className='space-y-6 animate-fade-in'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            {user ? 'Your Feed' : 'Latest Posts'}
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            {user 
              ? 'Discover what your network is sharing'
              : 'Explore posts from our community'
            }
          </p>
        </div>
        {user && (
          <Link href='/create' className='btn btn-primary'>
            <svg className='w-4 h-4 mr-2' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 4v16m8-8H4' />
            </svg>
            New Post
          </Link>
        )}
      </div>

      {/* Content */}
      {isLoading && (
        <div className='space-y-6'>
          {Array.from({ length: 3 }).map((_, i) => (
            <PostSkeleton key={i} />
          ))}
        </div>
      )}

      {error && (
        <ErrorState 
          message={user ? 'Failed to load your feed' : 'Failed to load posts'} 
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && posts.length === 0 && (
        <EmptyState user={user} />
      )}

      {!isLoading && !error && posts.length > 0 && (
        <div className='space-y-6'>
          {posts.map((post: Post) => (
            <PostCard 
              key={post.id} 
              post={post}
              onLike={() => {
                // Optimistically update the cache
                if (user) {
                  mutateFeed()
                } else {
                  mutatePosts()
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
