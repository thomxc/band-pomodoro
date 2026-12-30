// Tekent alle tekst en het icoon als PNG op exacte pixelgrootte.
// De Band 8 Pro negeert font-size en toont elke <text> in een vaste kleine letter;
// afbeeldingen toont hij wel op ware grootte.
//
// Vereist Playwright met Chromium en het lettertype Inter: node tools/render-assets.js
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')

const COMMON = path.join(__dirname, '../src/common')
const OUT = path.join(COMMON, 'text')
const WHITE = '#ffffff'
const GREY = '#a8a8a8'
const DIGITS = [...'0123456789']

// De afmetingen moeten gelijk zijn aan die van de bijbehorende klasse in index.ux.
const images = []
const add = (name, text, width, height, size, color, weight = 500) =>
  images.push({ name, text, width, height, size, color, weight })

// Fasenamen in de kleuren van PHASES in index.ux.
add('phase-focus', 'Focus', 240, 40, 30, '#ff6b57')
add('phase-short', 'Pauze', 240, 40, 30, '#3ecf8e')
add('phase-long', 'Lange pauze', 240, 40, 30, '#5aa9ff')

DIGITS.forEach((d) => add('time-' + d, d, 56, 104, 84, WHITE))
add('time-colon', ':', 28, 104, 84, WHITE)

DIGITS.forEach((d) => add('round-' + d, d, 18, 32, 24, GREY))
add('round-label', 'Ronde', 80, 32, 24, GREY)
add('round-of', 'van', 56, 32, 24, GREY)

add('action-start', 'Start', 200, 48, 34, '#000000', 600)
add('action-pause', 'Pauzeer', 200, 48, 34, '#000000', 600)
add('action-resume', 'Ga verder', 200, 48, 34, '#000000', 600)

add('reset', 'Reset', 120, 40, 26, WHITE)
add('skip', 'Sla over', 120, 40, 26, WHITE)
add('settings', 'Instellen', 120, 40, 26, WHITE)
add('done', 'Klaar', 120, 40, 26, WHITE)

add('minus', '−', 40, 40, 40, WHITE)
add('plus', '+', 40, 40, 40, WHITE)
add('name-focus', 'Focus', 148, 28, 22, GREY)
add('name-short', 'Pauze', 148, 28, 22, GREY)
add('name-long', 'Lange pauze', 148, 28, 22, GREY)
add('name-rounds', 'Rondes', 148, 28, 22, GREY)
DIGITS.forEach((d) => add('value-' + d, d, 20, 36, 28, WHITE))
add('value-min', 'min', 64, 36, 28, WHITE)
add('screen-on', 'Scherm aan: ja', 240, 40, 26, WHITE)
add('screen-off', 'Scherm aan: nee', 240, 40, 26, WHITE)

const icon = `<svg width="96" height="96" viewBox="0 0 192 192" style="display:block">
  <circle cx="96" cy="96" r="96" fill="#1c1c1c"/>
  <circle cx="96" cy="106" r="58" fill="#ff6b57"/>
  <path d="M96 50C84 36 70 38 64 44c8 10 20 12 32 6 12 6 24 4 32-6-6-6-20-8-32 6z" fill="#3ecf8e"/>
  <path d="M96 72v36l22 14" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage()

  const save = async (file, width, height, html) => {
    await page.setViewportSize({ width, height })
    await page.setContent('<style>body{margin:0}</style>' + html)
    await page.screenshot({ path: file, omitBackground: true })
  }

  await save(path.join(COMMON, 'logo.png'), 96, 96, icon)
  for (const { name, text, width, height, size, color, weight } of images) {
    await save(
      path.join(OUT, name + '.png'),
      width,
      height,
      `<div id="box" style="width:${width}px;height:${height}px;display:flex;align-items:center;
        justify-content:center;white-space:nowrap;font:${weight} ${size}px Inter;
        font-feature-settings:'tnum';color:${color}"><span>${text}</span></div>`
    )
    const textWidth = await page.evaluate(() => {
      if (!document.fonts.check('16px Inter')) throw new Error('Inter ontbreekt')
      return document.querySelector('span').getBoundingClientRect().width
    })
    if (textWidth > width) throw new Error(`${name} past niet: ${textWidth} > ${width}`)
  }
  await browser.close()
  console.log(images.length + ' tekstafbeeldingen en het icoon gemaakt')
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
