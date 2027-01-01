// Measure intervals between animation callbacks, independently of simulation speed.
export function frameSample() {
  const intervals = []
  // Count completed intervals in (0, 1000], (1000, 2000], ... of active time.
  // Leave empty seconds at zero during a stall. Ignore the partial last second.
  const buckets = Array(30).fill(0)
  const epsilon = 1e-6
  let previous,
    elapsed = 0
  return {
    suspend() {
      previous = undefined
    },
    frame(now) {
      if (previous !== undefined && now > previous) {
        const dt = now - previous
        intervals.push(dt)
        elapsed += dt
        const second = Math.max(0, Math.ceil((elapsed - epsilon) / 1000) - 1)
        if (second < buckets.length) buckets[second]++
      }
      previous = now
      return Math.max(0, Math.ceil((30000 - elapsed - epsilon) / 1000))
    },
    result() {
      if (!intervals.length) return null
      intervals.sort((a, b) => a - b)
      return {
        fps: (1000 * intervals.length) / elapsed,
        p95: intervals[Math.ceil(intervals.length * 0.95) - 1],
        seconds: elapsed / 1000,
        frames: intervals.length,
        perSecond: buckets.slice(0, Math.floor((elapsed + epsilon) / 1000)),
      }
    },
  }
}

export function performanceTest({ dialog, close, toast, graphics, resolutionMode, canvas, context, assetsReady }) {
  const find = (id) => document.getElementById(id)
  const pause = find('pause')
  let load, sample, report, countdown, sceneReady, firstDraw
  function resolution() {
    return canvas.width + ' × ' + canvas.height
  }
  // Only sample while benchmarking. Keep text out of the dialog HTML because
  // street names can come from map data. No device identifiers or network calls.
  let changes, previousContext
  function record(second) {
    const view = canvas.width > canvas.height ? 'Lanskap' : canvas.width < canvas.height ? 'Potret' : 'Persegi'
    const value = [view, resolution(), ...context()].join(' • ')
    if (value === previousContext) return
    changes.push(second + ' dtk • ' + value)
    previousContext = value
  }
  const target = resolutionMode === '1080p' ? 30 : resolutionMode === 'auto' ? 45 : null
  let startSize, perSecond
  function finish() {
    const stats = sample.result()
    sample = null
    delete pause.dataset.seconds
    pause.setAttribute('aria-label', 'Jeda')
    if (!stats) return
    const bytes = performance.memory?.usedJSHeapSize
    const endSize = resolution()
    report = [
      ['FPS rata-rata', stats.fps.toFixed(1)],
      ['Waktu frame P95', stats.p95.toFixed(1) + ' ms'],
      ['Muat awal', load],
      ['Heap JS akhir', bytes ? (bytes / 1048576).toFixed(1) + ' MiB' : 'Tidak tersedia'],
      ['Durasi aktif', stats.seconds.toFixed(1) + ' dtk'],
      ['Interval frame', stats.frames],
      ['Resolusi render', startSize === endSize ? endSize : startSize + ' → ' + endSize],
      ['Grafis', graphics],
    ]
    perSecond = stats.perSecond
    if (perSecond.length) {
      report.push(['FPS minimum (1 dtk)', Math.min(...perSecond)])
      if (target) {
        const below = perSecond.filter((fps) => fps < target).length
        report.push(['Di bawah ' + target + ' FPS', below + ' dari ' + perSecond.length + ' dtk'])
      }
    }
    toast('Uji selesai • ' + report[0][1] + ' FPS • Hasil di menu Jeda')
  }
  function open() {
    dialog(
      'Uji performa',
      (report
        ? '<dl id="stats">' +
          report.map(([name, value]) => '<div><dt>' + name + '</dt><dd>' + value + '</dd></div>').join('') +
          '</dl><p>95% interval frame berada di bawah atau sama dengan nilai P95. Heap JS hanya perkiraan memori JavaScript.</p>'
        : '<p>Muat awal hingga render pertama • ' + load + '</p>') +
        '<p>Mainkan rute yang sama selama 30 detik untuk membandingkan perangkat. Waktu jeda, studio dan tab tersembunyi dilewati. Hasil tersedia di menu Jeda hingga dimuat ulang.</p>' +
        '<div class="row"><button class="yellow" id="startTest">Mulai uji 30 dtk</button>' +
        (report ? '<button id="saveTest">Unduh hasil</button>' : '') +
        '</div>',
    )
    find('startTest').onclick = () => {
      startSize = resolution()
      changes = []
      previousContext = undefined
      report = null
      sample = frameSample()
      countdown = undefined
      close()
    }
    if (report)
      find('saveTest').onclick = () => {
        const file = document.createElement('a')
        const lines = report.map(([name, value]) => name + ' • ' + value)
        const seconds = (ms) => (ms / 1000).toFixed(2) + ' dtk'
        if (perSecond.length) lines.push('FPS per detik aktif penuh • ' + perSecond.join(', '))
        lines.push('', 'Tahapan muat awal', 'Navigasi hingga aset siap • ' + seconds(assetsReady),
          'Penyiapan adegan • ' + seconds(sceneReady - assetsReady),
          'Frame pertama • ' + seconds(firstDraw - sceneReady))
        lines.push('', 'Kondisi selama uji (waktu aktif)', 'Waktu • Orientasi • Render • Moda • Lokasi • Kamera • Cuaca • Audio', ...changes)
        file.href = URL.createObjectURL(
          new Blob(['Numpak Opo? • Solo\n' + lines.join('\n')], { type: 'text/plain;charset=utf-8' }),
        )
        file.download = 'numpak-opo-performa.txt'
        file.click()
        setTimeout(() => URL.revokeObjectURL(file.href), 30000)
      }
  }
  return {
    ready() {
      sceneReady = performance.now()
    },
    menu(button) {
      button.textContent = sample ? 'Akhiri uji' : report ? 'Hasil uji' : 'Uji performa'
      button.onclick = () => {
        if (sample) finish()
        open()
      }
    },
    suspend() {
      sample?.suspend()
    },
    frame(now) {
      firstDraw ??= performance.now()
      load ??= (firstDraw / 1000).toFixed(2) + ' dtk'
      if (!sample || document.hidden) return
      const left = sample.frame(now)
      if (left !== countdown) record(30 - left)
      if (!left) return finish()
      if (left !== countdown) {
        countdown = left
        pause.dataset.seconds = left + 's'
        pause.setAttribute('aria-label', 'Jeda • Sisa uji ' + left + ' detik')
      }
    },
  }
}
