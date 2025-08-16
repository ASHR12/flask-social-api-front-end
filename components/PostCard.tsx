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
    <article className={clsx('card p-6', className)}>
      <div className='flex items-center gap-3 mb-4'>
        <div className='w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold'>
          {post.author.username.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className='font-medium text-gray-900'>@{post.author.username}</p>
          <time className='text-sm text-gray-500' dateTime={post.created_at}>
            {new Date(post.created_at).toLocaleDateString()}
          </time>
        </div>
      </div>
      
      <Link href={`/posts/${post.id}`} className='block group'>
        <h3 className='text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors mb-3'>
          {post.title}
        </h3>
        <p className='text-gray-700 leading-relaxed'>
          {post.content.slice(0, 240)}
          {post.content.length > 240 ? '…' : ''}
        </p>
      </Link>
      
      <div className='flex items-center gap-6 mt-6 pt-4 border-t border-gray-100'>
        <span className='flex items-center gap-2 text-gray-600'>
          ❤️ {post.likes_count}
        </span>
        <span className='flex items-center gap-2 text-gray-600'>
          💬 {post.comments_count}
        </span>
        <span className='flex items-center gap-2 text-gray-600'>
          👁️ {post.view_count}
        </span>
      </div>
    </article>
  )
}
