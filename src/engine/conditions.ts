import type { Condition, GameSnapshot, CompareOp } from './types'

function compare(a: number, op: CompareOp, b: number): boolean {
  switch (op) {
    case '>':
      return a > b
    case '>=':
      return a >= b
    case '<':
      return a < b
    case '<=':
      return a <= b
    case '==':
      return a === b
  }
}

/** 声明式条件求值：前端不写任何判断逻辑，全部走这里。 */
export function evalCondition(cond: Condition, snap: GameSnapshot): boolean {
  if ('flag' in cond) {
    const v = snap.state.flags[cond.flag]
    return cond.value === undefined ? Boolean(v) : v === cond.value
  }
  if ('trust' in cond) {
    const t = cond.trust
    return compare(snap.state.trust[t.target] ?? 0, t.op, t.value)
  }
  if ('var' in cond) {
    const v = cond.var
    return compare(snap.state.vars[v.key] ?? 0, v.op, v.value)
  }
  if ('hasKnowledge' in cond) {
    return snap.global.collectedKnowledge.includes(cond.hasKnowledge)
  }
  if ('hasFragment' in cond) {
    return snap.global.collectedFragments.includes(cond.hasFragment)
  }
  if ('all' in cond) {
    return cond.all.every((c) => evalCondition(c, snap))
  }
  if ('any' in cond) {
    return cond.any.some((c) => evalCondition(c, snap))
  }
  if ('not' in cond) {
    return !evalCondition(cond.not, snap)
  }
  return false
}
