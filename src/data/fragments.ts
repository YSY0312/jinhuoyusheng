import type { MemoryFragment } from '../engine/types'

/**
 * 记忆碎片（PRD 4.7 / 5.4）
 * 玩家通过不同章节逐渐恢复董西海关于林百川的记忆（R4）。
 * requiredForTrueEnding 的碎片是真结局的必要条件。
 */
export const FRAGMENTS: Record<string, MemoryFragment> = {
  frag_death_shadow: {
    id: 'frag_death_shadow',
    chapterId: 'prologue',
    title: '火光里的人影',
    content:
      '火很热。意识消散前，我看见逆光里有个人朝我伸出手，喊着什么。我没看清他的脸，只觉得那个声音……很熟悉，熟悉到心里发疼。',
    requiredForTrueEnding: false,
  },
  frag_name_lin: {
    id: 'frag_name_lin',
    chapterId: 'ch1',
    title: '名牌上的名字',
    content:
      '那个消防员低头看我，头盔侧的名牌别着三个字——林百川。我盯着那三个字，心跳忽然漏了一拍。我明明该不认识他，可为什么，像认识了很久很久。',
    requiredForTrueEnding: true,
  },
  frag_highschool: {
    id: 'frag_highschool',
    chapterId: 'ch1',
    title: '后排递来的水',
    content:
      '画面闪回：一间闷热的高中教室，风扇吱呀转着。后座的男生把一瓶冰水推到我手肘边，没说话，只是用下巴指了指讲台。我想看清他的脸，画面却散了。',
    requiredForTrueEnding: true,
  },
}

export const FRAGMENT_LIST = Object.values(FRAGMENTS)
