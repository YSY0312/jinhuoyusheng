import type { Ending, GameSnapshot } from './types'
import { evalCondition } from './conditions'

/** 当前快照是否满足某结局的达成条件。 */
export function matchesEnding(ending: Ending, snap: GameSnapshot): boolean {
  return evalCondition(ending.condition, snap)
}

/** 找出当前满足的所有结局，按 bad → normal → true 排序。 */
export function findAchievableEndings(
  endings: Ending[],
  snap: GameSnapshot,
): Ending[] {
  const order = { bad: 0, normal: 1, true: 2 } as const
  return endings
    .filter((e) => matchesEnding(e, snap))
    .sort((a, b) => order[a.kind] - order[b.kind])
}

/** 是否已达成真结局（用于解锁隐藏篇，R5/R16）。 */
export function hasTrueEnding(endings: Ending[], snap: GameSnapshot): boolean {
  return endings.some((e) => e.kind === 'true' && matchesEnding(e, snap))
}
