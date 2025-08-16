import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '../lib/auth'
import { FormEvent, useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, logout, hydrate } = useAuthStore()
  const [query, setQuery] = useState('')

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const onLogout = async () => {
    try {
      await api.logout()
    } catch {}
    logout()
    router.push('/')
  }

  return (
    <div className='min-h-screen flex flex-col'>
      <nav className='bg-white border-b border-gray-200 sticky top-0 z-50'>
        <div className='container flex items-center gap-4 py-4'>
          <Link className='text-xl lg:text-2xl font-bold text-primary-600' href='/'>
            <span className='hidden sm:inline'>SocialApp</span>
            <span className='sm:hidden'>SA</span>
          </Link>
          <form onSubmit={onSearch} className='ml-auto hidden lg:block'>
            <input
              type='text'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search users...'
              className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 w-64'
            />
          </form>
          <div className='ml-auto lg:ml-4 flex items-center gap-3'>
            <Link
              href='/posts'
              className='text-sm text-gray-700 hover:text-black'
            >
              Posts
            </Link>
            {user && (
              <>
                <Link
                  href='/create'
                  className='text-sm text-gray-700 hover:text-black'
                >
                  Create
                </Link>
                <Link
                  href={`/users/${user.id}`}
                  className='text-sm text-gray-700 hover:text-black'
                >
                  Profile
                </Link>
                <button
                  onClick={onLogout}
                  className='text-sm text-red-600 hover:text-red-700'
                >
                  Logout
                </button>
              </>
            )}
            {!user && (
              <>
                <Link href='/login' className='btn btn-primary text-sm hidden sm:inline-block'>
                  Login
                </Link>
                <Link href='/register' className='btn btn-primary text-sm'>
                  <span className='hidden sm:inline'>Register</span>
                  <span className='sm:hidden'>Join</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className='container flex-1 py-6'>{children}</main>
      <footer className='border-t border-gray-200 bg-white'>
        <div className='container py-4 text-sm text-gray-500'>
          &copy; {new Date().getFullYear()} SocialApp
        </div>
      </footer>
    </div>
  )
}
