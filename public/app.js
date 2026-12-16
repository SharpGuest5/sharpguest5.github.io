const root = document.documentElement
const themeButton = document.querySelector('.theme-button')
const layouts = document.querySelectorAll('[data-layout]')
const menu = document.querySelector('.menu-button')
const navigation = document.getElementById('navigation')

function preference(key, value) {
  root.dataset[key] = value
  try { localStorage.setItem('blog-' + key, value) } catch {}
}

function syncTheme() {
  const label = root.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'
  themeButton.title = label
  themeButton.setAttribute('aria-label', label)
}
themeButton.addEventListener('click', () => {
  preference('theme', root.dataset.theme === 'dark' ? 'light' : 'dark')
  syncTheme()
})
syncTheme()

function syncView() {
  const current = root.dataset.view || 'list'
  layouts.forEach(button => button.setAttribute('aria-pressed', button.dataset.layout === current))
}
layouts.forEach(button => button.addEventListener('click', () => {
  preference('view', button.dataset.layout)
  syncView()
}))
syncView()

function showMenu(open) {
  menu.setAttribute('aria-expanded', open)
  navigation.classList.toggle('open', open)
}
menu.addEventListener('click', () => showMenu(!navigation.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('.topbar')) showMenu(false)
})

const search = document.getElementById('search')
const field = search.querySelector('input')
const info = search.querySelector('.result-info')
const list = search.querySelector('.result-list')

function findPosts() {
  if (!window.searchData) return
  const term = field.value.trim().toLocaleLowerCase()
  const keywords = term.split(/\s+/)
  const matches = window.searchData.filter(post => {
    const content = [post.title, post.category, ...post.tags, post.summary, post.text].join(' ').toLocaleLowerCase()
    return keywords.every(keyword => content.includes(keyword))
  })
  info.textContent = term ? (matches.length ? `找到 ${matches.length} 篇文章` : '没有找到相关文章，换个关键词试试。') : '最近的文章'
  list.replaceChildren()
  for (const post of matches) {
    const link = document.createElement('a')
    link.href = root.dataset.base + 'posts/' + post.slug + '.html'
    const title = document.createElement('strong')
    title.textContent = post.title
    const date = document.createElement('small')
    date.textContent = post.category + ' · ' + post.date.replaceAll('-', '.')
    link.append(title, date)
    list.append(link)
  }
}

function openSearch() {
  showMenu(false)
  if (search.open) return
  field.value = ''
  list.replaceChildren()
  search.showModal()
  field.focus()
  if (window.searchData) return findPosts()
  info.textContent = '正在读取文章…'
  const script = document.createElement('script')
  script.src = root.dataset.base + 'search-data.js'
  script.onload = findPosts
  script.onerror = () => { info.textContent = '文章索引加载失败，请刷新页面后重试。' }
  document.head.append(script)
}

document.querySelector('[data-search]').addEventListener('click', openSearch)
field.addEventListener('input', findPosts)
search.querySelector('form').addEventListener('submit', event => {
  event.preventDefault()
  list.querySelector('a')?.click()
})
search.querySelector('[data-close]').addEventListener('click', () => search.close())
search.addEventListener('click', event => {
  if (event.target === search || event.target.closest('a')) search.close()
})
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch()
  }
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    showMenu(false)
    menu.focus()
  }
  if (!search.open || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  const links = [field, ...list.querySelectorAll('a')]
  const next = links.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : -1)
  links[(next + links.length) % links.length].focus()
})

const copy = document.querySelector('.copy')
copy?.addEventListener('click', async () => {
  const url = location.href.split('#')[0]
  try {
    await navigator.clipboard.writeText(url)
    const message = copy.querySelector('span')
    message.textContent = '链接已复制'
    setTimeout(() => { message.textContent = '复制链接' }, 2200)
  } catch {
    window.prompt('请复制文章链接', url)
  }
})
