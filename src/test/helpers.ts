import {
  createInitialSnapshot,
  type ChapterId,
  type GameSnapshot,
} from '../engine/types'

/** 构造一个干净的测试快照。 */
export function makeSnap(
  chapter: ChapterId = 'ch1',
  node = 'n_start',
): GameSnapshot {
  return createInitialSnapshot(chapter, node)
}

/** 在测试快照上快捷覆写 state / global 字段（返回新对象）。 */
export function patchSnap(
  base: GameSnapshot,
  patch: Partial<GameSnapshot['state']> = {},
  globalPatch: Partial<GameSnapshot['global']> = {},
): GameSnapshot {
  return {
    state: { ...base.state, ...patch },
    global: { ...base.global, ...globalPatch },
  }
}
