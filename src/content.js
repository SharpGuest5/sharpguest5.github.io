import { readFileSync, readdirSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'

export const escape = new MarkdownIt().utils.escapeHtml
export const postUrl = post => `posts/${post.slug}.html`
export const dateLabel = date => date.replaceAll('-', '.')
export const groupUrl = (type, label) =>
  label ? `${type}/group-${Buffer.from(label).toString('base64url')}.html` : `${type}.html`

const markdown = new MarkdownIt({ html: false, linkify: true })
const renderImage = markdown.renderer.rules.image
markdown.renderer.rules.image = (tokens, index, options, env, self) => {
  const token = tokens[index]
  const src = token.attrGet('src')
  if (src.startsWith('/images/')) token.attrSet('src', '..' + src)
  token.attrSet('loading', 'lazy')
  return renderImage(tokens, index, options, env, self)
}

export function parsePost(filename, source) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(filename)) {
    throw Error(`${filename} 的文件名请使用小写英文字母、数字和连字符`)
  }
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(source.replaceAll('\r\n', '\n'))
  if (!match) throw Error(`${filename} 缺少文章信息`)
  const header = parse(match[1])
  if (header.draft) return null
  const { title, date, summary, category, tags, cover } = header
  if (![title, date, category, summary].every(v => typeof v === 'string' && v.trim()) ||
    !Array.isArray(tags) || !tags.every(t => typeof t === 'string' && t.trim())) {
    throw Error(`请检查 ${filename} 中的 title、date、category、summary 和 tags`)
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) {
    throw Error(`${filename} 中的日期无效，请使用 YYYY-MM-DD`)
  }
  if (cover && (!cover.startsWith('/images/') || cover.includes('..'))) {
    throw Error(`${filename} 的封面请放入 public/images/，并使用 /images/ 开头的路径`)
  }

  const env = {}
  const tokens = markdown.parse(source.replaceAll('\r\n', '\n').slice(match[0].length), env)
  const outline = []
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open' && token.tag === 'h2') {
      const id = 'section-' + (outline.length + 1)
      token.attrSet('id', id)
      outline.push({ id, label: tokens[i + 1].content })
    }
  }
  const html = markdown.renderer.render(tokens, markdown.options, env)
  const text = tokens.map(token => token.content).join(' ').trim()
  const minutes = Math.max(1, Math.ceil(text.replace(/\s/g, '').length / 300))
  return { slug: filename.slice(0, -3), title, date, summary, category, tags: [...new Set(tags)], cover, outline, html, text, minutes }
}

export function readContent() {
  const site = JSON.parse(readFileSync('site.json', 'utf8'))
  site.url = (process.env.SITE_URL || site.url || '').replace(/\/+$/, '')
  if (site.url && !/^https?:\/\//.test(site.url)) throw Error('站点地址需要以 https:// 或 http:// 开头')
  if (site.github && !/^https:\/\/github\.com\//.test(site.github)) throw Error('请填写完整的 GitHub 主页网址')
  const posts = readdirSync('posts').filter(f => f.endsWith('.md'))
    .map(file => parsePost(file, readFileSync('posts/' + file, 'utf8')))
    .filter(Boolean).sort((a, b) => b.date.localeCompare(a.date))
  const categories = Map.groupBy(posts, post => post.category)
  const tags = new Map()
  for (const post of posts) {
    for (const tag of post.tags) {
      if (!tags.has(tag)) tags.set(tag, [])
      tags.get(tag).push(post)
    }
  }
  return { site, posts, categories, tags }
}
