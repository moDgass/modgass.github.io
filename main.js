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

const studies = {
  county: {
    label: 'Health insurance · Public data',
    title: 'County Lens',
    content: `
      <p><strong>How much would other insurers have to grow if the largest insurer in a county scaled back?</strong></p>
      <p>I processed 24.6 million rows from seven December CMS releases, matched plans to parent companies and built an interactive map of 2,207 counties. The scenario tool shows the possible effect of hidden enrollment counts instead of filling them in.</p>
      <p>In Marion County, Indiana, a hypothetical 50% reduction in the leader’s enrollment would affect between 13,855 and 14,065 enrollees. The calculation assumes everyone finds another insurer. It can’t establish plan availability or capacity.</p>
      <p>I also tested a model that ranks counties by the chance of a large shift in market share. It beat the prior-year ranking on average precision in three annual tests. The simpler ranking found three more events in the top 100 in 2026.</p>
      <a class="demo-link" href="https://modgass.github.io/Medicare-Market-Resilience/">Explore County Lens ↗</a>`,
  },
  spotify: {
    label: 'Time series forecasting',
    title: 'Spotify Chart Forecasting',
    content: `
      <p><strong>Can we forecast tomorrow’s stream counts and tell which songs might drop off the chart?</strong></p>
      <p>I built separate models for stream counts and chart retention. When a song leaves a chart, its stream count is unknown. I score the stream forecast only when the song returns and include exits in the retention evaluation.</p>
      <p>Across 363,674 observed next-day counts in 71 markets, a seven-day LightGBM model cut mean absolute error by <strong>30.3%</strong> versus repeating yesterday’s count. The retention model reached <strong>0.920 ROC-AUC</strong> on the same 28-day holdout.</p>
      <p>Next Play checks 16 daily charts every two hours. Select a track to see daily streams, changes in rank and chart history. Compare it across markets or pin a second song to compare forecasts.</p>
      <a class="demo-link" href="https://modgass.github.io/Spotify-Chart-Duration-Forecast/">Open Next Play ↗</a>`,
  },
  connect: {
    label: 'Game search · With Mohammed Zuhair',
    title: 'Connect Four AI',
    content: `
      <p><strong>Which search algorithm makes better moves under a time limit?</strong></p>
      <p>We built two agents in Python. Minimax looks ahead for the best response to an opponent’s moves. Monte Carlo tree search (MCTS) estimates move quality by simulating games.</p>
      <p>We tested 50 openings twice at each time limit, switching which agent played first. Choose a time per move to see the results for those 100 games.</p>
      <fieldset>
        <legend>Time per move</legend>
        <label><input type="radio" name="budget" value="100" checked>100 ms</label>
        <label><input type="radio" name="budget" value="500">500 ms</label>
        <label><input type="radio" name="budget" value="1000">1 sec</label>
        <div class="bar" aria-hidden="true"><span></span><span></span><span></span></div>
        <output aria-live="polite"></output>
      </fieldset>
      <p>Minimax won three more games at 100 milliseconds. MCTS won more often at both longer time limits. These results apply to our openings and hardware.</p>`,
  },
  search: {
    label: 'Temporal validation · Public data',
    title: 'UK Stop and Search',
    content: `
      <p><strong>What can we learn from recorded search context without using fields created after the search?</strong></p>
      <p>I audited 1,776,593 records from England and Wales. Over 72,000 had no recorded outcome. I excluded those from classification and mapped reporting gaps across forces.</p>
      <p>After removing outcome-linked fields, one classifier reached <strong>69.68% accuracy</strong> against a 69.50% majority baseline. Its recall for action was only 2.30% at the default threshold.</p>
      <p>Monthly forecasts were more useful. A blend of past rates reduced mean absolute error by <strong>11.2%</strong> across 239 force-months compared with using the last available rate. The results describe reporting and recorded decisions. They cannot establish whether a search was justified.</p>
      <a class="demo-link" href="https://modgass.github.io/UnitedKingdom-stop-search-outcome-prediction/">Explore the map ↗</a>`,
  },
}

// Baseline matchup, ordered as minimax wins, MCTS wins, draws.
const results = { 100: [49, 46, 5], 500: [31, 65, 4], 1000: [38, 59, 3] }
function showResults() {
  const counts = results[details.querySelector('input:checked').value]
  details.querySelectorAll('.bar span').forEach((bar, i) => {
    bar.style.width = counts[i] + '%'
  })
  details.querySelector('output').textContent =
    counts[0] + ' Minimax wins · ' + counts[1] + ' MCTS wins · ' + counts[2] + ' draws'
}
details.addEventListener('change', showResults)
document.querySelectorAll('.project').forEach((link) => {
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const key = link.dataset.study
    const study = studies[key]
    byId('study-label').textContent = study.label
    details.innerHTML = `
      <h2 id="study-title">${study.title}</h2>
      ${study.content}
      <a class="pill solid" target="_blank" rel="noopener" href="${link.href}">View on GitHub <svg><use href="#ne"/></svg></a>`
    if (key === 'connect') showResults()
    dialog.showModal()
    details.scrollTop = 0
  })
})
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
