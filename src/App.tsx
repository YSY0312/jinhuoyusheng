import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useGameStore } from './store/gameStore'
import { useSaveStore } from './store/saveStore'
import { titleBgm } from './audio/titleBgm'
import TitleScreen from './pages/TitleScreen'
import ChapterSelect from './pages/ChapterSelect'
import Reader from './pages/Reader'
import SaveLoad from './pages/SaveLoad'
import FragmentGallery from './pages/FragmentGallery'
import KnowledgeLibrary from './pages/KnowledgeLibrary'
import Settings from './pages/Settings'

/**
 * 应用路由（PRD 5.3）。
 * 注意：隐藏篇在阶段 2 不暴露任何路由入口，仅在全局条件达成后由未来阶段接入。
 */
export default function App() {
  useEffect(() => {
    // 启动时把 localStorage 中的全局进度（解锁/收集）同步进内存
    useGameStore.getState().initFromStorage()
  }, [])

  // 把用户设置实时同步到主菜单 BGM（挂载时一次 + 每次设置变更）
  useEffect(() => {
    titleBgm.applySettings(useSaveStore.getState().settings)
    const unsub = useSaveStore.subscribe((s) => titleBgm.applySettings(s.settings))
    return () => unsub()
  }, [])

  return (
    <Routes>
      <Route path="/" element={<TitleScreen />} />
      <Route path="/chapters" element={<ChapterSelect />} />
      <Route path="/read" element={<Reader />} />
      <Route path="/saves" element={<SaveLoad />} />
      <Route path="/fragments" element={<FragmentGallery />} />
      <Route path="/knowledge" element={<KnowledgeLibrary />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
