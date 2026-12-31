// Static hosting cannot set the frame-ancestors response header.
// Only start the interactive portfolio in its own top-level tab.
if (window.self === window.top) {
  startPortfolio()
} else {
  document.body.replaceChildren('Open the portfolio in its own tab to view projects.')
}

function startPortfolio() {
  const byId = (id) => document.getElementById(id)
  const theme = byId('theme')
  const menu = byId('mobile')
  const nav = byId('nav')
  const dialog = document.querySelector('dialog')
  const details = byId('details')

  function renderTheme(dark) {
    document.documentElement.classList.toggle('dark', dark)
    theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon')
    theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
  }

  try {
    renderTheme(localStorage.getItem('theme') === 'dark')
  } catch {
    renderTheme(false)
  }
  theme.addEventListener('click', () => {
    const dark = !document.documentElement.classList.contains('dark')
    renderTheme(dark)
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // The theme can still be used with storage disabled.
    }
  })

  function toggleMenu(open) {
    nav.classList.toggle('open', open)
    menu.setAttribute('aria-expanded', String(open))
    menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu')
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')))
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) toggleMenu(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false)
      menu.focus()
    }
  })
  matchMedia('(max-width: 720px)').addEventListener('change', () => toggleMenu(false))

  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Indiana/Indianapolis',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
  function updateClock() {
    const now = new Date()
    byId('local-time').textContent = clock.format(now)
    byId('local-time').dateTime = now.toISOString()
    byId('year').textContent = now.getFullYear()
  }
  updateClock()
  setInterval(updateClock, 10000)

  document.querySelectorAll('.mail').forEach((row) => {
    const email = row.querySelector('a')
    const status = row.querySelector('[role="status"]')
    let timer
    row.querySelector('button').addEventListener('click', async () => {
      clearTimeout(timer)
      try {
        await navigator.clipboard.writeText(email.textContent.trim())
        status.textContent = 'Copied!'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(email)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        status.textContent = 'Email selected. Use Copy.'
      }
      timer = setTimeout(() => {
        status.textContent = ''
      }, 3000)
    })
  })

  // Play once on entry, keeping all content visible without JS or motion support.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('arrive')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.08 },
    )
    document
      .querySelectorAll('.project, .split h2, article, #about > div, footer .wrap')
      .forEach((element) => observer.observe(element))
  }

  // Baseline matchup, ordered as minimax wins, MCTS wins, draws.
  const results = { 100: [49, 46, 5], 500: [31, 65, 4], 1000: [38, 59, 3] }
  function showResults() {
    const budget = details.querySelector('input[name="budget"]:checked')?.value
    if (!Object.hasOwn(results, budget)) return
    const counts = results[budget]
    details.querySelectorAll('.bar span').forEach((bar, i) => {
      bar.style.width = counts[i] + '%'
    })
    details.querySelector('output').textContent =
      counts[0] + ' Minimax wins · ' + counts[1] + ' MCTS wins · ' + counts[2] + ' draws'
  }
  details.addEventListener('change', showResults)
  const studies = new Map()
  let currentStudy = ''
  let openedHere = false
  document.querySelectorAll('a[data-study]').forEach((link) => {
    const key = link.dataset.study
    const study = byId('study-' + key)
    const url = link.getAttribute('href')
    if (!(study instanceof HTMLTemplateElement) || typeof dialog.showModal !== 'function') return
    if (!/^https:\/\/github\.com\/moDgass\/[a-zA-Z0-9_-]+$/.test(url)) return

    link.setAttribute('aria-haspopup', 'dialog')
    studies.set(key, () => {
      currentStudy = key
      byId('copy-status').textContent = ''
      byId('study-label').textContent = study.dataset.label
      byId('study-title').textContent = link.dataset.title || link.querySelector('h3').textContent.trim()
      byId('study-body').replaceChildren(study.content.cloneNode(true))
      byId('study-source').href = url
      if (key === 'connect') showResults()
      if (!dialog.open) dialog.showModal()
      details.scrollTop = 0
    })
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      history.pushState({study:key}, '', '#case-' + key)
      openedHere = true
      studies.get(key)()
    })
  })
  function openFromAddress() {
    openedHere = false
    const key = location.hash.startsWith('#case-') ? location.hash.slice(6) : ''
    if (studies.has(key)) studies.get(key)()
    else if (dialog.open) dialog.close()
  }
  window.addEventListener('hashchange', openFromAddress)
  dialog.addEventListener('close', () => {
    if (dialog.open || location.hash !== '#case-' + currentStudy) return
    if (openedHere && history.state?.study === currentStudy) history.back()
    else history.replaceState(null, '', '#work')
    openedHere = false
  })
  byId('copy-study').addEventListener('click', async () => {
    const url = new URL(location.protocol === 'file:' ? 'https://modgass.github.io/' : location.href)
    url.search = ''
    url.hash = 'case-' + currentStudy
    try {
      await navigator.clipboard.writeText(url.href)
      byId('copy-status').textContent = 'Link copied'
    } catch {
      byId('copy-status').textContent = url.href
    }
  })
  openFromAddress()
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close()
  })
}
