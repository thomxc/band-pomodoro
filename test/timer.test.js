const test = require('node:test')
const assert = require('node:assert/strict')
const t = require('../src/common/timer.js')

const MIN = 60000
const NOW = 1_800_000_000_000

test('nieuwe timer staat klaar op 25:00 focus', () => {
  const s = t.createState()
  assert.equal(s.phase, 'focus')
  assert.equal(t.getSeconds(s, NOW), 25 * 60)
})

test('resterende tijd klopt na een periode zonder ticks', () => {
  const s = t.start(t.createState(), NOW)
  assert.equal(t.getRemaining(s, NOW + 10 * MIN), 15 * MIN)
  assert.equal(t.isFinished(s, NOW + 25 * MIN - 1), false)
  assert.equal(t.isFinished(s, NOW + 25 * MIN), true)
  assert.equal(t.getRemaining(s, NOW + 99 * MIN), 0)
})

test('pauzeren bevriest de tijd en hervatten gaat daar verder', () => {
  let s = t.pause(t.start(t.createState(), NOW), NOW + 5 * MIN)
  assert.equal(t.getRemaining(s, NOW + 60 * MIN), 20 * MIN)
  s = t.start(s, NOW + 60 * MIN)
  assert.equal(t.getRemaining(s, NOW + 61 * MIN), 19 * MIN)
})

test('lange pauze na vier focusrondes, daarna een nieuwe cyclus', () => {
  let s = t.createState()
  const phases = []
  for (let i = 0; i < 9; i++) {
    phases.push(s.phase)
    s = t.next(s)
  }
  assert.deepEqual(phases, [
    'focus', 'short', 'focus', 'short', 'focus', 'short', 'focus', 'long', 'focus'
  ])
  assert.equal(s.done, 1)
})

test('getoonde ronde loopt mee en blijft binnen het aantal rondes', () => {
  let s = t.createState()
  const rounds = []
  for (let i = 0; i < 9; i++) {
    rounds.push(t.getRound(s))
    s = t.next(s)
  }
  assert.deepEqual(rounds, [1, 1, 2, 2, 3, 3, 4, 4, 1])
  assert.equal(t.getRound(Object.assign({}, t.createState(), { done: 6 })), 4)
})

test('volgende fase start niet vanzelf', () => {
  assert.equal(t.next(t.start(t.createState(), NOW)).running, false)
})

test('reset herstelt de fase maar behoudt de rondes', () => {
  let s = t.next(t.next(t.createState()))
  s = t.reset(t.start(s, NOW))
  assert.equal(s.done, 1)
  assert.equal(t.getRemaining(s, NOW), 25 * MIN)
})

test('instellingen wijzigen een klaarstaande fase, niet een lopende', () => {
  assert.equal(t.getRemaining(t.adjust(t.createState(), 'focus', 1), NOW), 30 * MIN)
  const running = t.adjust(t.start(t.createState(), NOW), 'focus', 1)
  assert.equal(t.getRemaining(running, NOW), 25 * MIN)
  assert.equal(t.getTotal(running), 25 * MIN)
  assert.equal(t.getRemaining(t.reset(running), NOW), 30 * MIN)
})

test('instellingen blijven binnen de grenzen', () => {
  for (const key of Object.keys(t.LIMITS)) {
    let s = t.createState()
    for (let i = 0; i < 100; i++) s = t.adjust(s, key, 1)
    assert.equal(s.settings[key], t.LIMITS[key].max)
    for (let i = 0; i < 100; i++) s = t.adjust(s, key, -1)
    assert.equal(s.settings[key], t.LIMITS[key].min)
  }
})

test('teruggezette klok verlengt de fase niet', () => {
  const s = t.start(t.createState(), NOW)
  assert.equal(t.getRemaining(s, NOW - 60 * MIN), 25 * MIN)
})

test('seconden worden naar boven afgerond', () => {
  const s = t.start(t.createState(), NOW)
  assert.equal(t.getSeconds(s, NOW + 1), 25 * 60)
  assert.equal(t.getSeconds(s, NOW + 1000), 25 * 60 - 1)
  assert.equal(t.getSeconds(s, NOW + 25 * MIN - 1), 1)
  assert.equal(t.getSeconds(s, NOW + 25 * MIN), 0)
})

test('getallen worden in twee cijfers gesplitst', () => {
  assert.deepEqual([0, 5, 25, 90].map(t.toDigits), [[0, 0], [0, 5], [2, 5], [9, 0]])
})

test('opslaan en laden behoudt elke toestand', () => {
  const idle = t.toggleKeepOn(t.adjust(t.createState(), 'rounds', 1))
  const running = t.start(idle, NOW)
  const paused = t.pause(running, NOW + MIN)
  for (const s of [idle, running, paused]) {
    assert.deepEqual(t.deserialize(JSON.stringify(s)), s)
  }
})

test('kapotte opslag valt terug op standaardwaarden', () => {
  const fresh = t.createState()
  for (const text of ['', undefined, 'null', '{', '[]', '{"settings":{"focus":-1}}']) {
    assert.deepEqual(t.deserialize(text), fresh)
  }
  const bad = Object.assign(t.start(fresh, NOW), { endAt: 'x' })
  assert.deepEqual(t.deserialize(JSON.stringify(bad)), fresh)
})
