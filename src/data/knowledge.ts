import type { KnowledgeItem } from '../engine/types'

/**
 * 消防知识库（PRD 第 7 章 / R15）
 *
 * 来源真实性：
 * - law 类：法条原文摘自中国人大网（npc.gov.cn）官方公布的《中华人民共和国消防法》，verified = true。
 * - official_advice 类：来源为国家消防救援局（119.gov.cn），但具体条目尚未逐一锁定到官方文章页，
 *   按 R9 诚实标记 verified = false（前端显示"待核实"），留待阶段 6 内容审计时逐条核验并提升。
 *
 * 严禁编造条款号或来源。
 */
export const KNOWLEDGE: Record<string, KnowledgeItem> = {
  k_alarm: {
    id: 'k_alarm',
    chapterId: 'ch1',
    title: '发现火情应立即报警',
    content:
      '任何人发现火灾都应当立即报警。任何单位、个人都应当无偿为报警提供便利，不得阻拦报警。严禁谎报火警。',
    correctPractice:
      '第一时间拨打 119，说清起火地点、燃烧物质、火势大小、有无人员被困，并留下自己的姓名和联系方式；报警后到路口引导消防车。',
    wrongBehaviorRisk:
      '误以为火势能自己控制而不报警，或先收拾财物再报警，会延误最佳扑救与逃生时机，小火可能迅速酿成大火，造成人员伤亡。',
    category: 'law',
    citation: { law: '中华人民共和国消防法', clause: '第四十四条' },
    source: {
      name: '中国人大网',
      url: 'http://www.npc.gov.cn/npc/c2/c30834/201906/t20190608_298042.html',
      verified: true,
    },
    applicationScene: '第一章 熄灯后闻到焦味、发现异常时的第一反应。',
  },

  k_exit: {
    id: 'k_exit',
    chapterId: 'ch1',
    title: '疏散通道与安全出口必须保持畅通',
    content:
      '任何单位、个人不得占用、堵塞、封闭疏散通道、安全出口、消防车通道。人员密集场所的门窗不得设置影响逃生和灭火救援的障碍物。',
    correctPractice:
      '保持楼道、楼梯间、安全出口畅通，不堆放杂物、不锁闭常闭式防火门；发现堵塞及时清理，或向宿管、学校保卫部门反映。',
    wrongBehaviorRisk:
      '在楼道堆放杂物、锁闭安全出口，火灾发生时会阻断逃生路线，高温有毒烟气无法排出，极易造成群死群伤。',
    category: 'law',
    citation: { law: '中华人民共和国消防法', clause: '第二十八条、第六十条' },
    source: {
      name: '中国人大网',
      url: 'http://www.npc.gov.cn/npc/c2/c30834/201906/t20190608_298042.html',
      verified: true,
    },
    applicationScene: '第一章 疏散时发现楼道被杂物堵塞。',
  },

  k_dorm_power: {
    id: 'k_dorm_power',
    chapterId: 'ch1',
    title: '学生宿舍用电安全',
    content: '学生宿舍可燃物多、用电量大，违规用电是校园火灾高发的主要原因之一。',
    correctPractice:
      '不使用大功率违规电器（如"热得快"、电磁炉等），不私拉乱接电线；充电器不用时及时断电，离开宿舍关闭电源；电器周围不堆放书本、衣物等可燃物。',
    wrongBehaviorRisk:
      '劣质电器或超负荷用电会导致线路过热、短路起火；充电器长时间通电、周边堆放可燃物，会加速火势蔓延，熟睡时尤其危险。',
    category: 'official_advice',
    source: {
      name: '国家消防救援局',
      url: 'https://www.119.gov.cn/',
      verified: false,
    },
    applicationScene: '第一章 火灾起因与宿舍隐患识别。',
  },

  k_smoke: {
    id: 'k_smoke',
    chapterId: 'ch1',
    title: '浓烟环境下的逃生原则',
    content: '火灾中有毒烟气是致人死亡的主要原因；烟气向上积聚，靠近地面的空气相对清洁。',
    correctPractice:
      '用湿毛巾等折叠后捂住口鼻，弯腰低姿前行，沿疏散指示标志方向走疏散楼梯撤离；不要乘坐电梯。',
    wrongBehaviorRisk:
      '直起腰奔跑会吸入高温有毒烟气导致迅速昏迷；乘坐电梯可能因断电困在井道内，或被灌入的烟气围困。',
    category: 'official_advice',
    source: {
      name: '国家消防救援局',
      url: 'https://www.119.gov.cn/',
      verified: false,
    },
    applicationScene: '第一章 楼道充满浓烟时的撤离方式。',
  },

  k_no_return: {
    id: 'k_no_return',
    chapterId: 'ch1',
    title: '逃生时不贪财物、不返回火场',
    content: '生命至上。逃出火场后切勿因财物再次返回。',
    correctPractice: '疏散时不带大件物品；逃出后在安全区域集合等待，由专业救援人员处置，不要自行折返。',
    wrongBehaviorRisk:
      '火场内部情况瞬息万变，返回取物会因烟气突变、火势蔓延而被困，为财物冒生命危险得不偿失。',
    category: 'official_advice',
    source: {
      name: '国家消防救援局',
      url: 'https://www.119.gov.cn/',
      verified: false,
    },
    applicationScene: '第一章 疏散前室友提醒回去拿贵重物品时的选择。',
  },

  k_door: {
    id: 'k_door',
    chapterId: 'ch1',
    title: '开门逃生前先判断外部火势',
    content: '准备开门逃生前，必须先判断门外是否已被烟火侵入。',
    correctPractice:
      '先触摸门把手或门板是否发烫，查看门缝有无烟气渗入；若发烫或有烟，不要开门，应退回室内，用湿毛巾、衣物塞堵门缝，在窗口醒目处呼救等待救援。',
    wrongBehaviorRisk:
      '贸然打开发烫的门，会让门外的浓烟烈火瞬间涌入房间，可能引发轰燃或直接被困。',
    category: 'official_advice',
    source: {
      name: '国家消防救援局',
      url: 'https://www.119.gov.cn/',
      verified: false,
    },
    applicationScene: '第一章 逃至楼梯间门口、门把发烫时的判断。',
  },
}

export const KNOWLEDGE_LIST = Object.values(KNOWLEDGE)
