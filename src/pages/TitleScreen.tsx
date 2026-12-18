import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { useSaveStore } from '../store/saveStore'
import { titleBgm } from '../audio/titleBgm'

/**
 * 主菜单：宣传图作为全屏背景。
 * 双层背景：底层 cover + 模糊用于填充留白（竖屏无黑边），
 * 上层 contain 始终完整显示整张图，保证两位主角面部在任意方向都不被裁切。
 * 按钮叠加在底部，不遮挡面部与图中宣传文案。
 */
export default function TitleScreen() {
  const nav = useNavigate()
  const startChapter = useGameStore((s) => s.startChapter)
  const loadAutoSave = useGameStore((s) => s.loadAutoSave)
  const hasAuto = useSaveStore((s) => !!s.auto)
  const settings = useSaveStore((s) => s.settings)
  const updateSettings = useSaveStore((s) => s.updateSettings)

  // 进入主菜单淡入 BGM，离开（路由切换）时淡出
  useEffect(() => {
    titleBgm.enter()
    return () => titleBgm.leave()
  }, [])

  const musicOn = titleBgm.isOn(settings)
  const toggleMusic = () =>
    updateSettings({ audio: { ...settings.audio, bgmOn: !settings.audio.bgmOn } })

  const startNew = () => {
    startChapter('prologue')
    nav('/read')
  }
  const continueGame = () => {
    if (loadAutoSave()) nav('/read')
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      {/* 底层：cover + 模糊 + 压暗，填满整个屏幕，处理竖屏/非 16:9 的留白，无黑边 */}
      <div
        className="absolute inset-0 scale-125 bg-cover bg-center bg-no-repeat blur-2xl brightness-[0.55]"
        style={{ backgroundImage: "url('/title-bg.png')" }}
      />
      {/* 上层：竖屏 contain 完整显示整张图（主角面部不被裁切）；横屏 cover 铺满沉浸。
          16:9 屏两者等效；非 16:9 横屏轻微裁切以铺满，留白由底层模糊层兜底。 */}
      <div
        className="absolute inset-0 bg-contain bg-center bg-no-repeat landscape:bg-cover"
        style={{ backgroundImage: "url('/title-bg.png')" }}
      />
      {/* 底部暗化渐变：仅提升按钮可读性，不触及上半部分人物面部 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45vh] bg-gradient-to-t from-black/75 via-black/35 to-transparent" />

      {/* 左上角音乐开关：避开右上角宣传文案与人物面部 */}
      <button
        onClick={toggleMusic}
        aria-label={musicOn ? '关闭音乐' : '开启音乐'}
        title={musicOn ? '关闭音乐' : '开启音乐'}
        className="absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-base text-white/90 backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15 sm:left-4 sm:top-4 sm:h-10 sm:w-10"
      >
        {musicOn ? '🔊' : '🔇'}
      </button>

      {/* 底部居中的菜单按钮区：桌面端横向排列，手机端 2×2 网格，均贴近底部以避开画面中部的人物 */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-6 pb-8 sm:pb-10">
        <nav className="grid w-full max-w-[300px] grid-cols-2 gap-2 sm:max-w-none sm:flex sm:flex-row sm:gap-3">
          {/* 开始游戏：略强调的主按钮，仍保持暗色半透明 */}
          <button
            onClick={startNew}
            className="w-full sm:w-auto rounded-md border border-amber-300/40 bg-amber-950/45 px-5 py-2.5 text-sm tracking-[0.2em] text-amber-50 backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-amber-900/60 hover:text-white"
          >
            开始游戏
          </button>
          <button
            onClick={continueGame}
            disabled={!hasAuto}
            className="w-full sm:w-auto rounded-md border border-white/15 bg-black/40 px-5 py-2.5 text-sm tracking-[0.2em] text-white/90 backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-white/15 disabled:hover:bg-black/40"
          >
            继续游戏
          </button>
          <button
            onClick={() => nav('/chapters')}
            className="w-full sm:w-auto rounded-md border border-white/15 bg-black/40 px-5 py-2.5 text-sm tracking-[0.2em] text-white/90 backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15 hover:text-white"
          >
            章节选择
          </button>
          <button
            onClick={() => nav('/settings')}
            className="w-full sm:w-auto rounded-md border border-white/15 bg-black/40 px-5 py-2.5 text-sm tracking-[0.2em] text-white/90 backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15 hover:text-white"
          >
            设置
          </button>
        </nav>

        {/* 次级入口：保留阶段 2 已交付的碎片 / 知识库功能，低调不抢主菜单 */}
        <div className="mt-1 flex items-center gap-4 text-[11px] text-white/55">
          <button onClick={() => nav('/fragments')} className="transition hover:text-white">
            记忆碎片
          </button>
          <span className="text-white/25">|</span>
          <button onClick={() => nav('/knowledge')} className="transition hover:text-white">
            消防知识
          </button>
        </div>
      </div>
    </div>
  )
}
