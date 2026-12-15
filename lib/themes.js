// One theme per month. Add a month here to give it its own look.
// Keys are month numbers (1 = January ... 12 = December).
//   snow: falling snow across the page
//   hat:  a Santa hat on the hero painting
export const THEMES = {
  12: { name: 'Holiday', snow: true, hat: true },
}

// Preview another month with ?theme=MONTH in the address bar, e.g. ?theme=12.
// Use ?theme=0 to turn effects off.
export function currentTheme() {
  let month = new Date().getMonth() + 1
  if (typeof window !== 'undefined') {
    const p = new URLSearchParams(window.location.search).get('theme')
    if (p !== null && /^\d{1,2}$/.test(p)) month = Number(p)
  }
  return THEMES[month] || null
}
