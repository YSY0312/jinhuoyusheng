import type { SceneNode } from '../../engine/types'
import { FRAGMENTS } from '../fragments'

/**
 * 序章《死亡重启》
 * 目标：建立"死亡—重生"机制；让董西海（玩家）感知自己忘了一个重要的人。
 * 约束：不揭示林百川身份、不切换视角、无爱情线。
 */
export const prologueNodes: SceneNode[] = [
  {
    id: 'p_start',
    chapterId: 'prologue',
    type: 'narration',
    text: '火。又是火。',
    next: 'p_smoke',
  },
  {
    id: 'p_smoke',
    chapterId: 'prologue',
    type: 'narration',
    text: '浓烟从门缝底下钻进来，带着塑料烧焦的甜味。我趴在地上，喉咙像被塞进一把碎玻璃，每一次呼吸都疼。',
    next: 'p_cough',
  },
  {
    id: 'p_cough',
    chapterId: 'prologue',
    type: 'dialogue',
    speaker: '董西海',
    text: '谁……有人吗……救我……',
    next: 'p_see',
  },
  {
    id: 'p_see',
    chapterId: 'prologue',
    type: 'narration',
    text: '火光里，逆着光，有个人朝我伸出手。他在喊我的名字，可我听不清，也看不清他的脸。只有那个声音，像隔着一层水，闷闷地撞过来。',
    next: 'p_choice',
  },
  {
    id: 'p_choice',
    chapterId: 'prologue',
    type: 'choice',
    choices: [
      {
        id: 'reach',
        text: '拼尽最后的力气，朝那只手伸过去',
        effects: [
          { type: 'giveFragment', id: 'frag_death_shadow' },
          { type: 'setFlag', key: 'p_reached', value: true },
        ],
        next: 'p_fade',
      },
      {
        id: 'sink',
        text: '力气耗尽，任由黑暗把自己吞没',
        effects: [{ type: 'setFlag', key: 'p_reached', value: false }],
        next: 'p_fade',
      },
    ],
  },
  {
    id: 'p_fade',
    chapterId: 'prologue',
    type: 'narration',
    text: '意识沉下去的最后一刻，我忽然想：这个声音，我到底在哪里听过。',
    next: 'p_wake',
  },
  {
    id: 'p_wake',
    chapterId: 'prologue',
    type: 'narration',
    text: '猛地吸进一口气——我坐了起来。',
    next: 'p_dorm',
  },
  {
    id: 'p_dorm',
    chapterId: 'prologue',
    type: 'narration',
    text: '是宿舍。我的床铺。窗外天还没亮。手机屏幕亮着，日期停在那场火灾发生的三天前。',
    next: 'p_realize',
  },
  {
    id: 'p_realize',
    chapterId: 'prologue',
    type: 'dialogue',
    speaker: '董西海',
    text: '我……回来了？这不是……我已经死了吗。',
    next: 'p_hint',
  },
  {
    id: 'p_hint',
    chapterId: 'prologue',
    type: 'narration',
    text: '胸口闷闷地疼。我好像忘了一个很重要的人，可翻遍记忆，只摸到一团模糊的、发暖的影子。',
    next: 'p_unlock',
  },
  {
    id: 'p_unlock',
    chapterId: 'prologue',
    type: 'narration',
    text: '既然重新来过——这一次，我要弄清楚，我到底忘了谁。',
    onEnter: [{ type: 'unlockChapter', id: 'ch1' }],
    next: 'p_end',
  },
  {
    id: 'p_end',
    chapterId: 'prologue',
    type: 'ending',
    endingId: 'chapter:prologue',
    text: '序章 完',
    onEnter: [{ type: 'achieveEnding', id: 'chapter:prologue' }],
  },
]

// 引用以保证类型校验时碎片 id 合法（开发期辅助）
void FRAGMENTS
