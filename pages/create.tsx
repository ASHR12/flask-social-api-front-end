import { useEffect, useState, FormEvent } from 'react'
import { useRouter } from 'next/router'
import Protected from '../components/Protected'
import { api } from '../lib/api'
import { useAuthStore } from '../lib/auth'

export default function CreatePostPage() {
  const router = useRouter()
  const { hydrate } = useAuthStore()
  useEffect(() => {
    hydrate()
  }, [hydrate])

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await api.createPost({
        title,
        content,
        image_url: imageUrl || null,
      })
      router.push(`/posts/${res.id}`)
    } catch (e: any) {
      setError(e.message || 'Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Protected>
      <div className='max-w-xl mx-auto bg-white border rounded p-6 shadow'>
        <h1 className='text-xl font-semibold mb-4'>Create Post</h1>
        <form onSubmit={onSubmit} className='space-y-4'>
          <div>
            <label className='block text-sm mb-1'>Title</label>
            <input
              className='w-full border rounded px-3 py-2'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className='block text-sm mb-1'>Content</label>
            <textarea
              className='w-full border rounded px-3 py-2 h-48'
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>
          <div>
            <label className='block text-sm mb-1'>Image URL (optional)</label>
            <input
              className='w-full border rounded px-3 py-2'
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder='https://...'
            />
          </div>
          {error && <p className='text-sm text-red-600'>{error}</p>}
          <button
            disabled={loading}
            className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50'
          >
            {loading ? 'Posting…' : 'Post'}
          </button>
        </form>
      </div>
    </Protected>
  )
}
