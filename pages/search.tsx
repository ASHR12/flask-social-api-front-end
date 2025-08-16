import { useRouter } from 'next/router'
import useSWR from 'swr'
import Link from 'next/link'
import { api } from '../lib/api'

export default function SearchPage() {
  const router = useRouter()
  const q = String(router.query.q || '')

  const { data, error } = useSWR(
    () => (q ? ['/api/users/search', q] : null),
    () => api.searchUsers(q)
  )

  if (!q) return <p>Enter a search query in the navbar.</p>
  if (!data && !error) return <p>Searching…</p>
  if (error) return <p className='text-red-600'>Search failed</p>

  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>Results for "{q}"</h1>
      <div className='grid gap-3'>
        {data.users.map((u: any) => (
          <Link
            key={u.id}
            href={`/users/${u.id}`}
            className='bg-white border rounded p-4 flex items-center justify-between'
          >
            <div>
              <div className='font-medium'>@{u.username}</div>
              <div className='text-sm text-gray-600'>{u.bio}</div>
            </div>
            <div className='text-sm text-gray-600'>
              Followers {u.followers_count} • Posts {u.posts_count}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
