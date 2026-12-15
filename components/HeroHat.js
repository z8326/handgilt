'use client'

import { useEffect, useRef, useState } from 'react'
import { currentTheme } from '@/lib/themes'

// Puts a Santa hat on Aristotle in the hero painting.
// The painting is a cropped background (see .hero4::before in globals.css), so
// this works out where his head lands for the current screen size.
const IMG_W = 1920
const IMG_H = 2010
const HEAD = { x: 0.54, y: 0.285 } // top of his own hat, as a share of the painting
const HAT_WIDTH = 0.23 // hat width as a share of the painting's width

function layout(heroW, heroH) {
  const mobile = window.innerWidth <= 900
  // These numbers mirror .hero4::before (desktop) and its 900px media query.
  const box = mobile
    ? { left: 0, top: 0, w: heroW, h: heroH * 0.62, px: 0.4, py: 0.12 }
    : { left: heroW * 0.46, top: 0, w: heroW * 0.58, h: heroH, px: 0.38, py: 0.18 }
  const s = Math.max(box.w / IMG_W, box.h / IMG_H)
  const dw = IMG_W * s
  const dh = IMG_H * s
  const ox = box.left + (box.w - dw) * box.px
  const oy = box.top + (box.h - dh) * box.py
  const width = dw * HAT_WIDTH
  return { x: ox + HEAD.x * dw, y: oy + HEAD.y * dh, width }
}

export default function HeroHat() {
  const ref = useRef(null)
  const [pos, setPos] = useState(null)

  useEffect(() => {
    if (!currentTheme()?.hat) return
    const hero = ref.current?.closest('.hero4')
    if (!hero) return
    const update = () => setPos(layout(hero.clientWidth, hero.clientHeight))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(hero)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="hero-hat"
      aria-hidden="true"
      style={
        pos
          ? { left: pos.x, top: pos.y, width: pos.width }
          : { display: 'none' }
      }
    >
      <svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hatRed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d2232a" />
            <stop offset="1" stopColor="#7d0f14" />
          </linearGradient>
          <linearGradient id="hatFur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d9d4c7" />
          </linearGradient>
        </defs>
        {/* Red cone, flopping over to the right */}
        <path
          d="M28 132 C40 78 70 34 112 22 C140 14 168 26 178 58 C170 48 156 44 144 52 C132 62 140 96 150 132 Z"
          fill="url(#hatRed)"
        />
        {/* Fur pompom */}
        <circle cx="178" cy="66" r="15" fill="url(#hatFur)" />
        {/* Fur brim */}
        <rect x="14" y="122" width="150" height="34" rx="17" fill="url(#hatFur)" />
      </svg>
    </div>
  )
}
