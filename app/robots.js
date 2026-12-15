const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://handgilt.vercel.app'

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/checkout/', '/sales', '/get-paid'] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
