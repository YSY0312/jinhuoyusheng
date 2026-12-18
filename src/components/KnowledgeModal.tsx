import type { KnowledgeItem } from '../engine/types'
import { KNOWLEDGE } from '../data/knowledge'
import { CATEGORY_META } from '../data/categories'

interface Props {
  knowledgeId: string
  onClose: () => void
}

/**
 * 消防知识弹窗（PRD 7.2 / R15）。
 * 必须展示：标题、内容、正确做法、错误行为风险、法律/规范依据、官方来源、核实状态。
 */
export default function KnowledgeModal({ knowledgeId, onClose }: Props) {
  const item: KnowledgeItem | undefined = KNOWLEDGE[knowledgeId]
  if (!item) {
    return (
      <Overlay onClose={onClose}>
        <p className="text-text-muted">未找到该知识条目。</p>
        <CloseButton onClose={onClose} />
      </Overlay>
    )
  }
  const cat = CATEGORY_META[item.category]

  return (
    <Overlay onClose={onClose}>
      <div className={`mb-3 h-1 w-full rounded-full ${cat.bar}`} />
      <div className="mb-2 flex items-center gap-2">
        <span className={`rounded border px-2 py-0.5 text-xs ${cat.badge}`}>
          {cat.label}
        </span>
        <span
          className={`text-xs ${item.source.verified ? 'text-emerald-400' : 'text-amber-400'}`}
        >
          {item.source.verified ? '● 已核实' : '● 待核实'}
        </span>
      </div>
      <h3 className="mb-3 text-xl font-bold text-text-main">{item.title}</h3>

      <p className="mb-4 text-[15px] leading-relaxed text-text-main">{item.content}</p>

      <Section title="✓ 正确做法" tone="good">
        {item.correctPractice}
      </Section>
      <Section title="✗ 错误行为风险" tone="bad">
        {item.wrongBehaviorRisk}
      </Section>

      {item.citation && (
        <div className="mt-3 rounded border border-border/60 bg-bg-deep/50 px-3 py-2 text-xs text-text-muted">
          <span className="text-text-main">依据：</span>
          {item.citation.law && <span>{item.citation.law} </span>}
          {item.citation.standard && <span>{item.citation.standard} </span>}
          {item.citation.clause && <span>（{item.citation.clause}）</span>}
        </div>
      )}

      <div className="mt-2 text-xs text-text-muted">
        来源：
        <a
          href={item.source.url}
          target="_blank"
          rel="noreferrer"
          className="ml-1 text-accent-blue underline underline-offset-2 hover:text-accent-gold"
        >
          {item.source.name} ↗
        </a>
      </div>
      <div className="mt-1 text-xs text-text-muted/70">
        应用场景：{item.applicationScene}
      </div>

      <div className="mt-5 text-right">
        <CloseButton onClose={onClose} />
      </div>
    </Overlay>
  )
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

function Section({
  title,
  tone,
  children,
}: {
  title: string
  tone: 'good' | 'bad'
  children: React.ReactNode
}) {
  return (
    <div
      className={`mb-2 rounded border px-3 py-2 text-[14px] leading-relaxed ${
        tone === 'good'
          ? 'border-emerald-700/40 bg-emerald-950/20 text-text-main'
          : 'border-accent-ember/40 bg-accent-ember/10 text-text-main'
      }`}
    >
      <div className={`mb-1 text-xs font-semibold ${tone === 'good' ? 'text-emerald-400' : 'text-accent-ember'}`}>
        {title}
      </div>
      {children}
    </div>
  )
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      onClick={onClose}
      className="rounded border border-border px-4 py-1.5 text-sm text-text-main transition hover:border-accent-gold hover:text-accent-gold"
    >
      继续阅读
    </button>
  )
}
