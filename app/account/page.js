'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Account() {
  const router = useRouter()
  const [mode, setMode] = useState('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    setBusy(true)
    const result =
      mode === 'signup'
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
      <h1>{mode === 'signup' ? 'Create Your Account' : 'Sign In'}</h1>
      <form onSubmit={submit}>
        {mode === 'signup' && (
          <>
            <label htmlFor="name">Display Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="pw">Password (At Least 6 Characters)</label>
        <input id="pw" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" disabled={busy} style={{ marginTop: 20 }}>
          {busy ? 'Please Wait...' : mode === 'signup' ? 'Create Account' : 'Sign In'}
        </button>
        {msg && <p className="msg">{msg}</p>}
      </form>
      <p className="switch">
        {mode === 'signup' ? 'Already have an account? ' : 'New here? '}
        <button type="button" onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}>
          {mode === 'signup' ? 'Sign In' : 'Create An Account'}
        </button>
      </p>
    </main>
  )
}