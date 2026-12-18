import { describe, it, expect } from 'vitest'
import { evalCondition } from '../conditions'
import { makeSnap, patchSnap } from '../../test/helpers'

describe('evalCondition', () => {
  it('flag：未指定 value 时按真值判断', () => {
    const snap = patchSnap(makeSnap(), { flags: { alerted: true, count: 0 } })
    expect(evalCondition({ flag: 'alerted' }, snap)).toBe(true)
    expect(evalCondition({ flag: 'count' }, snap)).toBe(false) // 0 为假
    expect(evalCondition({ flag: 'missing' }, snap)).toBe(false)
  })

  it('flag：指定 value 时精确匹配', () => {
    const snap = patchSnap(makeSnap(), { flags: { choice: 1, ok: true } })
    expect(evalCondition({ flag: 'choice', value: 1 }, snap)).toBe(true)
    expect(evalCondition({ flag: 'choice', value: 2 }, snap)).toBe(false)
    expect(evalCondition({ flag: 'ok', value: false }, snap)).toBe(false)
  })

  it('trust：各比较符，含 >= 等于时为真', () => {
    const snap = patchSnap(makeSnap(), { trust: { lin: 50 } })
    expect(evalCondition({ trust: { target: 'lin', op: '>=', value: 50 } }, snap)).toBe(true)
    expect(evalCondition({ trust: { target: 'lin', op: '>', value: 50 } }, snap)).toBe(false)
    expect(evalCondition({ trust: { target: 'lin', op: '<=', value: 50 } }, snap)).toBe(true)
    expect(evalCondition({ trust: { target: 'lin', op: '<', value: 50 } }, snap)).toBe(false)
    expect(evalCondition({ trust: { target: 'lin', op: '==', value: 50 } }, snap)).toBe(true)
    expect(evalCondition({ trust: { target: 'unknown', op: '>=', value: 0 } }, snap)).toBe(true)
  })

  it('var：数值比较', () => {
    const snap = patchSnap(makeSnap(), { vars: { escapeTime: 90 } })
    expect(evalCondition({ var: { key: 'escapeTime', op: '<', value: 120 } }, snap)).toBe(true)
    expect(evalCondition({ var: { key: 'escapeTime', op: '>', value: 120 } }, snap)).toBe(false)
  })

  it('hasKnowledge / hasFragment', () => {
    const snap = patchSnap(makeSnap(), {}, {
      collectedKnowledge: ['k1'],
      collectedFragments: ['f1'],
    })
    expect(evalCondition({ hasKnowledge: 'k1' }, snap)).toBe(true)
    expect(evalCondition({ hasKnowledge: 'k2' }, snap)).toBe(false)
    expect(evalCondition({ hasFragment: 'f1' }, snap)).toBe(true)
  })

  it('all / any / not 嵌套', () => {
    const snap = patchSnap(makeSnap(), { flags: { a: true, b: false }, trust: { lin: 30 } })
    expect(
      evalCondition(
        {
          all: [
            { flag: 'a' },
            { any: [{ flag: 'b' }, { trust: { target: 'lin', op: '>=', value: 30 } }] },
          ],
        },
        snap,
      ),
    ).toBe(true)
    expect(evalCondition({ not: { flag: 'b' } }, snap)).toBe(true)
    expect(evalCondition({ all: [{ flag: 'a' }, { flag: 'b' }] }, snap)).toBe(false)
  })
})
