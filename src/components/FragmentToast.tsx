import { useEffect } from 'react'
import { FRAGMENTS } from '../data/fragments'

interface Props {
  fragmentId: string
  onDone: () => void
}

/** 记忆碎片获得提示（PRD 4.7）。自动消失。 */
export default function FragmentToast({ fragmentId, onDone }: Props) {
  const f = FRAGMENTS[fragmentId]
  useEffect(() => {
    const t = setTimeout(onDone, 2800)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2 animate-pulse">
      <div className="flex items-center gap-2 rounded-full border border-accent-gold/60 bg-bg-card/90 px-4 py-2 shadow-lg backdrop-blur">
        <span className="text-accent-gold">✦</span>
        <span className="text-sm text-text-main">
          获得记忆碎片：<span className="text-accent-gold">{f?.title ?? fragmentId}</span>
        </span>
      </div>
    </div>
  )
}
