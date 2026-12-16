import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { parsePost, groupUrl } from '../src/content.js'

const entry = `---
title: 看海
date: "2026-02-28"
category: 随笔
tags: [旅行, 看海, 旅行]
summary: 海边的晚上。
---

## 晚上八点
![灯塔](/images/light.jpg)
<script>alert('test')</script>
`

test('生成目录、相对图片地址和唯一标签，正文中的 HTML 作为文字显示', () => {
  const post = parsePost('sea.md', entry.replaceAll('\n', '\r\n'))
  assert.deepEqual(post.tags, ['旅行', '看海'])
  assert.equal(post.outline[0].label, '晚上八点')
  assert.ok(post.html.includes(`id="${post.outline[0].id}"`))
  assert.ok(post.html.includes('src="../images/light.jpg"'))
  assert.ok(!post.html.includes('<script>'))
})

test('对错误的日期和文件名给出提示，忽略草稿', () => {
  assert.throws(() => parsePost('sea.md', entry.replace('02-28', '02-29')), /日期/)
  assert.throws(() => parsePost('Wrong Name.md', entry), /文件名/)
  assert.equal(parsePost('draft.md', '---\ndraft: true\n---\n没有写完'), null)
})

test('子路径部署保留完整 RSS 地址，文章、分类、搜索结果里不出现草稿', () => {
  const dir = mkdtempSync(resolve('node_modules/.blog-test-'))
  try {
    mkdirSync(dir + '/public')
    mkdirSync(dir + '/posts')
    writeFileSync(dir + '/site.json', readFileSync('site.json'))
    writeFileSync(dir + '/posts/sea.md', entry)
    writeFileSync(dir + '/posts/draft.md', '---\ndraft: true\n---\n没有写完')
    execFileSync(process.execPath, [resolve('src/build.js')], {
      cwd: dir, env: { ...process.env, SITE_URL: 'https://example.org/journal/' },
    })
    const read = file => readFileSync(dir + '/dist/' + file, 'utf8')
    assert.ok(read('feed.xml').includes('https://example.org/journal/posts/sea.html'))
    assert.ok(read('posts/sea.html').includes('href="../index.html"'))
    assert.ok(read(groupUrl('categories', '随笔')).includes('../posts/sea.html'))
    assert.ok(!existsSync(dir + '/dist/posts/draft.html'))
    for (const file of ['feed.xml', 'index.html', 'search-data.js']) assert.ok(!read(file).includes('没有写完'))
  } finally {
    rmSync(dir, { recursive: true })
  }
})
