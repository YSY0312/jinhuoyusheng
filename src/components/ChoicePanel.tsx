import type { Choice } from '../engine/types'

interface Props {
  prompt?: string
  choices: Choice[]
  onChoose: (id: string) => void
}

/** 选择分支界面。所有选项均由数据驱动，选中即派发真实 effect（R12）。 */
export default function ChoicePanel({ prompt, choices, onChoose }: Props) {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-3">
      {prompt && (
        <p className="px-1 text-sm text-text-muted">{prompt}</p>
      )}
      {choices.map((c) => (
        <button
          key={c.id}
          onClick={() => onChoose(c.id)}
          className="group w-full rounded-lg border border-border bg-bg-card/70 px-5 py-4 text-left text-[16px] text-text-main transition hover:border-accent-ember hover:bg-bg-card hover:shadow-[0_0_20px_-5px] hover:shadow-accent-ember/50"
        >
          <span className="mr-2 text-accent-ember opacity-0 transition group-hover:opacity-100">▸</span>
          {c.text}
        </button>
      ))}
    </div>
  )
}
