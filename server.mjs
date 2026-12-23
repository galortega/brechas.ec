import { createReadStream, existsSync, statSync } from 'node:fs'
import http from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { handler as ssrHandler } from './dist/server/entry.mjs'

const clientDir = resolve('dist/client')
const port = Number(process.env.PORT) || 8080
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1'

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
}

const securityHeaders = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

function tryStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false
  const urlObj = new URL(req.url || '/', 'http://localhost')
  let pathname
  try {
    pathname = decodeURIComponent(urlObj.pathname)
  } catch {
    return false
  }
  const safePath = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '')
  let filePath = join(clientDir, safePath)
  if (!filePath.startsWith(clientDir)) return false

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html')
  }
  if (!existsSync(filePath) || !statSync(filePath).isFile()) return false

  const ext = extname(filePath).toLowerCase()
  const contentType = mimeTypes[ext] || 'application/octet-stream'
  const immutable = pathname.startsWith('/_astro/') || ext === '.woff2'
  const cacheControl = immutable
    ? 'public, max-age=31536000, immutable'
    : ext === '.html'
      ? 'public, max-age=300, stale-while-revalidate=600'
      : 'public, max-age=86400'

  res.writeHead(200, {
    ...securityHeaders,
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
  })
  if (req.method === 'HEAD') {
    res.end()
    return true
  }
  createReadStream(filePath).pipe(res)
  return true
}

const server = http.createServer((req, res) => {
  if (tryStatic(req, res)) return
  ssrHandler(req, res, (err) => {
    if (err) {
      console.error('SSR error:', err)
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      }
      res.end('Internal Server Error')
    } else if (!res.headersSent) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not Found')
    }
  })
})

server.listen(port, host, () => {
  console.log(`brechas.ec listening on http://localhost:${port}`)
})
