import Link from 'next/link'
import useSWR from 'swr'
import { api } from '../lib/api'
import { useEffect } from 'react'
import { useAuthStore } from '../lib/auth'
import PostCard, { Post } from '../components/PostCard'

export default function HomePage() {
  const { hydrate, user } = useAuthStore()
  useEffect(() => {
    hydrate()
  }, [hydrate])

  const { data: feedData, error: feedError } = useSWR(
    user ? ['/api/posts/feed', 'feed'] : null,
    () => api.feed({ page: 1, per_page: 10 })
  )
  const { data: postsData, error: postsError } = useSWR(
    !user ? ['/api/posts', 'list'] : null,
    () => api.listPosts({ page: 1, per_page: 10 })
  )

  return (
    <div className='space-y-6'>
      <div className='flex items-end justify-between'>
        <h1 className='text-2xl font-bold'>
          {user ? 'Your Feed' : 'Latest Posts'}
        </h1>
        {user && (
          <Link href='/create' className='text-sm text-blue-600'>
            Create Post
          </Link>
        )}
      </div>

      {user && !feedData && !feedError && <p>Loading feed…</p>}
      {!user && !postsData && !postsError && <p>Loading posts…</p>}

      {user && feedError && <p className='text-red-600'>Failed to load feed</p>}
      {!user && postsError && (
        <p className='text-red-600'>Failed to load posts</p>
      )}

      <div className='grid gap-4'>
        {user &&
          feedData?.posts?.map((p: Post) => <PostCard key={p.id} post={p} />)}
        {!user &&
          postsData?.posts?.map((p: Post) => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  )
}
