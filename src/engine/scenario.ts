import type { SceneNode, Choice, GameSnapshot } from './types'
import { evalCondition } from './conditions'
import { applyEffects } from './effects'

export type NodeMap = Map<string, SceneNode>

/** 构建节点 id → 节点的映射；重复 id 抛错。 */
export function buildNodeMap(nodes: SceneNode[]): NodeMap {
  const map = new Map<string, SceneNode>()
  for (const n of nodes) {
    if (map.has(n.id)) throw new Error(`重复的节点 id: ${n.id}`)
    map.set(n.id, n)
  }
  return map
}

/** 取节点；缺失抛错而非静默返回（避免死局被掩盖）。 */
export function getNode(map: NodeMap, id: string): SceneNode {
  const n = map.get(id)
  if (!n) throw new Error(`未找到节点: ${id}`)
  return n
}

/** 解析节点的下一节点 id（支持条件跳转，分支都不满足时回退 default）。 */
export function resolveNext(node: SceneNode, snap: GameSnapshot): string | null {
  if (!node.next) return null
  if (typeof node.next === 'string') return node.next
  for (const branch of node.next.branches) {
    if (evalCondition(branch.condition, snap)) return branch.nodeId
  }
  return node.next.default
}

/** 过滤当前状态下可见 / 可选的选项。 */
export function getAvailableChoices(
  node: SceneNode,
  snap: GameSnapshot,
): Choice[] {
  if (node.type !== 'choice' || !node.choices) return []
  return node.choices.filter((c) => !c.condition || evalCondition(c.condition, snap))
}

/**
 * 进入节点：应用 onEnter effects + 标记 visited + 更新当前位置。
 * 纯函数，返回新快照。
 */
export function enterNode(
  map: NodeMap,
  nodeId: string,
  snap: GameSnapshot,
): GameSnapshot {
  const node = getNode(map, nodeId)
  let next: GameSnapshot = snap

  if (node.onEnter && node.onEnter.length > 0) {
    next = applyEffects(node.onEnter, next)
  }

  if (!next.state.visitedNodes.includes(nodeId)) {
    next = {
      ...next,
      state: { ...next.state, visitedNodes: [...next.state.visitedNodes, nodeId] },
    }
  }

  return {
    ...next,
    state: {
      ...next.state,
      currentChapterId: node.chapterId,
      currentNodeId: node.id,
    },
  }
}

/** 图分析结果（支撑 PRD 10.3 分支覆盖测试）。 */
export interface GraphAnalysis {
  unreachable: string[] // 从起点不可达的节点（孤儿节点）
  deadEnds: string[] // 非 ending 但既无 next 也无 choices 的死局节点
  choicesWithoutEffects: string[] // R12 违规：格式 "nodeId#choiceId"
}

/**
 * 静态分析节点图：
 * - 可达性 BFS（不考虑条件，保守认为所有分支可达）
 * - 死局检测
 * - R12 空 effects 扫描
 */
export function analyzeGraph(
  nodes: SceneNode[],
  startNodeId: string,
): GraphAnalysis {
  const map = buildNodeMap(nodes)

  const choicesWithoutEffects: string[] = []
  for (const n of nodes) {
    if (!n.choices) continue
    for (const c of n.choices) {
      if (!c.effects || c.effects.length === 0) {
        choicesWithoutEffects.push(`${n.id}#${c.id}`)
      }
    }
  }

  const reachable = new Set<string>()
  const queue: string[] = [startNodeId]
  while (queue.length > 0) {
    const id = queue.shift() as string
    if (reachable.has(id) || !map.has(id)) continue
    reachable.add(id)
    const n = map.get(id) as SceneNode
    if (n.choices) for (const c of n.choices) queue.push(c.next)
    if (n.next) {
      if (typeof n.next === 'string') {
        queue.push(n.next)
      } else {
        queue.push(n.next.default)
        for (const b of n.next.branches) queue.push(b.nodeId)
      }
    }
  }

  const unreachable = nodes.map((n) => n.id).filter((id) => !reachable.has(id))
  const deadEnds = nodes
    .filter(
      (n) => n.type !== 'ending' && !n.next && (!n.choices || n.choices.length === 0),
    )
    .map((n) => n.id)

  return { unreachable, deadEnds, choicesWithoutEffects }
}
