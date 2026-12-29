const NS = 'http://www.w3.org/2000/svg'

export function dials(form, svg) {
  const a = form.querySelector('#na'), b = form.querySelector('#nb')
  const lines = []
  for (let i = 0; i < 80; i++) {
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('fill', 'none')
    p.setAttribute('stroke-linecap', 'round')
    p.setAttribute('stroke', i < 40 ? '#ff5b1f' : i % 2 ? '#f58ad2' : '#ff9fdc')
    svg.append(p); lines.push(p)
  }
  const draw = () => {
    const na = +a.value, nb = +b.value, n = na + nb
    form.querySelector('#na-out').textContent = `${na} Mbps`
    form.querySelector('#nb-out').textContent = `${nb} Mbps`
    form.querySelector('#sum').textContent = n
    const w = Math.min(8.2, 250 / n), gap = w * 1.22, y0 = 210 - ((n - 1) * gap) / 2
    const slots = Array.from({ length: n }, (_, i) => i), step = n / na, five = new Set()
    for (let i = 0; i < na; i++) five.add(Math.min(n - 1, Math.floor(i * step + step / 2)))
    const rest = slots.filter((s) => !five.has(s)), mine = [...five].sort((p, q) => p - q)
    lines.forEach((p, i) => {
      const first = i < 40, k = first ? i : i - 40, on = k < (first ? na : nb)
      if (!on) { p.setAttribute('d', ''); return }
      const m = first ? na : nb, c = first ? 78 : 342, g = Math.min(gap, 130 / m)
      const from = c + (k - (m - 1) / 2) * g, to = y0 + (first ? mine[k] : rest[k]) * gap
      p.setAttribute('stroke-width', w.toFixed(2))
      p.setAttribute('d', `M-20 ${from.toFixed(1)}C190 ${from.toFixed(1)} 230 ${to.toFixed(1)} 390 ${to.toFixed(1)}H680`)
    })
  }
  form.addEventListener('input', draw)
  form.addEventListener('submit', (e) => e.preventDefault())
  draw()
}
