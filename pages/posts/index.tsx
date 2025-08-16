import { useRouter } from 'next/router'
import useSWR from 'swr'
import { api } from '../../lib/api'
import PostCard, { Post } from '../../components/PostCard'

export default function PostsPage() {
  const router = useRouter()
  const page = Number(router.query.page || 1)

  const { data, error } = useSWR(['/api/posts', page], () =>
    api.listPosts({ page, per_page: 10 })
  )

  if (!data && !error) return <p>Loading…</p>
  if (error) return <p className='text-red-600'>Failed to load</p>

  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>All Posts</h1>
      <div className='grid gap-4'>
        {data.posts.map((p: Post) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
      <div className='flex items-center gap-3'>
        <button
          disabled={!data.pagination.has_prev}
          onClick={() => router.push(`/posts?page=${page - 1}`)}
          className='px-3 py-1 rounded border disabled:opacity-50'
        >
          Prev
        </button>
        <span className='text-sm'>
          Page {data.pagination.page} / {data.pagination.pages || 1}
        </span>
        <button
          disabled={!data.pagination.has_next}
          onClick={() => router.push(`/posts?page=${page + 1}`)}
          className='px-3 py-1 rounded border disabled:opacity-50'
        >
          Next
        </button>
      </div>
    </div>
  )
}
