import type { Chapter, ChapterId, SceneNode } from '../engine/types'
import { prologueNodes } from './chapters/prologue'
import { ch1Nodes } from './chapters/ch1'

/**
 * 章节元数据。未开发的章节也在此登记（用于章节选择页显示"未解锁"占位），
 * 但 CHAPTER_DATA 中没有节点数据，不可游玩（isChapterPlayable 返回 false）。
 *
 * 严守 R5/R16：列表中**不出现** hidden 章节的任何入口，真结局前玩家看不到它。
 */
export const CHAPTER_META: Record<ChapterId, Chapter> = {
  prologue: {
    id: 'prologue',
    title: '序章',
    subtitle: '死亡重启',
    startNodeId: 'p_start',
    learningGoal: '建立"死亡—重生"循环机制，让玩家感知每一次选择都有代价。',
    locked: false,
  },
  ch1: {
    id: 'ch1',
    title: '第一章',
    subtitle: '熄灯之后',
    startNodeId: 'c1_start',
    learningGoal:
      '大学生宿舍用电安全；发现火情后的报警原则；火灾疏散原则；浓烟环境下的安全原则；不返回火场取物品。',
    locked: false,
  },
  ch2: {
    id: 'ch2',
    title: '第二章',
    subtitle: '白色烟雾',
    startNodeId: '',
    learningGoal: '（后续章节开发）',
    locked: true,
  },
  ch3: {
    id: 'ch3',
    title: '第三章',
    subtitle: '雨夜警报',
    startNodeId: '',
    learningGoal: '（后续章节开发）',
    locked: true,
  },
  ch4: {
    id: 'ch4',
    title: '第四章',
    subtitle: '被遗忘的出口',
    startNodeId: '',
    learningGoal: '（后续章节开发）',
    locked: true,
  },
  ch5: {
    id: 'ch5',
    title: '第五章',
    subtitle: '没有预告的火',
    startNodeId: '',
    learningGoal: '（后续章节开发）',
    locked: true,
  },
  ch6: {
    id: 'ch6',
    title: '第六章',
    subtitle: '最后一班岗',
    startNodeId: '',
    learningGoal: '（后续章节开发）',
    locked: true,
  },
  finale: {
    id: 'finale',
    title: '终章',
    subtitle: '烬火余生',
    startNodeId: '',
    learningGoal: '（后续章节开发）',
    locked: true,
  },
  hidden: {
    id: 'hidden',
    title: '隐藏篇',
    subtitle: '原来你也在重来',
    startNodeId: '',
    learningGoal: '（真结局后解锁）',
    locked: true,
  },
}

/** 已开发章节的节点数据。hidden 永远不在此登记（真结局后由专门逻辑解锁）。 */
export const CHAPTER_DATA: Partial<Record<ChapterId, SceneNode[]>> = {
  prologue: prologueNodes,
  ch1: ch1Nodes,
}

export function getChapterMeta(id: ChapterId): Chapter {
  return CHAPTER_META[id]
}

export function getChapterNodes(id: ChapterId): SceneNode[] {
  return CHAPTER_DATA[id] ?? []
}

/** 是否已开发可玩（有节点数据）。 */
export function isChapterPlayable(id: ChapterId): boolean {
  const nodes = CHAPTER_DATA[id]
  return !!nodes && nodes.length > 0
}

/** 章节列表（UI 展示用，不含 hidden——R5/R16：隐藏篇不在主线列表出现）。 */
export const VISIBLE_CHAPTERS: ChapterId[] = [
  'prologue',
  'ch1',
  'ch2',
  'ch3',
  'ch4',
  'ch5',
  'ch6',
  'finale',
]
