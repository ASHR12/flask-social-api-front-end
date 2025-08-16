import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '../lib/auth'
import { FormEvent, useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api'
import { cn } from '../lib/utils'

interface LayoutProps {
  children: React.ReactNode
  className?: string
  showFooter?: boolean
}

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

export default function Layout({
  children,
  className,
  showFooter = true,
}: LayoutProps) {
  const router = useRouter()
  const { user, logout, hydrate } = useAuthStore()
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])

  // Initialize auth and dark mode on mount
  useEffect(() => {
    hydrate()
    
    // Load dark mode preference
    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    setIsDarkMode(savedDarkMode)
    if (savedDarkMode) {
      document.documentElement.classList.add('dark')
    }
  }, [hydrate])

  // Toast management functions
  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts(prev => [...prev, { id, message, type }])
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id))
    }, 4000)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  // Search handler with debouncing
  const onSearch = useCallback((e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    const cleanQuery = query.trim()
    router.push(`/search?q=${encodeURIComponent(cleanQuery)}`)
  }, [query, router])

  // Logout handler
  const onLogout = useCallback(async () => {
    try {
      await api.logout()
      logout()
      addToast('Logged out successfully', 'success')
      router.push('/')
    } catch (error) {
      addToast('Failed to logout', 'error')
      console.error('Logout failed:', error)
    }
  }, [logout, router, addToast])

  // Dark mode toggle
  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !isDarkMode
    setIsDarkMode(newDarkMode)
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    
    localStorage.setItem('darkMode', newDarkMode.toString())
  }, [isDarkMode])

  return (
    <div className={cn('min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900', className)}>
      {/* Navigation */}
      <nav className='bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40'>
        <div className='container'>
          <div className='flex items-center justify-between py-4'>
            {/* Logo */}
            <Link href='/' className='flex items-center space-x-3 group'>
              <div className='w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center'>
                <span className='text-white font-bold text-sm'>S</span>
              </div>
              <span className='text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors'>
                SocialApp
              </span>
            </Link>

            {/* Search */}
            <div className='hidden md:flex flex-1 max-w-md mx-8'>
              <form onSubmit={onSearch} className='w-full'>
                <div className='relative'>
                  <input
                    type='text'
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search posts and users...'
                    className='input pr-10 pl-10'
                    disabled={isSearching}
                  />
                  <div className='absolute left-3 top-1/2 transform -translate-y-1/2'>
                    <svg
                      className='w-4 h-4 text-gray-400'
                      fill='currentColor'
                      viewBox='0 0 20 20'
                    >
                      <path
                        fillRule='evenodd'
                        d='M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z'
                        clipRule='evenodd'
                      />
                    </svg>
                  </div>
                  {isSearching && (
                    <div className='absolute right-3 top-1/2 transform -translate-y-1/2'>
                      <div className='spinner'></div>
                    </div>
                  )}
                </div>
              </form>
            </div>

            {/* Navigation items */}
            <div className='flex items-center space-x-3'>
              {/* Dark mode toggle */}
              <button
                onClick={toggleDarkMode}
                className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
                aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
              >
                {isDarkMode ? (
                  <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 20 20'>
                    <path fillRule='evenodd' d='M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z' clipRule='evenodd' />
                  </svg>
                ) : (
                  <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 20 20'>
                    <path d='M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z' />
                  </svg>
                )}
              </button>

              {/* Main navigation */}
              <div className='hidden md:flex items-center space-x-1'>
                <Link
                  href='/posts'
                  className='px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                >
                  Posts
                </Link>
                {user && (
                  <>
                    <Link
                      href='/create'
                      className='px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                    >
                      Create
                    </Link>
                    <Link
                      href={`/users/${user.id}`}
                      className='px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                    >
                      Profile
                    </Link>
                  </>
                )}
              </div>

              {/* Auth section */}
              <div className='flex items-center space-x-2'>
                {user ? (
                  <div className='flex items-center space-x-2'>
                    <div className='w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium'>
                      {user.username?.charAt(0).toUpperCase()}
                    </div>
                    <button
                      onClick={onLogout}
                      className='btn btn-secondary text-sm'
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <>
                    <Link href='/login' className='btn btn-secondary text-sm'>
                      Login
                    </Link>
                    <Link href='/register' className='btn btn-primary text-sm'>
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mobile search */}
          <div className='md:hidden pb-4'>
            <form onSubmit={onSearch}>
              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search...'
                className='input w-full'
                disabled={isSearching}
              />
            </form>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className='container flex-1 py-8'>
        {children}
      </main>

      {/* Footer */}
      {showFooter && (
        <footer className='border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'>
          <div className='container py-6'>
            <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
              <div className='text-sm text-gray-500 dark:text-gray-400'>
                &copy; {new Date().getFullYear()} SocialApp. All rights reserved.
              </div>
              <div className='mt-4 md:mt-0 flex space-x-4 text-sm'>
                <Link
                  href='/privacy'
                  className='text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors'
                >
                  Privacy
                </Link>
                <Link
                  href='/terms'
                  className='text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors'
                >
                  Terms
                </Link>
                <Link
                  href='/contact'
                  className='text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors'
                >
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Toast notifications */}
      <div className='fixed top-4 right-4 z-50 space-y-2'>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'toast animate-fade-in',
              toast.type === 'success' && 'success',
              toast.type === 'error' && 'error'
            )}
          >
            <div className='flex items-center justify-between'>
              <p className='text-sm font-medium'>{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className='ml-4 text-gray-400 hover:text-gray-600 transition-colors'
              >
                <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
                  <path fillRule='evenodd' d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z' clipRule='evenodd' />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}