/**
 * 人物档案（玩家可见信息）。
 * 严守 R16：此处绝不记录林百川是重生者、循环次数或其内心独白。
 * 严守 R17：高中同学 → 毕业后失联 → 大学重逢；纯粹挚友，无爱情线。
 */
export interface Character {
  id: string
  name: string
  role: string
  description: string
}

export const CHARACTERS: Record<string, Character> = {
  dong: {
    id: 'dong',
    name: '董西海',
    role: '主角 · 第一人称',
    description:
      '普通的中国大学生。在一次火灾中死后醒来，发现自己回到了过去。他隐约觉得自己忘了一个很重要的人，却想不起是谁。',
  },
  lin: {
    id: 'lin',
    name: '林百川',
    role: '消防员',
    description:
      '董西海的高中同学。高中毕业后两人彻底失去联系，再见时他已是一名消防员。董西海看他总觉得莫名熟悉，却拼不完整那段记忆。',
  },
  chen: {
    id: 'chen',
    name: '陈默',
    role: '大学室友',
    description: '董西海的室友，性格大大咧咧，总嫌董西海神神叨叨。',
  },
}

export const CHARACTER_LIST = Object.values(CHARACTERS)
