import { create } from 'zustand'
import { storage, SLOT_COUNT } from '../utils/storage'
import type { SaveData, SaveMeta, Settings } from '../engine/types'

interface SaveStore {
  meta: SaveMeta
  settings: Settings
  slots: (SaveData | null)[] // 长度 SLOT_COUNT，0-indexed
  auto: SaveData | null
  quick: SaveData | null
  refresh: () => void
  writeAuto: (d: SaveData) => void
  writeQuick: (d: SaveData) => void
  writeSlot: (i: number, d: SaveData) => void // i 为 1-indexed 槽位号
  deleteSlot: (i: number) => void
  updateMeta: (patch: Partial<SaveMeta>) => void
  updateSettings: (patch: Partial<Settings>) => void
  clearAll: () => void
}

function loadAll() {
  return {
    meta: storage.readMeta(),
    settings: storage.readSettings(),
    slots: Array.from({ length: SLOT_COUNT }, (_, i) => storage.readSlot(i + 1)),
    auto: storage.readAuto(),
    quick: storage.readQuick(),
  }
}

/**
 * 存档 / 设置 store。
 * 全局进度（meta.global）独立于单槽，保证换槽重玩不丢收集（PRD 6.5）。
 */
export const useSaveStore = create<SaveStore>((set, get) => ({
  ...loadAll(),

  refresh: () => set(loadAll()),

  writeAuto: (d) => {
    storage.writeAuto(d)
    set({ auto: storage.readAuto() })
  },
  writeQuick: (d) => {
    storage.writeQuick(d)
    set({ quick: storage.readQuick() })
  },
  writeSlot: (i, d) => {
    storage.writeSlot(i, d)
    set({
      slots: get().slots.map((s, idx) => (idx === i - 1 ? storage.readSlot(i) : s)),
    })
  },
  deleteSlot: (i) => {
    storage.deleteSlot(i)
    set({
      slots: get().slots.map((s, idx) => (idx === i - 1 ? null : s)),
    })
  },

  updateMeta: (patch) => {
    const meta = { ...get().meta, ...patch }
    storage.writeMeta(meta)
    set({ meta })
  },
  updateSettings: (patch) => {
    const settings = { ...get().settings, ...patch }
    storage.writeSettings(settings)
    set({ settings })
  },

  clearAll: () => {
    storage.clearAll()
    set(loadAll())
  },
}))
