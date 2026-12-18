import {
  SCHEMA_VERSION,
  SETTINGS_VERSION,
  createDefaultSettings,
  createInitialGlobal,
  type SaveData,
  type SaveMeta,
  type Settings,
} from '../engine/types'

const PREFIX = 'jinhuo_'

export const STORAGE_KEYS = {
  meta: `${PREFIX}meta`,
  auto: `${PREFIX}auto`,
  quick: `${PREFIX}quick`,
  settings: `${PREFIX}settings`,
  slot: (i: number) => `${PREFIX}slot_${i}`,
} as const

/** 手动存档槽数量（PRD 6.4）。 */
export const SLOT_COUNT = 6

function available(): boolean {
  return typeof localStorage !== 'undefined'
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function read<T>(key: string, fallback: T): T {
  if (!available()) return fallback
  return safeParse(localStorage.getItem(key), fallback)
}

/** 原子写：先写临时 key，成功后再替换正式 key，避免半写入损坏存档。 */
function write(key: string, value: unknown): void {
  if (!available()) return
  const tmp = `${key}__tmp`
  localStorage.setItem(tmp, JSON.stringify(value))
  const data = localStorage.getItem(tmp)
  if (data !== null) {
    localStorage.setItem(key, data)
    localStorage.removeItem(tmp)
  }
}

function remove(key: string): void {
  if (!available()) return
  localStorage.removeItem(key)
}

/**
 * 存档版本迁移骨架（PRD 6.6）。
 * 当前版本 = 1；未来 schema 升级时在此追加迁移分支，保证旧档不丢失。
 */
export function migrateSave(raw: unknown): SaveData {
  const data = raw as SaveData
  if (!data || typeof data !== 'object') throw new Error('无效存档')
  if (data.schemaVersion === SCHEMA_VERSION) return data
  // 示例：if (data.schemaVersion < 2) { data = migrateV1toV2(data) }
  throw new Error(`不支持的存档版本: ${data.schemaVersion}`)
}

export const storage = {
  // ── 全局 meta ──
  readMeta: (): SaveMeta =>
    read<SaveMeta>(STORAGE_KEYS.meta, {
      schemaVersion: SCHEMA_VERSION,
      global: createInitialGlobal(),
      lastSlot: null,
    }),
  writeMeta: (m: SaveMeta) => write(STORAGE_KEYS.meta, m),

  // ── 自动 / 快速档 ──
  readAuto: (): SaveData | null => {
    const d = read<SaveData | null>(STORAGE_KEYS.auto, null)
    return d ? migrateSave(d) : null
  },
  writeAuto: (d: SaveData) => write(STORAGE_KEYS.auto, d),

  readQuick: (): SaveData | null => {
    const d = read<SaveData | null>(STORAGE_KEYS.quick, null)
    return d ? migrateSave(d) : null
  },
  writeQuick: (d: SaveData) => write(STORAGE_KEYS.quick, d),

  // ── 手动槽（1-indexed）──
  readSlot: (i: number): SaveData | null => {
    const d = read<SaveData | null>(STORAGE_KEYS.slot(i), null)
    return d ? migrateSave(d) : null
  },
  writeSlot: (i: number, d: SaveData) => write(STORAGE_KEYS.slot(i), d),
  deleteSlot: (i: number) => remove(STORAGE_KEYS.slot(i)),

  // ── 设置 ──
  readSettings: (): Settings => {
    const base = createDefaultSettings()
    const parsed = read<Settings | null>(STORAGE_KEYS.settings, null)
    const merged: Settings = {
      ...base,
      ...(parsed || {}),
      audio: { ...base.audio, ...(parsed?.audio || {}) },
    }
    // 一次性迁移：检查「原始存储」的版本号（merged 会从 base 继承当前版本号，不能用它判断）。
    // 仅当确实存在旧档时才迁移并回写；全新用户（parsed 为空）保持默认值不写盘。
    const storedVersion = parsed?.settingsVersion
    if (parsed && (!storedVersion || storedVersion < SETTINGS_VERSION)) {
      // v1 -> v2: 主菜单 BGM 默认音量由 0.6 调整为 0.25（此前用户无途径修改该值）
      merged.audio.bgmVolume = 0.25
      merged.settingsVersion = SETTINGS_VERSION
      if (available()) write(STORAGE_KEYS.settings, merged)
    }
    return merged
  },
  writeSettings: (s: Settings) => write(STORAGE_KEYS.settings, s),

  // ── 清空 ──
  clearAll: () => {
    if (!available()) return
    remove(STORAGE_KEYS.meta)
    remove(STORAGE_KEYS.auto)
    remove(STORAGE_KEYS.quick)
    remove(STORAGE_KEYS.settings)
    for (let i = 1; i <= SLOT_COUNT; i += 1) remove(STORAGE_KEYS.slot(i))
  },
}
