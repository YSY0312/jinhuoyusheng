import { useNavigate } from 'react-router-dom'
import { useSaveStore } from '../store/saveStore'
import Background from '../components/Background'

const FONT_LABEL: Record<'s' | 'm' | 'l', string> = { s: '小', m: '中', l: '大' }

/** 设置页：字号（即时生效并持久化）、清除存档等。音频/自动播放留待后续阶段接入。 */
export default function Settings() {
  const nav = useNavigate()
  const settings = useSaveStore((s) => s.settings)
  const updateSettings = useSaveStore((s) => s.updateSettings)
  const clearAll = useSaveStore((s) => s.clearAll)

  const handleClear = () => {
    if (
      window.confirm(
        '确定要清除全部存档与全局进度吗？此操作不可撤销，已解锁章节与收集内容将全部重置。',
      )
    ) {
      clearAll()
      nav('/')
    }
  }

  return (
    <div className="min-h-screen">
      <Background chapterId="ch1" />
      <header className="flex items-center justify-between border-b border-border/60 bg-bg-deep/80 px-4 py-3 backdrop-blur">
        <button onClick={() => nav('/')} className="text-sm text-text-muted transition hover:text-text-main">
          ← 首页
        </button>
        <h1 className="text-base font-semibold text-text-main">设置</h1>
        <span className="w-12" />
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        {/* 字号 */}
        <section className="mb-8 rounded-lg border border-border bg-bg-card/60 p-5 backdrop-blur">
          <h2 className="mb-1 text-sm font-semibold text-text-main">阅读字号</h2>
          <p className="mb-4 text-xs text-text-muted">调整旁白与对白的文字大小，设置会自动保存。</p>
          <div className="flex gap-2">
            {(['s', 'm', 'l'] as const).map((size) => {
              const active = settings.fontSize === size
              return (
                <button
                  key={size}
                  onClick={() => updateSettings({ fontSize: size })}
                  className={`flex-1 rounded-md border px-4 py-2 text-sm transition ${
                    active
                      ? 'border-accent-gold bg-accent-gold/15 text-text-main'
                      : 'border-border bg-bg-card/40 text-text-muted hover:border-accent-gold/60 hover:text-text-main'
                  }`}
                >
                  {FONT_LABEL[size]}
                </button>
              )
            })}
          </div>
          <p
            className={`mt-4 rounded-md border border-border/60 bg-bg-deep/50 px-4 py-3 leading-relaxed text-text-main ${
              settings.fontSize === 's' ? 'text-sm' : settings.fontSize === 'l' ? 'text-xl' : 'text-[17px]'
            }`}
          >
            示例：火光冲天的那一夜，时间在他眼前重新开始流动。
          </p>
        </section>

        {/* 音乐 */}
        <section className="mb-8 rounded-lg border border-border bg-bg-card/60 p-5 backdrop-blur">
          <h2 className="mb-1 text-sm font-semibold text-text-main">音乐</h2>
          <p className="mb-4 text-xs text-text-muted">
            主菜单背景音乐。首次进入需点击页面任意位置后才会开始播放（浏览器自动播放限制）。
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-main">主菜单音乐</span>
            <button
              onClick={() =>
                updateSettings({ audio: { ...settings.audio, bgmOn: !settings.audio.bgmOn } })
              }
              className={`relative h-6 w-11 rounded-full transition ${
                settings.audio.bgmOn ? 'bg-accent-gold/70' : 'bg-border'
              }`}
              aria-pressed={settings.audio.bgmOn}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                  settings.audio.bgmOn ? 'left-[22px]' : 'left-0.5'
                }`}
              />
            </button>
          </div>
          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between text-xs text-text-muted">
              <span>音量</span>
              <span>{Math.round(settings.audio.bgmVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.audio.bgmVolume}
              disabled={!settings.audio.bgmOn}
              onChange={(e) =>
                updateSettings({
                  audio: { ...settings.audio, bgmVolume: parseFloat(e.target.value) },
                })
              }
              className="w-full accent-accent-gold disabled:opacity-40"
            />
          </div>
        </section>

        {/* 存档管理 */}
        <section className="mb-8 rounded-lg border border-border bg-bg-card/60 p-5 backdrop-blur">
          <h2 className="mb-1 text-sm font-semibold text-text-main">存档管理</h2>
          <p className="mb-4 text-xs text-text-muted">清除所有自动存档、手动存档与全局进度。</p>
          <button
            onClick={handleClear}
            className="rounded-md border border-red-500/40 bg-red-950/30 px-4 py-2 text-sm text-red-200 transition hover:bg-red-900/50"
          >
            清除全部存档
          </button>
        </section>

        {/* 关于 */}
        <section className="rounded-lg border border-border bg-bg-card/60 p-5 text-xs text-text-muted backdrop-blur">
          <p className="mb-1">
            <span className="text-text-main">《重生之烬火余生》</span> · 消防安全视觉小说
          </p>
          <p>本作消防知识内容仅供学习参考，具体处置请以现场专业人员与官方指引为准。</p>
        </section>
      </main>
    </div>
  )
}
