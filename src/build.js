import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { readContent, escape as e, groupUrl, postUrl } from './content.js'
import { layout, home, collection, article, about } from './pages.js'

function rss({ site, posts }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${e(site.name)}</title>
    <link>${e(site.url)}/</link>
    <description>${e(site.description)}</description>
    <language>zh-cn</language>
    ${posts.slice(0, 30).map(post => `<item>
      <title>${e(post.title)}</title>
      <description>${e(post.summary)}</description>
      <category>${e(post.category)}</category>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <link>${e(site.url)}/${postUrl(post)}</link>
      <guid>${e(site.url)}/${postUrl(post)}</guid>
    </item>`).join('\n    ')}
  </channel>
</rss>`
}

export function build() {
  const blog = readContent()
  const { site, posts } = blog
  const pages = new Map()
  function add(path, page) {
    pages.set(path, layout(site, path, page))
  }
  add('index.html', home(blog))
  add('about.html', about(blog))
  add('archives.html', collection(blog, 'archives'))
  for (const type of ['tags', 'categories']) {
    add(groupUrl(type), collection(blog, type))
    for (const label of blog[type].keys()) add(groupUrl(type, label), collection(blog, type, label))
  }
  posts.forEach((post, i) => {
    if (post.cover && !existsSync('public' + post.cover)) {
      throw Error(`${post.slug}.md 找不到封面 public${post.cover}`)
    }
    add(postUrl(post), article(blog, i))
  })
  const searchData = posts.map(({slug, title, date, summary, tags, category, text}) =>
    ({slug, title, date, summary, tags, category, text}))

  rmSync('dist', { recursive: true, force: true })
  cpSync('public', 'dist', { recursive: true })
  for (const folder of ['posts', 'tags', 'categories']) mkdirSync('dist/' + folder, { recursive: true })
  for (const [route, page] of pages) writeFileSync('dist/' + route, page)
  writeFileSync('dist/.nojekyll', '')
  writeFileSync('dist/search-data.js', `window.searchData = ${JSON.stringify(searchData)};\n`)
  if (site.url) writeFileSync('dist/feed.xml', rss(blog))
  console.log(`已生成 ${pages.size} 个页面，包含 ${posts.length} 篇文章。`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) build()
