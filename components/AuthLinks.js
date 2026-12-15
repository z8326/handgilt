'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function AuthLinks() {
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null)
    )
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) {
      setName('')
      return
    }
    supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .single()
      .then(({ data }) => setName(data?.display_name || ''))
  }, [user])

  async function signOut() {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  if (!user)
    return (
      <>
        <Link href="/signin">Sign In</Link>
        <Link className="btn" href="/signup">Sign Up</Link>
      </>
    )

  return (
    <>
      <Link href="/sell">Sell Your Art</Link>
      <Link href="/sales">My Sales</Link>
      <Link href="/get-paid">Get Paid</Link>
      <span>{name}</span>
      <button className="linklike" onClick={signOut}>Sign Out</button>
    </>
  )
}