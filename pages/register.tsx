import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { api } from '../lib/api'
import { useAuthStore } from '../lib/auth'

export default function RegisterPage() {
  const router = useRouter()
  const { setAuth, hydrate, user } = useAuthStore()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [bio, setBio] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    hydrate()
  }, [hydrate])
  useEffect(() => {
    if (user) router.replace('/')
  }, [user, router])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await api.register({ username, email, password, bio })
      setAuth(res.user, res.access_token, res.refresh_token)
      router.replace('/')
    } catch (e: any) {
      setError(e.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='max-w-md mx-auto bg-white border rounded p-6 shadow'>
      <h1 className='text-xl font-semibold mb-4'>Create your account</h1>
      <form onSubmit={onSubmit} className='space-y-4'>
        <div>
          <label className='block text-sm mb-1'>Username</label>
          <input
            className='w-full border rounded px-3 py-2'
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div>
          <label className='block text-sm mb-1'>Email</label>
          <input
            type='email'
            className='w-full border rounded px-3 py-2'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className='block text-sm mb-1'>Password</label>
          <input
            type='password'
            className='w-full border rounded px-3 py-2'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label className='block text-sm mb-1'>Bio</label>
          <textarea
            className='w-full border rounded px-3 py-2'
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>
        {error && <p className='text-sm text-red-600'>{error}</p>}
        <button
          disabled={loading}
          className='w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50'
        >
          {loading ? 'Creating…' : 'Create Account'}
        </button>
      </form>
    </div>
  )
}
