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
  spotify: {
    label: 'Time series forecasting',
    title: 'Spotify Chart Forecasting',
    content: `
      <p><strong>How accurately can yesterday’s chart data predict today’s stream count?</strong></p>
      <p>I combined more than 50,000 Spotify chart records with track metadata. I gave the models a track’s recent stream counts and a measure of its momentum over the previous week.</p>
      <p>A random split could let the model learn from the future. Instead, I used three rounds of chronological validation, training on older records and testing on newer ones.</p>
      <p>Of the three models I tested, XGBoost performed best. On the held-out test set, its mean absolute percentage error was <strong>4.54%</strong> and its R² was <strong>0.9839</strong>.</p>`,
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
    label: 'Outcome prediction · Public data',
    title: 'UK Stop and Search',
    content: `
      <p><strong>Can patterns in public police records help predict which searches end with no further action?</strong></p>
      <p>I combined 1,459 monthly files from February 2023 through January 2026, built 55 features in Python and trained XGBoost on AWS SageMaker.</p>
      <table>
        <caption>Local experiment on a sample of the records</caption>
        <thead><tr><th scope="col">Model</th><th scope="col">ROC-AUC</th><th scope="col">Accuracy</th><th scope="col">F1</th></tr></thead>
        <tbody>
          <tr><th scope="row">XGBoost</th><td>0.8801</td><td>82.36%</td><td>0.7008</td></tr>
          <tr><th scope="row">XGBoost + logistic regression</th><td>0.8781</td><td>92.53%</td><td>0.7049</td></tr>
        </tbody>
      </table>
      <p>Adding logistic regression improved accuracy by over ten percentage points. The F1 score, which combines precision and recall, barely changed.</p>
      <p>These results describe recorded police decisions. They can’t establish whether a search was justified or fair.</p>`,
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
