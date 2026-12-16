import { createServer } from 'node:http'
import { watch, readFile } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import { build } from './build.js'

build()
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.xml': 'application/rss+xml; charset=utf-8',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif',
}
const dist = resolve('dist')
const server = createServer((req, res) => {
  let file
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    file = resolve(dist, path === '/' ? 'index.html' : '.' + path)
    if (!file.startsWith(dist + sep) || file.includes('\0')) throw Error()
  } catch {
    return res.writeHead(400).end('Bad request')
  }
  readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('Not found')
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
    res.end(data)
  })
})
const port = Number(process.env.PORT || 3000)
server.listen(port, '0.0.0.0', () => console.log(`浏览 http://localhost:${port}/`))
let timer
for (const path of ['site.json', 'posts', 'public']) {
  watch(path, { recursive: path !== 'site.json' }, () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try { build() } catch (error) { console.error(error.message) }
    }, 120)
  })
}
