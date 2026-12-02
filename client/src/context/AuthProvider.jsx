import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { AuthContext } from './authContext.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // null = nobody is logged in
  const [loading, setLoading] = useState(true) // true until the server has told us who we are

  // When the app opens, ask the server who is logged in (the cookie is sent automatically)
  useEffect(() => {
    let cancelled = false

    api('/auth/me')
      .then((data) => {
        if (!cancelled) setUser(data.user)
      })
      .catch(() => {
        // 401 = not logged in. That is normal for a guest, not an error to show
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function login(email, password) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } })
    setUser(data.user)
    return data.user
  }

  // The API's register does not log you in, so we log in straight after it succeeds
  async function register(name, email, password) {
    await api('/auth/register', { method: 'POST', body: { name, email, password } })
    return login(email, password)
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch {
      // If the server cannot be reached we still sign the user out on screen
    }
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
