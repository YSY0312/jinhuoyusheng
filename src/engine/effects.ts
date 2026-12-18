import type { Effect, GameSnapshot, Choice, ChapterId } from './types'

function pushUnique<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr : [...arr, item]
}

/** 应用单个 effect，返回新快照（不可变更新）。 */
export function applyEffect(effect: Effect, snap: GameSnapshot): GameSnapshot {
  const state = { ...snap.state }
  const global = { ...snap.global }

  switch (effect.type) {
    case 'setFlag':
      state.flags = { ...state.flags, [effect.key]: effect.value }
      break
    case 'changeTrust':
      state.trust = {
        ...state.trust,
        [effect.target]: (state.trust[effect.target] ?? 0) + effect.delta,
      }
      break
    case 'setTrust':
      state.trust = { ...state.trust, [effect.target]: effect.value }
      break
    case 'setVar':
      state.vars = { ...state.vars, [effect.key]: effect.value }
      break
    case 'addVar':
      state.vars = {
        ...state.vars,
        [effect.key]: (state.vars[effect.key] ?? 0) + effect.delta,
      }
      break
    case 'giveKnowledge':
      global.collectedKnowledge = pushUnique(global.collectedKnowledge, effect.id)
      break
    case 'giveFragment':
      global.collectedFragments = pushUnique(global.collectedFragments, effect.id)
      break
    case 'unlockChapter':
      global.unlockedChapters = pushUnique(
        global.unlockedChapters,
        effect.id as ChapterId,
      )
      break
    case 'achieveEnding':
      global.achievedEndings = pushUnique(global.achievedEndings, effect.id)
      break
  }

  return { state, global }
}

/** 按顺序应用一组 effects。 */
export function applyEffects(effects: Effect[], snap: GameSnapshot): GameSnapshot {
  return effects.reduce((acc, e) => applyEffect(e, acc), snap)
}

/**
 * R12 强制校验：选项必须绑定至少一个 effect。
 * 在引擎选择时与图分析时都会调用；空 effects 直接抛错，阻止"假分支"上线。
 */
export function validateChoice(choice: Choice): void {
  if (!choice.effects || choice.effects.length === 0) {
    throw new Error(
      `Choice "${choice.id}" 必须绑定至少一个 effect（R12：禁止无效果的假分支）`,
    )
  }
}

export function validateChoices(choices: Choice[]): void {
  choices.forEach(validateChoice)
}
