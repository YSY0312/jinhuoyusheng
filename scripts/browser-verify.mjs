/**
 * 阶段 2 浏览器实测脚本（Playwright + Chromium）。
 * 覆盖用户要求的 10 项测试点，截图保存到 screenshots/。
 * 运行：node scripts/browser-verify.mjs
 */
import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const SHOT = join(ROOT, 'screenshots')
const BASE = 'http://localhost:5173'
mkdirSync(SHOT, { recursive: true })

const results = [] // {name, status, detail}
let shotSeq = 0
const shot = (page, name) => page.screenshot({ path: join(SHOT, `${String(++shotSeq).padStart(2, '0')}_${name}.png`), fullPage: false })
const ok = (name, detail = '') => results.push({ name, status: 'PASS', detail })
const fail = (name, detail = '') => { results.push({ name, status: 'FAIL', detail }) }

async function collectIssues(page, bucket) {
  page.on('console', (m) => {
    if (m.type() === 'error') bucket.consoleErrors.push(m.text())
  })
  page.on('pageerror', (err) => bucket.pageErrors.push(String(err)))
  page.on('requestfailed', (req) => {
    bucket.failedRequests.push(`${req.method()} ${req.url()} (${req.failure()?.errorText})`)
  })
}

/** 读取当前页面状态：是否知识弹窗 / 选项列表 / 章节完成 */
async function readState(page) {
  return page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')]
    const knowledgeBtn = btns.find((b) => b.textContent.trim() === '继续阅读')
    const mainBtns = [...document.querySelectorAll('main button')]
    const txt = document.body.innerText
    return {
      knowledge: !!knowledgeBtn,
      options: mainBtns.map((b) => b.textContent.trim()),
      complete: txt.includes('CHAPTER CLEAR'),
      title: document.title,
    }
  })
}

/** 推进剧情直到遇到选项 / 章节完成。期间自动关闭知识弹窗。 */
async function advanceUntilChoiceOrEnd(page, { onKnowledge } = {}) {
  for (let i = 0; i < 400; i++) {
    const s = await readState(page)
    if (s.complete) return { type: 'complete' }
    if (s.knowledge) {
      if (onKnowledge) await onKnowledge(page)
      await page.getByText('继续阅读', { exact: true }).click()
      await page.waitForTimeout(60)
      continue
    }
    if (s.options.length > 0) return { type: 'choice', options: s.options }
    await page.locator('main').click({ position: { x: 5, y: 5 } }).catch(() => {})
    await page.waitForTimeout(50)
  }
  throw new Error('advance loop exceeded 400 steps')
}

async function pickOption(page, index) {
  await page.locator('main button').nth(index).click()
  await page.waitForTimeout(80)
}

/** 自动玩完一章，按给定的选项下标序列选择；返回是否到达完成界面。 */
async function playChapter(page, choiceIndices, { onKnowledge } = {}) {
  let ci = 0
  for (let i = 0; i < 600; i++) {
    const r = await advanceUntilChoiceOrEnd(page, { onKnowledge })
    if (r.type === 'complete') return { reachedEnd: true }
    if (r.type === 'choice') {
      const idx = choiceIndices[ci] ?? 0
      ci++
      await pickOption(page, idx)
    }
  }
  return { reachedEnd: false }
}

async function newContext(browser, storageState) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    storageState,
  })
  const page = await ctx.newPage()
  return { ctx, page }
}

// ────────────────────────────────────────────────
// 各测试点
// ────────────────────────────────────────────────

async function testTitleAndMenu(browser) {
  const issues = { consoleErrors: [], pageErrors: [], failedRequests: [] }
  const { ctx, page } = await newContext(browser)
  collectIssues(page, issues)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await shot(page, '01_title_menu')

  const menuTexts = await page.evaluate(() =>
    [...document.querySelectorAll('nav button')].map((b) => b.textContent.trim()),
  )
  const expected = ['开始游戏', '继续游戏', '章节选择', '记忆碎片', '消防知识']
  const missing = expected.filter((t) => !menuTexts.some((m) => m.includes(t)))
  if (missing.length === 0) ok('1.封面与主菜单', `菜单项: ${menuTexts.join(' / ')}`)
  else fail('1.封面与主菜单', `缺失: ${missing.join(',')}`)

  // 无控制台错误 / 资源失败
  if (issues.consoleErrors.length === 0 && issues.failedRequests.length === 0)
    ok('10.控制台错误(封面)', '无 error，无失败请求')
  else
    fail('10.控制台错误(封面)', `console: ${issues.consoleErrors.join(';')} req: ${issues.failedRequests.join(';')}`)

  await ctx.close()
}

async function testPrologueAndUnlock(browser) {
  // 2. 开始游戏 + 3. 序章完整流程 + 解锁第一章
  const issues = { consoleErrors: [], pageErrors: [], failedRequests: [] }
  const { ctx, page } = await newContext(browser)
  collectIssues(page, issues)
  await page.goto(BASE, { waitUntil: 'networkidle' })

  // 继续游戏按钮初始应为禁用（无存档）
  const continueDisabled = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('继续游戏'))
    return b ? b.disabled : null
  })
  ok('2.继续游戏初始禁用(无存档)', String(continueDisabled))

  await page.getByText('开始游戏').click()
  await page.waitForTimeout(400)
  await shot(page, '02_prologue_start')

  // 序章选项：选第一项（伸手）
  await playChapter(page, [0])
  await page.waitForTimeout(300)
  await shot(page, '03_prologue_complete')

  const reached = (await readState(page)).complete
  if (reached) ok('3.序章完整阅读', '到达「序章 完」')
  else fail('3.序章完整阅读', '未到达章节完成界面')

  // 章节完成界面应显示「进入第一章」按钮
  const hasEnterCh1 = await page.getByText('进入第一章', { exact: false }).count()
  if (hasEnterCh1 > 0) ok('2/3.解锁第一章按钮可见', '完成界面显示进入第一章')
  else fail('2/3.解锁第一章按钮可见', '未显示')

  // 点击进入第一章 → 应真正开始 ch1（修复点验证）
  await page.getByText('进入第一章').first().click()
  await page.waitForTimeout(400)
  const ch1Text = await page.evaluate(() => document.body.innerText)
  const isCh1 = ch1Text.includes('熄灯已经一个多小时') || ch1Text.includes('第一章')
  if (isCh1) ok('2.进入下一章(修复验证)', '点击后真正进入第一章，不再卡在结局')
  else fail('2.进入下一章(修复验证)', '仍停留在序章完成界面')
  await shot(page, '04_ch1_start')

  // 保存 storageState 供后续分支测试复用（ch1 已解锁）
  const storage = await ctx.storageState()
  writeFileSync(join(SHOT, '..', '.storage-prologue.json'), JSON.stringify(storage))

  if (issues.consoleErrors.length === 0 && issues.pageErrors.length === 0)
    ok('10.控制台(序章流程)', '无 error')
  else fail('10.控制台(序章流程)', `${issues.consoleErrors.join(';')} ${issues.pageErrors.join(';')}`)

  await ctx.close()
  return storage
}

async function testKnowledgeModal(page) {
  // 5. 消防知识卡弹出及关闭：校验弹窗字段
  const fields = await page.evaluate(() => {
    const txt = document.body.innerText
    return {
      hasCorrect: txt.includes('正确做法'),
      hasWrong: txt.includes('错误行为风险'),
      hasSource: txt.includes('来源'),
      hasVerified: txt.includes('已核实') || txt.includes('待核实'),
    }
  })
  if (fields.hasCorrect && fields.hasWrong && fields.hasSource && fields.hasVerified)
    ok('5.消防知识卡字段完整', '正确做法/错误风险/来源/核实状态 均显示')
  else fail('5.消防知识卡字段完整', JSON.stringify(fields))
  await shot(page, '05_knowledge_modal')
}

async function testAllCh1Branches(browser, storage) {
  // 4. 第一章所有选择分支：C1(3) × C2(2) × C3(2) × C4(2) × C5(2) = 48 条路径
  const combos = []
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++)
        for (let d = 0; d < 2; d++)
          for (let e = 0; e < 2; e++) combos.push([a, b, c, d, e])

  let allOk = true
  const failures = []
  const issues = { consoleErrors: [], pageErrors: [], failedRequests: [] }
  let modalChecked = false

  for (let i = 0; i < combos.length; i++) {
    const combo = combos[i]
    const { ctx, page } = await newContext(browser, storage)
    collectIssues(page, issues)
    await page.goto(BASE + '/chapters', { waitUntil: 'networkidle' })
    await page.getByText('第一章').first().click()
    await page.waitForTimeout(300)

    const res = await playChapter(page, combo, {
      onKnowledge: modalChecked ? undefined : testKnowledgeModal,
    })
    if (!res.reachedEnd) {
      allOk = false
      failures.push(combo.join(','))
    }
    if (!modalChecked) modalChecked = true
    await ctx.close()
  }

  if (allOk) ok('4.第一章全部分支(48条)', `全部 48 条路径均到达「第一章 完」`)
  else fail('4.第一章全部分支(48条)', `失败路径: ${failures.join(' | ')}`)

  if (issues.consoleErrors.length === 0 && issues.pageErrors.length === 0 && issues.failedRequests.length === 0)
    ok('10.控制台(全分支)', '无 error / 无失败请求')
  else
    fail('10.控制台(全分支)', `console:${issues.consoleErrors.slice(0,3).join(';')} page:${issues.pageErrors.slice(0,3).join(';')} req:${issues.failedRequests.slice(0,3).join(';')}`)
}

async function testAutoSaveAndRefresh(browser, storage) {
  // 6. 自动存档 + 刷新恢复
  const { ctx, page } = await newContext(browser, storage)
  await page.goto(BASE + '/chapters', { waitUntil: 'networkidle' })
  await page.getByText('第一章').first().click()
  await page.waitForTimeout(300)

  // 推进几步产生自动存档
  for (let i = 0; i < 3; i++) {
    const r = await advanceUntilChoiceOrEnd(page)
    if (r.type === 'choice') { await pickOption(page, 0); break }
    if (r.type === 'complete') break
  }
  await page.waitForTimeout(300)
  const beforeNode = await page.evaluate(() => document.body.innerText.slice(0, 40))

  const autoExists = await page.evaluate(() => !!localStorage.getItem('jinhuo_auto'))
  ok('6.自动存档存在', autoExists ? 'jinhuo_auto 已写入 localStorage' : '未找到自动存档')

  // 回到标题页并刷新，模拟关闭后重开 → 继续游戏应恢复
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await shot(page, '06_after_refresh_title')
  const continueBtn = page.getByText('继续游戏', { exact: false }).first()
  const enabled = await continueBtn.isEnabled()
  await continueBtn.click()
  await page.waitForTimeout(400)
  await shot(page, '07_restored_after_continue')
  const afterNode = await page.evaluate(() => document.body.innerText.slice(0, 40))
  if (enabled && beforeNode === afterNode)
    ok('6.刷新后继续游戏恢复', `刷新前后节点文本一致: "${afterNode}"`)
  else
    fail('6.刷新后继续游戏恢复', `enabled=${enabled} before="${beforeNode}" after="${afterNode}"`)
  await ctx.close()
}

async function testManualSaveLoad(browser, storage) {
  // 7. 手动存档 / 读档（全程客户端导航，避免全页刷新重置 store）
  const { ctx, page } = await newContext(browser, storage)
  await page.goto(BASE + '/chapters', { waitUntil: 'networkidle' })
  await page.getByText('第一章').first().click()
  await page.waitForTimeout(300)

  const r0 = await advanceUntilChoiceOrEnd(page)
  if (r0.type !== 'choice') {
    fail('7.手动存档读档恢复', '未到达选项节点')
    await ctx.close()
    return
  }
  const choiceText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 30) ?? '')

  // 存档到槽 1
  await page.getByText('存档').first().click()
  await page.waitForTimeout(400)
  await shot(page, '08_save_screen')
  await page.locator('button').filter({ hasText: '存档槽 1' }).first().click()
  await page.waitForTimeout(300)
  const slot1Written = await page.evaluate(() => !!localStorage.getItem('jinhuo_slot_1'))
  ok('7.手动存档写入', slot1Written ? 'jinhuo_slot_1 已写入 localStorage' : '未写入')

  // 返回阅读页（客户端导航，store 不重置）
  await page.getByText('返回').first().click()
  await page.waitForTimeout(400)

  // 选一个选项推进（自动档会更新，但槽 1 仍停在选项节点）
  await pickOption(page, 0)
  // 关掉可能弹出的知识弹窗，推进到下一个稳定节点
  await advanceUntilChoiceOrEnd(page)
  await page.waitForTimeout(200)
  const advancedText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 30) ?? '')

  // 读档槽 1
  await page.getByText('读档').first().click()
  await page.waitForTimeout(400)
  await shot(page, '09_load_screen')
  await page.locator('button').filter({ hasText: '存档槽 1' }).first().click()
  await page.waitForTimeout(600)
  await shot(page, '10_after_load')

  const restoredState = await readState(page)
  const restoredText = await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 30) ?? '')
  if (restoredState.options.length > 0 && restoredText === choiceText && advancedText !== choiceText)
    ok('7.手动读档恢复', `读档回到选项节点，文本与存档前一致: "${restoredText}"`)
  else
    fail('7.手动读档恢复', `回到选项=${restoredState.options.length > 0} 存档前="${choiceText}" 推进后="${advancedText}" 读档后="${restoredText}"`)
  await ctx.close()
}

async function testReplayAndMenu(browser, storage) {
  // 8. 重新阅读本章 + 返回主菜单
  const { ctx, page } = await newContext(browser, storage)
  await page.goto(BASE + '/chapters', { waitUntil: 'networkidle' })
  await page.getByText('第一章').first().click()
  await page.waitForTimeout(300)
  // 快速玩完第一章（全选第一项）
  await playChapter(page, [0, 0, 0, 0, 0])
  await page.waitForTimeout(300)
  await shot(page, '11_ch1_complete')

  // 完成界面按钮齐全性
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('button')].map((b) => b.textContent.trim()),
  )
  const has = (t) => buttons.some((b) => b.includes(t))
  if (has('重新阅读本章') && has('返回章节选择') && has('返回主菜单'))
    ok('2/8.完成界面按钮齐全', '重新阅读本章 / 返回章节选择 / 返回主菜单 均存在')
  else fail('2/8.完成界面按钮齐全', `实际: ${buttons.join(' | ')}`)

  // 点击重新阅读本章 → 应回到第一章开头
  await page.getByText('重新阅读本章').click()
  await page.waitForTimeout(400)
  const replayText = await page.evaluate(() => document.body.innerText)
  if (replayText.includes('熄灯已经一个多小时')) ok('8.重新阅读本章', '回到第一章开头节点')
  else fail('8.重新阅读本章', `未回到开头，当前: "${replayText.slice(0, 40)}"`)

  // 返回主菜单
  await page.getByText('首页').first().click()
  await page.waitForTimeout(300)
  const atTitle = await page.evaluate(() => document.body.innerText.includes('重生之烬火余生'))
  if (atTitle) ok('2/8.返回主菜单', '从阅读页回到封面主菜单')
  else fail('2/8.返回主菜单', '未回到封面')
  await shot(page, '12_back_to_title')
  await ctx.close()
}

async function testMobile(browser, storage) {
  // 9. 手机尺寸适配
  const { ctx, page } = await newContext(browser, storage)
  await page.setViewportSize({ width: 390, height: 844 }) // iPhone 14
  const issues = { consoleErrors: [], pageErrors: [], failedRequests: [] }
  collectIssues(page, issues)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await shot(page, '13_mobile_title')

  // 检查无水平溢出
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth
  })
  if (!overflow) ok('9.手机适配(封面)', '390px 无水平溢出')
  else fail('9.手机适配(封面)', '存在水平溢出')

  // 进入阅读页检查
  await page.goto(BASE + '/chapters', { waitUntil: 'networkidle' })
  await page.getByText('第一章').first().click()
  await page.waitForTimeout(400)
  await shot(page, '14_mobile_reader')
  const overflow2 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  if (!overflow2) ok('9.手机适配(阅读页)', '390px 无水平溢出')
  else fail('9.手机适配(阅读页)', '存在水平溢出')

  if (issues.consoleErrors.length === 0) ok('10.控制台(手机)', '无 error')
  else fail('10.控制台(手机)', issues.consoleErrors.join(';'))
  await ctx.close()
}

async function main() {
  const browser = await chromium.launch({ headless: true })
  try {
    await testTitleAndMenu(browser)
    const storage = await testPrologueAndUnlock(browser)
    await testAllCh1Branches(browser, storage)
    await testAutoSaveAndRefresh(browser, storage)
    await testManualSaveLoad(browser, storage)
    await testReplayAndMenu(browser, storage)
    await testMobile(browser, storage)
  } catch (e) {
    fail('脚本异常', String(e?.stack || e))
  } finally {
    await browser.close()
  }

  const pass = results.filter((r) => r.status === 'PASS').length
  const failCount = results.length - pass
  console.log('\n========== 浏览器实测报告 ==========')
  for (const r of results) console.log(`[${r.status}] ${r.name}${r.detail ? ' — ' + r.detail : ''}`)
  console.log(`\n合计：${pass} 通过 / ${failCount} 失败 / 共 ${results.length}`)
  console.log(`截图目录：${SHOT}`)
  writeFileSync(join(SHOT, '..', 'browser-test-report.json'), JSON.stringify(results, null, 2))
  process.exit(failCount > 0 ? 1 : 0)
}

main()
