import { useNavigate } from 'react-router-dom'
import type { ChapterId } from '../engine/types'
import { CHAPTER_META, VISIBLE_CHAPTERS, isChapterPlayable } from '../data/chapters'
import { FRAGMENTS } from '../data/fragments'
import { useGameStore } from '../store/gameStore'

interface Props {
  chapterId: ChapterId
  collectedKnowledge: number
  collectedFragments: number
  /** 本章新获得的碎片 id（用于在完成界面展示具体碎片） */
  newFragmentIds?: string[]
}

/** 章节完成界面。 */
export default function ChapterComplete({
  chapterId,
  collectedKnowledge,
  collectedFragments,
  newFragmentIds = [],
}: Props) {
  const nav = useNavigate()
  const startChapter = useGameStore((s) => s.startChapter)

  const meta = CHAPTER_META[chapterId]
  const idx = VISIBLE_CHAPTERS.indexOf(chapterId)
  const nextId = idx >= 0 ? VISIBLE_CHAPTERS[idx + 1] : undefined
  const nextPlayable = nextId ? isChapterPlayable(nextId) : false

  const goNext = () => {
    if (nextId) {
      startChapter(nextId)
      nav('/read')
    }
  }
  const replay = () => {
    startChapter(chapterId)
    nav('/read')
  }

  const newFrags = newFragmentIds
    .map((id) => FRAGMENTS[id])
    .filter((f): f is NonNullable<typeof f> => !!f)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur">
      <div className="w-full max-w-md rounded-xl border border-border bg-bg-card p-8 text-center shadow-2xl">
        <div className="mb-2 text-xs tracking-widest text-accent-gold">CHAPTER CLEAR</div>
        <h2 className="mb-1 text-2xl font-bold text-text-main">
          {meta?.title} {meta?.subtitle}
        </h2>
        <p className="mb-6 text-text-muted">完</p>

        <div className="mb-4 flex justify-center gap-6 text-sm">
          <div>
            <div className="text-2xl text-accent-blue">{collectedKnowledge}</div>
            <div className="text-xs text-text-muted">消防知识</div>
          </div>
          <div>
            <div className="text-2xl text-accent-gold">{collectedFragments}</div>
            <div className="text-xs text-text-muted">记忆碎片</div>
          </div>
        </div>

        {/* 本轮获得的记忆碎片 */}
        {newFrags.length > 0 && (
          <div className="mb-6 rounded-lg border border-accent-gold/40 bg-accent-gold/5 px-4 py-3 text-left">
            <div className="mb-1.5 text-xs font-semibold text-accent-gold">
              ✦ 本章获得的记忆碎片
            </div>
            <ul className="space-y-1">
              {newFrags.map((f) => (
                <li key={f.id} className="text-sm text-text-main">
                  · {f.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {nextPlayable && nextId ? (
            <button
              onClick={goNext}
              className="w-full rounded border border-accent-gold bg-accent-gold/10 px-4 py-2 text-text-main transition hover:bg-accent-gold/20"
            >
              进入{CHAPTER_META[nextId].title} {CHAPTER_META[nextId].subtitle} ▸
            </button>
          ) : (
            <p className="text-xs text-text-muted">
              {nextId ? '下一章开发中，敬请期待。' : '已到当前可玩内容末尾。'}
            </p>
          )}
          <button
            onClick={replay}
            className="w-full rounded border border-border px-4 py-2 text-text-main transition hover:border-accent-gold hover:text-accent-gold"
          >
            重新阅读本章
          </button>
          <button
            onClick={() => nav('/chapters')}
            className="w-full rounded border border-border px-4 py-2 text-text-muted transition hover:text-text-main"
          >
            返回章节选择
          </button>
          <button
            onClick={() => nav('/')}
            className="w-full rounded border border-border px-4 py-2 text-text-muted transition hover:text-text-main"
          >
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  )
}
