import { useRouter } from 'next/router'
import useSWR from 'swr'
import { api } from '../../lib/api'
import PostCard, { Post } from '../../components/PostCard'

export default function PostsPage() {
  const router = useRouter()
  const page = Number(router.query.page || 1)
  const sort_by = (router.query.sort_by as string) || 'timestamp'
  const order = (router.query.order as string) || 'desc'

  const { data, error, mutate } = useSWR(
    ['/api/posts', page, sort_by, order],
    () =>
      api.listPosts({
        page,
        per_page: 10,
        sort_by: sort_by as any,
        order: order as any,
      })
  )

  const setQuery = (params: Record<string, string | number>) => {
    const q = new URLSearchParams(router.query as any)
    Object.entries(params).forEach(([k, v]) => q.set(k, String(v)))
    router.push(`/posts?${q.toString()}`)
  }

  if (!data && !error) return <p>Loading…</p>
  if (error) return <p className='text-red-600'>Failed to load</p>

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-bold'>All Posts</h1>
        <div className='flex items-center gap-2 text-sm'>
          <label>Sort by</label>
          <select
            className='border rounded px-2 py-1'
            value={sort_by}
            onChange={(e) => setQuery({ sort_by: e.target.value, page: 1 })}
          >
            <option value='timestamp'>Time</option>
            <option value='likes'>Likes</option>
          </select>
          <select
            className='border rounded px-2 py-1'
            value={order}
            onChange={(e) => setQuery({ order: e.target.value, page: 1 })}
          >
            <option value='desc'>Desc</option>
            <option value='asc'>Asc</option>
          </select>
        </div>
      </div>
      <div className='grid gap-4'>
        {data.posts.map((p: Post) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
      <div className='flex items-center gap-3'>
        <button
          disabled={!data.pagination.has_prev}
          onClick={() => setQuery({ page: page - 1 })}
          className='px-3 py-1 rounded border disabled:opacity-50'
        >
          Prev
        </button>
        <span className='text-sm'>
          Page {data.pagination.page} / {data.pagination.pages || 1}
        </span>
        <button
          disabled={!data.pagination.has_next}
          onClick={() => setQuery({ page: page + 1 })}
          className='px-3 py-1 rounded border disabled:opacity-50'
        >
          Next
        </button>
      </div>
    </div>
  )
}
