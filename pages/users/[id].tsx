import { useRouter } from 'next/router'
import useSWR from 'swr'
import { api } from '../../lib/api'
import { useAuthStore } from '../../lib/auth'
import { useEffect, useState } from 'react'
import PostCard, { Post } from '../../components/PostCard'
import Link from 'next/link'

export default function UserProfilePage() {
  const router = useRouter()
  const userId = Number(router.query.id)
  const { hydrate, user: me } = useAuthStore()
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<'posts' | 'followers' | 'following'>('posts')
  const [page, setPage] = useState(1)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const { data: profile, mutate: mutateProfile } = useSWR(
    () => (userId ? ['/api/users', userId] : null),
    () => api.userProfile(userId)
  )
  const { data: posts } = useSWR(
    () =>
      userId && tab === 'posts' ? ['/api/posts', 'user', userId, page] : null,
    () => api.listPosts({ user_id: userId, page, per_page: 10 })
  )
  const { data: followers } = useSWR(
    () =>
      userId && tab === 'followers'
        ? ['/api/users', userId, 'followers', page]
        : null,
    () => api.followers(userId, { page, per_page: 20 })
  )
  const { data: following } = useSWR(
    () =>
      userId && tab === 'following'
        ? ['/api/users', userId, 'following', page]
        : null,
    () => api.following(userId, { page, per_page: 20 })
  )

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || '')
      setAvatarUrl(profile.avatar_url || '')
    }
  }, [profile])

  if (!profile) return <p>Loading…</p>

  const isSelf = me?.id === userId

  const follow = async () => {
    try {
      await api.follow(userId)
      mutateProfile()
    } catch {}
  }
  const unfollow = async () => {
    try {
      await api.unfollow(userId)
      mutateProfile()
    } catch {}
  }

  const save = async () => {
    setSaving(true)
    try {
      await api.updateProfile(userId, { bio, avatar_url: avatarUrl })
      mutateProfile()
    } finally {
      setSaving(false)
    }
  }

  const list =
    tab === 'posts'
      ? posts?.posts
      : tab === 'followers'
      ? followers?.followers
      : following?.following
  const pagination =
    tab === 'posts'
      ? posts?.pagination
      : tab === 'followers'
      ? followers?.pagination
      : following?.pagination

  return (
    <div className='space-y-6'>
      <div className='bg-white border rounded p-6 shadow'>
        <div className='flex items-center gap-4'>
          <div className='w-16 h-16 bg-gray-200 rounded-full' />
          <div>
            <h1 className='text-2xl font-bold'>@{profile.username}</h1>
            <p className='text-sm text-gray-600'>{profile.email}</p>
          </div>
          <div className='ml-auto flex items-center gap-3'>
            <span className='text-sm'>
              Followers {profile.followers_count} • Following{' '}
              {profile.following_count} • Posts {profile.posts_count}
            </span>
            {!isSelf &&
              (profile.is_following ? (
                <button onClick={unfollow} className='px-3 py-1 border rounded'>
                  Unfollow
                </button>
              ) : (
                <button onClick={follow} className='px-3 py-1 border rounded'>
                  Follow
                </button>
              ))}
          </div>
        </div>
        {isSelf && (
          <div className='mt-4 grid gap-3'>
            <div>
              <label className='block text-sm mb-1'>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className='w-full border rounded px-3 py-2'
              />
            </div>
            <div>
              <label className='block text-sm mb-1'>Avatar URL</label>
              <input
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className='w-full border rounded px-3 py-2'
              />
            </div>
            <div>
              <button
                onClick={save}
                disabled={saving}
                className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50'
              >
                {saving ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <div className='mb-3 flex items-center gap-2 border-b'>
          <button
            className={`px-3 py-2 ${
              tab === 'posts' ? 'border-b-2 border-blue-600 text-blue-600' : ''
            }`}
            onClick={() => {
              setTab('posts')
              setPage(1)
            }}
          >
            Posts
          </button>
          <button
            className={`px-3 py-2 ${
              tab === 'followers'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : ''
            }`}
            onClick={() => {
              setTab('followers')
              setPage(1)
            }}
          >
            Followers
          </button>
          <button
            className={`px-3 py-2 ${
              tab === 'following'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : ''
            }`}
            onClick={() => {
              setTab('following')
              setPage(1)
            }}
          >
            Following
          </button>
        </div>

        {tab === 'posts' && (
          <div className='grid gap-4'>
            {list?.map((p: Post) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}

        {tab !== 'posts' && (
          <div className='grid gap-3'>
            {list?.map((u: any) => (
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
        )}

        {pagination && (
          <div className='mt-3 flex items-center gap-3'>
            <button
              disabled={!pagination.has_prev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className='px-3 py-1 rounded border disabled:opacity-50'
            >
              Prev
            </button>
            <span className='text-sm'>
              Page {pagination.page} / {pagination.pages || 1}
            </span>
            <button
              disabled={!pagination.has_next}
              onClick={() => setPage((p) => p + 1)}
              className='px-3 py-1 rounded border disabled:opacity-50'
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
