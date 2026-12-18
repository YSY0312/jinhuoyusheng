import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { CHAPTER_META, VISIBLE_CHAPTERS, isChapterPlayable } from '../data/chapters'
import type { ChapterId } from '../engine/types'
import Background from '../components/Background'

export default function ChapterSelect() {
  const nav = useNavigate()
  const snapshot = useGameStore((s) => s.snapshot)
  const startChapter = useGameStore((s) => s.startChapter)

  const unlocked = snapshot.global.unlockedChapters

  const play = (id: ChapterId) => {
    startChapter(id)
    nav('/read')
  }

  return (
    <div className="min-h-screen">
      <Background chapterId="ch1" />
      <header className="flex items-center justify-between border-b border-border/60 bg-bg-deep/80 px-4 py-3 backdrop-blur">
        <button onClick={() => nav('/')} className="text-sm text-text-muted hover:text-text-main">
          ← 首页
        </button>
        <h1 className="text-base font-semibold text-text-main">章节选择</h1>
        <span className="w-12" />
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="mb-6 text-sm text-text-muted">
          通关前一章可解锁下一章。已收集的知识与碎片会永久保留。
        </p>
        <div className="space-y-3">
          {VISIBLE_CHAPTERS.map((id) => {
            const meta = CHAPTER_META[id]
            const isUnlocked = unlocked.includes(id)
            const playable = isChapterPlayable(id) && isUnlocked
            return (
              <button
                key={id}
                disabled={!playable}
                onClick={() => play(id)}
                className={`flex w-full items-center justify-between rounded-lg border px-5 py-4 text-left transition ${
                  playable
                    ? 'border-border bg-bg-card/60 hover:border-accent-gold hover:bg-bg-card'
                    : 'cursor-not-allowed border-border/40 bg-bg-card/20 opacity-60'
                }`}
              >
                <div>
                  <div className="text-xs text-accent-ember">{meta.title}</div>
                  <div className="text-lg text-text-main">{meta.subtitle}</div>
                </div>
                {playable ? (
                  <span className="text-sm text-accent-gold">进入 ▸</span>
                ) : (
                  <span className="text-sm text-text-muted">🔒 未解锁</span>
                )}
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
