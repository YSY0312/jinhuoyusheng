import type { SceneNode } from '../../engine/types'

/**
 * 第一章《熄灯之后》
 *
 * 学习目标（PRD 7.1）：
 * 1. 大学生宿舍用电安全   → k_dorm_power
 * 2. 发现火情后的报警原则 → k_alarm
 * 3. 火灾疏散原则         → k_exit
 * 4. 浓烟环境下的安全原则 → k_smoke
 * 5. 不返回火场取物品     → k_no_return
 * 6. 开门前判断外部火势   → k_door
 *
 * 关键选择（5 处，全部 effects 非空，R12）：
 * C1 发现异常的第一反应（是否立即报警）
 * C2 疏散前是否返回取贵重物品
 * C3 浓烟中如何撤离
 * C4 门把发烫时是否贸然开门
 * C5 遇到消防员林百川时是否努力回忆
 *
 * 世界观约束：不揭示林百川是重生者（R16）、无其内心独白（R3）、纯友谊（R17）。
 */
export const ch1Nodes: SceneNode[] = [
  // ── 开场：熄灯后的宿舍 ──
  {
    id: 'c1_start',
    chapterId: 'ch1',
    type: 'narration',
    text: '熄灯已经一个多小时了。宿舍楼静得能听见走廊尽头水龙头滴水的声音。',
    next: 'c1_smell',
  },
  {
    id: 'c1_smell',
    chapterId: 'ch1',
    type: 'narration',
    text: '我翻了个身，鼻子忽然皱起来——不是泡面，不是楼下烧烤摊。是电线烧焦的味道，混着一点塑料烧化的甜。',
    next: 'c1_dormpower_hint',
  },
  {
    id: 'c1_dormpower_hint',
    chapterId: 'ch1',
    type: 'narration',
    text: '我想起白天宿管阿姨在群里反复强调的宿舍用电安全。这味道，不像小事。',
    next: 'c1_k_dormpower',
  },
  {
    id: 'c1_k_dormpower',
    chapterId: 'ch1',
    type: 'knowledge',
    knowledgeId: 'k_dorm_power',
    onEnter: [{ type: 'giveKnowledge', id: 'k_dorm_power' }],
    next: 'c1_choice1',
  },

  // ── C1：发现异常的第一反应 ──
  {
    id: 'c1_choice1',
    chapterId: 'ch1',
    type: 'choice',
    text: '焦味越来越明显。你怎么办？',
    choices: [
      {
        id: 'call_119',
        text: '立刻拨打 119 报警',
        effects: [
          { type: 'setFlag', key: 'alerted_119', value: true },
          { type: 'setVar', key: 'alarm_promptness', value: 2 },
          { type: 'giveKnowledge', id: 'k_alarm' },
        ],
        next: 'c1_k_alarm',
      },
      {
        id: 'check_first',
        text: '先叫醒室友，出去看看情况再说',
        effects: [
          { type: 'setFlag', key: 'alerted_119', value: false },
          { type: 'setVar', key: 'alarm_promptness', value: 1 },
        ],
        next: 'c1_b_check',
      },
      {
        id: 'wait',
        text: '应该是谁在偷偷烤东西，再等等看',
        effects: [
          { type: 'setFlag', key: 'alerted_119', value: false },
          { type: 'setVar', key: 'alarm_promptness', value: 0 },
          { type: 'setFlag', key: 'c1_delayed_danger', value: true },
        ],
        next: 'c1_c_wait',
      },
    ],
  },

  // ── C1 分支：先查看 / 再等等 → 发现是真火情，被迫补报警 ──
  {
    id: 'c1_b_check',
    chapterId: 'ch1',
    type: 'narration',
    text: '你推开门，走廊尽头正往外涌着灰黑色的烟，有人在喊"着火了"。你的心一下沉到胃里——这不是小事。',
    next: 'c1_force_alarm',
  },
  {
    id: 'c1_c_wait',
    chapterId: 'ch1',
    type: 'narration',
    text: '等了几分钟，烟味不但没散，反而越来越浓，室友陈默被呛得猛地坐起来咳嗽。你这才慌了。',
    next: 'c1_force_alarm',
  },
  {
    id: 'c1_force_alarm',
    chapterId: 'ch1',
    type: 'dialogue',
    speaker: '董西海',
    text: '不对，是真着火了！快报警——',
    onEnter: [
      { type: 'setFlag', key: 'alerted_119', value: true },
      { type: 'giveKnowledge', id: 'k_alarm' },
    ],
    next: 'c1_k_alarm',
  },
  {
    id: 'c1_k_alarm',
    chapterId: 'ch1',
    type: 'knowledge',
    knowledgeId: 'k_alarm',
    onEnter: [{ type: 'giveKnowledge', id: 'k_alarm' }],
    next: 'c1_gather',
  },

  // ── 汇合：叫醒室友，冲出宿舍 ──
  {
    id: 'c1_gather',
    chapterId: 'ch1',
    type: 'narration',
    text: '你拨完电话，一把摇醒陈默。两人冲出宿舍，走廊里已经弥漫开一层薄薄的烟。',
    next: 'c1_choice2',
  },

  // ── C2：是否返回取贵重物品 ──
  {
    id: 'c1_choice2',
    chapterId: 'ch1',
    type: 'choice',
    text: '跑到楼梯口，陈默忽然顿住："我笔记本还在桌上，里面全是作业和资料！"',
    choices: [
      {
        id: 'no_return',
        text: '别回去！命比电脑重要，先撤',
        effects: [
          { type: 'setFlag', key: 'no_return', value: true },
          { type: 'addVar', key: 'escape_score', delta: 1 },
          { type: 'giveKnowledge', id: 'k_no_return' },
        ],
        next: 'c1_k_noreturn',
      },
      {
        id: 'go_back',
        text: '我快速回去拿一下，马上就出来',
        effects: [
          { type: 'setFlag', key: 'retrieved_items', value: true },
          { type: 'addVar', key: 'escape_score', delta: -1 },
        ],
        next: 'c1_return',
      },
    ],
  },
  {
    id: 'c1_return',
    chapterId: 'ch1',
    type: 'narration',
    text: '你折返回烟雾弥漫的宿舍，刚摸到电脑，浓烟猛地灌进来，你呛得跪倒在地，半天找不到方向。等你连滚带爬退出来，喉咙已经火辣辣地疼。',
    onEnter: [{ type: 'giveKnowledge', id: 'k_no_return' }],
    next: 'c1_k_noreturn',
  },
  {
    id: 'c1_k_noreturn',
    chapterId: 'ch1',
    type: 'knowledge',
    knowledgeId: 'k_no_return',
    onEnter: [{ type: 'giveKnowledge', id: 'k_no_return' }],
    next: 'c1_hallway',
  },

  // ── 走廊：发现疏散通道被堵 ──
  {
    id: 'c1_hallway',
    chapterId: 'ch1',
    type: 'narration',
    text: '走廊的烟越来越浓，能见度不到两米。你低头看见楼道里堆着几辆自行车和几摞纸箱，把本就不宽的通道堵了一半。',
    next: 'c1_k_exit',
  },
  {
    id: 'c1_k_exit',
    chapterId: 'ch1',
    type: 'knowledge',
    knowledgeId: 'k_exit',
    onEnter: [{ type: 'giveKnowledge', id: 'k_exit' }],
    next: 'c1_choice3',
  },

  // ── C3：浓烟中如何撤离 ──
  {
    id: 'c1_choice3',
    chapterId: 'ch1',
    type: 'choice',
    text: '浓烟扑面而来，你怎么撤？',
    choices: [
      {
        id: 'low_posture',
        text: '弯腰低姿，用湿衣角捂住口鼻，走疏散楼梯',
        effects: [
          { type: 'setFlag', key: 'safe_escape', value: true },
          { type: 'addVar', key: 'escape_score', delta: 1 },
          { type: 'giveKnowledge', id: 'k_smoke' },
        ],
        next: 'c1_k_smoke',
      },
      {
        id: 'run_elevator',
        text: '憋口气直起腰快跑，坐电梯能更快下去',
        effects: [
          { type: 'setFlag', key: 'unsafe_escape', value: true },
          { type: 'addVar', key: 'escape_score', delta: -1 },
          { type: 'addVar', key: 'smoke_inhaled', delta: 1 },
        ],
        next: 'c1_unsafe',
      },
    ],
  },
  {
    id: 'c1_unsafe',
    chapterId: 'ch1',
    type: 'narration',
    text: '你直起身刚跑两步，就被浓烟呛得剧烈咳嗽，眼前发黑。电梯门"叮"地开了又合上，指示灯随即熄灭——断电了。你扶着墙弯下腰，肺里像灌了铅。',
    onEnter: [{ type: 'giveKnowledge', id: 'k_smoke' }],
    next: 'c1_k_smoke',
  },
  {
    id: 'c1_k_smoke',
    chapterId: 'ch1',
    type: 'knowledge',
    knowledgeId: 'k_smoke',
    onEnter: [{ type: 'giveKnowledge', id: 'k_smoke' }],
    next: 'c1_door',
  },

  // ── C4：门把发烫时是否贸然开门 ──
  {
    id: 'c1_door',
    chapterId: 'ch1',
    type: 'narration',
    text: '你终于摸到楼梯间的门，伸手要拧门把手——指尖一碰，烫得你立刻缩了回来。门缝正丝丝地往外冒着烟。',
    next: 'c1_choice4',
  },
  {
    id: 'c1_choice4',
    chapterId: 'ch1',
    type: 'choice',
    text: '门把发烫、门缝冒烟。你怎么办？',
    choices: [
      {
        id: 'dont_open',
        text: '不贸然开门，退回房间封堵门缝、窗口呼救',
        effects: [
          { type: 'setFlag', key: 'door_check', value: true },
          { type: 'addVar', key: 'escape_score', delta: 1 },
          { type: 'giveKnowledge', id: 'k_door' },
        ],
        next: 'c1_k_door',
      },
      {
        id: 'burst_open',
        text: '管不了那么多了，冲出去再说',
        effects: [
          { type: 'setFlag', key: 'burst_door', value: true },
          { type: 'addVar', key: 'escape_score', delta: -1 },
          { type: 'addVar', key: 'smoke_inhaled', delta: 1 },
        ],
        next: 'c1_burst',
      },
    ],
  },
  {
    id: 'c1_burst',
    chapterId: 'ch1',
    type: 'narration',
    text: '你猛地拉开门，浓烟和热浪扑面而来，你被掀翻在地，喉咙像被烧着。万幸陈默从后面死死拉住你，两人连滚带爬退回房间。',
    onEnter: [{ type: 'giveKnowledge', id: 'k_door' }],
    next: 'c1_k_door',
  },
  {
    id: 'c1_k_door',
    chapterId: 'ch1',
    type: 'knowledge',
    knowledgeId: 'k_door',
    onEnter: [{ type: 'giveKnowledge', id: 'k_door' }],
    next: 'c1_rescue',
  },

  // ── 救援：林百川出场（不揭示秘密） ──
  {
    id: 'c1_rescue',
    chapterId: 'ch1',
    type: 'narration',
    text: '你们退回一间靠楼道的空宿舍，用浸湿的衣物塞住门缝，趴在窗口挥手呼救。不久，楼下传来消防车的声音。',
    next: 'c1_lin',
  },
  {
    id: 'c1_lin',
    chapterId: 'ch1',
    type: 'narration',
    text: '云梯架到窗前，一名消防员破窗而入。他护着你们往外撤，低头看了你一眼，忽然喊了一声："董西海？"',
    next: 'c1_choice5',
  },

  // ── C5：是否努力回忆他（记忆恢复，R4） ──
  {
    id: 'c1_choice5',
    chapterId: 'ch1',
    type: 'choice',
    text: '他叫出了你的名字。你盯着他面罩侧的名牌，心跳忽然漏了一拍。',
    choices: [
      {
        id: 'try_recall',
        text: '努力回忆这个声音、这张脸……',
        effects: [
          { type: 'giveFragment', id: 'frag_name_lin' },
          { type: 'giveFragment', id: 'frag_highschool' },
          { type: 'setFlag', key: 'recalled_lin', value: true },
          { type: 'changeTrust', target: 'lin', delta: 20 },
        ],
        next: 'c1_recall',
      },
      {
        id: 'thank_only',
        text: '先道谢，以后再说',
        effects: [
          { type: 'setFlag', key: 'recalled_lin', value: false },
          { type: 'changeTrust', target: 'lin', delta: 5 },
        ],
        next: 'c1_norecall',
      },
    ],
  },
  {
    id: 'c1_recall',
    chapterId: 'ch1',
    type: 'narration',
    text: '名牌上三个字——林百川。这个名字像一把钥匙，咔哒一声，某些画面松动了：闷热的高中教室，后座递来的一瓶冰水……你张了张嘴，却什么都没抓住。',
    next: 'c1_safe',
  },
  {
    id: 'c1_norecall',
    chapterId: 'ch1',
    type: 'narration',
    text: '你连声道谢。他点点头，面罩后的眼睛又看了你一眼，像是想说什么，终究只是拍了拍你的肩，转身又钻进了烟里。',
    next: 'c1_safe',
  },

  // ── 本章收尾 ──
  {
    id: 'c1_safe',
    chapterId: 'ch1',
    type: 'narration',
    text: '你们被安全送到楼下。夜风灌进还在发疼的肺里，你回头望那栋还在冒烟的楼，心跳久久不能平复。你活下来了。可那个叫林百川的消防员，为什么让你这么在意？',
    next: 'c1_end',
  },
  {
    id: 'c1_end',
    chapterId: 'ch1',
    type: 'ending',
    endingId: 'chapter:ch1',
    text: '第一章 完',
    onEnter: [{ type: 'achieveEnding', id: 'chapter:ch1' }],
  },
]
