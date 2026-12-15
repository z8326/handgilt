'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Turnstile } from '@marsidev/react-turnstile'
import { supabase } from '@/lib/supabase'

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

export default function AuthForm({ mode }) {
  const router = useRouter()
  const signup = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [token, setToken] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const widget = useRef(null)

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (signup && !agree)
      return setMsg('Please confirm you are 18 or older and agree to the Terms and Privacy Policy.')
    if (SITE_KEY && !token)
      return setMsg('Please wait for the security check to finish, then try again.')
    setBusy(true)
    const result = signup
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            captchaToken: token || undefined,
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              display_name: name.trim(),
              accepted_terms_at: new Date().toISOString(),
            },
          },
        })
      : await supabase.auth.signInWithPassword({
          email,
          password,
          options: { captchaToken: token || undefined },
        })
    setBusy(false)
    if (result.error) {
      widget.current?.reset()
      setToken('')
      return setMsg(result.error.message)
    }
    // With email confirmation on, there is no session until the link is clicked.
    if (signup && !result.data?.session) {
      setSent(true)
      return
    }
    router.push('/')
    router.refresh()
  }

  if (sent)
    return (
      <main className="form-page">
        <h1>Check Your Email</h1>
        <p>
          We sent a confirmation link to <b>{email}</b>. Click it to finish creating your
          account, then <Link href="/signin">sign in</Link>.
        </p>
        <p className="muted small">Nothing there? Check your spam folder.</p>
      </main>
    )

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
        {signup && (
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>
              I am 18 or older and agree to the{' '}
              <Link href="/terms" target="_blank">Terms Of Service</Link> and{' '}
              <Link href="/privacy" target="_blank">Privacy Policy</Link>.
            </span>
          </label>
        )}
        {SITE_KEY && (
          <div style={{ marginTop: 18 }}>
            <Turnstile
              ref={widget}
              siteKey={SITE_KEY}
              onSuccess={setToken}
              onExpire={() => setToken('')}
              options={{ theme: 'dark' }}
            />
          </div>
        )}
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