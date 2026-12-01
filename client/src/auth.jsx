import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api.js'
const AuthContext = createContext(null)
export function AuthProvider ({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    api('/auth/me').then(data => { if (active) setUser(data) }).catch(() => {}).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const clear = () => setUser(null)
    window.addEventListener('myasso:unauthenticated', clear)
    return () => window.removeEventListener('myasso:unauthenticated', clear)
  }, [])
  async function signIn (credentials, register = false) {
    const data = await api(register ? '/auth/register' : '/auth/login', 'POST', credentials)
    setUser(data)
    return data
  }
  async function logout () {
    try { await api('/auth/logout', 'POST') } catch (error) { if (error.status !== 401) throw error }
    setUser(null)
  }
  return <AuthContext.Provider value={{ user, loading, signIn, logout, clear: () => setUser(null) }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
