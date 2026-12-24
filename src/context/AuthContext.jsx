import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getProfile } from '../api/auth'
export const HOME = { citizen: '/user', authority: '/authority', admin: '/admin' }
const Ctx = createContext({})
export const useAuth = () => useContext(Ctx)
const withTimeout = (request, ms, message) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(message)), ms)
  Promise.resolve(request).then((value) => { clearTimeout(timer); resolve(value) }, (error) => { clearTimeout(timer); reject(error) })
})
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [profile, setProfile] = useState(null), [ready, setReady] = useState(false), [authError, setAuthError] = useState('')
  const loadVersion = useRef(0)
  useEffect(() => {
    let disposed = false, authEventVersion = 0
    const load = async (session) => {
      const version = ++loadVersion.current, nextUser = session?.user || null
      setUser(nextUser)
      if (!nextUser) { setProfile(null); setAuthError(''); setReady(true); return }
      try {
        const nextProfile = await withTimeout(getProfile(nextUser.id), 12000, 'Your account was verified, but loading your profile timed out. Check your Supabase connection and profiles table.')
        if (version !== loadVersion.current) return
        setProfile(nextProfile)
        setAuthError(nextProfile ? '' : 'You are signed in, but your profile record is missing. Ask an admin to restore your profile before signing in again.')
      } catch (e) {
        if (version === loadVersion.current) { setProfile(null); setAuthError(e.message || 'Could not load your account profile.') }
      } finally {
        if (version === loadVersion.current) setReady(true)
      }
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventVersion += 1
      setTimeout(() => { if (!disposed) void load(session) }, 0)
    })
    withTimeout(supabase.auth.getSession(), 12000, 'Checking your Supabase session timed out. Check your internet connection and project status.').then(({ data: sessionData, error }) => {
      if (disposed || authEventVersion > 0) return
      if (error) { setAuthError(error.message); setReady(true); return }
      void load(sessionData.session)
    }).catch((e) => { if (!disposed) { setAuthError(e.message || 'Could not check your Supabase session.'); setReady(true) } })
    return () => { disposed = true; loadVersion.current += 1; data.subscription.unsubscribe() }
  }, [])
  return <Ctx.Provider value={{ user, profile, ready, role: profile?.role, authError, clearAuthError: () => setAuthError('') }}>{children}</Ctx.Provider>
}
