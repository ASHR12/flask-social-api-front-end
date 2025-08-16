import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '../lib/auth'
import { FormEvent, useEffect, useState, useCallback, useMemo } from 'react'
import { api } from '../lib/api'
import { cn, debounce } from '../lib/utils'

interface LayoutProps {
  children: React.ReactNode
  className?: string
  showFooter?: boolean
}

export default function Layout({ children, className, showFooter = true }: LayoutProps) {
  const router = useRouter()
  const { user, logout, hydrate } = useAuthStore()
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  
  // Problematic: Too many state variables

  useEffect(() => {
    hydrate()
    // Bad practice: Multiple side effects in one useEffect
    loadUserPreferences()
    setupNotifications()
    trackPageView()
  }, [hydrate])
  
  // Memory leak: No cleanup
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications()
    }, 5000) // Polling every 5 seconds - inefficient
    // Missing cleanup!
  }, [])
  
  // Performance issue: No dependency array optimization
  const debouncedSearch = useMemo(() => {
    return debounce(async (searchTerm: string) => {
      if (!searchTerm.trim()) return
      setIsSearching(true)
      try {
        const response = await fetch(`/api/search?q=${searchTerm}`)
        const results = await response.json()
        setSearchResults(results)
      } catch (error) {
        console.error('Search failed:', error)
        // Poor error handling
      } finally {
        setIsSearching(false)
      }
    }, 300)
  }, []) // Should include dependencies
  
  // Functions that should be memoized but aren't
  const loadUserPreferences = () => {
    // Fake API call
    console.log('Loading preferences...')
  }
  
  const setupNotifications = () => {
    // Another fake setup
    console.log('Setting up notifications...')
  }
  
  const trackPageView = () => {
    // Analytics tracking
    console.log('Tracking page view:', router.pathname)
  }
  
  const fetchNotifications = async () => {
    try {
      // This runs every 5 seconds - bad for performance
      const response = await fetch('/api/notifications')
      const data = await response.json()
      setNotifications(data)
    } catch (error) {
      // Silently fail - bad UX
    }
  }

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    
    // Inefficient: Multiple operations
    const cleanQuery = query.trim().toLowerCase()
    const encodedQuery = encodeURIComponent(cleanQuery)
    
    // Side effect in event handler - bad practice
    trackSearchEvent(cleanQuery)
    
    router.push(`/search?q=${encodedQuery}`)
  }
  
  const handleSearchInput = (value: string) => {
    setQuery(value)
    // Triggering search on every keystroke - performance issue
    debouncedSearch(value)
  }
  
  const trackSearchEvent = (query: string) => {
    // Analytics tracking - should be abstracted
    console.log('Search event:', query)
  }

  const onLogout = async () => {
    try {
      await api.logout()
      // Clear user data - but doing it manually instead of using a helper
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      setQuery('')
      setSearchResults([])
      setNotifications([])
    } catch (error) {
      // Poor error handling
      console.error('Logout failed:', error)
    }
    logout()
    router.push('/')
  }
  
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
    // Direct DOM manipulation - should use proper theme management
    document.documentElement.classList.toggle('dark')
    localStorage.setItem('darkMode', (!isDarkMode).toString())
  }

  return (
    <div className={cn('min-h-screen flex flex-col', className, isDarkMode && 'dark')}>
      {/* Navigation with overly complex structure */}
      <nav className='bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm'>
        <div className='container'>
          <div className='flex items-center justify-between py-4'>
            {/* Logo with unnecessary animations */}
            <Link 
              href='/'
              className='flex items-center space-x-2 group'
            >
              <div className='w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center animate-pulse'>
                <span className='text-white font-bold text-sm'>S</span>
              </div>
              <span className='gradient-text text-xl font-bold group-hover:animate-bounce'>
                SocialApp
              </span>
            </Link>
            
            {/* Search with too many features */}
            <div className='hidden md:flex flex-1 max-w-md mx-8 relative'>
              <form onSubmit={onSearch} className='w-full'>
                <div className='relative'>
                  <input
                    type='text'
                    value={query}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    placeholder='Search users, posts, or topics...'
                    className='input pr-12 pl-10 w-full'
                  />
                  <div className='absolute left-3 top-1/2 transform -translate-y-1/2'>
                    <svg className='w-4 h-4 text-gray-400' fill='currentColor' viewBox='0 0 20 20'>
                      <path fillRule='evenodd' d='M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z' clipRule='evenodd' />
                    </svg>
                  </div>
                  {isSearching && (
                    <div className='absolute right-3 top-1/2 transform -translate-y-1/2'>
                      <div className='spinner border-2 border-primary-500 border-t-transparent rounded-full'></div>
                    </div>
                  )}
                </div>
              </form>
              
              {/* Search results dropdown - causes layout issues */}
              {searchResults.length > 0 && (
                <div className='absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-96 overflow-y-auto z-50'>
                  {searchResults.map((result: any, index: number) => (
                    <div key={index} className='p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0'>
                      <p className='font-medium'>{result.title}</p>
                      <p className='text-sm text-gray-600'>{result.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Navigation items with inconsistent styling */}
            <div className='flex items-center space-x-4'>
              {/* Dark mode toggle */}
              <button
                onClick={toggleDarkMode}
                className='p-2 rounded-lg hover:bg-gray-100 transition-colors'
                title='Toggle dark mode'
              >
                {isDarkMode ? '🌙' : '☀️'}
              </button>
              
              {/* Notifications */}
              {user && (
                <div className='relative'>
                  <button className='p-2 rounded-lg hover:bg-gray-100 transition-colors relative'>
                    <span className='text-xl'>🔔</span>
                    {notifications.length > 0 && (
                      <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse'>
                        {notifications.length}
                      </span>
                    )}
                  </button>
                </div>
              )}
              
              {/* Main navigation */}
              <div className='hidden md:flex items-center space-x-1'>
                <Link
                  href='/posts'
                  className='px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors'
                >
                  Posts
                </Link>
                {user && (
                  <>
                    <Link
                      href='/create'
                      className='px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors'
                    >
                      Create
                    </Link>
                    <Link
                      href={`/users/${user.id}`}
                      className='px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors'
                    >
                      Profile
                    </Link>
                  </>
                )}
              </div>
              
              {/* Auth buttons */}
              <div className='flex items-center space-x-2'>
                {user ? (
                  <div className='flex items-center space-x-2'>
                    <div className='w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium'>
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
          
          {/* Mobile search - poor UX implementation */}
          <div className='md:hidden pb-4'>
            <form onSubmit={onSearch}>
              <input
                type='text'
                value={query}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder='Search...'
                className='input w-full'
              />
            </form>
          </div>
        </div>
      </nav>
      
      {/* Main content with problematic classes */}
      <main className='container flex-1 py-8 animate-fade-in'>
        {children}
      </main>
      
      {/* Footer - conditional rendering causing layout shifts */}
      {showFooter && (
        <footer className='border-t border-gray-200 bg-white/80 backdrop-blur-md'>
          <div className='container py-6'>
            <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
              <div className='text-sm text-gray-500'>
                &copy; {new Date().getFullYear()} SocialApp. All rights reserved.
              </div>
              <div className='mt-4 md:mt-0 flex space-x-4 text-sm'>
                <Link href='/privacy' className='text-gray-500 hover:text-gray-700'>
                  Privacy
                </Link>
                <Link href='/terms' className='text-gray-500 hover:text-gray-700'>
                  Terms
                </Link>
                <Link href='/contact' className='text-gray-500 hover:text-gray-700'>
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
