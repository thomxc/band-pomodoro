// Timerlogica zonder afhankelijkheid van de band, zodat die in Node te testen is.
//
// Vela stopt een app zodra die naar de achtergrond gaat. Daarom telt niets hier
// seconden: een lopende fase bewaart zijn eindtijd (endAt) en rekent daarmee.

const MINUTE = 60000

export const LIMITS = {
  focus: { min: 5, max: 90, step: 5 },
  short: { min: 1, max: 30, step: 1 },
  long: { min: 5, max: 60, step: 5 },
  rounds: { min: 2, max: 8, step: 1 }
}

const DEFAULTS = { focus: 25, short: 5, long: 15, rounds: 4, keepOn: true }

// remaining === null: de fase is nog niet gestart en volgt de ingestelde duur.
// total: duur van de gestarte fase, los van latere wijzigingen in de instellingen.
function idle(phase, done, settings) {
  return { phase, done, settings, running: false, endAt: 0, remaining: null, total: 0 }
}

export function createState() {
  return idle('focus', 0, Object.assign({}, DEFAULTS))
}

export function isStarted(state) {
  return state.remaining !== null
}

export function getTotal(state) {
  return isStarted(state) ? state.total : state.settings[state.phase] * MINUTE
}

export function getRemaining(state, now) {
  if (!isStarted(state)) return getTotal(state)
  if (!state.running) return state.remaining
  // Bovengrens voor als de klok van de band wordt teruggezet.
  return Math.min(state.total, Math.max(0, state.endAt - now))
}

export function start(state, now) {
  if (state.running) return state
  const remaining = getRemaining(state, now)
  return Object.assign({}, state, {
    running: true,
    total: getTotal(state),
    remaining,
    endAt: now + remaining
  })
}

export function pause(state, now) {
  if (!state.running) return state
  return Object.assign({}, state, { running: false, remaining: getRemaining(state, now) })
}

export function reset(state) {
  return idle(state.phase, state.done, state.settings)
}

// Naar de volgende fase. Ook een overgeslagen focusronde telt mee in de cyclus.
export function next(state) {
  const settings = state.settings
  if (state.phase === 'focus') {
    const done = state.done + 1
    return idle(done >= settings.rounds ? 'long' : 'short', done, settings)
  }
  return idle('focus', state.phase === 'long' ? 0 : state.done, settings)
}

// Ronde om te tonen: tijdens focus de huidige, tijdens een pauze de zojuist voltooide.
export function getRound(state) {
  const round = state.phase === 'focus' ? state.done + 1 : state.done
  return Math.min(round, state.settings.rounds)
}

export function isFinished(state, now) {
  return state.running && getRemaining(state, now) === 0
}

export function adjust(state, key, direction) {
  const limit = LIMITS[key]
  const value = state.settings[key] + direction * limit.step
  const settings = Object.assign({}, state.settings)
  settings[key] = Math.min(limit.max, Math.max(limit.min, value))
  return Object.assign({}, state, { settings })
}

export function toggleKeepOn(state) {
  const settings = Object.assign({}, state.settings, { keepOn: !state.settings.keepOn })
  return Object.assign({}, state, { settings })
}

// Getoonde seconden, naar boven afgerond zodat 00:00 pas verschijnt als de fase om is.
export function getSeconds(state, now) {
  return Math.ceil(getRemaining(state, now) / 1000)
}

// Tiental en eenheid van een getal onder de honderd.
export function toDigits(n) {
  return [Math.floor(n / 10), n % 10]
}

// Leest opgeslagen data; alles wat niet klopt valt terug op de standaardwaarden.
export function deserialize(text) {
  const fresh = createState()
  let raw
  try {
    raw = JSON.parse(text)
  } catch (e) {
    return fresh
  }
  if (!raw || typeof raw !== 'object' || !raw.settings) return fresh

  const settings = fresh.settings
  Object.keys(LIMITS).forEach((key) => {
    const value = raw.settings[key]
    if (Number.isInteger(value) && value >= LIMITS[key].min && value <= LIMITS[key].max) {
      settings[key] = value
    }
  })
  if (typeof raw.settings.keepOn === 'boolean') settings.keepOn = raw.settings.keepOn

  if (['focus', 'short', 'long'].indexOf(raw.phase) < 0) return fresh
  if (!Number.isInteger(raw.done) || raw.done < 0) return fresh
  const state = idle(raw.phase, raw.done, settings)

  const valid = [raw.remaining, raw.total, raw.endAt].every((n) => Number.isFinite(n) && n >= 0)
  if (!valid || raw.total === 0 || raw.remaining > raw.total) return state
  return Object.assign(state, {
    running: raw.running === true,
    remaining: raw.remaining,
    total: raw.total,
    endAt: raw.endAt
  })
}
