import { supabase as sb } from '../lib/supabase'
const AUTH_TIMEOUT_MS = 15000
const withTimeout = (request) => new Promise((resolve, reject) => {
	const timer = setTimeout(() => reject(new Error('Supabase did not respond within 15 seconds. Check your internet connection and Supabase project status, then try again.')), AUTH_TIMEOUT_MS)
	Promise.resolve(request).then((value) => { clearTimeout(timer); resolve(value) }, (error) => { clearTimeout(timer); reject(error) })
})
export const signUp = (email, password, name) => withTimeout(sb.auth.signUp({ email, password, options: { data: { name } } }))
export const signIn = (email, password) => withTimeout(sb.auth.signInWithPassword({ email, password }))
// Google opens the account chooser, so the user picks from the Gmail accounts signed in on their device
export const googleSignIn = () => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin, queryParams: { prompt: 'select_account' } } })
export const signOut = () => withTimeout(sb.auth.signOut())
export const getProfile = async (id) => {
	const { data, error } = await sb.from('profiles').select('*').eq('id', id).maybeSingle()
	if (error) throw error
	return data
}
