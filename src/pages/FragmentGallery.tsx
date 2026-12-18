import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { FRAGMENT_LIST } from '../data/fragments'
import Background from '../components/Background'

export default function FragmentGallery() {
  const nav = useNavigate()
  const collected = useGameStore((s) => s.snapshot.global.collectedFragments)

  return (
    <div className="min-h-screen">
      <Background chapterId="finale" />
      <header className="flex items-center justify-between border-b border-border/60 bg-bg-deep/80 px-4 py-3 backdrop-blur">
        <button onClick={() => nav('/')} className="text-sm text-text-muted hover:text-text-main">
          ← 首页
        </button>
        <h1 className="text-base font-semibold text-text-main">记忆碎片</h1>
        <span className="text-xs text-text-muted">
          {collected.length} / {FRAGMENT_LIST.length}
        </span>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="mb-6 text-sm text-text-muted">
          每一枚碎片都是董西海逐渐苏醒的过往。未取得的内容以「？」呈现，避免提前剧透。
        </p>
        <div className="space-y-4">
          {FRAGMENT_LIST.map((f) => {
            const got = collected.includes(f.id)
            return (
              <div
                key={f.id}
                className={`rounded-lg border px-5 py-4 transition ${
                  got ? 'border-accent-gold/50 bg-bg-card/60' : 'border-border/40 bg-bg-card/20'
                }`}
              >
                <div className="mb-1 text-xs text-accent-gold">
                  {got ? `✦ ${f.title}` : '✦ 未取得的记忆'}
                </div>
                <p className={`whitespace-pre-wrap text-[15px] leading-relaxed ${got ? 'text-text-main' : 'text-text-muted/50'}`}>
                  {got ? f.content : '？？？'}
                </p>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
