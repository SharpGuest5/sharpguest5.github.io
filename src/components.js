import * as icons from 'lucide'
import { escape as e, groupUrl, postUrl, dateLabel } from './content.js'

export function icon(name, size = 18) {
  const contents = icons[name].map(([tag, attrs]) => {
    const props = Object.entries(attrs).map(([key, value]) => `${key}="${value}"`).join(' ')
    return `<${tag} ${props}/>`
  }).join('')
  return `<svg aria-hidden="true" class="icon icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${contents}</svg>`
}

const moon = `<svg aria-hidden="true" viewBox="0 0 40 40" width="36" height="36" fill="currentColor">
  <path d="M23.6 2.6A17.9 17.9 0 1 0 37 25.4a15.7 15.7 0 0 1-13.4-22.8Z"/>
  <path d="M30 3q.8 6.7 6.8 7.5Q30.8 11 30 18q-.9-6.8-6.8-7.5Q29.1 9.7 30 3Z"/>
  <circle cx="22" cy="18.8" r="1.7"/><circle cx="36.5" cy="18" r="1"/>
</svg>`

const navigation = { index: '首页', archives: '归档', categories: '分类', tags: '标签', about: '关于' }

export function header(site, active, base, home) {
  const links = Object.entries(navigation).map(([key, label]) =>
    `<a href="${base}${key}.html" ${key === active ? 'aria-current="page"' : ''}>${label}</a>`).join('')
  return `<header class="masthead${home ? ' home' : ''}">
    <div class="wrap topbar">
      <a class="brand" href="${base}index.html">${moon}${e(site.name)}</a>
      <nav aria-label="主导航" id="navigation">${links}</nav>
      <div class="utilities">
        <button class="search-button" data-search aria-label="搜索文章" title="搜索文章 (Ctrl / ⌘ + K)">${icon('Search', 22)}</button>
        <button class="theme-button" aria-label="切换主题">${icon('Moon', 21)}${icon('Sun', 22)}</button>
        <button class="menu-button" aria-controls="navigation" aria-expanded="false" aria-label="导航菜单">${icon('Menu', 24)}${icon('X', 24)}</button>
      </div>
    </div>
    ${home ? `<div class="wrap intro">
      <h1 class="${site.headline === '月光落在字里行间' ? 'brush' : ''}">${e(site.headline)}</h1>
      <p>${e(site.description).replace('，', '，<br>')}</p>
    </div>` : ''}
  </header>`
}

export function footer(site) {
  return `<footer><div class="wrap footer-in">
    <span>© ${new Date().getFullYear()} ${e(site.author)}<i></i>${e(site.name)}</span>
    <a href="#top">回到顶部 ${icon('ArrowUp', 16)}</a>
  </div></footer>`
}

export function searchDialog() {
  return `<dialog aria-label="搜索文章" id="search">
    <form class="search-field" role="search">
      ${icon('Search', 22)}
      <input type="search" aria-label="搜索关键词" placeholder="搜索文章、标签或正文…" autocomplete="off" autofocus>
      <button type="button" aria-label="关闭搜索" data-close>${icon('X', 22)}</button>
    </form>
    <div class="search-results">
      <div class="result-info" aria-live="polite"></div>
      <div class="result-list"></div>
    </div>
  </dialog>`
}

export function heading(name, title, side = '') {
  return `<div class="section-heading"><h1>${icon(name, 23)}${e(title)}</h1>${side}</div>`
}

export function contacts(site, base) {
  const links = [
    site.github && `<a href="${e(site.github)}" rel="me">${icon('CodeXml', 17)}GitHub</a>`,
    site.email && `<a href="mailto:${e(site.email)}">${icon('Mail', 17)}邮箱</a>`,
    site.url && `<a href="${base}feed.xml">${icon('Rss', 16)}RSS 订阅</a>`,
  ].filter(Boolean)
  return links.length ? `<div class="contacts">${links.join('')}</div>` : ''
}

export function profile({ site, posts, categories, tags }, base) {
  const stat = (href, count, label) => `<a href="${base}${href}.html"><strong>${count}</strong>${label}</a>`
  return `<section class="panel profile">
    <div class="portrait">
      <svg aria-hidden="true" class="orbit" viewBox="0 0 300 108">
        <g fill="currentColor">
          <path d="M61 26q.8 8 8 9-7 1-8 9-.8-8-8-9 7.2-1 8-9Zm175 29q.8 8 8 9-7 1-8 9-.8-8-8-9 7.2-1 8-9Z"/>
          <path opacity=".6" d="M81 65l1.6 4.4L87 71l-4.4 1.6L81 77l-1.6-4.4L75 71l4.4-1.6ZM218 19l1.6 4.4L224 25l-4.4 1.6L218 31l-1.6-4.4L212 25l4.4-1.6Z"/>
          <circle cx="33" cy="61" r="1.7"/><circle cx="198" cy="88" r="1.5"/><circle cx="264" cy="30" r="1.4"/><circle cx="96" cy="14" r="1.4"/>
        </g>
      </svg>
      <a aria-label="关于${e(site.author)}" href="${base}about.html"><img width="88" height="88" src="${base}images/avatar.webp" alt="${e(site.author)}的头像"></a>
    </div>
    <h2><a href="${base}about.html">${e(site.author)}</a></h2>
    <p>${e(site.bio)}</p>
    <div class="stats">
      ${stat('archives', posts.length, '文章')}
      ${stat('categories', categories.size, '分类')}
      ${stat('tags', tags.size, '标签')}
    </div>
    ${contacts(site, base)}
  </section>`
}

export function sidebar(blog, base) {
  const categories = [...blog.categories].map(([name, posts]) =>
    `<a href="${base}${groupUrl('categories', name)}"><span>${icon('Folder', 17)}${e(name)}</span><small>${posts.length}</small></a>`)
  const tags = [...blog.tags].sort((a,b) => b[1].length - a[1].length).slice(0, 14).map(([tag]) =>
    `<a class="chip" href="${base}${groupUrl('tags', tag)}">${e(tag)}</a>`)
  return `<aside>${profile(blog, base)}
    <section class="panel widget">
      <h2><a href="${base}categories.html">${icon('LayoutGrid', 20)}文章分类</a></h2>
      <div class="category-list">${categories.join('')}</div>
    </section>
    <section class="panel widget">
      <h2><a href="${base}tags.html">${icon('Tags', 20)}热门标签</a></h2>
      <div class="tag-cloud">${tags.join('')}</div>
    </section>
  </aside>`
}

export function meta(post, base) {
  return `<div class="meta">
    <a class="badge" href="${base}${groupUrl('categories', post.category)}">${e(post.category)}</a>
    <time datetime="${post.date}">${icon('CalendarDays', 15)}${dateLabel(post.date)}</time>
    <span>${icon('Clock3', 15)}${post.minutes} 分钟阅读</span>
  </div>`
}

export function postTags(post, base) {
  return `<div class="post-tags">${post.tags.map(tag => `<a href="${base}${groupUrl('tags', tag)}"><span>#</span> ${e(tag)}</a>`).join('')}</div>`
}

export function card(post, index) {
  const link = postUrl(post)
  return `<article class="panel card">
    <a class="card-image" aria-label="阅读${e(post.title)}" href="${link}" tabindex="-1">
      <img src="${post.cover ? e(post.cover.slice(1)) : 'images/moon-sea.webp'}" ${index > 1 ? 'loading="lazy"' : ''} alt="">
    </a>
    <div class="card-body">
      ${meta(post, '')}
      <h2><a href="${link}">${e(post.title)}</a></h2>
      <p>${e(post.summary)}</p>
      <div class="card-bottom">
        ${postTags(post, '')}
        <a class="read-more" href="${link}" aria-label="阅读全文，${e(post.title)}">阅读全文 ${icon('ArrowRight', 16)}</a>
      </div>
    </div>
  </article>`
}
