import { useNavigate } from 'react-router-dom'

interface Props {
  title: string
}

/** 阅读页顶部菜单：返回章节 / 存档 / 读档 / 首页。 */
export default function ReaderMenu({ title }: Props) {
  const nav = useNavigate()
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border/60 bg-bg-deep/80 px-4 py-2 backdrop-blur">
      <button
        onClick={() => nav('/chapters')}
        className="text-sm text-text-muted transition hover:text-text-main"
      >
        ← 章节
      </button>
      <span className="truncate text-sm text-text-main">{title}</span>
      <div className="flex gap-3 text-sm">
        <button onClick={() => nav('/saves?mode=save')} className="text-text-muted transition hover:text-accent-gold">
          存档
        </button>
        <button onClick={() => nav('/saves?mode=load')} className="text-text-muted transition hover:text-accent-gold">
          读档
        </button>
        <button onClick={() => nav('/')} className="text-text-muted transition hover:text-text-main">
          首页
        </button>
      </div>
    </header>
  )
}
