import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const contentSecurityPolicy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"

const staticSecurityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

function productionContentSecurityPolicy(isProductionBuild: boolean): Plugin {
  return {
    name: 'dolapta-production-content-security-policy',
    transformIndexHtml(html) {
      if (!isProductionBuild) return html
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}">`)
    },
  }
}

export default defineConfig(({ command }) => ({
  plugins: [react(), productionContentSecurityPolicy(command === 'build')],
  server: { headers: staticSecurityHeaders },
  preview: {
    headers: {
      ...staticSecurityHeaders,
      'Content-Security-Policy': `${contentSecurityPolicy}; frame-ancestors 'none'`,
    },
  },
}))
