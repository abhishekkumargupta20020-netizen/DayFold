import type { Plugin } from 'vite'
import { loadEnv } from 'vite'

/**
 * Injects a Content-Security-Policy <meta> tag into the production build.
 * Applied only at build time (not in dev, where Vite HMR needs looser rules).
 * The Supabase URL is read from env so `connect-src` is exactly right.
 */
export function cspPlugin(): Plugin {
  return {
    name: 'dayfold-csp',
    apply: 'build',
    transformIndexHtml(html) {
      const env = loadEnv('production', process.cwd(), '')
      const supabaseUrl = env.VITE_SUPABASE_URL
      let connectSrc = "connect-src 'self'"
      if (supabaseUrl) {
        try {
          connectSrc += ` ${new URL(supabaseUrl).origin}`
        } catch {
          // invalid URL — keep 'self' only
        }
      }

      const csp = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        `${connectSrc};`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        'upgrade-insecure-requests',
      ].join(' ')

      return html.replace(
        '</head>',
        `    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n  </head>`,
      )
    },
  }
}
