import { grades, litres, specs, reserve } from './fuel.mjs'
import { rupiah } from './economy.mjs'

const $ = (s) => document.querySelector(s)
export function fuelPanel({ id, name, expected, account, hint, stopped, dialog, visitPump, order }) {
  const { capacity, options, cruise } = specs[id]
  const space = capacity - expected
  const ready = hint === 'Isi BBM' && stopped
  const aid = !expected && stopped
  const serial = account.data.fuel?.serial ?? 0
  const balance = account.data.balance
  const min = Math.min(space, 500)
  const range =
    id === 5
      ? '± ' + (expected / 11000).toFixed(1).replace('.', ',') + ' jam jalan'
      : '± ' + Math.floor(expected / (10 * cruise)) + ' km'
  const info = !space
    ? 'Tangki sudah penuh.'
    : !stopped
      ? 'Berhenti dahulu sebelum mengisi BBM.'
      : hint
        ? hint + ' • Ikuti arah panah jalur 01.'
        : 'Berhenti di samping dispenser jalur 01 di SPBU Manahan.'
  const buy = ready && space > 0
  dialog(
    ready ? 'SPBU Manahan' : 'Bahan bakar',
    `<section class="fuelPanel">
  <div class="fuelInfo">
    <div class="fuelLine"><b>${name}</b><span>${range}</span></div>
    <div class="tankBar"><i style="width:${(100 * expected) / capacity}%"></i><i id="extraFuel"></i></div>
    <div class="fuelLine"><span>${litres(expected)} dari ${litres(capacity)}</span><b>${rupiah(balance)}</b></div>
    ${
      buy
        ? `<div class="fuelGrades">${options.map((g) => `<button data-grade="${g}" style="--grade:${grades[g].color}"><strong>${grades[g].name}</strong>${rupiah(1000 * grades[g].rate)} / L</button>`).join('')}</div>`
        : `<p>${options.map((g) => grades[g].name).join(' / ')} • ${info}</p>
      ${space && !hint && stopped && expected ? '<button class="yellow" id="findFuel">Ke SPBU Manahan</button>' : ''}`
    }
    ${aid ? `<button id="fuelAid">Bantuan darurat • ${litres(reserve(id))} gratis</button>` : ''}
  </div>
  ${
    buy
      ? `<div class="fuelOrder">
    <div class="fuelLine"><label for="fuelAmount">Volume</label><strong id="volume"></strong></div>
    <input type="range" id="fuelAmount" min="${min}" max="${space}" step="1" value="${Math.min(1000, space)}">
    <div class="fuelChoices"><button data-ml="1000">1 L</button><button data-ml="5000">5 L</button><button data-ml="saldo">Saldo</button><button data-ml="full">Penuh</button></div>
    <div class="fuelLine"><span id="afterFuel"></span><strong id="fuelPrice"></strong></div>
    <button id="fillFuel" class="yellow">Isi dan bayar</button>
    <small>Jalur 01 • Mesin mati selama pengisian</small>
  </div>`
      : ''
  }</section>`,
  )
  const submit = (grade, ml) => order({ id, expected, grade, ml, serial })
  if ($('#findFuel')) $('#findFuel').onclick = visitPump
  if (aid) $('#fuelAid').onclick = () => submit('aid', reserve(id))
  if (!buy) return
  let grade = options[0]
  const amount = $('#fuelAmount'),
    pay = $('#fillFuel')
  function draw() {
    const ml = Number(amount.value),
      cost = ml * grades[grade].rate,
      left = balance - cost
    $('#volume').textContent = litres(ml)
    $('#extraFuel').style.width = (100 * ml) / capacity + '%'
    $('#fuelPrice').textContent = rupiah(cost)
    $('#afterFuel').textContent = left < 0 ? 'Kurang ' + rupiah(-left) : 'Sisa ' + rupiah(left)
    pay.disabled = left < 0
    for (const btn of document.querySelectorAll('[data-grade]'))
      btn.setAttribute('aria-pressed', btn.dataset.grade === grade)
  }
  for (const btn of document.querySelectorAll('[data-grade]'))
    btn.onclick = () => {
      grade = btn.dataset.grade
      draw()
    }
  for (const btn of document.querySelectorAll('[data-ml]'))
    btn.onclick = () => {
      const value = btn.dataset.ml
      amount.value =
        value === 'full'
          ? space
          : value === 'saldo'
            ? Math.floor(balance / grades[grade].rate)
            : Number(value)
      draw()
    }
  amount.oninput = draw
  pay.onclick = () => submit(grade, Number(amount.value))
  draw()
}
