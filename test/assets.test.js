// Een afbeelding met een andere maat dan zijn klasse wordt op de band geschaald en dus onscherp.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { LIMITS } = require('../src/common/timer.js')

const SRC = path.join(__dirname, '../src')
const page = fs.readFileSync(path.join(SRC, 'pages/index/index.ux'), 'utf8')

function classSize(name) {
  const rule = page.match(new RegExp(`\\.${name} \\{([^}]*)\\}`))[1]
  return ['width', 'height'].map((key) => Number(rule.match(new RegExp(`\\b${key}: (\\d+)px`))[1]))
}

function pngSize(src) {
  const header = fs.readFileSync(path.join(SRC, src))
  return [header.readUInt32BE(16), header.readUInt32BE(20)]
}

test('elke tekstafbeelding is precies zo groot als zijn klasse', () => {
  const images = [...page.matchAll(/<image class="([\w-]+)"[^>]* src="(\/[^"]+)"/g)]
    .map(([, name, src]) => [name, src])
    .concat(Object.keys(LIMITS).map((key) => ['setting-name', `/common/text/name-${key}.png`]))
  assert.equal(images.length, fs.readdirSync(path.join(SRC, 'common/text')).length)
  for (const [name, src] of images) assert.deepEqual(pngSize(src), classSize(name), src)
})
