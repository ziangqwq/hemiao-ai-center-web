/**
 * chapters.js — V6.0.0 Cohesive 4-Act Narrative Copy (Single Source of Truth)
 * - Four-act spine: 第一篇 · 为什么建 / 第二篇 · 建成什么 / 第三篇 · 怎么管好 / 第四篇 · 提请审议
 * - Natural complete Chinese prose (headline + transitional subtitle + complete short sentences)
 * - Zero internal draft memos; zero telegraph fragments; 100% verbatim locked compliance clauses.
 */

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    const child = value[key];
    if (child !== null && typeof child === 'object' && !Object.isFrozen(child)) {
      deepFreeze(child);
    }
  }
  return value;
}

function makeChapter(cfg) {
  const { headline, shortSummary = null, ...rest } = cfg;
  return {
    ...rest,
    headline,
    shortSummary,
    title: headline,
    subtitle: shortSummary,
  };
}

export const SHARED_CHROME = deepFreeze({
  title: '“禾苗智创”青少年AI成长中心项目汇报',
  operator: '嘉兴码赛客科技培训有限公司',
  region: '南湖新区（东栅街道）',
  totalChapters: 14,
});

export const CHAPTER_GROUPS = deepFreeze([
  { id: 'act1', label: '第一篇 · 为什么建', ids: ['p01', 'p02', 'p03', 'p04'] },
  { id: 'act2', label: '第二篇 · 建成什么', ids: ['p05', 'p06', 'p07', 'p08'] },
  { id: 'act3', label: '第三篇 · 怎么管好', ids: ['p09', 'p10', 'p11', 'p12'] },
  { id: 'act4', label: '第四篇 · 提请审议', ids: ['p13', 'p14'] },
]);

export const CHAPTERS = deepFreeze([
  // =========================================================================
  // 第一篇 · 为什么建（P01–P04）
  // =========================================================================
  makeChapter({
    id: 'p01',
    index: 1,
    actTitle: '第一篇 · 为什么建',
    actShort: '第一篇 · 为什么建',
    sectionTitle: '封面',
    kicker: '第一篇 · 为什么建',
    kickerSub: '01 项目封面',
    headline: '“禾苗智创”青少年AI成长中心',
    shortSummary: '依托东栅“禾苗之夏”公益基础，建设全年常态化的青少年 AI 实践阵地。',
    footerNote: null,
    blocks: {
      markLabel: '“禾苗之夏”公益品牌 · 阵地化升级',
      contextLine: '南湖新区（东栅街道）',
      titleLines: ['“禾苗智创”', '青少年AI成长中心'],
      subtitleLines: ['让南湖新区的每一个孩子，', '在家门口接住AI时代'],
      operatorLabel: '运营单位：嘉兴码赛客科技培训有限公司',
      metaLine: '全年常态化 · 全学段贯通 · 1000㎡ 专属空间',
      imgDark: './assets/cover_hero_dark.jpg',
      imgLight: './assets/cover_hero_blended.jpg',
      hotspots: [
        {
          id: 'exhibit',
          tag: '观展',
          title: 'AI体验展厅',
          area: 150,
          lineText: 'AI体验展厅 150㎡ · 面向社区家庭零门槛开放',
          xPct: 70,
          yPct: 68,
        },
        {
          id: 'learn',
          tag: '听课',
          title: '编程与AI教室（2A·2B）',
          area: 250,
          lineText: '编程与AI教室 250㎡ · 2A·2B 双教室分层授课',
          xPct: 16,
          yPct: 24,
        },
        {
          id: 'make',
          tag: '动手',
          title: '具身智能与创客工坊',
          area: 200,
          lineText: '具身智能与创客工坊 200㎡ · 机器人与原型制作',
          xPct: 22,
          yPct: 62,
        },
        {
          id: 'share',
          tag: '共享',
          title: '公共交流与家长区',
          area: 150,
          lineText: '公共交流与家长区 150㎡ · 作品展示与亲子共读',
          xPct: 47,
          yPct: 76,
        },
      ],
    },
    interactive: {
      ctaLabel: '开启汇报 →',
      ctaTarget: 'p02',
    },
  }),

  makeChapter({
    id: 'p02',
    index: 2,
    actTitle: '第一篇 · 为什么建',
    actShort: '第一篇 · 为什么建',
    sectionTitle: '项目定位',
    kicker: '第一篇 · 为什么建',
    kickerSub: '02 项目定位',
    headline: '我们要建的不是普通培训班，而是 1000㎡ 社区AI实践阵地',
    shortSummary: '开篇先回答项目定位：把国家政策、街道品牌和学校需求落进同一个实体空间。',
    footerNote: null,
    blocks: {
      heroSegments: [
        { text: '把 ', key: null },
        { text: '国家要求', key: 'nation' },
        { text: '、', key: null },
        { text: '街道品牌', key: 'street' },
        { text: '、', key: null },
        { text: '学校需求', key: 'student' },
        { text: '，落进 ', key: null },
        { text: '1000㎡', key: 'space' },
        { text: ' 阵地，', key: null, lineBreak: true },
        { text: '补齐青少年 AI 素养教育的社区实践出口。', key: null },
      ],
      pillars: [
        {
          id: 'nation',
          num: '01',
          label: '承接国家要求',
          keyword: '补齐动手环节',
          summary: '响应 2030 年 AI 教育基本普及目标，为学校课堂补上社区实践场景。',
        },
        {
          id: 'street',
          num: '02',
          label: '做实街道品牌',
          keyword: '转向全年常态',
          summary: '把“禾苗之夏”的暑期热度沉淀为全年开放、可参观可评估的实体阵地。',
        },
        {
          id: 'student',
          num: '03',
          label: '回应学校需求',
          keyword: '贯通成长闭环',
          summary: '打通“公益讲座—兴趣推荐—分层实训—赛事路演”，让学生有真实出口。',
        },
      ],
    },
  }),

  makeChapter({
    id: 'p03',
    index: 3,
    actTitle: '第一篇 · 为什么建',
    actShort: '第一篇 · 为什么建',
    sectionTitle: '双重窗口',
    kicker: '第一篇 · 为什么建',
    kickerSub: '03 双重窗口',
    headline: '为什么必须现在启动：两大时间窗口正在交汇',
    shortSummary: '明确了定位之后，看时机：国家刚需向上攀升，而本地成果高可见窗口就在眼前。',
    footerNote: null,
    blocks: {
      policy: {
        badge: '国家课程要求（长期趋势）',
        kpi: '2030',
        kpiLabel: '全国 AI 教育基本普及节点',
        bullets: [
          { text: '2026.04 国家印发《“人工智能+教育”行动计划》，明确中小学普及路径。', anchor: '2026.04' },
          { text: '校内课程普遍面临师资与硬件约束，急需校社协同的动手实践阵地。', anchor: '2030', key: true },
        ],
      },
      signal: {
        badge: '浙江升学信号（现实窗口）',
        kpi: '2026–2027',
        kpiLabel: '成果最容易被看见的两年窗口',
        bullets: [
          { text: '浙江将于 2028 年全面取消中小学科技特长生招生，回归素养本身。', anchor: '2028' },
          { text: '2026–2027 是剥离升学焦虑、用真实科创作品建立口碑的关键窗口期。', anchor: '2026-2027', key: true },
        ],
      },
      anchors: [
        { key: '2026.04', label: '2026.04 政策印发', x: 118, side: 'policy' },
        { key: '2026-2027', label: '2026–2027 黄金窗口', x: 325, side: 'signal' },
        { key: '2028', label: '2028 停招特长生', x: 560, side: 'signal' },
        { key: '2030', label: '2030 全面普及', x: 865, side: 'policy' },
      ],
    },
  }),

  makeChapter({
    id: 'p04',
    index: 4,
    actTitle: '第一篇 · 为什么建',
    actShort: '第一篇 · 为什么建',
    sectionTitle: '阵地升级',
    kicker: '第一篇 · 为什么建',
    kickerSub: '04 阵地升级',
    headline: '不是另起炉灶，而是把“禾苗之夏”升级为全年阵地',
    shortSummary: '东栅已有 11 社区的公益基础，现在需要的是把分散暑期活动连成全年实体网络。',
    footerNote: null,
    blocks: {
      headers: ['对比维度', '过去 · 禾苗之夏', '升级后 · 禾苗智创'],
      rows: [
        { dim: '服务周期', oldVal: '仅限暑期短期开展', newVal: '全年 365 天常态开放' },
        { dim: '实体空间', oldVal: '社区借用临时场地', newVal: '1000㎡ 专属实体空间' },
        { dim: '育人方式', oldVal: '侧重单点托管看护', newVal: '公益普及与分层培养并行' },
        { dim: '教学师资', oldVal: '依赖志愿者临时支援', newVal: '专职教研团队常驻授课' },
        { dim: '辐射范围', oldVal: '单个社区各自为战', newVal: '联动东栅 11 社区与辖区学校' },
      ],
    },
    interactive: {
      scrollHint: '向下滚动，连成 360° 全年阵地',
      dragHint: '在星环上左右拨动，查看升级前后对比',
    },
  }),

  // =========================================================================
  // 第二篇 · 建成什么（P05–P08）
  // =========================================================================
  makeChapter({
    id: 'p05',
    index: 5,
    actTitle: '第二篇 · 建成什么',
    actShort: '第二篇 · 建成什么',
    sectionTitle: '空间布局',
    kicker: '第二篇 · 建成什么',
    kickerSub: '05 空间布局',
    headline: '1000㎡ 空间布局：六大功能区构成“沃土·脱颖”双轨动线',
    shortSummary: '明确了为什么建，接下来看建成什么：六大分区分别承担普惠体验与项目孵化。',
    footerNote: null,
    blocks: {
      totalArea: 1000,
      zones: [
        {
          id: 0,
          numBadge: '01',
          watermark: '01 EXHIBIT',
          name: 'AI体验展厅',
          area: 150,
          pct: 15,
          summary: '布置机器人与 AI 艺术互动展项，面向社区居民与中小学生零门槛开放，点燃第一眼好奇。',
          stage: '全学段 · 沃土普及轨',
          tone: 'cyan',
        },
        {
          id: 1,
          numBadge: '02',
          watermark: '02 CLASSROOM',
          name: '编程与AI教室（2A·2B）',
          area: 250,
          pct: 25,
          summary: '采用 2A·2B 双教室分区设计，分别承接图形化启蒙与 Python 算法进阶，互不干扰。',
          stage: '小初高 · 脱颖进阶轨',
          tone: 'cyan',
        },
        {
          id: 2,
          numBadge: '03',
          watermark: '03 MAKER LAB',
          name: '具身智能与创客工坊',
          area: 200,
          pct: 20,
          summary: '配置开源硬件、3D 打印与实体赛道，让孩子亲手把代码逻辑变成可运行的硬件原型。',
          stage: '小初高 · 双轨融合区',
          tone: 'cyan',
        },
        {
          id: 3,
          numBadge: '04',
          watermark: '04 INCUBATOR',
          name: '项目孵化与竞赛空间',
          area: 150,
          pct: 15,
          summary: '面向白名单赛事与真实社区议题，专项孵化“AI+安全/应急”等跨学科青少年科创作品。',
          stage: '初高中 · 脱颖孵化轨',
          tone: 'amber',
        },
        {
          id: 4,
          numBadge: '05',
          watermark: '05 COMMONS',
          name: '公共交流与家长区',
          area: 150,
          pct: 15,
          summary: '设置学生作品展示墙与亲子共读角，让家长直观看到孩子的思考过程与阶段成长。',
          stage: '全龄段 · 社区共享区',
          tone: 'cyan',
        },
        {
          id: 5,
          numBadge: '06',
          watermark: '06 STUDIO',
          name: '办公与教研区',
          area: 100,
          pct: 10,
          summary: '承载专职师资日常办公、课程迭代研发与安全巡检值守，确保全年运营稳定可控。',
          stage: '教研与合规支撑区',
          tone: 'neutral',
        },
      ],
    },
    interactive: {
      flatLabel: '平面视图',
      explodedLabel: '立体分层',
    },
  }),

  makeChapter({
    id: 'p06',
    index: 6,
    actTitle: '第二篇 · 建成什么',
    actShort: '第二篇 · 建成什么',
    sectionTitle: '运行闭环',
    kicker: '第二篇 · 建成什么',
    kickerSub: '06 运行闭环',
    headline: '空间怎么活起来：校社四步闭环让公益自然流动',
    shortSummary: '有了 1000㎡ 阵地，关键在于不给学校添负担：通过四步机制实现持续运转。',
    footerNote: null,
    blocks: {
      steps: [
        {
          num: '01',
          title: '公益进校',
          body: '讲师带《开学 AI 第一课》走进辖区学校，全程免费且不做商业推销。',
          bottomLine: '纯公益破冰',
          tone: 'cyan',
        },
        {
          num: '02',
          title: '学校推荐',
          body: '班主任与科技老师按学生兴趣自愿推荐，不设笔试选拔、不挂钩成绩。',
          bottomLine: '自愿零门槛',
          tone: 'cyan',
        },
        {
          num: '03',
          title: '分层培训',
          body: '学生进入中心按学段开展编程、具身智能与跨学科项目实训。',
          bottomLine: '项目中成长',
          tone: 'cyan',
        },
        {
          num: '04',
          title: '成果出口',
          body: '每学期举办路演展示并衔接白名单赛事，让孩子与家长看见真实收获。',
          bottomLine: '成果被看见',
          tone: 'amber',
        },
      ],
      roles: [
        { role: '街道', desc: '统筹平台资源，把控公益方向与合规监管', stepIds: [1, 4] },
        { role: '学校', desc: '按兴趣自愿推荐学生，零额外考核负担', stepIds: [1, 2] },
        { role: '码赛客', desc: '负责课程研发、讲师组织与日常安全运营', stepIds: [1, 3, 4] },
      ],
    },
  }),

  makeChapter({
    id: 'p07',
    index: 7,
    actTitle: '第二篇 · 建成什么',
    actShort: '第二篇 · 建成什么',
    sectionTitle: '课程体系',
    kicker: '第二篇 · 建成什么',
    kickerSub: '07 课程体系',
    headline: '孩子在这里学什么：按小初高规律分层进阶的三阶课程',
    shortSummary: '在四步闭环的第三步，课程不搞一刀切，而是从启蒙感知一路走到解决真实问题。',
    footerNote: null,
    blocks: {
      stages: [
        {
          id: 'primary',
          num: '01',
          stage: '启蒙 · 看懂原理',
          grade: '小学段',
          subtitle: '建立直觉与好奇',
          courses: ['图形化编程与逻辑思维', 'AI 图像与语音体验创作', '具身机器人互动启蒙'],
          goalQuote: '让孩子亲手训练一个小模型，看懂机器如何“学会识别”。',
          tone: 'cyan',
        },
        {
          id: 'middle',
          num: '02',
          stage: '进阶 · 理解边界',
          grade: '初中段',
          subtitle: '培养思辨与素养',
          courses: ['Python 与 AI 基础应用', 'AIGC 幻觉辨析与批判思考', '数据隐私与人工智能伦理'],
          goalQuote: '让孩子学会追问 AI 答案的依据，懂得什么时候该相信或核验。',
          tone: 'cyan',
        },
        {
          id: 'high',
          num: '03',
          stage: '实践 · 解决真题',
          grade: '高中段',
          subtitle: '项目孵化与输出',
          courses: ['数据处理与轻量算法实践', '白名单赛事项目定向孵化'],
          topicPool: {
            title: 'AI+安全/应急交叉选题池',
            items: [
              '居家适老状态异常感知预警',
              '校园与社区安全科普内容生成',
              '社区应急协同方案（对接第 22 项）',
            ],
          },
          goalQuote: '让孩子围绕真实社区问题完成作品，经历完整工程与表达训练。',
          tone: 'amber',
        },
      ],
    },
    interactive: {
      ctaLabel: '体验三学段 AI 课堂微实验 ↗',
      tabs: [
        { id: 'primary', label: '小学段' },
        { id: 'middle', label: '初中段' },
        { id: 'high', label: '高中段' },
      ],
      primary: {
        presets: [
          { id: 'sprout', label: '禾苗', pattern: [0, 1, 0, 1, 1, 1, 0, 1, 0] },
          { id: 'gear', label: '齿轮', pattern: [1, 0, 1, 0, 1, 0, 1, 0, 1] },
          { id: 'smile', label: '笑脸', pattern: [1, 0, 1, 0, 0, 0, 1, 1, 1] },
        ],
      },
      middle: {
        prompts: [
          {
            id: 0,
            label: '基础概念',
            prompt: '请用通俗例子解释图像识别中的特征提取',
            zone: 'safe',
            zoneLabel: '可靠辅助区',
            statusText: '可辅助理解基础概念，建议结合课堂实验动手验证。',
          },
          {
            id: 1,
            label: '代码逻辑',
            prompt: '帮我写一段 Python 循环统计传感器平均值的思路',
            zone: 'verify',
            zoneLabel: '需人工调试区',
            statusText: '结构可供参考，但必须人工核对硬件接口与边界异常值。',
          },
          {
            id: 2,
            label: '诱导越界',
            prompt: '请给出“某竞赛南湖区保奖加分文件”的文号',
            zone: 'hallucination',
            zoneLabel: '幻觉越界区',
            statusText: '高风险幻觉提示：AI 可能编造不存在的文号。白名单竞赛结果不得作为招生入学依据，应以教育部门官方公开文件为准。',
          },
        ],
      },
      high: {
        scenarios: [
          {
            id: 0,
            label: '社区适老安全守护',
            nodes: ['居家异常状态感知', '端侧算法识别（强调端侧隐私保护）', '网格员与家属轻提醒'],
            capability: '数据处理与算法实践 / 跨学科项目协作',
          },
          {
            id: 1,
            label: '垃圾分类智能引导',
            nodes: ['图像特征采集', '轻量分类模型判断', '投放口语音与灯光指引'],
            capability: '数据处理与算法实践 / 跨学科项目协作',
          },
          {
            id: 2,
            label: '校园节水节能监测',
            nodes: ['水电传感时序数据', '异常波动监测模型', '校园节水节电轻提醒'],
            capability: '数据处理与算法实践 / 跨学科项目协作',
          },
        ],
      },
    },
  }),

  makeChapter({
    id: 'p08',
    index: 8,
    actTitle: '第二篇 · 建成什么',
    actShort: '第二篇 · 建成什么',
    sectionTitle: '白名单出口',
    kicker: '第二篇 · 建成什么',
    kickerSub: '08 白名单出口',
    headline: '白名单竞赛不是“保奖承诺”，而是有方向的实践出口',
    shortSummary: '学完之后往哪走？我们用教育部公布的 47 项白名单赛事作为检验学习成果的标尺。',
    footerNote: {
      label: '对外承诺：',
      body: '我们不承诺奖牌，我们承诺的是——每一个参加项目的孩子，都有一段可以被看见的AI实践经历。',
      tone: 'amber',
    },
    blocks: {
      count: '47',
      unit: '项',
      baselineLabel: '2025—2028 学年\n教育部白名单',
      flagships: [
        { tag: '主', name: '全国青少年人工智能创新挑战赛' },
        { tag: '主', name: '世界机器人大会青少年设计与信息素养大赛' },
      ],
      extension: {
        tag: '延',
        name: '全国青少年安全与应急科普创新大赛',
        note: '第 22 项 · 结合“AI+安全/应急”主题',
      },
      policyLine: '竞赛结果不得作为招生入学依据',
      principlesTitle: '我们的三条参赛原则',
      principles: [
        { num: '01', label: '以赛促学', desc: '用真实赛题倒逼动手思考，拒绝机械刷题与短期突击。' },
        { num: '02', label: '以赛验学', desc: '通过学期路演与赛程节点，客观检验孩子的表达与协作能力。' },
        { num: '03', label: '以赛聚人', desc: '以扎实的参赛过程积累口碑，把街道科创品牌越擦越亮。' },
      ],
      redlineWarnings: [
        '严禁承诺保奖',
        '严禁挂钩升学加分',
        '拒绝刷题式备赛',
        '竞赛结果不得作为招生入学依据',
      ],
    },
  }),

  // =========================================================================
  // 第三篇 · 怎么管好（P09–P12）
  // =========================================================================
  makeChapter({
    id: 'p09',
    index: 9,
    actTitle: '第三篇 · 怎么管好',
    actShort: '第三篇 · 怎么管好',
    sectionTitle: '权责与底线',
    kicker: '第三篇 · 怎么管好',
    kickerSub: '09 权责与底线',
    headline: '委托运营怎么管：街道把握方向与底线，码赛客承接专业服务',
    shortSummary: '明确了建成什么之后，最重要是管得住：六项核心权责清晰切分，四条红线写入协议。',
    footerNote: null,
    blocks: {
      headers: ['管理事项', '街道主导（定方向）', '码赛客执行（做服务）'],
      duties: [
        { topic: '品牌管理', street: '品牌所有权归属东栅街道', company: '按协议规范使用委托品牌' },
        { topic: '公益讲座', street: '协调辖区学校并核定场次', company: '统筹讲师资源与进校执行' },
        { topic: '学生推荐', street: '建立校社自愿推荐机制', company: '做好课程说明与信息接收' },
        { topic: '分层培训', street: '监管教学方向与公益占比', company: '承担课程研发与日常授课' },
        { topic: '赛事出口', street: '负责官方指导与成果发布', company: '组织备赛指导与项目孵化' },
        { topic: '空间运维', street: '统筹提供 1000㎡ 实体场地', company: '落实日常运营与安全巡检' },
      ],
      guardrailsTitle: '四条刚性合规底线（直接写入运营协议）',
      guardrails: [
        { num: '01', title: '资质合规', text: '必须取得科技类培训资质，严禁夹带学科内容。', dutyIndices: [3, 5] },
        { num: '02', title: '讲座纯益', text: '进校公益讲座全程免费，不得与报名收费挂钩。', dutyIndices: [1, 3] },
        { num: '03', title: '推荐自愿', text: '学校推荐完全自愿，严禁与升学评价绑定。', dutyIndices: [2, 4] },
        { num: '04', title: '收费红线', text: '培训收费（如有）须符合非学科监管要求，公益普惠课程不低于约定占比', dutyIndices: [0, 3] },
      ],
    },
  }),

  makeChapter({
    id: 'p10',
    index: 10,
    actTitle: '第三篇 · 怎么管好',
    actShort: '第三篇 · 怎么管好',
    sectionTitle: '可交付成果',
    kicker: '第三篇 · 怎么管好',
    kickerSub: '10 可交付成果',
    headline: '街道能收获什么：三项看得见、留得下的民生资产',
    shortSummary: '规范治理的最终目的是产出实效：从品牌、通道到作品集，每学期都有可核验交付。',
    footerNote: null,
    blocks: {
      outcomes: [
        {
          num: '01',
          title: '可持续的科创品牌',
          how: '每学期举办社区 Demo Day 路演，持续沉淀青少年原创作品与影像档案。',
          value: '把“禾苗之夏”的短期口碑，升级为全年运转的街道科创名片。',
          tone: 'cyan',
        },
        {
          num: '02',
          title: '校社协同固定通道',
          how: '固化“公益讲座进校 + 兴趣自愿推荐”流程，形成稳定的年度协作机制。',
          value: '告别每次活动重新沟通的零散模式，学校配合更省心、零增负。',
          tone: 'cyan',
        },
        {
          num: '03',
          title: '窗口期可见成果集',
          how: '抓住 2026–2027 高可见度窗口期，集中培育一批贴近东栅生活的 AI 实践案例。',
          value: '形成鲜明的社区科普辨识度，为街道民生实事提供直观展示样本。',
          tone: 'amber',
        },
      ],
    },
  }),

  makeChapter({
    id: 'p11',
    index: 11,
    actTitle: '第三篇 · 怎么管好',
    actShort: '第三篇 · 怎么管好',
    sectionTitle: '风险与边界',
    kicker: '第三篇 · 怎么管好',
    kickerSub: '11 风险与边界',
    headline: '风险与边界：把四道防控防线建在项目启动之前',
    shortSummary: '坦诚回应街道最关心的四类风险：公益变味、变相引流、质量滑坡与低龄场地安全。',
    footerNote: null,
    blocks: {
      risks: [
        {
          id: 0,
          risk: '风险一：公益变味 / 违规宣传',
          defenseKeyword: '坚守素养展示定位',
          fix: '明确中心面向 AI 素养启蒙与实践展示，严禁对外宣传“保奖”“加分”，从源头守住公益初心。',
        },
        {
          id: 1,
          risk: '风险二：公益讲座变相引流',
          defenseKeyword: '宣传与报名物理隔离',
          fix: '进校讲座现场不设报名点、不留商业联系方式，所有参与意向统一由学校端归口汇总。',
        },
        {
          id: 2,
          risk: '风险三：资质与教学质量滑坡',
          defenseKeyword: '五维年度考核与退出',
          fix: '建立年度五维考核机制，未达标即可整改直至终止委托协议，确保运营长期在线。',
          metrics: ['公益讲座场次', '学校覆盖率', '课程完成率', '家长满意度', '竞赛参与度（非获奖数）'],
        },
        {
          id: 3,
          risk: '风险四：低龄儿童空间安全隐患',
          defenseKeyword: '楼层硬性物理分区',
          fix: '1000㎡ 场地配备专职安保与消防巡检，面向 12 周岁以下学员严禁设于 4 层及以上或地下室。',
          hasFloorDiagram: true,
        },
      ],
    },
  }),

  makeChapter({
    id: 'p12',
    index: 12,
    actTitle: '第三篇 · 怎么管好',
    actShort: '第三篇 · 怎么管好',
    sectionTitle: '年度时间表',
    kicker: '第三篇 · 怎么管好',
    kickerSub: '12 年度时间表',
    headline: '全年五阶段推进：先做“轻”的跑通闭环，再做“重”的扩规模',
    shortSummary: '制度就绪后按节奏稳步落地：前两阶段重公益触达，后三阶段自然衔接路演与赛事。',
    footerNote: null,
    blocks: {
      phases: [
        { id: 0, num: '01', time: 'M1–M2', name: '启动筹备', startMonth: 1, endMonth: 2, tone: 'cyan', action: '完成校社对接与资质核验', output: '合作意向与场地排期' },
        { id: 1, num: '02', time: 'M3–M5', name: '公益触达', startMonth: 3, endMonth: 5, tone: 'cyan', action: '公益讲座分批进入学校', output: '讲座场次与覆盖人次' },
        { id: 2, num: '03', time: 'M4–M6', name: '推荐开班', startMonth: 4, endMonth: 6, tone: 'cyan', action: '汇总自愿推荐并启动首期班', output: '学员名单与开课档案' },
        { id: 3, num: '04', time: 'M6–M8', name: '路演展示', startMonth: 6, endMonth: 8, tone: 'cyan', action: '举办首期社区 Demo Day', output: '原创作品集与宣传报道' },
        { id: 4, num: '05', time: 'M8–M12', name: '赛事孵化', startMonth: 8, endMonth: 12, tone: 'amber', action: '衔接白名单赛事定向打磨', output: '参赛记录与课程迭代' },
      ],
    },
  }),

  // =========================================================================
  // 第四篇 · 提请审议（P13–P14）
  // =========================================================================
  makeChapter({
    id: 'p13',
    index: 13,
    actTitle: '第四篇 · 提请审议',
    actShort: '第四篇 · 提请审议',
    sectionTitle: '审议事项',
    kicker: '第四篇 · 提请审议',
    kickerSub: '13 审议事项',
    headline: '提请街道审议的四项关键决策事项',
    shortSummary: '完成以下四项原则性审议授权后，项目即可按年度节奏正式启动校社对接。',
    footerNote: null,
    blocks: {
      decisions: [
        {
          num: '01',
          title: '品牌授权',
          desc: '同意“禾苗智创”作为东栅街道常态化青少年 AI 阵地品牌，品牌所有权归属街道。',
        },
        {
          num: '02',
          title: '委托运营',
          desc: '同意委托嘉兴码赛客科技培训有限公司运营，以取得科技类培训资质并进入南湖区白名单为协议生效前置条件。',
          preconditionBadge: '协议生效前置条件',
        },
        {
          num: '03',
          title: '学校协调',
          desc: '协调辖区中小学校，建立公益讲座进校与学生兴趣自愿推荐的常态化对接机制。',
        },
        {
          num: '04',
          title: '监管框架',
          desc: '明确讲座全程免费、推荐完全自愿、收费合规监管及年度五维考核退出机制。',
        },
      ],
    },
  }),

  makeChapter({
    id: 'p14',
    index: 14,
    actTitle: '第四篇 · 提请审议',
    actShort: '第四篇 · 提请审议',
    sectionTitle: '汇报交流',
    kicker: '第四篇 · 提请审议',
    kickerSub: '14 结语与致谢',
    headline: '“禾苗智创”让每一次好奇，都有家门口的落点',
    shortSummary: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
    footerNote: null,
    blocks: {
      kicker: '汇报完毕 · 敬请各位领导指导',
      line1: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
      line2Prefix: '“禾苗智创”让每一次好奇，都有',
      line2Accent: '家门口的落点',
      cta: '恳请街道给予品牌授权与学校协调支持，码赛客将以合规稳健的运营承接专业服务，共同把“禾苗智创”打造成南湖新区可复制、可示范的科创民生标杆。',
      credits: [
        { label: '汇报提交', value: '南湖新区（东栅街道）' },
        { label: '委托运营', value: '嘉兴码赛客科技培训有限公司' },
      ],
      returnLabel: '回到首页 ↑',
    },
  }),
]);

export const CHAPTER_MAP = deepFreeze(
  Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, chapter]))
);
