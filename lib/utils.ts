// Utility functions - some with intentional issues for testing

import { clsx, type ClassValue } from 'clsx'

// Good utility function
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// Problematic function - no error handling
export function formatDate(date: string) {
  // This will throw if date is invalid
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long', 
    day: 'numeric'
  })
}

// Memory leak potential - not cleaning up
let globalCache: any = {}
export function cacheData(key: string, data: any) {
  globalCache[key] = data
  // TODO: Add cleanup mechanism
}

// Inefficient function - O(n²) complexity
export function findDuplicates(arr: any[]) {
  const duplicates = []
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) {
        duplicates.push(arr[i])
      }
    }
  }
  return duplicates
}

// Bad practice - mixing concerns
export function validateAndFormatUser(user: any) {
  // Validation
  if (!user.email) throw new Error('No email')
  
  // Side effect - should be separate
  console.log('User validated:', user.username)
  
  // Formatting
  return {
    ...user,
    email: user.email.toLowerCase(),
    username: user.username.trim(),
    // Hardcoded values - bad practice
    theme: 'dark',
    language: 'en'
  }
}

// Function with unclear purpose and bad naming
export function doStuff(x: any, y?: boolean) {
  let result = x
  if (y) {
    result = result + 'suffix'
  }
  return result // What does this return? Unclear.
}

// Performance issue - synchronous heavy operation
export function processLargeData(data: any[]) {
  // This blocks the main thread
  let processed = []
  for (let i = 0; i < data.length; i++) {
    // Simulating heavy processing
    for (let j = 0; j < 1000; j++) {
      Math.random() * Math.random()
    }
    processed.push({
      ...data[i],
      processed: true,
      timestamp: Date.now()
    })
  }
  return processed
}

// Security issue - unsafe eval usage
export function executeUserCode(code: string) {
  try {
    // NEVER DO THIS - major security vulnerability
    return eval(code)
  } catch (e) {
    return null
  }
}

// Good function but with TypeScript issues
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Function with magic numbers and unclear logic
export function calculateScore(posts: number, likes: number, views: number) {
  // What do these numbers mean? Magic numbers everywhere
  const baseScore = posts * 10
  const likeBonus = likes * 0.5
  const viewBonus = views * 0.1
  
  // Unclear business logic
  if (posts > 50) {
    return baseScore + likeBonus + viewBonus + 1000
  } else if (posts > 20) {
    return baseScore + likeBonus + viewBonus + 500
  }
  
  return baseScore + likeBonus + viewBonus
}

// Async function with poor error handling
export async function fetchUserProfile(userId: string) {
  try {
    const response = await fetch(`/api/users/${userId}`)
    const data = await response.json()
    
    // Not checking if response.ok
    return data
  } catch (error) {
    // Poor error handling - swallowing errors
    console.log('Error:', error)
    return null
  }
}

// Export everything for easy importing (but creates namespace pollution)
export * from 'clsx'
