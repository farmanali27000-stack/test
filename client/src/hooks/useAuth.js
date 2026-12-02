import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

// Any component can call useAuth() to read the login state and the login/logout functions
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
