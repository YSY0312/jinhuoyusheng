// 主菜单 BGM 实测脚本。dev server 需在 :5173。
import { chromium } from 'playwright'

const BASE = 'http://localhost:5173'
let fail = 0
const check = (n, c, d = '') => {
  console.log(`${c ? 'PASS' : 'FAIL'} - ${n}${d ? '  :: ' + d : ''}`)
  if (!c) fail++
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const poll = async (page, fn, timeout = 5000, step = 120) => {
  const t0 = Date.now()
  while (Date.now() - t0 < timeout) {
    if (await page.evaluate(fn)) return true
    await sleep(step)
  }
  return page.evaluate(fn)
}

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
const page = await ctx.newPage()

const errors = []
const failedReqs = []
const resStatus = {}
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('requestfailed', (r) => failedReqs.push(r.url()))
page.on('response', (r) => { resStatus[r.url()] = { status: r.status(), ct: r.headers()['content-type'] || '' } })

// ── Phase A：老用户设置迁移（无版本号 / bgmVolume 旧默认 0.6 → 0.25）──
await page.goto(BASE + '/', { waitUntil: 'networkidle' }) // 先建立同源，才能写 localStorage
await page.evaluate(() => {
  localStorage.clear()
  localStorage.setItem(
    'jinhuo_settings',
    JSON.stringify({
      fontSize: 'm',
      audio: { masterOn: true, masterVolume: 0.8, bgmOn: true, bgmVolume: 0.6 },
    }),
  )
})
await page.reload({ waitUntil: 'networkidle' }) // 让 store 重新读取并触发迁移
await sleep(700)
const migrated = await page.evaluate(() => JSON.parse(localStorage.getItem('jinhuo_settings') || '{}'))
check('老用户 bgmVolume 迁移到 0.25', Math.abs(migrated?.audio?.bgmVolume - 0.25) < 1e-6, `got=${migrated?.audio?.bgmVolume}`)
check('老用户 settingsVersion 迁移到 2', migrated?.settingsVersion === 2, `ver=${migrated?.settingsVersion}`)
check('迁移保留其他字段（fontSize）', migrated?.fontSize === 'm')

// ── Phase B：全新用户主流程 ──
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
await sleep(700)

const bgm = resStatus[BASE + '/bgm/title.m4a'] || {}
check('BGM 资源加载成功（200/206）', bgm.status === 200 || bgm.status === 206, `status=${bgm.status}`)
check('BGM MIME 为 audio/*', /audio\//.test(bgm.ct || ''), `ct=${bgm.ct}`)

const probe = await page.evaluate(() => {
  const p = window.__titleBgm
  const a = p?.audio
  return {
    exists: !!a,
    src: a?.src || '',
    loop: a?.loop,
    paused: a?.paused,
    targetVolume: p?.targetVolume,
    shouldPlay: p?.shouldPlay,
  }
})
check('audio 元素已创建', probe.exists)
check('audio.src 指向 title.m4a', /title\.m4a/.test(probe.src), `src=${probe.src}`)
check('audio.loop = true（循环播放）', probe.loop === true)
check('默认 targetVolume = 0.25（默认音量 25%）', Math.abs(probe.targetVolume - 0.25) < 1e-6, `got=${probe.targetVolume}`)
check('首次进入处于暂停（遵守自动播放限制）', probe.paused === true)
check('首次进入 shouldPlay = true', probe.shouldPlay === true)
// 默认 bgmOn 为 true 的证据：音乐按钮显示「关闭音乐」
check('默认音乐开启（按钮为 🔊）', await page.getByRole('button', { name: '关闭音乐' }).isVisible().catch(() => false))

// 用户手势 → 开始播放
await page.mouse.click(640, 400)
check('用户点击后开始播放', await poll(page, () => !window.__titleBgm?.audio?.paused))
const curTime = await page.evaluate(() => window.__titleBgm?.audio?.currentTime || 0)
check('播放中 currentTime > 0', curTime > 0, `t=${curTime.toFixed(3)}`)
await sleep(750)
check('淡入后音量 ≈ 0.25', Math.abs((await page.evaluate(() => window.__titleBgm.audio.volume)) - 0.25) < 0.05)

// 关闭音乐
await page.getByRole('button', { name: '关闭音乐' }).click()
await sleep(950)
const afterMute = await page.evaluate(() => {
  const a = window.__titleBgm.audio
  const s = JSON.parse(localStorage.getItem('jinhuo_settings') || '{}')
  return { paused: a.paused, volume: a.volume, bgmOn: s?.audio?.bgmOn }
})
check('关闭后 audio 暂停', afterMute.paused === true)
check('关闭后音量淡出到 0', afterMute.volume < 0.05, `vol=${afterMute.volume.toFixed(3)}`)
check('关闭偏好已写入 localStorage', afterMute.bgmOn === false)

// 重新开启 → 恢复播放且音量回到 0.25（修复点：不能停在 0）
await page.getByRole('button', { name: '开启音乐' }).click()
check('重新开启后恢复播放', await poll(page, () => !window.__titleBgm?.audio?.paused))
await sleep(750)
check('重新开启后音量淡回 0.25', Math.abs((await page.evaluate(() => window.__titleBgm.audio.volume)) - 0.25) < 0.05,
  `vol=${(await page.evaluate(() => window.__titleBgm.audio.volume)).toFixed(3)}`)

// 设置页调音量 → 实时更新 targetVolume 并持久化
await page.getByRole('button', { name: '设置', exact: true }).click()
await page.waitForURL('**/settings', { timeout: 5000 })
await sleep(300)
await page.locator('input[type=range]').fill('0.6')
await sleep(250)
const volSetting = await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('jinhuo_settings') || '{}')
  return { stored: s?.audio?.bgmVolume, target: window.__titleBgm.targetVolume }
})
check('设置页调音量后 targetVolume = 0.6', Math.abs(volSetting.target - 0.6) < 1e-6, `target=${volSetting.target}`)
check('音量 0.6 已持久化', Math.abs(volSetting.stored - 0.6) < 1e-6, `stored=${volSetting.stored}`)

// 返回主菜单 → 按新设置（0.6）恢复播放
await page.goBack()
await sleep(400)
await page.mouse.click(640, 400)
check('返回主菜单后恢复播放', await poll(page, () => !window.__titleBgm?.audio?.paused))
await sleep(900)
check('返回后音量按设置 0.6 播放', Math.abs((await page.evaluate(() => window.__titleBgm.audio.volume)) - 0.6) < 0.06,
  `vol=${(await page.evaluate(() => window.__titleBgm.audio.volume)).toFixed(3)}`)

// 离开主菜单（开始游戏）→ 平滑淡出并暂停
await page.getByRole('button', { name: '开始游戏', exact: true }).click()
await page.waitForURL('**/read', { timeout: 5000 })
await sleep(950)
const afterLeave = await page.evaluate(() => {
  const p = window.__titleBgm; const a = p.audio
  return { shouldPlay: p.shouldPlay, paused: a.paused, volume: a.volume }
})
check('离开主菜单 shouldPlay = false', afterLeave.shouldPlay === false)
check('离开后 audio 暂停', afterLeave.paused === true)
check('离开后音量淡出到 0', afterLeave.volume < 0.05, `vol=${afterLeave.volume.toFixed(3)}`)

// 刷新 → 设置仍持久化，重新手势后播放
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await sleep(500)
const persisted = await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('jinhuo_settings') || '{}')
  return { bgmOn: s?.audio?.bgmOn, bgmVol: s?.audio?.bgmVolume }
})
check('刷新后 bgmOn 仍为 true', persisted.bgmOn === true)
check('刷新后 bgmVolume 仍为 0.6', Math.abs(persisted.bgmVol - 0.6) < 1e-6, `got=${persisted.bgmVol}`)
await page.mouse.click(640, 400)
check('刷新后手势可重新播放', await poll(page, () => !window.__titleBgm?.audio?.paused))

console.log(`\nconsole errors: ${errors.length}`, errors.slice(0, 5))
console.log(`failed requests: ${failedReqs.length}`, failedReqs.slice(0, 5))
check('无 console error', errors.length === 0)
check('无失败资源请求', failedReqs.length === 0)

await browser.close()
console.log(`\nRESULT: ${fail === 0 ? 'ALL PASS' : fail + ' FAIL'}`)
process.exit(fail === 0 ? 0 : 1)
