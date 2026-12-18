import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import applyCoupon from './api/apply-coupon.js'
import createOrder from './api/create-order.js'
import verifyPayment from './api/verify-payment.js'

const root = fileURLToPath(new URL('./dist', import.meta.url))
const api = new Map([
  ['/api/apply-coupon', applyCoupon],
  ['/api/create-order', createOrder],
  ['/api/verify-payment', verifyPayment],
])
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.json': 'application/json',
}

createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (api.has(path)) return await api.get(path)(req, res)
    if (path === '/api' || path.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'API route not found.' }))
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    }
    const filename = resolve(root, '.' + path)
    if ((filename !== root && !filename.startsWith(root + sep)) || path.split('/').some(part => part.startsWith('.'))) {
      return res.writeHead(404).end()
    }
    const file = extname(path) ? filename : resolve(root, 'index.html')
    const metadata = await stat(file)
    if (!metadata.isFile()) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Type': types[extname(file)] ?? 'application/octet-stream',
      'Content-Length': metadata.size,
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    if (req.method === 'HEAD') return res.end()
    const stream = createReadStream(file)
    stream.on('error', error => res.destroy(error))
    res.on('close', () => stream.destroy())
    stream.pipe(res)
  } catch (error) {
    if (!res.headersSent) res.writeHead(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : error instanceof URIError ? 400 : 500)
    res.end()
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0')
