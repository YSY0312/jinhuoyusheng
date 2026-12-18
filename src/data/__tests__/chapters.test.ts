import { describe, it, expect } from 'vitest'
import { analyzeGraph } from '../../engine/scenario'
import { validateChoice } from '../../engine/effects'
import { CHAPTER_META } from '../chapters'
import { prologueNodes } from '../chapters/prologue'
import { ch1Nodes } from '../chapters/ch1'
import { KNOWLEDGE } from '../knowledge'
import { FRAGMENTS } from '../fragments'

/** 内容完整性测试（PRD 10.3 分支覆盖）。跑真实章节数据，而非 mock。 */
describe('prologue 内容完整性', () => {
  const analysis = analyzeGraph(prologueNodes, CHAPTER_META.prologue.startNodeId)

  it('所有节点可达', () => {
    expect(analysis.unreachable).toEqual([])
  })

  it('没有非结局的死结节点', () => {
    expect(analysis.deadEnds).toEqual([])
  })

  it('所有选择都有非空 effects（R12）', () => {
    expect(analysis.choicesWithoutEffects).toEqual([])
  })

  it('每个选择都能通过 validateChoice', () => {
    for (const n of prologueNodes) {
      for (const c of n.choices ?? []) {
        expect(() => validateChoice(c)).not.toThrow()
      }
    }
  })
})

describe('第一章《熄灯之后》内容完整性', () => {
  const analysis = analyzeGraph(ch1Nodes, CHAPTER_META.ch1.startNodeId)
  const choiceNodes = ch1Nodes.filter((n) => n.type === 'choice')

  it('所有节点可达', () => {
    expect(analysis.unreachable).toEqual([])
  })

  it('没有非结局的死结节点', () => {
    expect(analysis.deadEnds).toEqual([])
  })

  it('所有选择都有非空 effects（R12）', () => {
    expect(analysis.choicesWithoutEffects).toEqual([])
  })

  it('关键选择节点不少于 4 个', () => {
    expect(choiceNodes.length).toBeGreaterThanOrEqual(4)
  })

  it('每个选择都能通过 validateChoice', () => {
    for (const n of ch1Nodes) {
      for (const c of n.choices ?? []) {
        expect(() => validateChoice(c)).not.toThrow()
      }
    }
  })

  it('所有知识卡节点引用了已定义的 knowledge id', () => {
    for (const n of ch1Nodes) {
      if (n.knowledgeId) expect(KNOWLEDGE[n.knowledgeId]).toBeDefined()
    }
  })

  it('所有碎片引用了已定义的 fragment id', () => {
    for (const n of ch1Nodes) {
      if (n.fragmentId) expect(FRAGMENTS[n.fragmentId]).toBeDefined()
    }
  })
})
