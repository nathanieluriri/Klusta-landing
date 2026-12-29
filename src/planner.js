const PLANS = [
  { name: 'Starter', price: 12500, hours: 10, places: 1 },
  { name: 'Community', price: 27000, hours: 25, places: 2 },
  { name: 'Pro', price: 41000, hours: 50, places: 4 },
]
const PACKS = [[10, 13500], [5, 7000], [1, 1500]]
const naira = (n) => `₦${n.toLocaleString('en-US')}`

/* The cheapest packs that cover the hours. A bigger pack can cost less than the exact number of single hours. */
export function extra(hours) {
  let best = Infinity
  for (let ten = 0; ten <= Math.ceil(hours / 10); ten++) for (let five = 0; five <= 2; five++) {
    const one = Math.max(0, hours - ten * 10 - five * 5)
    best = Math.min(best, ten * PACKS[0][1] + five * PACKS[1][1] + one * PACKS[2][1])
  }
  return best
}

export function pick(hours, places) {
  return PLANS.filter((p) => p.places >= places)
    .map((p) => ({ ...p, over: Math.max(0, hours - p.hours), total: p.price + extra(Math.max(0, hours - p.hours)) }))
    .sort((a, b) => a.total - b.total || b.hours - a.hours)[0]
}

export function planner(form) {
  const get = (s) => document.querySelector(s)
  const draw = () => {
    const events = +get('#events').value, long = +get('#long').value, hours = events * long
    const places = +form.elements.places.value, p = pick(hours, places)
    get('#events-out').textContent = events
    get('#long-out').textContent = `${long} ${long === 1 ? 'hour' : 'hours'}`
    get('#best').textContent = p.name
    get('#cost').textContent = `${naira(p.total)} for the month`
    get('#why').textContent = `${hours} ${hours === 1 ? 'hour' : 'hours'} of streaming. ${p.name} gives you ${p.hours}` + (p.over ? `, plus ${p.over} extra ${p.over === 1 ? 'hour' : 'hours'} for ${naira(p.total - p.price)}.` : '.')
    document.querySelectorAll('[data-plan]').forEach((el) => el.classList.toggle('best', el.dataset.plan === p.name))
  }
  form.addEventListener('input', draw)
  form.addEventListener('submit', (e) => e.preventDefault())
  draw()
}
