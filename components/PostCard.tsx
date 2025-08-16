import Link from 'next/link'
import clsx from 'clsx'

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

export default function PostCard({
  post,
  className,
}: {
  post: Post
  className?: string
}) {
  return (
    <div className={clsx('rounded border bg-white p-4 shadow-sm', className)}>
      <div className='flex items-center gap-2 text-sm text-gray-600'>
        <span>@{post.author.username}</span>
        <span>•</span>
        <time dateTime={post.created_at}>
          {new Date(post.created_at).toLocaleString()}
        </time>
      </div>
      <Link href={`/posts/${post.id}`} className='mt-1 block'>
        <h3 className='text-lg font-semibold'>{post.title}</h3>
      </Link>
      <p className='mt-2 text-gray-800 whitespace-pre-wrap'>
        {post.content.slice(0, 240)}
        {post.content.length > 240 ? '…' : ''}
      </p>
      <div className='mt-3 flex items-center gap-4 text-sm text-gray-600'>
        <span>❤ {post.likes_count}</span>
        <span>💬 {post.comments_count}</span>
        <span>👁 {post.view_count}</span>
      </div>
    </div>
  )
}
