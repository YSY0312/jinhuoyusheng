import type { KnowledgeCategory } from '../engine/types'

/** 知识类别 → 中文标签与样式（PRD 7.3，颜色 + 文字双重编码，色盲友好）。 */
export const CATEGORY_META: Record<
  KnowledgeCategory,
  { label: string; badge: string; bar: string }
> = {
  law: {
    label: '法律规定',
    badge: 'border-accent-ember text-accent-ember',
    bar: 'bg-accent-ember',
  },
  standard: {
    label: '国家标准',
    badge: 'border-accent-gold text-accent-gold',
    bar: 'bg-accent-gold',
  },
  official_advice: {
    label: '官方科普建议',
    badge: 'border-accent-blue text-accent-blue',
    bar: 'bg-accent-blue',
  },
  unverified: {
    label: '待核实',
    badge: 'border-text-muted text-text-muted',
    bar: 'bg-text-muted',
  },
}
