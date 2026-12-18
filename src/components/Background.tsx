import type { ChapterId } from '../engine/types'

interface Props {
  chapterId: ChapterId
}

/**
 * 章节氛围背景（纯 CSS 渐变，无外部图片，保证风格统一）。
 * 序章偏冷灰压抑，第一章偏暖红火光；后续章节可在此扩展。
 */
const MOOD: Record<ChapterId, string> = {
  prologue: 'from-[#0d0b14] via-[#14111f] to-[#1a0f14]',
  ch1: 'from-[#1a0d0a] via-[#24100c] to-[#0f0a0a]',
  ch2: 'from-[#10131a] via-[#151a1f] to-[#0a0d12]',
  ch3: 'from-[#0a1220] via-[#0f1a2e] to-[#070a12]',
  ch4: 'from-[#16120a] via-[#1f1a10] to-[#0c0a06]',
  ch5: 'from-[#1a0a0a] via-[#2a0f0a] to-[#0c0606]',
  ch6: 'from-[#0e0e14] via-[#16151f] to-[#08080c]',
  finale: 'from-[#1a1410] via-[#241a12] to-[#0c0a08]',
  hidden: 'from-[#0a0a14] via-[#101024] to-[#05050a]',
}

export default function Background({ chapterId }: Props) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br ${MOOD[chapterId] ?? MOOD.prologue}`}
      aria-hidden
    >
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_20%_30%,#fff_0,transparent_40%),radial-gradient(circle_at_80%_70%,#c0392b_0,transparent_45%)]" />
    </div>
  )
}
