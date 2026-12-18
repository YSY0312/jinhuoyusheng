import { useNavigate, useSearchParams } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { useSaveStore } from '../store/saveStore'
import type { SaveData } from '../engine/types'
import Background from '../components/Background'

const SLOT_COUNT = 6

function fmt(ts: number): string {
  const d = new Date(ts)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export default function SaveLoad() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'load' ? 'load' : 'save'
  const setMode = (m: 'save' | 'load') => setParams({ mode: m })

  const saveStore = useSaveStore()
  const saveToSlot = useGameStore((s) => s.saveToSlot)
  const loadSlotSave = useGameStore((s) => s.loadSlotSave)
  const loadAutoSave = useGameStore((s) => s.loadAutoSave)

  const handleSlot = (i: number) => {
    if (mode === 'save') {
      saveToSlot(i)
      saveStore.refresh()
    } else {
      if (loadSlotSave(i)) nav('/read')
    }
  }

  const handleAuto = () => {
    if (mode === 'load' && loadAutoSave()) nav('/read')
  }

  return (
    <div className="min-h-screen">
      <Background chapterId="ch2" />
      <header className="flex items-center justify-between border-b border-border/60 bg-bg-deep/80 px-4 py-3 backdrop-blur">
        <button onClick={() => nav(-1)} className="text-sm text-text-muted hover:text-text-main">
          ← 返回
        </button>
        <h1 className="text-base font-semibold text-text-main">存档 / 读档</h1>
        <span className="w-12" />
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="mb-5 flex gap-2">
          <TabBtn active={mode === 'save'} onClick={() => setMode('save')}>
            存档
          </TabBtn>
          <TabBtn active={mode === 'load'} onClick={() => setMode('load')}>
            读档
          </TabBtn>
        </div>

        {/* 自动存档 */}
        <SlotCard
          label="自动存档"
          data={saveStore.auto}
          mode={mode}
          onActivate={handleAuto}
          highlight
        />

        <div className="mt-5 space-y-3">
          {Array.from({ length: SLOT_COUNT }, (_, i) => i + 1).map((i) => (
            <SlotCard
              key={i}
              label={`存档槽 ${i}`}
              data={saveStore.slots[i - 1]}
              mode={mode}
              onActivate={() => handleSlot(i)}
              onDelete={() => {
                saveStore.deleteSlot(i)
                saveStore.refresh()
              }}
            />
          ))}
        </div>

        {mode === 'load' && (
          <p className="mt-6 text-center text-xs text-text-muted">
            进度会自动保存到「自动存档」，刷新页面后可用「继续游戏」恢复。
          </p>
        )}
      </main>
    </div>
  )
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded border px-4 py-2 text-sm transition ${
        active
          ? 'border-accent-gold bg-accent-gold/10 text-accent-gold'
          : 'border-border text-text-muted hover:text-text-main'
      }`}
    >
      {children}
    </button>
  )
}

function SlotCard({
  label,
  data,
  mode,
  onActivate,
  onDelete,
  highlight,
}: {
  label: string
  data: SaveData | null
  mode: 'save' | 'load'
  onActivate: () => void
  onDelete?: () => void
  highlight?: boolean
}) {
  const empty = !data
  const canClick = mode === 'save' || !empty
  return (
    <div
      className={`mb-3 flex items-center justify-between rounded-lg border px-4 py-3 transition ${
        highlight ? 'border-accent-gold/50 bg-accent-gold/5' : 'border-border bg-bg-card/50'
      } ${canClick ? 'hover:border-accent-gold' : 'opacity-50'}`}
    >
      <button
        onClick={onActivate}
        disabled={!canClick}
        className="flex-1 text-left disabled:cursor-not-allowed"
      >
        <div className="text-xs text-accent-ember">{label}</div>
        {empty ? (
          <div className="text-sm text-text-muted">空</div>
        ) : (
          <>
            <div className="text-sm text-text-main">{data.chapterTitle || '未知章节'}</div>
            <div className="mt-0.5 truncate text-xs text-text-muted">{data.preview}</div>
            <div className="mt-0.5 text-[11px] text-text-muted/70">{fmt(data.savedAt)}</div>
          </>
        )}
      </button>
      {onDelete && !empty && (
        <button
          onClick={onDelete}
          className="ml-3 rounded border border-border px-2 py-1 text-xs text-text-muted transition hover:border-accent-ember hover:text-accent-ember"
        >
          删除
        </button>
      )}
    </div>
  )
}
