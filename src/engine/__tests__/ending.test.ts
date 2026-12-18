import { describe, it, expect } from 'vitest'
import { findAchievableEndings, hasTrueEnding, matchesEnding } from '../ending'
import type { Ending } from '../types'
import { makeSnap, patchSnap } from '../../test/helpers'

const endings: Ending[] = [
  {
    id: 'bad',
    title: '坏结局',
    description: '',
    kind: 'bad',
    condition: { flag: 'died' },
  },
  {
    id: 'normal',
    title: '普通结局',
    description: '',
    kind: 'normal',
    condition: { flag: 'survived' },
  },
  {
    id: 'true',
    title: '真结局',
    description: '',
    kind: 'true',
    condition: {
      all: [
        { flag: 'survived' },
        { hasFragment: 'f_key' },
        { trust: { target: 'lin', op: '>=', value: 60 } },
      ],
    },
  },
]

describe('ending', () => {
  it('matchesEnding 精确判定', () => {
    expect(matchesEnding(endings[0], patchSnap(makeSnap(), { flags: { died: true } }))).toBe(true)
    expect(matchesEnding(endings[0], makeSnap())).toBe(false)
  })

  it('真结局条件不满足时不得误判为真结局', () => {
    const almost = patchSnap(
      makeSnap(),
      { flags: { survived: true }, trust: { lin: 60 } },
      { collectedFragments: [] }, // 缺关键碎片
    )
    expect(hasTrueEnding(endings, almost)).toBe(false)

    const full = patchSnap(
      makeSnap(),
      { flags: { survived: true }, trust: { lin: 60 } },
      { collectedFragments: ['f_key'] },
    )
    expect(hasTrueEnding(endings, full)).toBe(true)
  })

  it('findAchievableEndings 按 bad → normal → true 排序', () => {
    const snap = patchSnap(
      makeSnap(),
      { flags: { survived: true }, trust: { lin: 80 } },
      { collectedFragments: ['f_key'] },
    )
    const got = findAchievableEndings(endings, snap).map((e) => e.id)
    expect(got).toEqual(['normal', 'true'])
  })
})
