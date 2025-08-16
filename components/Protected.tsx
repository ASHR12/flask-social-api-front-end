import { useRouter } from 'next/router'
import { ReactNode, useEffect } from 'react'
import { useAuthStore } from '../lib/auth'

export default function Protected({ children }: { children: ReactNode }) {
  const { user } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.replace('/login')
    }
  }, [user, router])

  if (!user) return null
  return <>{children}</>
}
