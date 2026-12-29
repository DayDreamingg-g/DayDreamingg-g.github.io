import { copy, services, projects } from './copy.js'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  num = (i) => String(i + 1).padStart(2, '0')
const root = document.documentElement,
  modal = $('#modal'),
  article = $('article'),
  panels = all('main section')
const stops = [0, 0.218, 0.316, 0.53, 1],
  labels = ['shore', 'about', 'services', 'selected', 'center']
const params = new URLSearchParams(location.search)
let closing = 0
let lang = 0,
  chapter = -1,
  item = -1,
  draw,
  dirty = true,
  staticMode = params.has('static'),
  position = 0
const tr = (k) => copy[k][lang]
const symbols = [
  'M3 7h42v34H3zM3 15h42M8 11h1m3 0h1m3 0h1M17 22l-7 6 7 6m14-12 7 6-7 6m-5-15-4 18',
  'M7 3h34v42H7zM11 9h26M11 16h26v14H11zM11 35h12m-12 4h8m9-4h9v4h-9z',
  'M2 15 24 4l22 11-22 11zM2 24l22 11 22-11M2 33l22 11 22-11',
  'M18 10h13a8 8 0 0 1 8 8v8m-5-5 5 5 5-5M30 38H17a8 8 0 0 1-8-8v-8m5 5-5-5-5 5M9 4l6 6-6 6-6-6zM39 32l6 6-6 6-6-6zM26 15l-9 11h7l-2 7 9-11h-7z',
  'M19 16l7-7a9 9 0 0 1 13 13l-7 7m-3 3-7 7A9 9 0 0 1 9 26l7-7m0 13 16-16',
  'M33 19A14 14 0 1 1 5 19a14 14 0 1 1 28 0M29 29l14 14M12 20l5 5 10-12',
]
const mq = matchMedia('(prefers-reduced-motion: reduce)')
let motion = !mq.matches
if (mq.matches) staticMode = true
$('#motion').checked = motion
root.classList.toggle('quiet', !motion)
if (innerWidth < 700 || navigator.hardwareConcurrency <= 4) $('#quality').value = 0
const state = {
  pointer: { x: 0, y: 0 },
  tap: false,
  card: null,
  project(x, y, offset) {
    const m = panels[chapter],
      mobile = innerWidth <= 860 || innerHeight >= innerWidth
    m.style.setProperty(
      '--dx',
      (mobile ? 0 : Math.max(-0.178, Math.min(0.178, x * 0.45)) * innerWidth) + 'px',
    )
    m.style.setProperty('--dy', Math.max(-0.032, Math.min(0.032, -y * 0.16)) * innerHeight + 'px')
    m.style.setProperty('--tilt', mobile ? '0deg' : -x * 9 + state.pointer.x * 1.7 + 'deg')
  },
}
let prevTap = 0
function pointer(e) {
  if (!motion || staticMode) return
  state.pointer.x = (e.clientX / innerWidth) * 2 - 1
  state.pointer.y = 1 - (2 * e.clientY) / innerHeight
  if (performance.now() - prevTap > 180) {
    state.tap = true
    prevTap = performance.now()
  }
}
addEventListener('pointermove', pointer)
addEventListener('pointerdown', pointer)
function hideMenus() {
  $('#prefs').hidden = true
  $('nav').classList.remove('show')
  $('#options').setAttribute('aria-expanded', false)
  $('#menu').setAttribute('aria-expanded', false)
}
function go(p) {
  hideMenus()
  if (modal.open) modal.close()
  scrollTo({ top: p * (root.scrollHeight - innerHeight), behavior: 'instant' })
  closing = p === 1 && motion && draw && !staticMode && position < 0.8 ? performance.now() : 0
  position = closing ? 0.827 : p
  dirty = true
  update(position)
}
function move(direction) {
  if (chapter === 2 || chapter === 3) {
    const n = chapter === 2 ? 6 : projects.length
    const idx = (item + direction + n) % n
    go(chapter === 2 ? 0.3 + (idx + 0.5) / 30 : 0.5 + ((idx + 0.5) * 0.3) / n)
  } else go(stops[Math.max(0, Math.min(4, chapter + direction))])
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!e.target.closest('header,#prefs')) hideMenus()
  if (!b) return
  if (b.dataset.go !== undefined) go(+b.dataset.go)
  if (b.dataset.dir) move(+b.dataset.dir)
  if (b.dataset.case !== undefined) showCase(+b.dataset.case)
})
$('#menu').onclick = () => {
  const show = !$('nav').classList.contains('show')
  hideMenus()
  $('nav').classList.toggle('show', show)
  $('#menu').setAttribute('aria-expanded', show)
}
$('#options').onclick = () => {
  const show = $('#prefs').hidden
  hideMenus()
  $('#prefs').hidden = !show
  $('#options').setAttribute('aria-expanded', show)
}
$('#quality').onchange = () => (dirty = true)
$('#motion').onchange = () => {
  motion = $('#motion').checked
  root.classList.toggle('quiet', !motion)
  dirty = true
  update(position, true)
}
mq.onchange = () => {
  $('#motion').checked = !mq.matches
  if (mq.matches && !staticMode) $('#simple').click()
  $('#motion').onchange()
}
$('#simple').onclick = () => {
  staticMode = !staticMode
  root.classList.toggle('ready', !staticMode && !!draw)
  $('#simple').textContent = tr(staticMode ? 'live' : 'simple')
  dirty = true
  update(position, true)
}
function translate() {
  root.lang = lang ? 'uk' : 'en'
  const help = {
    lang: ['Switch to Ukrainian', 'Перейти на англійську'],
    options: ['Visual settings', 'Графіка'],
    menu: ['Menu', 'Меню'],
    close: ['Close', 'Закрити'],
    preview: ['Open case', 'Переглянути проєкт'],
  }
  for (const [key, names] of Object.entries(help)) $('#' + key).setAttribute('aria-label', names[lang])
  all('[data-dir]').forEach((el) =>
    el.setAttribute(
      'aria-label',
      el.dataset.dir === '1' ? (lang ? 'Далі' : 'Next') : lang ? 'Назад' : 'Previous',
    ),
  )
  all('[data-i]').forEach((el) => (el.innerHTML = tr(el.dataset.i)))
  $('#simple').textContent = tr(staticMode ? 'live' : 'simple')
  $('#rail').innerHTML = stops
    .map(
      (p, i) =>
        '<button data-go="' +
        p +
        '" aria-label="' +
        tr(labels[i]) +
        '" title="' +
        tr(labels[i]) +
        '"></button>',
    )
    .join('')
  $('#smarks').innerHTML = services
    .map(
      ([title], i) =>
        '<button data-go="' + (0.3 + (i + 0.5) / 30) + '" aria-label="' + title[lang] + '"></button>',
    )
    .join('')
  all('#quality option').forEach(
    (el, i) =>
      (el.textContent = (lang ? ['Висока', 'Збалансована', 'Низька'] : ['High', 'Balanced', 'Low'])[i]),
  )
  update(position, true)
  dirty = true
}
$('#lang').onclick = () => {
  lang = 1 - lang
  translate()
}
function update(p, force = false) {
  const c = p < 0.15 ? 0 : p < 0.3 ? 1 : p < 0.5 ? 2 : p < 0.8 ? 3 : 4
  const i =
    c === 2
      ? Math.min(5, Math.floor((p - 0.3) * 30))
      : c === 3
        ? Math.min(projects.length - 1, Math.floor(((p - 0.5) * projects.length) / 0.3))
        : 0
  $('#progress').style.width = p * 100 + '%'
  if (c === 4) {
    const opacity = motion && !staticMode && draw ? Math.min(1, Math.max(0, (p - 0.86) / 0.09)) : 1
    panels[4].style.opacity = opacity
    panels[4].inert = opacity < 0.3
  }
  if (c === chapter && item === i && !force) return
  if (c !== 4) panels[4].style.opacity = ''
  chapter = c
  item = i
  state.card = null
  root.dataset.chapter = c
  panels.forEach((el, j) => {
    el.classList.toggle('on', c === j)
    el.inert = c !== j || (j === 4 && +el.style.opacity < 0.3)
  })
  $('#scroll').hidden = c !== 0
  $('#number').textContent = num(c)
  $('#name').textContent = tr(labels[c])
  all('#rail button').forEach((el, j) => el.classList.toggle('active', c === j))
  all('nav button').forEach((el, j) => el.classList.toggle('active', c === j + 1))
  if (c === 1) state.card = { title: tr('bioTitle'), side: -1, at: 0.218, speed: 5 }
  if (c === 2) {
    let [name, text, stack] = services[i]
    $('#serviceSymbol path').setAttribute('d', symbols[i])
    $('#sn').textContent = num(i) + ' / 06'
    $('#serviceTitle').textContent = name[lang]
    $('#serviceBody').textContent = text[lang]
    $('#serviceTech').textContent = stack
    all('#smarks button').forEach((el, j) => el.classList.toggle('active', i === j))
    state.card = { title: name[lang], side: i % 2 ? -1 : 1, at: 0.3 + (i + 0.5) / 30, speed: 24 }
  }
  if (c === 3) {
    let project = projects[i]
    $('#wn').textContent =
      num(i) + ' / 0' + projects.length + (i === 3 ? (lang ? '　Концепт' : '　Concept') : '')
    $('#workTitle').textContent = project.title
    $('#cover').src = 'lake/' + project.images[0]
    $('#cover').alt = project.title
    state.card = {
      title: project.title,
      side: i % 2 ? 1 : -1,
      at: 0.5 + ((i + 0.5) * 0.3) / projects.length,
      speed: 15,
    }
  }
  if (state.card) {
    let el = panels[c]
    state.card.el = el
    el.scrollTop = 0
    if (staticMode || !draw) state.project(0, 0, 0)
    el.classList.remove('scan')
    void el.offsetWidth
    el.classList.add('scan')
  }
}
function dialog(html) {
  article.innerHTML = html
  $('article h2').id = 'dialogTitle'
  if (!modal.open) modal.showModal()
  $('#close').focus({ preventScroll: true })
  modal.scrollTop = 0
}
function index() {
  dialog(
    '<small>' +
      tr('index') +
      '</small><h2>' +
      tr('selected') +
      '</h2>' +
      projects
        .map(
          (o, i) =>
            '<button class="row" data-case="' +
            i +
            '">' +
            o.title +
            (i === 3 ? (lang ? ' (концепт)' : ' (concept)') : '') +
            '<span>↗</span></button>',
        )
        .join('') +
      '<h2>' +
      tr('services') +
      '</h2>' +
      services.map(([a, b]) => '<p><strong>' + a[lang] + '</strong> — ' + b[lang] + '</p>').join('') +
      '<h2>' +
      tr('about') +
      '</h2><p>' +
      tr('bio') +
      ' ' +
      tr('approach') +
      '</p>' +
      $('.contacts').outerHTML,
  )
}
function showCase(i) {
  const o = projects[i],
    n = o.images.length
  dialog(
    '<small>' +
      o.tech +
      '</small><h2>' +
      o.title +
      '</h2><div class="gallery">' +
      (n > 1 ? '<button id="less" aria-label="Previous">←</button>' : '') +
      '<button class="zoom"><img alt="' +
      o.title +
      '"></button>' +
      (n > 1 ? '<button id="more" aria-label="Next">→</button>' : '') +
      '</div><p class="caption"></p>' +
      o.text
        .map(
          (txt, j) => '<small>' + tr(['task', 'solution', 'result'][j]) + '</small><p>' + txt[lang] + '</p>',
        )
        .join('') +
      (o.url
        ? '<a class="textlink" href="' + o.url + '" target="_blank" rel="noopener">' + tr('demo') + '</a>　 '
        : '') +
      '<button id="back" class="textlink">' +
      tr('back') +
      '</button>',
  )
  let slide = 0
  function display(delta) {
    slide = (slide + n + delta) % n
    $('.zoom img').src = 'lake/' + o.images[slide]
    $('.caption').textContent = slide + 1 + ' / ' + n + '　' + tr('zoom')
  }
  display(0)
  if (n > 1) {
    $('#less').onclick = () => display(-1)
    $('#more').onclick = () => display(1)
  }
  $('.zoom').onclick = () => $('.gallery').classList.toggle('large')
  $('#back').onclick = index
}
$('#close').onclick = () => modal.close()
$('#skip').onclick = index
$('#preview').onclick = $('#details').onclick = () => showCase(item)
addEventListener('keydown', (e) => {
  if (modal.open) {
    if (e.key === 'ArrowLeft') $('#less')?.click()
    if (e.key === 'ArrowRight') $('#more')?.click()
    return
  }
  if (e.key === 'Escape') hideMenus()
  if (e.target.matches('select,input')) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    move(e.key === 'ArrowLeft' ? -1 : 1)
  }
})
const progress = () => Math.max(0, Math.min(1, scrollY / (root.scrollHeight - innerHeight)))
position = progress()
translate()
const routes = ['shore', 'about', 'services', 'works', 'contact']
function navigate() {
  const index = routes.indexOf(location.hash.slice(1))
  if (index >= 0) go(stops[index])
}
addEventListener('hashchange', navigate)
navigate()
addEventListener('resize', () => {
  scrollTo({ top: position * (root.scrollHeight - innerHeight), behavior: 'instant' })
  dirty = true
  frames = 0
  last = 0
})
let due = 0,
  last = 0,
  t = 0,
  frames = 0,
  base = 0,
  slow = false,
  meta = {},
  fps = 0
const debug = params.has('stats')
if (params.has('art')) root.classList.add('art')
let firstRender = 0,
  historyFPS = [],
  lastViewport = '',
  firstPaint = 0
if (debug) {
  let output = document.createElement('output')
  output.id = 'perf'
  document.body.append(output)
}
function loop(now) {
  requestAnimationFrame(loop)
  if (document.hidden || modal.open) {
    last = 0
    frames = 0
    return
  }
  if (!dirty && now < due - 0.5) return
  const step = 1000 / 60
  due = Math.max(now - step * 0.8, due) + step
  const dt = last ? Math.min(0.1, (now - last) * 0.001) : 0.016
  last = now
  const to = progress()
  let next = motion && !staticMode ? position + (to - position) * (1 - Math.exp(-dt * 10)) : to
  if (closing) {
    if (to < 0.999 || !motion || staticMode) closing = 0
    else {
      const u = Math.min(1, Math.max(0, (now - closing) / 2400))
      next = 0.827 + 0.173 * u * u * (3 - 2 * u)
      if (u === 1) closing = 0
    }
  }
  if (Math.abs(next - to) < 0.00008) next = to
  const changed = next !== position || dirty
  if (changed) update(next)
  position = next
  if (!draw || staticMode) {
    dirty = false
    return
  }
  if (!motion && !changed) return
  if (motion) t += dt
  try {
    meta = draw(position, t, +$('#quality').value, motion, slow)
    if (!firstRender) {
      firstRender = performance.now()
      firstPaint = performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0
    }
    root.classList.add('ready')
  } catch (e) {
    console.error(e)
    fallback()
    return
  }
  slow = false
  dirty = false
  if (!motion) {
    frames = 0
    $('#status').textContent = ''
    return
  }
  if (!frames) base = now
  if (++frames > 1 && now - base >= 1600) {
    fps = Math.round((1000 * (frames - 1)) / (now - base))
    slow = fps < 29 && motion
    let stats =
      fps +
      ' fps · ' +
      Math.round(meta.ratio * 100) +
      '% · ' +
      meta.calls +
      ' calls · ' +
      meta.triangles +
      ' tris'
    $('#status').textContent = stats
    if (debug) {
      let id = innerWidth + '×' + innerHeight + ' / ' + $('#quality').selectedOptions[0].textContent
      if (id !== lastViewport) {
        historyFPS = []
        lastViewport = id
      }
      historyFPS.push(fps)
      if (historyFPS.length > 6) historyFPS.shift()
      $('#perf').textContent =
        id +
        ' · ' +
        stats +
        ' · samples ' +
        historyFPS.join(',') +
        ' · FCP ' +
        Math.round(firstPaint) +
        ' ms · first render ' +
        Math.round(firstRender) +
        ' ms'
    }
    frames = 0
  }
}
function fallback() {
  draw = null
  staticMode = true
  root.classList.remove('ready')
  $('#simple').hidden = true
  $('#status').textContent = 'WebGL unavailable'
  update(position, true)
}
requestAnimationFrame(loop)
const canvas = $('canvas')
$('#cover').onload = () => (dirty = true)
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fallback()
})
if (
  !params.has('fallback') &&
  canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
) {
  import('./scene.js')
    .then((m) => m.createScene(canvas, state))
    .then((fn) => {
      draw = fn
      dirty = true
    })
    .catch((e) => {
      console.error(e)
      fallback()
    })
} else fallback()
