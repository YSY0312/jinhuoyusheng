interface Props {
  speaker?: string
  text: string
  onClick: () => void
  fontSize?: 's' | 'm' | 'l'
}

const FONT_CLASS: Record<'s' | 'm' | 'l', string> = {
  s: 'text-sm',
  m: 'text-[17px]',
  l: 'text-xl',
}

/** 人物对话框 / 旁白文本。点击继续。字号受全局设置控制。 */
export default function DialogueBox({ speaker, text, onClick, fontSize = 'm' }: Props) {
  return (
    <div
      onClick={onClick}
      className="mx-auto w-full max-w-2xl cursor-pointer select-none rounded-lg border border-border bg-bg-card/80 px-6 py-5 shadow-lg backdrop-blur transition hover:border-accent-ember/50"
    >
      {speaker && (
        <div className="mb-2 text-sm font-semibold tracking-wide text-accent-gold">
          {speaker}
        </div>
      )}
      <p className={`whitespace-pre-wrap leading-relaxed text-text-main ${FONT_CLASS[fontSize]}`}>
        {text}
      </p>
      <div className="mt-4 text-right text-xs text-text-muted animate-pulse">
        点击继续 ▸
      </div>
    </div>
  )
}
