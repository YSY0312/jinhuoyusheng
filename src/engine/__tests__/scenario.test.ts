import { describe, it, expect } from 'vitest'
import {
  analyzeGraph,
  buildNodeMap,
  enterNode,
  getAvailableChoices,
  getNode,
  resolveNext,
} from '../scenario'
import type { SceneNode } from '../types'
import { makeSnap, patchSnap } from '../../test/helpers'

const nodes: SceneNode[] = [
  { id: 'start', chapterId: 'ch1', type: 'narration', text: '起', next: 'c1' },
  {
    id: 'c1',
    chapterId: 'ch1',
    type: 'choice',
    choices: [
      {
        id: 'a',
        text: '安全查看',
        effects: [{ type: 'giveKnowledge', id: 'k1' }],
        next: 'good',
      },
      {
        id: 'b',
        text: '需要知识才出现',
        condition: { hasKnowledge: 'k1' },
        effects: [{ type: 'setFlag', key: 'used_knowledge', value: true }],
        next: 'good',
      },
      {
        id: 'c',
        text: '直接冲',
        effects: [{ type: 'setFlag', key: 'rushed', value: true }],
        next: 'bad',
      },
    ],
  },
  {
    id: 'good',
    chapterId: 'ch1',
    type: 'condition',
    onEnter: [{ type: 'setFlag', key: 'entered_good', value: true }],
    next: {
      branches: [{ condition: { flag: 'rushed' }, nodeId: 'bad' }],
      default: 'end',
    },
  },
  { id: 'bad', chapterId: 'ch1', type: 'narration', text: '坏', next: 'end' },
  { id: 'end', chapterId: 'ch1', type: 'ending', endingId: 'e1' },
  { id: 'orphan', chapterId: 'ch1', type: 'narration', text: '不可达' },
  { id: 'dead', chapterId: 'ch1', type: 'narration', text: '死局' },
]

describe('scenario', () => {
  it('buildNodeMap 重复 id 抛错', () => {
    expect(() => buildNodeMap([...nodes, nodes[0]])).toThrow(/重复的节点 id/)
  })

  it('getNode 缺失抛错而非静默', () => {
    const map = buildNodeMap(nodes)
    expect(() => getNode(map, 'nope')).toThrow(/未找到节点/)
  })

  it('resolveNext：字符串 next 直接返回', () => {
    const map = buildNodeMap(nodes)
    expect(resolveNext(getNode(map, 'start'), makeSnap())).toBe('c1')
  })

  it('resolveNext：条件跳转命中分支，否则回退 default', () => {
    const map = buildNodeMap(nodes)
    const rushed = patchSnap(makeSnap(), { flags: { rushed: true } })
    expect(resolveNext(getNode(map, 'good'), rushed)).toBe('bad')
    expect(resolveNext(getNode(map, 'good'), makeSnap())).toBe('end')
  })

  it('getAvailableChoices 按条件过滤', () => {
    const map = buildNodeMap(nodes)
    const withoutK = getAvailableChoices(getNode(map, 'c1'), makeSnap())
    expect(withoutK.map((c) => c.id)).toEqual(['a', 'c']) // b 被条件隐藏

    const withK = patchSnap(makeSnap(), {}, { collectedKnowledge: ['k1'] })
    const all = getAvailableChoices(getNode(map, 'c1'), withK)
    expect(all.map((c) => c.id)).toEqual(['a', 'b', 'c'])
  })

  it('enterNode：应用 onEnter、标记 visited、更新当前位置，且 visited 幂等', () => {
    const map = buildNodeMap(nodes)
    let snap = makeSnap('ch1', 'c1')
    snap = enterNode(map, 'good', snap)
    expect(snap.state.flags.entered_good).toBe(true)
    expect(snap.state.visitedNodes).toContain('good')
    expect(snap.state.currentNodeId).toBe('good')

    const before = snap.state.visitedNodes.length
    snap = enterNode(map, 'good', snap)
    expect(snap.state.visitedNodes.length).toBe(before) // 不重复
  })

  it('analyzeGraph：检出孤儿节点、死局、R12 违规', () => {
    const result = analyzeGraph(nodes, 'start')
    expect(result.unreachable).toContain('orphan')
    expect(result.unreachable).toContain('dead')
    expect(result.deadEnds).toContain('dead') // 无 next 无 choices 非 ending
    expect(result.choicesWithoutEffects).toHaveLength(0) // 示例图无违规
  })

  it('analyzeGraph：R12 违规被扫描出来', () => {
    const badGraph: SceneNode[] = [
      {
        id: 's',
        chapterId: 'ch1',
        type: 'choice',
        choices: [
          // 故意制造空 effects：类型上合法（R12 为运行时强制），用于验证扫描能力
          { id: 'bad', text: '无效果', effects: [], next: 's' },
        ],
      },
    ]
    const result = analyzeGraph(badGraph, 's')
    expect(result.choicesWithoutEffects).toContain('s#bad')
  })
})
