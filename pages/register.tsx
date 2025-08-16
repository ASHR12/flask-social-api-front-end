import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { api } from '../lib/api'
import { useAuthStore } from '../lib/auth'

export default function RegisterPage() {
  const router = useRouter()
  const { setAuth, hydrate, user } = useAuthStore()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [bio, setBio] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (user) router.replace('/')
  }, [user, router])

  // Form validation
  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!username.trim()) {
      errors.username = 'Username is required'
    } else if (username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters'
    } else if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
      errors.username = 'Username can only contain letters, numbers, and underscores'
    }

    if (!email.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address'
    }

    if (!password) {
      errors.password = 'Password is required'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password'
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const res = await api.register({ 
        username: username.trim(), 
        email: email.trim(), 
        password, 
        bio: bio.trim() 
      })
      setAuth(res.user, res.access_token, res.refresh_token)
      router.replace('/')
    } catch (e: any) {
      setError(e.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (user) {
    return (
      <div className='min-h-[50vh] flex items-center justify-center'>
        <div className='text-center'>
          <div className='spinner w-8 h-8 mx-auto mb-4'></div>
          <p className='text-gray-600 dark:text-gray-400'>Redirecting...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8'>
        {/* Header */}
        <div className='text-center'>
          <div className='w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4'>
            <span className='text-white font-bold text-xl'>S</span>
          </div>
          <h2 className='text-3xl font-bold text-gray-900 dark:text-white'>
            Create your account
          </h2>
          <p className='mt-2 text-gray-600 dark:text-gray-400'>
            Join our community and start sharing
          </p>
        </div>

        {/* Form */}
        <div className='card p-8'>
          <form onSubmit={onSubmit} className='space-y-6'>
            {/* Username */}
            <div>
              <label 
                htmlFor='username' 
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Username <span className='text-red-500'>*</span>
              </label>
              <input
                id='username'
                type='text'
                autoComplete='username'
                className={`input ${validationErrors.username ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder='Choose a unique username'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
              {validationErrors.username && (
                <p className='mt-1 text-sm text-red-600 dark:text-red-400'>{validationErrors.username}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label 
                htmlFor='email' 
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Email <span className='text-red-500'>*</span>
              </label>
              <input
                id='email'
                type='email'
                autoComplete='email'
                className={`input ${validationErrors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder='Enter your email address'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
              {validationErrors.email && (
                <p className='mt-1 text-sm text-red-600 dark:text-red-400'>{validationErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label 
                htmlFor='password' 
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Password <span className='text-red-500'>*</span>
              </label>
              <div className='relative'>
                <input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='new-password'
                  className={`input pr-10 ${validationErrors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder='Create a secure password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type='button'
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? (
                    <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21' />
                    </svg>
                  ) : (
                    <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M15 12a3 3 0 11-6 0 3 3 0 016 0z' />
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z' />
                    </svg>
                  )}
                </button>
              </div>
              {validationErrors.password && (
                <p className='mt-1 text-sm text-red-600 dark:text-red-400'>{validationErrors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label 
                htmlFor='confirmPassword' 
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Confirm Password <span className='text-red-500'>*</span>
              </label>
              <input
                id='confirmPassword'
                type='password'
                autoComplete='new-password'
                className={`input ${validationErrors.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder='Confirm your password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
              {validationErrors.confirmPassword && (
                <p className='mt-1 text-sm text-red-600 dark:text-red-400'>{validationErrors.confirmPassword}</p>
              )}
            </div>

            {/* Bio */}
            <div>
              <label 
                htmlFor='bio' 
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Bio <span className='text-gray-400'>(Optional)</span>
              </label>
              <textarea
                id='bio'
                rows={3}
                className='input resize-none'
                placeholder='Tell us a bit about yourself...'
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                disabled={loading}
                maxLength={200}
              />
              <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                {bio.length}/200 characters
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className='rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4'>
                <div className='flex'>
                  <svg className='w-5 h-5 text-red-400 mr-2 mt-0.5' fill='currentColor' viewBox='0 0 20 20'>
                    <path fillRule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z' clipRule='evenodd' />
                  </svg>
                  <p className='text-sm text-red-600 dark:text-red-400'>{error}</p>
                </div>
              </div>
            )}

            {/* Submit button */}
            <button
              type='submit'
              disabled={loading}
              className='btn btn-primary w-full flex items-center justify-center'
            >
              {loading ? (
                <>
                  <div className='spinner w-4 h-4 mr-2'></div>
                  Creating account...
                </>
              ) : (
                <>
                  <svg className='w-4 h-4 mr-2' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' />
                  </svg>
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className='mt-6 text-center'>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Already have an account?{' '}
              <Link 
                href='/login' 
                className='font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors'
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}