import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { KNOWLEDGE_LIST } from '../data/knowledge'
import { CATEGORY_META } from '../data/categories'
import KnowledgeModal from '../components/KnowledgeModal'
import Background from '../components/Background'

export default function KnowledgeLibrary() {
  const nav = useNavigate()
  const collected = useGameStore((s) => s.snapshot.global.collectedKnowledge)
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="min-h-screen">
      <Background chapterId="ch1" />
      <header className="flex items-center justify-between border-b border-border/60 bg-bg-deep/80 px-4 py-3 backdrop-blur">
        <button onClick={() => nav('/')} className="text-sm text-text-muted hover:text-text-main">
          ← 首页
        </button>
        <h1 className="text-base font-semibold text-text-main">消防知识</h1>
        <span className="text-xs text-text-muted">
          {collected.length} / {KNOWLEDGE_LIST.length}
        </span>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="mb-6 text-sm text-text-muted">
          游玩中获得的知识会收录于此。未核实的条目已明确标注，请勿当作法条引用。
        </p>
        <div className="space-y-3">
          {KNOWLEDGE_LIST.map((k) => {
            const cat = CATEGORY_META[k.category]
            const got = collected.includes(k.id)
            return (
              <button
                key={k.id}
                onClick={() => setOpenId(k.id)}
                className="flex w-full items-start justify-between gap-3 rounded-lg border border-border bg-bg-card/50 px-4 py-3 text-left transition hover:border-accent-gold hover:bg-bg-card"
              >
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] ${cat.badge}`}>
                      {cat.label}
                    </span>
                    {got ? (
                      <span className="text-[10px] text-emerald-400">● 已获得</span>
                    ) : (
                      <span className="text-[10px] text-text-muted">○ 未获得</span>
                    )}
                  </div>
                  <div className="text-sm text-text-main">{k.title}</div>
                </div>
                <span className="text-accent-gold">▸</span>
              </button>
            )
          })}
        </div>
      </main>

      {openId && <KnowledgeModal knowledgeId={openId} onClose={() => setOpenId(null)} />}
    </div>
  )
}
