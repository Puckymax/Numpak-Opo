const $ = (selector) => document.querySelector(selector)
const stage = $('#stage')
const grid = $('#grid')
const number = (i) => String(i + 1).padStart(2, '0')
const picks = [0, 2]
let comparing = false,
  active = 0,
  rear = false,
  playing
const playIcon = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4v16l13-8Z"/></svg>'
const stopIcon = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 5h14v14H5Z"/></svg>'
function stop() {
  if (!playing) return
  const { player, button } = playing
  playing = null
  player.pause()
  button.setAttribute('aria-pressed', 'false')
  button.querySelector('svg').outerHTML = playIcon
}
function listen(button, clip) {
  const same = button === playing?.button
  stop()
  if (same) return
  const player = new Audio(clip.source)
  player.volume = 0.65
  playing = { player, button }
  $('#message').textContent = ''
  button.setAttribute('aria-pressed', 'true')
  button.querySelector('svg').outerHTML = stopIcon
  player.onended = () => {
    if (playing?.player === player) stop()
  }
  player.play().catch(() => {
    if (playing?.player !== player) return
    stop()
    $('#message').textContent = 'Suara tidak bisa diputar. Coba ketuk lagi.'
  })
}
function highlight() {
  for (const [i, article] of [...stage.children].entries()) {
    article.classList.toggle('active', i === active)
    article.querySelector('.focus')?.setAttribute('aria-pressed', String(i === active))
  }
  for (const [i, button] of [...grid.children].entries()) {
    button.setAttribute('aria-pressed', String(i === picks[active]))
    button.classList.toggle('other', comparing && i === picks[1 - active])
  }
  $('#guide').textContent = comparing ? 'Pilih kendaraan ' + (active ? 'B' : 'A') : 'Pilih kendaraan'
}
function focusSlot(slot) {
  if (active !== slot) stop()
  active = slot
  highlight()
}
function choose(i) {
  if (comparing && i === picks[1 - active]) {
    focusSlot(1 - active)
    return
  }
  picks[active] = i
  draw()
}
function move(by) {
  let i = picks[active]
  do i = (i + by + vehicles.length) % vehicles.length
  while (comparing && i === picks[1 - active])
  choose(i)
}
function draw() {
  stop()
  stage.replaceChildren()
  stage.classList.toggle('pair', comparing)
  for (const [slot, id] of picks.slice(0, comparing ? 2 : 1).entries()) {
    const vehicle = vehicles[id]
    const article = document.createElement('article')
    article.innerHTML = `
      <div class="picture">
        <img alt="${vehicle.name}, tampak ${rear ? 'belakang' : 'depan'}">
        <span class="count">${number(id)} <em>/ ${vehicles.length}</em></span>
        ${comparing ? `<button class="focus" aria-label="Pilih kolom ${slot ? 'B' : 'A'}">${slot ? 'B' : 'A'}</button>` : ''}
      </div>
      <div class="caption"><div><small>${vehicle.type}</small><h2>${vehicle.name}</h2></div>
      <div class="sounds"></div></div>`
    const img = article.querySelector('img')
    img.src = vehicle.images[Number(rear)]
    article.querySelector('.picture').style.setProperty('--scene', 'url(' + img.src + ')')
    if (comparing) {
      article.querySelector('.picture').onclick = () => focusSlot(slot)
    } else {
      for (const dir of [-1, 1]) {
        const button = document.createElement('button')
        button.className = dir < 0 ? 'prev' : 'next'
        button.setAttribute('aria-label', dir < 0 ? 'Sebelumnya' : 'Berikutnya')
        button.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
        button.onclick = () => {
          move(dir)
          stage.querySelector('.' + button.className).focus({ preventScroll: true })
        }
        article.querySelector('.picture').append(button)
      }
    }
    for (const clip of vehicle.audio) {
      const button = document.createElement('button')
      button.innerHTML = playIcon + clip.title
      button.setAttribute('aria-label', clip.title + ' ' + vehicle.name)
      button.setAttribute('aria-pressed', 'false')
      button.onclick = () => {
        focusSlot(slot)
        listen(button, clip)
      }
      article.querySelector('.sounds').append(button)
    }
    stage.append(article)
  }
  highlight()
}
vehicles.forEach((v, i) => {
  const button = document.createElement('button')
  button.innerHTML = '<img alt=""><span>' + v.name + '</span>'
  button.querySelector('img').src = v.images[0]
  button.onclick = (event) => {
    choose(i)
    if (event.detail && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' })
  }
  grid.append(button)
})
$('#compare').onclick = () => {
  if (comparing) picks[0] = picks[active]
  comparing = !comparing
  if (picks[1] === picks[0]) picks[1] = (picks[0] + 1) % vehicles.length
  active = Number(comparing)
  $('#compare').setAttribute('aria-pressed', String(comparing))
  $('#compare span').textContent = comparing ? 'Satu kendaraan' : 'Bandingkan'
  draw()
}
for (const side of ['front', 'back'])
  $('#' + side).onclick = () => {
    rear = side === 'back'
    $('#front').setAttribute('aria-pressed', String(!rear))
    $('#back').setAttribute('aria-pressed', String(rear))
    draw()
  }
$('#info').onclick = () => {
  stop()
  $('pre').textContent = credits
  $('dialog').showModal()
}
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || $('dialog').open) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    move(e.key === 'ArrowLeft' ? -1 : 1)
  }
  if (e.key.toLowerCase() === 'z') stage.children[active].querySelector('.sounds button').click()
  if (e.key === 'Escape') stop()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('pagehide', stop)
draw()
