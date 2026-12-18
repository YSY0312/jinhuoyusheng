/**
 * 剧情引擎类型契约（PRD 第 5 章 + R12/R15）
 *
 * 这是 UI、引擎、剧情数据三方的共同语义契约。
 * 任何剧情变更必须先改这里的类型，再改数据与引擎。
 * 本文件不依赖 React / DOM，可被纯逻辑单元测试直接引用。
 */

// ────────────────────────────────────────────────
// 章节与节点
// ────────────────────────────────────────────────

export type ChapterId =
  | 'prologue'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'finale'
  | 'hidden'

export type NodeType =
  | 'narration' // 旁白
  | 'dialogue' // 对白
  | 'choice' // 选项分支
  | 'knowledge' // 触发知识卡片
  | 'fragment' // 获得记忆碎片
  | 'condition' // 条件分流（不展示文本，按条件跳转）
  | 'ending' // 结局

export interface Chapter {
  id: ChapterId
  title: string // 章节标题
  subtitle?: string // 副标题
  startNodeId: string // 起始节点
  learningGoal: string // 本章消防学习目标（见 PRD 第 7 章）
  background?: string // 背景氛围标识
  locked?: boolean // 是否默认锁定
}

export interface ConditionalJump {
  branches: { condition: Condition; nodeId: string }[]
  default: string
}

// ────────────────────────────────────────────────
// 选项与效果（R12 的落点）
// ────────────────────────────────────────────────

export interface Choice {
  id: string
  text: string // 选项文案
  condition?: Condition // 显示/可选条件
  effects: Effect[] // ★ 必填：选中后的真实状态变更（R12，禁止空数组）
  next: string // 选中后跳转到的节点
}

export type Effect =
  | { type: 'setFlag'; key: string; value: boolean | number }
  | { type: 'changeTrust'; target: string; delta: number }
  | { type: 'setTrust'; target: string; value: number }
  | { type: 'setVar'; key: string; value: number }
  | { type: 'addVar'; key: string; delta: number }
  | { type: 'giveKnowledge'; id: string }
  | { type: 'giveFragment'; id: string }
  | { type: 'unlockChapter'; id: ChapterId }
  | { type: 'achieveEnding'; id: string }

// ────────────────────────────────────────────────
// 条件表达式（声明式，前端不写判断逻辑）
// ────────────────────────────────────────────────

export type CompareOp = '>' | '>=' | '<' | '<=' | '=='

export type Condition =
  | { flag: string; value?: boolean | number }
  | { trust: { target: string; op: CompareOp; value: number } }
  | { var: { key: string; op: CompareOp; value: number } }
  | { hasKnowledge: string }
  | { hasFragment: string }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }

export interface SceneNode {
  id: string
  chapterId: ChapterId
  type: NodeType
  speaker?: string // 对白角色（dialogue 用）
  text?: string // 文本（narration / dialogue 用）
  choices?: Choice[] // type=choice
  knowledgeId?: string // type=knowledge
  fragmentId?: string // type=fragment
  endingId?: string // type=ending
  onEnter?: Effect[] // 进入节点时执行
  next?: string | ConditionalJump // 默认下一节点 / 条件跳转
}

// ────────────────────────────────────────────────
// 知识、碎片、结局数据
// ────────────────────────────────────────────────

export type KnowledgeCategory = 'law' | 'standard' | 'official_advice' | 'unverified'

export interface KnowledgeItem {
  id: string
  chapterId: ChapterId | 'common'
  title: string
  content: string
  correctPractice: string // R15/A：正确做法（该场景下应如何做）
  wrongBehaviorRisk: string // R15/A：错误行为及其风险解释
  category: KnowledgeCategory // R10：严格区分来源类别
  citation?: {
    law?: string // 法律名称
    clause?: string // 条款号，如 "第四十四条"
    standard?: string // 标准号，如 "GB 50116-2013"
  }
  source: {
    name: string // 来源名称，如 "国家消防救援局"
    url: string // 可核验官方链接
    verified: boolean // R9：未核实必须为 false
  }
  applicationScene: string // 实际应用场景（结合剧情）
}

export interface MemoryFragment {
  id: string
  chapterId: ChapterId
  title: string // 图鉴标题（未收集显示 ???）
  content: string // 碎片正文
  requiredForTrueEnding?: boolean
}

export interface Ending {
  id: string
  title: string
  description: string
  kind: 'bad' | 'normal' | 'true'
  condition: Condition // 达成条件（用于回顾页提示与判定）
}

// ────────────────────────────────────────────────
// 运行时状态
// ────────────────────────────────────────────────

/**
 * 单槽（周目）运行时状态。
 * 与全局进度分离：换槽 / 重玩不丢失收集物与解锁成就（PRD 6.5）。
 */
export interface GameState {
  currentChapterId: ChapterId
  currentNodeId: string
  flags: Record<string, boolean | number>
  trust: Record<string, number>
  vars: Record<string, number>
  visitedNodes: string[]
}

/** 全局进度：独立于单槽存档，永久保留。 */
export interface GlobalProgress {
  unlockedChapters: ChapterId[]
  achievedEndings: string[]
  collectedKnowledge: string[]
  collectedFragments: string[]
  hiddenUnlocked: boolean // R5/R16：真结局后才为 true
  memorialSeen: boolean
}

/** 引擎求值时使用的合并视图。 */
export interface GameSnapshot {
  state: GameState
  global: GlobalProgress
}

// ────────────────────────────────────────────────
// 存档与设置
// ────────────────────────────────────────────────

export const SCHEMA_VERSION = 1

export interface SaveData {
  schemaVersion: number
  savedAt: number
  chapterId: ChapterId
  nodeId: string
  chapterTitle: string
  preview: string
  state: GameState // 注意：全局进度存于 SaveMeta，不在单槽内重复
}

export interface SaveMeta {
  schemaVersion: number
  global: GlobalProgress
  lastSlot: string | null
}

export interface AudioSettings {
  masterOn: boolean
  masterVolume: number // 0..1
  bgmOn: boolean
  bgmVolume: number // 0..1
  ambientOn: boolean
  ambientVolume: number // 0..1
  sfxOn: boolean
  sfxVolume: number // 0..1
}

export interface Settings {
  fontSize: 's' | 'm' | 'l'
  autoPlay: boolean
  autoPlaySpeed: number
  audio: AudioSettings
  /** 设置结构版本号，用于一次性迁移（如默认音量调整）。缺失视为旧版。 */
  settingsVersion?: number
}

// ────────────────────────────────────────────────
// 工厂函数
// ────────────────────────────────────────────────

export function createInitialState(
  startChapter: ChapterId,
  startNode: string,
): GameState {
  return {
    currentChapterId: startChapter,
    currentNodeId: startNode,
    flags: {},
    trust: {},
    vars: {},
    visitedNodes: [],
  }
}

export function createInitialGlobal(): GlobalProgress {
  return {
    unlockedChapters: ['prologue'], // 序章默认解锁
    achievedEndings: [],
    collectedKnowledge: [],
    collectedFragments: [],
    hiddenUnlocked: false,
    memorialSeen: false,
  }
}

export function createInitialSnapshot(
  startChapter: ChapterId,
  startNode: string,
): GameSnapshot {
  return {
    state: createInitialState(startChapter, startNode),
    global: createInitialGlobal(),
  }
}

export const SETTINGS_VERSION = 2

export function createDefaultSettings(): Settings {
  return {
    settingsVersion: SETTINGS_VERSION,
    fontSize: 'm',
    autoPlay: false,
    autoPlaySpeed: 1,
    audio: {
      masterOn: true,
      masterVolume: 0.8,
      bgmOn: true,
      bgmVolume: 0.25, // 主菜单 BGM 默认音量 25%
      ambientOn: true,
      ambientVolume: 0.7,
      sfxOn: true,
      sfxVolume: 0.8,
    },
  }
}
