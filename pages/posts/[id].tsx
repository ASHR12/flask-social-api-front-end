import { useRouter } from 'next/router'
import useSWR from 'swr'
import { api } from '../../lib/api'
import { useAuthStore } from '../../lib/auth'
import { useEffect, useState } from 'react'

export default function PostDetailPage() {
  const router = useRouter()
  const { id } = router.query
  const postId = Number(id)
  const { hydrate, user } = useAuthStore()
  const [comment, setComment] = useState('')

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const { data: postData, mutate: mutatePost } = useSWR(
    () => (postId ? ['/api/posts', postId] : null),
    () => api.getPost(postId)
  )
  const { data: commentsData, mutate: mutateComments } = useSWR(
    () => (postId ? ['/api/posts', postId, 'comments'] : null),
    () => api.comments(postId, { page: 1, per_page: 50 })
  )

  if (!postData) return <p>Loading…</p>

  const like = async () => {
    try {
      await api.like(postId)
      mutatePost()
    } catch {}
  }
  const unlike = async () => {
    try {
      await api.unlike(postId)
      mutatePost()
    } catch {}
  }
  const addComment = async () => {
    if (!comment.trim()) return
    try {
      await api.addComment(postId, { content: comment.trim() })
      setComment('')
      mutateComments()
    } catch {}
  }

  return (
    <div className='space-y-6'>
      <article className='bg-white border rounded p-6 shadow'>
        <div className='flex items-center gap-2 text-sm text-gray-600'>
          <span>@{postData.author.username}</span>
          <span>•</span>
          <time dateTime={postData.created_at}>
            {new Date(postData.created_at).toLocaleString()}
          </time>
        </div>
        <h1 className='text-2xl font-bold mt-2'>{postData.title}</h1>
        <p className='mt-3 whitespace-pre-wrap'>{postData.content}</p>
        <div className='mt-4 flex items-center gap-4 text-sm text-gray-700'>
          <span>❤ {postData.likes_count}</span>
          <span>💬 {postData.comments_count}</span>
          {user &&
            (postData.is_liked ? (
              <button onClick={unlike} className='text-blue-600'>
                Unlike
              </button>
            ) : (
              <button onClick={like} className='text-blue-600'>
                Like
              </button>
            ))}
        </div>
      </article>

      <section className='space-y-4'>
        <h2 className='text-xl font-semibold'>Comments</h2>
        {user && (
          <div className='flex gap-2'>
            <input
              className='flex-1 border rounded px-3 py-2'
              placeholder='Write a comment…'
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button
              onClick={addComment}
              className='bg-blue-600 text-white px-4 rounded'
            >
              Post
            </button>
          </div>
        )}
        <div className='space-y-3'>
          {commentsData?.comments?.map((c: any) => (
            <div key={c.id} className='bg-white border rounded p-3'>
              <div className='text-sm text-gray-600'>
                @{c.author?.username} •{' '}
                {new Date(c.created_at).toLocaleString()}
              </div>
              <div className='mt-1 whitespace-pre-wrap'>{c.content}</div>
              {c.replies && c.replies.length > 0 && (
                <div className='mt-2 pl-3 border-l space-y-2'>
                  {c.replies.map((r: any) => (
                    <div key={r.id} className='text-sm'>
                      <div className='text-gray-600'>
                        @{r.author?.username} •{' '}
                        {new Date(r.created_at).toLocaleString()}
                      </div>
                      <div className='whitespace-pre-wrap'>{r.content}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
