import { create } from 'zustand'
import type { ChapterId, GameSnapshot, SaveData, SceneNode } from '../engine/types'
import { SCHEMA_VERSION, createInitialSnapshot } from '../engine/types'
import {
  buildNodeMap,
  enterNode,
  getNode,
  resolveNext,
} from '../engine/scenario'
import { applyEffects, validateChoice } from '../engine/effects'
import { CHAPTER_DATA, CHAPTER_META, getChapterNodes } from '../data/chapters'
import { useSaveStore } from './saveStore'

/**
 * 章节注册表 = 已开发章节的节点数据（PRD 4.2 数据与引擎分离）。
 * 非技术同学只需改 data/chapters/*.ts，不动此 store。
 */
export const chapterRegistry: Partial<Record<ChapterId, SceneNode[]>> = CHAPTER_DATA

const DEFAULT_CHAPTER: ChapterId = 'prologue'

function previewOf(node: SceneNode | null | undefined): string {
  if (!node) return ''
  const text = node.speaker ? `${node.speaker}：${node.text ?? ''}` : node.text ?? ''
  return text.slice(0, 40)
}

interface GameStore {
  snapshot: GameSnapshot
  /** 启动时把 localStorage 中的全局进度同步进内存（不自动读档）。 */
  initFromStorage: () => void
  /** 开始一章：从该章起始节点进入（应用 onEnter、标记 visited）。 */
  startChapter: (id: ChapterId) => void
  /** 选择某选项：应用 effects → 跳转到 choice.next → 自动存档。 */
  choose: (choiceId: string) => void
  /** 沿当前节点的 next 前进（应用 onEnter）→ 自动存档。 */
  advance: () => void
  /** 取当前节点（UI 渲染用）。 */
  getCurrentNode: () => SceneNode | null
  /** 读自动存档到当前进度（保留累计的全局进度）。成功返回 true。 */
  loadAutoSave: () => boolean
  /** 读某手动槽。 */
  loadSlotSave: (slot: number) => boolean
  /** 把当前进度写入某手动槽。 */
  saveToSlot: (slot: number) => void
  loadSnapshot: (snap: GameSnapshot) => void
  reset: () => void
}

/** 把当前快照持久化：写自动档 + 同步全局进度到 meta。 */
function persist(snapshot: GameSnapshot): void {
  const saveStore = useSaveStore.getState()
  const nodes = chapterRegistry[snapshot.state.currentChapterId]
  const map = nodes ? buildNodeMap(nodes) : undefined
  const node = map?.get(snapshot.state.currentNodeId)
  const meta = CHAPTER_META[snapshot.state.currentChapterId]

  const save: SaveData = {
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    chapterId: snapshot.state.currentChapterId,
    nodeId: snapshot.state.currentNodeId,
    chapterTitle: meta ? `${meta.title} ${meta.subtitle}`.trim() : '',
    preview: previewOf(node),
    state: snapshot.state,
  }
  saveStore.writeAuto(save)
  saveStore.updateMeta({ global: snapshot.global })
}

function applyGlobalFromMeta(snapshot: GameSnapshot): GameSnapshot {
  const meta = useSaveStore.getState().meta
  return { ...snapshot, global: { ...meta.global } }
}

export const useGameStore = create<GameStore>((set, get) => ({
  snapshot: createInitialSnapshot(DEFAULT_CHAPTER, CHAPTER_META[DEFAULT_CHAPTER].startNodeId),

  initFromStorage: () => {
    set((s) => ({ snapshot: applyGlobalFromMeta(s.snapshot) }))
  },

  startChapter: (id) => {
    const nodes = getChapterNodes(id)
    const meta = CHAPTER_META[id]
    if (!nodes.length || !meta) return
    const map = buildNodeMap(nodes)
    const fresh = createInitialSnapshot(id, meta.startNodeId)
    // 保留累计的全局进度（解锁/收集不丢），再进入起始节点
    const withGlobal = applyGlobalFromMeta(fresh)
    const entered = enterNode(map, meta.startNodeId, withGlobal)
    set({ snapshot: entered })
    persist(entered)
  },

  choose: (choiceId) => {
    const { snapshot } = get()
    const nodes = chapterRegistry[snapshot.state.currentChapterId]
    if (!nodes) return
    const map = buildNodeMap(nodes)
    const node = getNode(map, snapshot.state.currentNodeId)
    const choice = node.choices?.find((c) => c.id === choiceId)
    if (!choice) return
    validateChoice(choice) // R12：空 effects 直接抛错
    const after = applyEffects(choice.effects, snapshot)
    const entered = enterNode(map, choice.next, after)
    set({ snapshot: entered })
    persist(entered)
  },

  advance: () => {
    const { snapshot } = get()
    const nodes = chapterRegistry[snapshot.state.currentChapterId]
    if (!nodes) return
    const map = buildNodeMap(nodes)
    const node = getNode(map, snapshot.state.currentNodeId)
    const nextId = resolveNext(node, snapshot)
    if (!nextId) return
    const entered = enterNode(map, nextId, snapshot)
    set({ snapshot: entered })
    persist(entered)
  },

  getCurrentNode: () => {
    const { snapshot } = get()
    const nodes = chapterRegistry[snapshot.state.currentChapterId]
    if (!nodes) return null
    return buildNodeMap(nodes).get(snapshot.state.currentNodeId) ?? null
  },

  loadAutoSave: () => {
    const save = useSaveStore.getState().auto
    if (!save) return false
    const snap: GameSnapshot = {
      state: save.state,
      global: { ...useSaveStore.getState().meta.global },
    }
    set({ snapshot: snap })
    persist(snap)
    return true
  },

  loadSlotSave: (slot) => {
    const save = useSaveStore.getState().slots[slot - 1]
    if (!save) return false
    const snap: GameSnapshot = {
      state: save.state,
      global: { ...useSaveStore.getState().meta.global },
    }
    set({ snapshot: snap })
    persist(snap)
    return true
  },

  saveToSlot: (slot) => {
    const { snapshot } = get()
    const saveStore = useSaveStore.getState()
    const meta = CHAPTER_META[snapshot.state.currentChapterId]
    const node = get().getCurrentNode()
    const save: SaveData = {
      schemaVersion: SCHEMA_VERSION,
      savedAt: Date.now(),
      chapterId: snapshot.state.currentChapterId,
      nodeId: snapshot.state.currentNodeId,
      chapterTitle: meta ? `${meta.title} ${meta.subtitle}`.trim() : '',
      preview: previewOf(node),
      state: snapshot.state,
    }
    saveStore.writeSlot(slot, save)
  },

  loadSnapshot: (snap) => {
    set({ snapshot: snap })
    persist(snap)
  },

  reset: () => {
    const fresh = createInitialSnapshot(
      DEFAULT_CHAPTER,
      CHAPTER_META[DEFAULT_CHAPTER].startNodeId,
    )
    const withGlobal = applyGlobalFromMeta(fresh)
    set({ snapshot: withGlobal })
  },
}))
