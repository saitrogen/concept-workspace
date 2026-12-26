// Specification 014 in the browser: copying, motion, fit, and the way into and out of an entry.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {domains} from '../src/shared/library.js'
import {scenes} from '../src/scenes/registry.js'
import {panels} from '../src/shared/presentation.js'
import {checkExpected} from './expected.js'

const older = JSON.parse(readFileSync(new URL('older-concepts.json', import.meta.url)))
const entries = domains.flatMap(area => area.groups.flatMap(group => group.concepts.map(x => ({x, area, group, address:`#explore/${area.id}/${group.id}/${x.id}`}))))
const fill = (x, pick) => x.words.text.replace(/\{([^{}]+)\}/g, (slot, name) => x.words.choices[name].at(pick))

export async function checkMoving(browser, url, part, soft, closeEntry, reload) {
  // The parts below walk the library, so a lost entry would be skipped without this.
  await soft('expected entries', () => checkExpected(domains))
  async function open(options = {}, setup) {
    const context = await browser.newContext({viewport:{width:1440, height:900}, permissions:['clipboard-read','clipboard-write'], ...options})
    const page = await context.newPage()
    page.setDefaultTimeout(8000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GPU|WebGL/.test(m.text())) errors.push(m.text()) })
    await setup?.(page)
    const go = async hash => {
      await page.evaluate(hash => location.hash = hash, hash).catch(() => page.goto(url + hash))
    }
    await page.goto(url + '#explore')
    await page.waitForSelector('#intro h1')
    return {page, go, context, close:async () => { await soft('page errors', () => assert.deepEqual(errors, [])); await context.close() }}
  }
  const entry = async (page, go, {x, address}) => {
    await go(address)
    await page.waitForFunction(name => document.querySelector('dialog[open] h2')?.textContent === name, x.name)
    if (scenes.has(x.id)) await page.locator('#panel .frames li').nth(3).waitFor()
  }
  const close = closeEntry
  const clip = page => page.evaluate(() => navigator.clipboard.readText())
  const empty = page => page.evaluate(() => navigator.clipboard.writeText(''))
  // The sentence as a person reads it: what is painted, without the unseen selects.
  const shown = page => page.locator('#panel .request').evaluate(el => {
    const copy = el.cloneNode(true)
    copy.querySelectorAll('select').forEach(select => select.remove())
    return copy.textContent
  })

  await part('copy', async () => {
    const {page, go, close:done} = await open()
    for (const item of entries) await soft('copy ' + item.x.id, async () => {
      const {x, area, group} = item
      const card = `#gallery article [data-copy="${x.id}"]`
      await go(`#explore/${area.id}/${group.id}`)
      await empty(page)
      await page.click(card)
      await page.waitForSelector(card + ':text-is("Copied")')
      assert.equal(await clip(page), fill(x, 0), 'card, first options')
      await entry(page, go, item)
      assert.equal(await shown(page), fill(x, 0), 'shown sentence')
      for (const select of await page.locator('#panel select[data-slot]').all())
        await select.selectOption(String(await select.locator('option').count() - 1))
      const sentence = await shown(page)
      assert.equal(sentence, fill(x, -1), 'shown sentence with other options')
      await empty(page)
      await page.click('#panel [data-copy]')
      await page.waitForSelector('#panel [data-copy]:text-is("Copied")')
      assert.equal(await clip(page), sentence, 'entry')
      await close(page)
      await empty(page)
      await page.click(card)
      await page.waitForFunction(() => navigator.clipboard.readText().then(Boolean))
      assert.equal(await clip(page), sentence, 'card after choosing in the entry')
    })
    await done()
  })

  await part('photo marks', async () => {
    const {page, go, close:done} = await open()
    for (const item of entries.filter(item => panels.has(item.x.id))) await soft('photo mark ' + item.x.id, async () => {
      const card = `#gallery article [data-open="${item.x.id}"]`, mark = '.pic svg.marks[aria-hidden="true"] .tag text'
      await go(`#explore/${item.area.id}/${item.group.id}`)
      await page.waitForSelector(card)
      const label = await page.locator(`${card} ${mark}`).allTextContents()
      assert(label.join('').trim(), 'no label on the card')
      await entry(page, go, item)
      assert.deepEqual(await page.locator(`#panel .stage ${mark}`).allTextContents(), label, 'entry label')
      await close(page)
    })
    await done()
  })

  // Every option of every choice on a phone: all of it is painted, inside its box and the sentence box.
  for (const width of [375, 320]) await part('choices ' + width, async () => {
    const {page, go, close:done} = await open({viewport:{width, height:700}})
    let options = 0
    for (const item of entries.filter(item => item.x.words.choices)) await soft(`${width} px: choices of ${item.x.id}`, async () => {
      await entry(page, go, item)
      const result = await page.evaluate(() => {
        const faults = [], request = document.querySelector('#panel .request')
        let count = 0
        const inside = (a, b, slack = 1) => a.left >= b.left - slack && a.right <= b.right + slack && a.top >= b.top - slack && a.bottom <= b.bottom + slack
        for (const select of request.querySelectorAll('select[data-slot]')) {
          const pick = select.closest('.pick'), words = pick.querySelector('[aria-hidden="true"]')
          for (const option of select.options) {
            count++
            select.value = option.value
            select.dispatchEvent(new Event('change', {bubbles:true}))
            const fail = what => faults.push(`${select.dataset.slot} "${option.textContent}": ${what}`)
            if (words.textContent !== option.textContent) fail('shows "' + words.textContent + '"')
            const range = document.createRange()
            range.selectNodeContents(words)
            const lines = [...range.getClientRects()], box = pick.getBoundingClientRect(), outer = request.getBoundingClientRect()
            const style = getComputedStyle(words)
            if (!lines.length || style.visibility !== 'visible' || style.opacity === '0') fail('is not visible')
            // Letters may reach a few pixels above and below their line box.
            if (!lines.every(line => line.left >= box.left - 1 && line.right <= box.right + 1 && line.top >= box.top - 4 && line.bottom <= box.bottom + 4)) fail('leaves its box')
            if (!inside(box, outer) || !lines.every(line => inside(line, outer))) fail('leaves the sentence box')
            if (words.scrollWidth > words.clientWidth + 1 && words.clientWidth) fail('is clipped')
            if (request.scrollWidth > request.clientWidth || document.querySelector('dialog').scrollWidth > document.querySelector('dialog').clientWidth) fail('causes sideways scroll')
          }
          // A tap on the words must reach the select.
          pick.scrollIntoView({block:'center'})
          const line = pick.getClientRects()[0]
          if (document.elementFromPoint(line.left + line.width / 2, line.top + line.height / 2) !== select) faults.push(select.dataset.slot + ': a tap does not reach the select')
        }
        return {faults, count}
      })
      options += result.count
      assert(!result.faults.length, result.faults.slice(0, 4).join('; '))
      await close(page)
    })
    console.log(width, 'px: checked', options, 'options')
    await done()
  })

  await part('choice focus', async () => {
    for (const width of [1440, 375]) {
      const {page, go, close:done} = await open({viewport:{width, height:900}})
      for (const item of entries.filter(item => item.x.words.choices)) await soft(`${width} px: Tab to the choices of ${item.x.id}`, async () => {
        await entry(page, go, item)
        const slots = await page.locator('#panel select[data-slot]').evaluateAll(list => list.map(el => el.dataset.slot))
        const reached = []
        for (let i = 0; i < 30 && reached.length < slots.length; i++) {
          await page.keyboard.press('Tab')
          const focus = await page.evaluate(() => {
            const el = document.activeElement
            if (!el.matches('#panel select[data-slot]')) return
            const ring = getComputedStyle(el.closest('.pick'))
            return {slot:el.dataset.slot, visible:el.matches(':focus-visible'), style:ring.outlineStyle, width:parseFloat(ring.outlineWidth), color:ring.outlineColor,
              name:el.getAttribute('aria-label')}
          })
          if (!focus) continue
          assert(focus.visible && focus.style !== 'none' && focus.width >= 2 && !/, 0\)$|transparent/.test(focus.color), 'no focus ring: ' + JSON.stringify(focus))
          assert(focus.name, 'the choice has no name')
          reached.push(focus.slot)
        }
        assert.deepEqual(reached, slots, 'Tab does not reach every choice in order')
        await close(page)
      })
      await done()
    }
  })

  await part('closed clipboard', async () => {
    for (const command of [false, true]) {
      const {page, go, close:done} = await open({}, page => page.addInitScript(command => {
        navigator.clipboard.writeText = () => Promise.reject(new Error('closed'))
        document.execCommand = () => command
      }, command))
      const item = entries.find(item => item.x.words.choices)
      const {x, area, group} = item
      for (const host of ['card', 'entry']) await soft(`closed clipboard, ${host}, execCommand ${command}`, async () => {
        await go(`#explore/${area.id}/${group.id}`)
        if (host === 'entry') await entry(page, go, item)
        const button = host === 'card' ? `#gallery [data-copy="${x.id}"]` : '#panel [data-copy]'
        await page.click(button)
        if (command) {
          await page.waitForSelector(button + ':text-is("Copied")')
          assert.equal(await page.locator(host === 'card' ? '#gallery .fallback' : '#panel .fallback').count(), 0)
          return
        }
        const box = page.locator(host === 'card' ? '#gallery textarea.fallback' : '#panel textarea.fallback')
        await box.waitFor()
        assert.equal(await box.inputValue(), fill(x, 0))
        assert(await box.evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length), 'text is selected')
        assert(await box.isVisible())
        assert.match(await page.textContent('#copy-status'), /Not copied/)
        assert.notEqual(await page.textContent(button), 'Copied')
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      })
      await done()
    }
  })

  // Counts every start of a picture.
  const counting = page => page.addInitScript(() => {
    window.plays = []
    new MutationObserver(list => {
      for (const {target} of list) if ('playing' in target.dataset) window.plays.push([target.dataset.scene, target.closest('article') ? 'card' : 'entry'])
    }).observe(document, {subtree:true, attributeFilter:['data-playing']})
  })
  const playing = page => page.locator('[data-playing]').count()
  const rests = page => page.waitForFunction(() => !document.querySelector('[data-playing]'), null, {timeout:12000})
  const starts = (page, id) => page.evaluate(id => window.plays.filter(([scene]) => scene === id).length, id)
  // The picture on screen equals the resting picture of its scene.
  const atRest = async (page, id, selector) => {
    const scene = (await scenes.get(id)()).default
    assert(await page.locator(selector).first().evaluate((svg, markup) => {
      const probe = svg.cloneNode(false)
      probe.innerHTML = markup
      return probe.innerHTML === svg.innerHTML
    }, scene.draw(null)), id + ' does not show its resting picture')
  }
  const first = 'ease-out', picture = `article [data-scene="${first}"]`

  await part('motion', async () => {
    const {page, go, close:done} = await open({}, counting)
    await soft('a card plays once in view and does not loop', async () => {
      await go('#explore/motion/easing')
      await page.mouse.move(5, 890)
      await page.waitForFunction(id => window.plays.some(([scene]) => scene === id), first)
      await rests(page)
      await page.waitForTimeout(3500)
      assert.equal(await starts(page, first), 1)
      assert.equal(await playing(page), 0)
      await atRest(page, first, picture + ' svg')
    })
    await soft('hover replays a card', async () => {
      const before = await starts(page, first)
      await page.hover(picture)
      await page.waitForFunction(([id, before]) => window.plays.filter(([scene]) => scene === id).length > before, [first, before])
      await rests(page)
      await page.waitForTimeout(1500)
      assert.equal(await starts(page, first), before + 1)
      await page.mouse.move(5, 890)
    })
    await soft('keyboard focus replays a card', async () => {
      const before = await starts(page, first)
      await page.focus('#search input')
      for (let i = 0; i < 40 && !await page.evaluate(id => document.activeElement.matches(`[data-open="${id}"]`), first); i++) await page.keyboard.press('Tab')
      await page.waitForFunction(([id, before]) => window.plays.filter(([scene]) => scene === id).length > before, [first, before])
      await rests(page)
    })
    await soft('the entry plays once, replays on button, hover and tap, then rests', async () => {
      await page.mouse.move(5, 890)
      await entry(page, go, entries.find(item => item.x.id === first))
      const count = () => page.evaluate(() => window.plays.filter(([, host]) => host === 'entry').length)
      await page.waitForFunction(() => window.plays.some(([, host]) => host === 'entry'))
      await rests(page)
      await page.waitForTimeout(1500)
      assert.equal(await playing(page), 0, 'the entry loops, or a card moves behind it')
      for (const [name, act] of [['replay', () => page.click('#panel [data-replay]')], ['slow', () => page.click('#panel [data-slow]')],
        ['tap', () => page.click('#panel .stage .pic')]]) {
        const before = await count()
        await page.mouse.move(5, 890)
        await act()
        await page.waitForFunction(before => window.plays.filter(([, host]) => host === 'entry').length > before, before)
          .catch(() => assert.fail(name + ' does not play'))
        await rests(page)
      }
      await atRest(page, first, '#panel .stage .pic svg')
      await close(page)
    })
    await soft('Stop motion stops everything and is remembered', async () => {
      await go('#explore/motion')
      await page.waitForFunction(() => document.querySelector('[data-playing]'))
      await page.click('#motion')
      assert.equal(await playing(page), 0)
      assert.equal(await page.getAttribute('#motion', 'aria-pressed'), 'true')
      await page.evaluate(() => window.plays.length = 0)
      await page.hover(picture)
      await page.evaluate(() => scrollTo(0, 500))
      await page.waitForTimeout(1500)
      await entry(page, go, entries.find(item => item.x.id === first))
      await page.click('#panel .stage .pic')
      await page.waitForTimeout(800)
      assert.equal(await page.evaluate(() => window.plays.length), 0)
      assert(await page.locator('#panel .calm-note').isVisible())
      assert(await page.locator('#panel .controls').isHidden())
      await atRest(page, first, '#panel .stage .pic svg')
      await close(page)
      await reload(page)
      await page.waitForSelector(picture + ' svg')
      await page.waitForTimeout(1500)
      assert.equal(await page.evaluate(() => window.plays.length), 0)
      await page.click('#motion')
      assert.equal(await page.getAttribute('#motion', 'aria-pressed'), 'false')
    })
    await done()
  })

  await part('reduced motion', async () => {
    const {page, go, close:done} = await open({reducedMotion:'reduce'}, counting)
    for (const route of ['motion/easing', 'film/lens', 'behavior/tricks', 'ui-ux/overlays', 'image-composition/arrangement', 'image-composition/depth']) await soft('reduced motion ' + route, async () => {
      await go('#explore/' + route)
      const id = await page.locator('article [data-open]').first().getAttribute('data-open')
      await page.waitForSelector(`article [data-scene="${id}"] svg`)
      await page.hover(`article [data-scene="${id}"]`)
      await page.waitForTimeout(800)
      await atRest(page, id, `article [data-scene="${id}"] svg`)
      await entry(page, go, entries.find(item => item.x.id === id))
      await page.click('#panel .stage .pic')
      await page.waitForTimeout(500)
      await atRest(page, id, '#panel .stage .pic svg')
      assert.equal(await page.evaluate(() => window.plays.length), 0)
      assert(await page.locator('#panel .calm-note').isVisible())
      assert(await page.locator('#motion').isHidden())
      await close(page)
    })
    await done()
  })

  // Specification 014, acceptance 5.
  for (const [width, height] of [[1440, 900], [375, 812], [320, 700]]) await part('fit ' + width, async () => {
    const {page, go, close:done} = await open({viewport:{width, height}})
    const tall = [], wide = []
    const measure = () => page.evaluate(() => {
      const dialog = document.querySelector('dialog[open]')
      const out = [...(dialog || document.body).querySelectorAll('.entry-view *, article *')].filter(el => {
        const box = el.getBoundingClientRect()
        return box.width > 1 && !el.closest('svg,.categories,.probe,option') && (box.right > innerWidth + 1 || box.left < -1)
      })
      // The label on a photo must lie inside the picture.
      const cut = [...(dialog || document).querySelectorAll('.marks .tag')].filter(tag => {
        const box = tag.getBoundingClientRect(), pic = tag.closest('.pic').getBoundingClientRect()
        return box.width && (box.left < pic.left - 1 || box.right > pic.right + 1 || box.top < pic.top - 1 || box.bottom > pic.bottom + 1)
      })
      return {
        cut:cut.map(tag => (tag.closest('[data-id]')?.dataset.id || tag.closest('article')?.querySelector('[data-open]').dataset.open) + ' "' + tag.textContent + '"'),
        sideways:Math.max(document.documentElement.scrollWidth - innerWidth, dialog ? dialog.scrollWidth - dialog.clientWidth : 0),
        out:out.slice(0, 3).map(el => el.tagName + '.' + el.className),
        below:dialog ? Math.round(dialog.querySelector('.entry-view').getBoundingClientRect().bottom - dialog.getBoundingClientRect().bottom) : 0
      }
    })
    for (const item of entries) await soft(`${width} px: ${item.x.id} does not open`, async () => {
      await entry(page, go, item)
      // The longest choice of each slot is the hardest to fit.
      for (const select of await page.locator('#panel select[data-slot]').all()) {
        const lengths = await select.locator('option').allTextContents()
        await select.selectOption(String(lengths.indexOf([...lengths].sort((a, b) => b.length - a.length)[0])))
      }
      const size = await measure()
      if (size.cut.length) wide.push('label outside the photo: ' + size.cut)
      if (size.sideways > 0 || size.out.length) wide.push(`${item.x.id} ${size.sideways}px ${size.out}`)
      if (width === 1440 && size.below > 0) tall.push(`${item.x.id} +${size.below}px`)
    })
    await soft(`${width} px: entries scroll sideways or are cut`, () => assert(!wide.length, wide.join('; ')))
    if (width === 1440) await soft('entries taller than one 1440 by 900 screenshot: ' + tall.join(', '), () => assert.equal(tall.length, 0))
    await close(page).catch(() => {})
    for (const route of ['', '/saved', ...domains.flatMap(area => [area.id, ...area.groups.map(group => area.id + '/' + group.id)]).map(path => '/' + path)])
      await soft(`${width} px: page #explore${route} scrolls sideways or is cut`, async () => {
        await go('#explore' + route)
        await page.waitForTimeout(50)
        const size = await measure()
        assert(size.sideways <= 0 && !size.out.length && !size.cut.length, JSON.stringify(size))
      })
    await done()
  })

  await part('into and out of entries', async () => {
    const {page, go, close:done} = await open()
    const heading = () => page.textContent('#intro h1')
    for (const route of ['#explore', '#explore/motion', '#explore/film/lens', '#explore/image-composition']) await soft('return to ' + route, async () => {
      await go(route)
      await page.waitForSelector('article [data-open]')
      const before = await heading()
      for (const way of ['escape', 'close button', 'back']) {
        const card = page.locator('article [data-open]').nth(1)
        await card.click()
        await page.waitForFunction(() => location.hash.split('/').length === 4 && document.querySelector('dialog').open)
        if (way === 'escape') await page.keyboard.press('Escape')
        else if (way === 'back') await page.goBack()
        else await page.click('#panel [data-close]')
        await page.waitForFunction(route => location.hash === route && !document.querySelector('dialog[open]'), route)
          .catch(() => assert.fail(way + ' ends at ' + page.url()))
        assert.equal(await heading(), before, way)
      }
      await page.goForward()
      await page.waitForFunction(() => document.querySelector('dialog[open] h2'))
      await close(page)
    })
    await soft('return from an entry to the search results', async () => {
      await go('#explore')
      await page.fill('#search input', 'bounce')
      await page.click('article [data-open="bounce"]')
      await close(page)
      assert.equal(await heading(), 'Search results')
      assert.equal(await page.inputValue('#search input'), 'bounce')
      await page.fill('#search input', '')
    })
    await soft('an entry opened from its address closes to its category', async () => {
      for (const item of [entries[0], entries.at(-1)]) {
        await page.goto('about:blank')
        await page.goto(url + item.address)
        await page.waitForSelector('dialog[open] h2')
        await close(page)
        assert.equal(await page.evaluate(() => location.hash), `#explore/${item.area.id}/${item.group.id}`)
        assert.equal(await heading(), item.group.title)
      }
    })
    const title = () => page.textContent('#panel h2')
    const follow = async id => {
      await page.click(`#panel .reason [data-open="${id}"]`)
      await page.waitForFunction(id => location.hash.endsWith('/' + id), id)
    }
    // The dialog is gone, the page is the one named, and nothing opens it again a moment later.
    const closedOn = async (hash, name) => {
      await page.waitForTimeout(600)
      assert.deepEqual(await page.evaluate(() => [location.hash, document.querySelector('dialog[open] h2')?.textContent || '',
        document.querySelector('#intro h1').textContent]), [hash, '', name])
    }
    const direct = async path => {
      await page.goto('about:blank')
      await page.goto(url + '#explore/motion/' + path)
      await page.waitForSelector('dialog[open] h2')
    }
    // The person's own action, with no helper that waits: the X button or Escape.
    const ways = {X:() => page.click('#panel [data-close]'), Escape:() => page.keyboard.press('Escape')}
    for (const [way, act] of Object.entries(ways)) {
      for (const [label, start, links, hash, name] of [
        ['direct, close', 'easing/ease-out', [], '#explore/motion/easing', 'Easing'],
        ['direct, link, close', 'easing/ease-out', ['ease-in'], '#explore/motion/easing', 'Easing'],
        ['direct, link to another category, close', 'character/shake', ['spring'], '#explore/motion/character', 'Character'],
        ['direct, link, link back to the first entry, close', 'easing/ease-out', ['ease-in', 'ease-out'], '#explore/motion/easing', 'Easing']
      ]) await soft(`${label} (${way})`, async () => {
        await direct(start)
        for (const id of links) await follow(id)
        await act()
        await closedOn(hash, name)
      })
      await soft(`card, link, link back to the first entry, close (${way})`, async () => {
        await go('#explore/motion')
        await page.click('article [data-open="ease-out"]')
        await follow('ease-in')
        await follow('ease-out')
        await act()
        await closedOn('#explore/motion', 'Motion')
      })
    }
    await soft('card, link, Back, Back', async () => {
      await go('#explore/motion')
      await page.click('article [data-open="ease-out"]')
      await follow('ease-in')
      await page.goBack()
      await page.waitForFunction(() => document.querySelector('dialog[open] h2')?.textContent === 'Ease-out')
      assert.equal(await title(), 'Ease-out')
      await page.goBack()
      await closedOn('#explore/motion', 'Motion')
    })
    await soft('reload inside an entry, then Close returns to the page', async () => {
      await go('#explore')
      await reload(page)
      await page.click('article [data-open]')
      await reload(page)
      await page.waitForSelector('dialog[open] h2')
      await close(page)
      assert.equal(await page.evaluate(() => location.hash), '#explore')
    })
    // Addresses of the earlier entries, and their names.
    for (const [areaId, groups] of Object.entries(older)) for (const old of groups.flatMap(group => group.concepts))
      await soft('earlier entry ' + old.id, async () => {
        const item = entries.find(item => item.area.id === areaId && item.x.id === old.id)
        await entry(page, go, item)
        assert.equal(await page.textContent('#panel h2'), old.name)
      })
    await go('#explore')
    await soft('planned categories heading only where categories are planned', async () => {
      for (const area of domains.filter(area => area.groups.length)) {
        await go('#explore/' + area.id)
        await page.waitForFunction(title => document.querySelector('#intro h1').textContent === title, area.title)
        assert.equal(await page.locator('#gallery h2:text-is("Planned categories")').count(), area.planned.length ? 1 : 0, area.id)
        assert.deepEqual(await page.locator('#areas .categories .count').allTextContents(), area.groups.map(group => String(group.concepts.length)), area.id)
      }
    })
    await done()
  })
}
