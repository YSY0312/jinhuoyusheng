import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { useSaveStore } from '../store/saveStore'
import { getAvailableChoices } from '../engine/scenario'
import { CHAPTER_META } from '../data/chapters'
import Background from '../components/Background'
import ReaderMenu from '../components/ReaderMenu'
import DialogueBox from '../components/DialogueBox'
import ChoicePanel from '../components/ChoicePanel'
import KnowledgeModal from '../components/KnowledgeModal'
import FragmentToast from '../components/FragmentToast'
import ChapterComplete from '../components/ChapterComplete'

export default function Reader() {
  const nav = useNavigate()
  const snapshot = useGameStore((s) => s.snapshot)
  const fontSize = useSaveStore((s) => s.settings.fontSize)
  const getCurrentNode = useGameStore((s) => s.getCurrentNode)
  const advance = useGameStore((s) => s.advance)
  const choose = useGameStore((s) => s.choose)

  const node = getCurrentNode()
  const [toastFrag, setToastFrag] = useState<string | null>(null)
  const seenFrags = useRef<Set<string>>(new Set(snapshot.global.collectedFragments))

  // 本章开始前已收集的基线，用于计算「本章新获得」的碎片
  const fragBaseline = useRef<string[]>(snapshot.global.collectedFragments)

  const chapterId = snapshot.state.currentChapterId
  const meta = CHAPTER_META[chapterId]

  // 章节切换时重置基线（记录本章开始前已收集的内容）
  useEffect(() => {
    fragBaseline.current = snapshot.global.collectedFragments
  }, [chapterId]) // eslint-disable-line react-hooks/exhaustive-deps

  const newFragmentIds = snapshot.global.collectedFragments.filter(
    (id) => !fragBaseline.current.includes(id),
  )

  // 检测新获得的记忆碎片 → 弹提示
  useEffect(() => {
    for (const id of snapshot.global.collectedFragments) {
      if (!seenFrags.current.has(id)) {
        seenFrags.current.add(id)
        setToastFrag(id)
      }
    }
  }, [snapshot.global.collectedFragments])

  // condition 节点自动跳过（无文本、纯分流）
  useEffect(() => {
    if (node?.type === 'condition') {
      const t = setTimeout(() => advance(), 50)
      return () => clearTimeout(t)
    }
  }, [node, advance])

  if (!node) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-text-muted">
        <p>没有可读取的进度。</p>
        <button onClick={() => nav('/chapters')} className="text-accent-gold underline">
          前往章节选择
        </button>
      </div>
    )
  }

  const title = meta ? `${meta.title} ${meta.subtitle}`.trim() : ''

  const handleMainClick = () => {
    if (node.type === 'narration' || node.type === 'dialogue') advance()
  }

  return (
    <div className="min-h-screen" onClick={handleMainClick}>
      <Background chapterId={chapterId} />
      <ReaderMenu title={title} />

      <main className="mx-auto flex min-h-[calc(100vh-52px)] w-full max-w-2xl flex-col justify-center px-4 py-10">
        {/* 分支节点：显示选项，不响应整页点击 */}
        {node.type === 'choice' && (
          <div onClick={(e) => e.stopPropagation()}>
            <ChoicePanel
              prompt={node.text}
              choices={getAvailableChoices(node, snapshot)}
              onChoose={(id) => choose(id)}
            />
          </div>
        )}

        {/* 旁白 / 对白 */}
        {(node.type === 'narration' || node.type === 'dialogue') && (
          <DialogueBox
            speaker={node.type === 'dialogue' ? node.speaker : undefined}
            text={node.text ?? ''}
            onClick={advance}
            fontSize={fontSize}
          />
        )}

        {/* 碎片节点（数据中暂未使用，兜底处理） */}
        {node.type === 'fragment' && (
          <DialogueBox
            text={node.text ?? '（记忆闪回……）'}
            onClick={advance}
            fontSize={fontSize}
          />
        )}
      </main>

      {/* 知识弹窗：阻塞阅读，关闭后继续 */}
      {node.type === 'knowledge' && node.knowledgeId && (
        <div onClick={(e) => e.stopPropagation()}>
          <KnowledgeModal knowledgeId={node.knowledgeId} onClose={() => advance()} />
        </div>
      )}

      {/* 章节完成 */}
      {node.type === 'ending' && (
        <div onClick={(e) => e.stopPropagation()}>
          <ChapterComplete
            chapterId={chapterId}
            collectedKnowledge={snapshot.global.collectedKnowledge.length}
            collectedFragments={snapshot.global.collectedFragments.length}
            newFragmentIds={newFragmentIds}
          />
        </div>
      )}

      {toastFrag && <FragmentToast fragmentId={toastFrag} onDone={() => setToastFrag(null)} />}
    </div>
  )
}
