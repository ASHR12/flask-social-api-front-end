import { useRouter } from 'next/router'
import useSWR from 'swr'
import { api } from '../../lib/api'
import { useAuthStore } from '../../lib/auth'
import { useEffect, useState } from 'react'
import PostCard, { Post } from '../../components/PostCard'

export default function UserProfilePage() {
  const router = useRouter()
  const userId = Number(router.query.id)
  const { hydrate, user: me } = useAuthStore()
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const { data: profile, mutate: mutateProfile } = useSWR(
    () => (userId ? ['/api/users', userId] : null),
    () => api.userProfile(userId)
  )
  const { data: posts } = useSWR(
    () => (userId ? ['/api/posts', 'user', userId] : null),
    () => api.listPosts({ user_id: userId, page: 1, per_page: 10 })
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
        <h2 className='text-xl font-semibold mb-3'>Posts</h2>
        <div className='grid gap-4'>
          {posts?.posts?.map((p: Post) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </div>
    </div>
  )
}
