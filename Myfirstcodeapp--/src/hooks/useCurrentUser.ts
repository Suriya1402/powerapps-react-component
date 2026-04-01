import { useState, useEffect } from 'react'
import { getContext } from '@microsoft/power-apps/app'

export interface CurrentUser {
  name:    string
  role:    string
  email:   string
  loading: boolean
}

export function useCurrentUser(): CurrentUser {
  const [user, setUser] = useState<CurrentUser>({
    name: '', role: '', email: '', loading: true,
  })

  useEffect(() => {
    const loadUser = async () => {
      try {
        const ctx = await getContext()
        if (ctx && ctx.user) {
          setUser({
            name:    ctx.user.fullName          ?? ctx.user.userPrincipalName ?? 'User',
            role:    ctx.user.userPrincipalName ?? '',
            email:   ctx.user.userPrincipalName ?? '',
            loading: false,
          })
        } else {
          setUser({ name: 'User', role: '', email: '', loading: false })
        }
      } catch {
        setUser({ name: 'User', role: '', email: '', loading: false })
      }
    }
    loadUser()
  }, [])

  return user
}
