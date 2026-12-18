import { describe, it, expect, beforeEach } from 'vitest'
import { storage, migrateSave, STORAGE_KEYS, SLOT_COUNT } from '../storage'
import {
  SCHEMA_VERSION,
  createInitialState,
  type SaveData,
} from '../../engine/types'

function sampleSave(): SaveData {
  return {
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    chapterId: 'ch1',
    nodeId: 'n1',
    chapterTitle: '第一章 熄灯之后',
    preview: '测试预览',
    state: createInitialState('ch1', 'n1'),
  }
}

describe('storage (localStorage)', () => {
  beforeEach(() => {
    storage.clearAll()
  })

  it('meta 写入后读回一致', () => {
    const meta = storage.readMeta()
    meta.lastSlot = '3'
    storage.writeMeta(meta)
    expect(storage.readMeta().lastSlot).toBe('3')
  })

  it('slot 写入/读回/删除', () => {
    expect(storage.readSlot(1)).toBeNull()
    storage.writeSlot(1, sampleSave())
    const got = storage.readSlot(1)
    expect(got).not.toBeNull()
    expect(got?.nodeId).toBe('n1')
    storage.deleteSlot(1)
    expect(storage.readSlot(1)).toBeNull()
  })

  it('auto / quick 档读写', () => {
    storage.writeAuto(sampleSave())
    expect(storage.readAuto()?.chapterId).toBe('ch1')
    storage.writeQuick(sampleSave())
    expect(storage.readQuick()?.chapterId).toBe('ch1')
  })

  it('migrateSave 当前版本通过，未知版本抛错', () => {
    expect(migrateSave(sampleSave())).toBeTruthy()
    expect(() => migrateSave({ ...sampleSave(), schemaVersion: 999 })).toThrow(/不支持的存档版本/)
    expect(() => migrateSave(null)).toThrow(/无效存档/)
  })

  it('settings 默认值存在，可覆盖', () => {
    expect(storage.readSettings().audio.masterOn).toBe(true)
    const s = storage.readSettings()
    s.audio.masterOn = false
    storage.writeSettings(s)
    expect(storage.readSettings().audio.masterOn).toBe(false)
  })

  it('clearAll 清空所有键', () => {
    storage.writeSlot(2, sampleSave())
    storage.writeAuto(sampleSave())
    storage.clearAll()
    for (let i = 1; i <= SLOT_COUNT; i += 1) {
      expect(storage.readSlot(i)).toBeNull()
    }
    expect(storage.readAuto()).toBeNull()
    expect(localStorage.getItem(STORAGE_KEYS.meta)).toBeNull()
  })
})
