'use client'

import { useEffect, useRef, useState } from 'react'
import { currentTheme } from '@/lib/themes'

// Gentle snowfall over the whole page. Clicks pass straight through it.
// Turned off for visitors who ask their device for reduced motion.
export default function Snow() {
  const ref = useRef(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setOn(Boolean(currentTheme()?.snow) && !reduce)
  }, [])

  useEffect(() => {
    if (!on) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let flakes = []
    let raf = 0

    const make = (y) => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      speed: 0.3 + Math.random() * 0.9,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    })

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(140, (w * h) / 12000))
      flakes = Array.from({ length: count }, () => make())
    }

    function frame() {
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        f.drift += 0.01
        f.y += f.speed
        f.x += Math.sin(f.drift) * 0.4
        if (f.y > h + 5) Object.assign(f, make(-5))
        if (f.x > w + 5) f.x = -5
        if (f.x < -5) f.x = w + 5
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    size()
    frame()
    window.addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
    }
  }, [on])

  if (!on) return null
  return <canvas ref={ref} className="snow" aria-hidden="true" />
}
