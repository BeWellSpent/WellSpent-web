import createNextIntlPlugin from 'next-intl/plugin'
import { readFileSync } from 'fs'

const { version } = JSON.parse(readFileSync('./package.json', 'utf-8'))
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

// Baseline hardening for every response (#161). No full CSP: it needs a nonce pass over the site's inline scripts first.
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
  },
  allowedDevOrigins: ['192.168.68.69'],
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  // The old feature pages and web-app routes are gone; send their links to the right section.
  async redirects() {
    return [
      { source: '/:locale(en|es)/features/:path*', destination: '/:locale#features', permanent: true },
      { source: '/:locale(en|es)/(budgets|settings|login|register)/:path*', destination: '/:locale#download', permanent: false },
      { source: '/:locale(en|es)/(budgets|settings|login|register)', destination: '/:locale#download', permanent: false },
    ]
  },
}

export default withNextIntl(nextConfig)
