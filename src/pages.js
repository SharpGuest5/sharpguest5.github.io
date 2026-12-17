import { escape as e, groupUrl, postUrl, dateLabel } from './content.js'
import { icon, header, footer, heading, searchDialog, sidebar, profile, meta, postTags, card } from './components.js'

export function layout(site, route, { title, active, summary, body }) {
  const base = route.includes('/') ? '../' : './'
  const home = route === 'index.html'
  const fullTitle = title ? `${title} · ${site.name}` : site.name
  return `<!doctype html>
<html lang="zh-CN" data-base="${base}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${e(fullTitle)}</title>
  <meta name="description" content="${e(summary || site.description)}">
  <meta property="og:title" content="${e(fullTitle)}">
  <meta property="og:description" content="${e(summary || site.description)}">
  <meta name="theme-color" content="#081d48">
  <link rel="icon" href="${base}favicon.svg">
  ${site.url ? `<link rel="canonical" href="${e(site.url)}/${home ? '' : route}">
  <link rel="alternate" type="application/rss+xml" title="${e(site.name)}" href="${base}feed.xml">` : ''}
  <script>
    try {
      const root = document.documentElement
      root.dataset.theme = localStorage.getItem('blog-theme') || 'light'
      root.dataset.view = localStorage.getItem('blog-view') || 'list'
    } catch {}
  </script>
  ${home ? `<meta name="bytedance-verification-code" content="0TYciI2wTyQvE5gKTNOL" />
  <link rel="preload" href="${base}images/moon-sea.webp" as="image" fetchpriority="high">` : ''}
  <link rel="stylesheet" href="${base}style.css">
  <script defer src="${base}app.js"></script>
</head>
<body id="top">
  <a class="skip" href="#content">跳到正文</a>
  ${header(site, active, base, home)}
  <main class="wrap main-layout" id="content">
    ${body}
  </main>
  ${footer(site)}
  ${searchDialog()}
</body>
</html>
`
}

export function home(blog) {
  const views = `<div class="views" role="group" aria-label="文章布局">
    <button data-layout="list" aria-label="列表视图" title="列表视图">${icon('List', 21)}</button>
    <button data-layout="grid" aria-label="网格视图" title="网格视图">${icon('LayoutGrid', 19)}</button>
  </div>`
  return {
    active: 'index',
    body: `<section>
      ${heading('Feather', '最新文章', views)}
      <div class="cards">${blog.posts.map(card).join('') || '<p>还没有文章。</p>'}</div>
    </section>${sidebar(blog, './')}`,
  }
}

function timeline(posts, base) {
  return `<div class="panel timeline">
    ${[...Map.groupBy(posts, p => p.date.slice(0, 4))].map(([year, items]) =>
      `<section><h2>${year}</h2>${items.map(post =>
        `<a class="entry" href="${base}${postUrl(post)}">
          <time datetime="${post.date}">${dateLabel(post.date).slice(5)}</time>
          <span>${e(post.title)}</span>${icon('ChevronRight', 16)}
        </a>`).join('')}</section>`).join('') || '还没有文章。'}
  </div>`
}

export function collection(blog, type, current) {
  const [glyph, name] = {
    archives: ['Archive', '文章归档'],
    categories: ['LayoutGrid', '文章分类'],
    tags: ['Tags', '全部标签'],
  }[type]
  const posts = current ? blog[type].get(current) : blog.posts
  const base = current ? '../' : './'
  const filters = type === 'archives' ? '' : `<div class="filters">
    ${['', ...blog[type].keys()].map(key =>
      `<a class="chip" href="${base}${groupUrl(type, key)}" ${(current || '') === key ? 'aria-current="true"' : ''}>
        ${e(key || '全部')}${key ? `<small>${blog[type].get(key).length}</small>` : ''}</a>`).join('')}
  </div>`
  return {
    title: current || name, active: type,
    body: `<section>
      ${heading(glyph, name, `<span class="count">共 ${posts.length} 篇文章</span>`)}
      ${filters}${timeline(posts, base)}
    </section>${sidebar(blog, base)}`,
  }
}

export function about(blog) {
  const { site } = blog
  return {
    title: '关于', active: 'about',
    body: `<section>
      ${heading('User', '关于我')}
      <div class="panel bio">
        <div class="bio-image"></div>
        <div class="prose">${site.about.map(p => `<p>${e(p)}</p>`).join('')}
          <a class="back-link" href="archives.html">浏览全部文章 ${icon('ArrowRight', 17)}</a>
        </div>
      </div>
    </section>
    <aside>${profile(blog, './')}</aside>`,
  }
}

export function article(blog, index) {
  const posts = blog.posts
  const post = posts[index]
  const link = (rel, p, label) => p
    ? `<a rel="${rel}" href="../${postUrl(p)}"><small>${label}</small>${e(p.title)}</a>` : ''
  return {
    title: post.title, summary: post.summary,
    body: `<section>
      <article class="panel article">
        <a class="back-link" href="../index.html">${icon('ArrowLeft', 16)} 返回首页</a>
        <h1>${e(post.title)}</h1>
        ${meta(post, '../')}
        ${post.cover ? `<img class="article-cover" src="..${e(post.cover)}" alt="">` : ''}
        <div class="prose">${post.html}</div>
        <div class="article-end">
          ${postTags(post, '../')}
          <button type="button" class="copy">${icon('Link', 16)}<span aria-live="polite">复制链接</span></button>
        </div>
      </article>
      <nav aria-label="相邻文章" class="adjacent">
        ${link('prev', posts[index - 1], '← 更新一篇')}
        ${link('next', posts[index + 1], '更早一篇 →')}
      </nav>
    </section>
    <aside>
      ${profile(blog, '../')}
      ${post.outline.length ? `<nav aria-label="文章目录" class="panel widget toc">
        <h2>${icon('List', 19)}文章目录</h2>
        ${post.outline.map(h => `<a href="#${h.id}">${e(h.label)}</a>`).join('')}
      </nav>` : ''}
    </aside>`,
  }
}
