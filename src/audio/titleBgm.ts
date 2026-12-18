import type { Settings } from '../engine/types'

/** 主菜单 BGM 资源（public 目录，绝对路径，构建时复制到 dist）。 */
const SRC = '/bgm/title.m4a'
/** 淡入淡出时长（毫秒）。 */
const FADE_MS = 650

let audio: HTMLAudioElement | null = null
/** 目标音量 0..1（已综合 开关/主音量/BGM 音量）。 */
let targetVolume = 0
/** 当前是否应处于播放状态（仅在主菜单时为 true）。 */
let shouldPlay = false
let fadeRaf = 0
let gestureBound = false

function ensure(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(SRC)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0
  }
  return audio
}

function clamp(v: number): number {
  return Math.max(0, Math.min(1, v))
}

/** 用 requestAnimationFrame 把音量平滑过渡到目标值。 */
function fadeTo(target: number, onDone?: () => void): void {
  cancelAnimationFrame(fadeRaf)
  const a = ensure()
  const start = a.volume
  const end = clamp(target)
  const t0 = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / FADE_MS)
    const eased = 1 - Math.pow(1 - t, 2) // easeOutQuad，听感更自然
    a.volume = start + (end - start) * eased
    if (t < 1) {
      fadeRaf = requestAnimationFrame(step)
    } else {
      a.volume = end
      onDone?.()
    }
  }
  fadeRaf = requestAnimationFrame(step)
}

/**
 * 尝试播放。浏览器自动播放策略可能拒绝（无用户手势时），
 * 此时注册一次性全局手势监听，等用户首次点击/按键后再播。
 */
function tryPlay(): void {
  if (!shouldPlay || targetVolume <= 0) return
  const a = ensure()
  const p = a.play()
  if (p && typeof p.catch === 'function') {
    p.catch(() => bindGestureOnce())
  }
}

function bindGestureOnce(): void {
  if (gestureBound) return
  gestureBound = true
  const handler = () => {
    window.removeEventListener('pointerdown', handler)
    window.removeEventListener('keydown', handler)
    gestureBound = false
    if (shouldPlay) tryPlay()
  }
  window.addEventListener('pointerdown', handler)
  window.addEventListener('keydown', handler)
}

/**
 * 由设置计算 BGM 目标音量：
 * 总开关 / BGM 开关任一关闭 → 0；否则取 bgmVolume。
 * （masterVolume 留给后续全局音效缩放使用，此处不叠加以保证「默认 25%」精确。）
 */
function volumeFromSettings(s: Settings): number {
  const { masterOn, bgmOn, bgmVolume } = s.audio
  return masterOn && bgmOn ? clamp(bgmVolume) : 0
}

export const titleBgm = {
  /** 进入主菜单：按当前设置淡入播放（受自动播放限制约束）。 */
  enter(): void {
    shouldPlay = true
    if (targetVolume <= 0) {
      ensure().pause()
      return
    }
    fadeTo(targetVolume)
    tryPlay()
  },

  /** 离开主菜单：平滑淡出后暂停（保留进度，返回时续播）。 */
  leave(): void {
    shouldPlay = false
    const a = ensure()
    if (a.paused && a.volume === 0) return
    fadeTo(0, () => a.pause())
  },

  /** 设置变更时同步：实时调节音量 / 开关，持久化由 store 负责。 */
  applySettings(s: Settings): void {
    const vol = volumeFromSettings(s)
    targetVolume = vol
    if (!shouldPlay) return // 不在主菜单：只更新目标值，enter() 进入时再淡入生效
    const a = ensure()
    if (vol > 0) {
      if (a.paused) tryPlay()
      fadeTo(vol) // 重新开启或调音量时，务必把音量从 0 淡回目标值
    } else if (!a.paused) {
      fadeTo(0, () => a.pause())
    }
  },

  /** 当前是否开启（供 UI 判断图标）。 */
  isOn(s: Settings): boolean {
    return s.audio.masterOn && s.audio.bgmOn
  },
}

// 调试/测试探针：只读暴露内部状态，不影响任何生产行为。
if (typeof window !== 'undefined') {
  Object.defineProperty(window, '__titleBgm', {
    configurable: true,
    get: () => ({
      get audio() {
        return audio
      },
      get shouldPlay() {
        return shouldPlay
      },
      get targetVolume() {
        return targetVolume
      },
    }),
  })
}
