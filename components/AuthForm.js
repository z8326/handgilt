'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function AuthForm({ mode }) {
  const router = useRouter()
  const signup = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    setBusy(true)
    const result = signup
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: name.trim() } },
        })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (result.error) return setMsg(result.error.message)
    router.push('/')
    router.refresh()
  }

  return (
    <main className="form-page">
      <h1>{signup ? 'Create Your Account' : 'Sign In'}</h1>
      <form onSubmit={submit}>
        {signup && (
          <>
            <label htmlFor="name">Display Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="pw">{signup ? 'Password (At Least 6 Characters)' : 'Password'}</label>
        <input id="pw" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" disabled={busy} style={{ marginTop: 20 }}>
          {busy ? 'Please Wait...' : signup ? 'Create Account' : 'Sign In'}
        </button>
        {msg && <p className="msg">{msg}</p>}
      </form>
      <p className="switch">
        {signup ? (
          <>Already have an account? <Link href="/signin">Sign In</Link></>
        ) : (
          <>New here? <Link href="/signup">Create An Account</Link></>
        )}
      </p>
    </main>
  )
}