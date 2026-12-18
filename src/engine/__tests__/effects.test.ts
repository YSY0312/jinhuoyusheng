import { describe, it, expect } from 'vitest'
import { applyEffect, applyEffects, validateChoice } from '../effects'
import type { Choice, Effect } from '../types'
import { makeSnap, patchSnap } from '../../test/helpers'

describe('applyEffect / applyEffects', () => {
  it('setFlag 写入标志位', () => {
    const snap = makeSnap()
    const next = applyEffect({ type: 'setFlag', key: 'alerted_119', value: true }, snap)
    expect(next.state.flags.alerted_119).toBe(true)
    expect(snap.state.flags.alerted_119).toBeUndefined() // 不可变
  })

  it('changeTrust 多次累加', () => {
    let snap = makeSnap()
    snap = applyEffect({ type: 'changeTrust', target: 'lin', delta: 20 }, snap)
    snap = applyEffect({ type: 'changeTrust', target: 'lin', delta: -5 }, snap)
    expect(snap.state.trust.lin).toBe(15)
  })

  it('setVar / addVar', () => {
    let snap = makeSnap()
    snap = applyEffect({ type: 'setVar', key: 'escape', value: 100 }, snap)
    snap = applyEffect({ type: 'addVar', key: 'escape', delta: 30 }, snap)
    expect(snap.state.vars.escape).toBe(130)
  })

  it('giveKnowledge 幂等：重复给予不重复计数', () => {
    let snap = makeSnap()
    snap = applyEffect({ type: 'giveKnowledge', id: 'k_door' }, snap)
    snap = applyEffect({ type: 'giveKnowledge', id: 'k_door' }, snap)
    expect(snap.global.collectedKnowledge).toEqual(['k_door'])
  })

  it('giveFragment / unlockChapter / achieveEnding 均幂等', () => {
    const effects: Effect[] = [
      { type: 'giveFragment', id: 'f1' },
      { type: 'giveFragment', id: 'f1' },
      { type: 'unlockChapter', id: 'ch2' },
      { type: 'unlockChapter', id: 'ch2' },
      { type: 'achieveEnding', id: 'e_normal' },
      { type: 'achieveEnding', id: 'e_normal' },
    ]
    const next = applyEffects(effects, makeSnap())
    expect(next.global.collectedFragments).toEqual(['f1'])
    expect(next.global.unlockedChapters).toContain('ch2')
    expect(next.global.achievedEndings).toEqual(['e_normal'])
  })

  it('应用 effects 不污染原快照', () => {
    const snap = patchSnap(makeSnap(), { trust: { lin: 10 } })
    const frozen = JSON.parse(JSON.stringify(snap))
    applyEffect({ type: 'changeTrust', target: 'lin', delta: 5 }, snap)
    expect(snap).toEqual(frozen)
  })
})

describe('validateChoice (R12)', () => {
  it('空 effects 抛错，阻止假分支上线', () => {
    const bad: Choice = { id: 'x', text: '看看', effects: [], next: 'n2' }
    expect(() => validateChoice(bad)).toThrow(/R12/)
  })

  it('有 effects 通过校验', () => {
    const ok: Choice = {
      id: 'x',
      text: '看看',
      effects: [{ type: 'setFlag', key: 'peeked', value: true }],
      next: 'n2',
    }
    expect(() => validateChoice(ok)).not.toThrow()
  })
})
