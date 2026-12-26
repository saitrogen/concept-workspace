// Pictures for issues and reviews. Usage: npm run shots -- <folder> [address...]
// The folder is made in the tmp/ folder of the repository.
// An address is a page such as explore/ui-ux, or a concept such as ui-ux:toast.
import {mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
const [name = 'shots', ...asked] = process.argv.slice(2)
const targets = asked.length ? asked : ['explore', 'explore/ui-ux']
const out = new URL(`../../tmp/${name}/`, import.meta.url)
mkdirSync(out, {recursive:true})
// Cards draw their picture only when they come near the screen. Walk down the page first, then let every card rest.
async function drawAll(page) {
  const step = page.viewportSize().height / 2
  for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += step) {
    await page.evaluate(y => scrollTo(0, y), y)
    await page.waitForTimeout(100)
  }
  await page.waitForFunction(() => [...document.querySelectorAll('[data-scene]')].every(el => !el.checkVisibility() || el.firstElementChild), null, {timeout:30000})
  await page.evaluate(() => scrollTo(0, 0))
  // Reduced motion stops every picture. Turning it off again brings the motion button back and starts nothing.
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({reducedMotion})
    await page.waitForTimeout(150)
  }
}
const server = await createServer({server:{host:'127.0.0.1', port:0}, logLevel:'error'})
await server.listen()
const browser = await chromium.launch({channel:'chrome'})
try {
  for (const [label, width, height] of [['desktop', 1440, 900], ['phone', 375, 812]]) {
    const page = await browser.newPage({viewport:{width, height}})
    for (const target of targets) {
      const [area, concept] = target.split(':')
      // A new query gives each target a fresh page, so an open dialog never stays.
      await page.goto(`${server.resolvedUrls.local[0]}?${encodeURIComponent(target)}#${concept ? 'explore/' + area : area}`, {waitUntil:'networkidle'})
      const file = `${label}-${target.replace(/\W+/g, '-')}`
      const path = suffix => new URL(`${file}${suffix}.png`, out).pathname
      if (!concept) { await drawAll(page); await page.screenshot({path:path(''), fullPage:true}); continue }
      await page.locator(`article [data-open="${concept}"]`).click()
      const states = page.locator('dialog [data-state]')
      await page.locator('dialog').screenshot({path:path('-1')})
      for (let i = 1; i < await states.count(); i++) {
        await states.nth(i).click()
        await page.locator('dialog').screenshot({path:path(`-${i + 1}`)})
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
console.log('Saved in', out.pathname)
