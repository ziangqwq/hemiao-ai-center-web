/**
 * chapters.js — V4.0.0 Canonical Single Source of Truth (100% aligned with PPTX v3)
 * Pure static data registry, zero internal draft memos, zero speaker notes.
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

export const SHARED_CHROME = deepFreeze({
  title: '“禾苗智创”青少年AI成长中心项目汇报',
  operator: '嘉兴码赛客科技培训有限公司',
  region: '南湖新区（东栅街道）',
  totalChapters: 14,
});

export const CHAPTER_GROUPS = deepFreeze([
  { id: 'intro', label: '00 · 序章与收束', ids: ['p01', 'p14'] },
  { id: 'positioning', label: '01 · 项目定位', ids: ['p02', 'p03', 'p04'] },
  { id: 'space', label: '02 · 空间与课程', ids: ['p05', 'p06', 'p07', 'p08'] },
  { id: 'ops', label: '03 · 运营与合规', ids: ['p09'] },
  { id: 'impact', label: '04 · 成效与风控', ids: ['p10', 'p11'] },
  { id: 'plan', label: '05 · 落地与审议', ids: ['p12', 'p13'] },
]);

export const CHAPTERS = deepFreeze([
  // =========================================================================
  // P01 · 封面
  // =========================================================================
  {
    id: 'p01',
    index: 1,
    sectionTitle: '封面',
    kicker: '禾苗之夏 · 阵地化升级',
    title: '“禾苗智创”青少年AI成长中心',
    subtitle: '让南湖新区的每一个孩子，在家门口接住AI时代',
    footerNote: null,
    blocks: {
      markLabel: '禾苗之夏 · 阵地化升级',
      contextLine: '南湖新区（东栅街道）· 教育部“人工智能+教育”行动计划',
      titleLines: ['“禾苗智创”', '青少年AI成长中心'],
      subtitleLines: ['让南湖新区的每一个孩子，', '在家门口接住AI时代'],
      operatorLabel: '委托运营管理：嘉兴码赛客科技培训有限公司',
      metaLine: '常态化 · 全学段 · 1000㎡实体空间AI素养培育载体',
      imgDark: './assets/cover_hero_dark.jpg',
      imgLight: './assets/cover_hero_blended.jpg',
      hotspots: [
        {
          id: 'exhibit',
          tag: '观展',
          title: 'AI体验展厅',
          area: 150,
          desc: '人形机器人互动、AI 生成艺术墙、语音/图像识别体验，全学段零门槛开放。',
          xPct: 70,
          yPct: 68,
          zoneId: 0,
        },
        {
          id: 'learn',
          tag: '听课',
          title: '编程与AI教室（2A·2B）',
          area: 250,
          desc: '2间分层教学教室，覆盖图形化编程、Python×AI与算法实践。',
          xPct: 16,
          yPct: 24,
          zoneId: 1,
        },
        {
          id: 'make',
          tag: '动手',
          title: '具身智能与创客工坊',
          area: 200,
          desc: '机器人搭建、传感器、3D打印、无人机/小车赛道，让创意动手落地。',
          xPct: 22,
          yPct: 62,
          zoneId: 2,
        },
        {
          id: 'share',
          tag: '共享',
          title: '公共交流与家长区',
          area: 150,
          desc: '成果展示墙、亲子AI工作坊、社区科普角，衔接项目孵化与每学期 Demo Day。',
          xPct: 47,
          yPct: 76,
          zoneId: 4,
        },
      ],
    },
    interactive: {
      ctaLabel: '探索 1000㎡ 空间 →',
      ctaTarget: 'p05',
    },
  },

  // =========================================================================
  // P02 · 01 项目定位：不是新建“培训班”
  // =========================================================================
  {
    id: 'p02',
    index: 2,
    sectionTitle: '01 项目定位',
    kicker: '01 · 项目定位',
    title: '不是新建“培训班”，而是 1000㎡ 社区AI实践阵地',
    subtitle: null,
    footerNote: null,
    blocks: {
      heroSegments: [
        { text: '把 ', key: null },
        { text: '国家要求', key: 'nation' },
        { text: '、', key: null },
        { text: '街道品牌', key: 'street' },
        { text: '、', key: null },
        { text: '学校需求', key: 'student' },
        { text: '，接到 ', key: null },
        { text: '1000㎡', key: 'space' },
        { text: ' 实体空间里，', key: null, lineBreak: true },
        { text: '补齐社区青少年科技素养培育的“实践出口”。', key: null },
      ],
      pillars: [
        {
          id: 'nation',
          num: '01',
          label: '对国家',
          sub: '补齐实践环节',
          body: '2030年前AI教育要基本普及。学校课时有限、家庭资源不均，社区实体空间恰好补上“动手实践”这一环。',
        },
        {
          id: 'street',
          num: '02',
          label: '对街道',
          sub: '做实既有品牌',
          body: '“禾苗之夏”已有机器人编程基础，但缺常态化阵地、全学段进阶路径与可持续的成果展示出口。',
        },
        {
          id: 'student',
          num: '03',
          label: '对学生',
          sub: '打通成长闭环',
          body: '公益讲座把兴趣点起来，学校推荐把苗子选出来，项目培训把能力长出来，白名单竞赛把成果亮出来。',
        },
      ],
    },
  },

  // =========================================================================
  // P03 · 01 项目定位：双重时间窗口
  // =========================================================================
  {
    id: 'p03',
    index: 3,
    sectionTitle: '01 项目定位',
    kicker: '01 · 项目定位',
    title: '为什么是现在：一个明确的“窗口期”',
    subtitle: '政策刚需叠加成果高可见度窗口，当前是街道布局青少年AI阵地的最佳时机。',
    footerNote: null,
    blocks: {
      policy: {
        badge: '国家课程要求',
        kpi: '2030',
        kpiLabel: 'AI教育基本普及\n深度融合发展格局',
        bullets: [
          { text: '2026年4月五部门印发《“人工智能+教育”行动计划》', anchor: '2026.04' },
          { text: 'AI课程纳入地方课程体系，鼓励融入课后服务与研学', anchor: '2026.04' },
          { text: '学校必须开课，但普遍缺少“动手场景”与“项目出口”', anchor: '2030', key: true },
        ],
      },
      signal: {
        badge: '浙江升学信号',
        kpi: '2026–2027',
        kpiLabel: '成果可见度\n最后两年',
        bullets: [
          { text: '浙江省明确收紧特长生招生比例，2028年全面停止招收', anchor: '2028' },
          { text: '不做“升学捷径”，但这两年竞赛成果具备高可见度', anchor: '2026-2027' },
          { text: '街道投入产生的民生实效，短期内可被家长与学校感知', anchor: '2026-2027', key: true },
        ],
      },
    },
    interactive: {
      anchors: [
        { key: '2026.04', label: '2026.04', x: 118, side: 'policy' },
        { key: '2026-2027', label: '2026–2027', x: 325, side: 'signal' },
        { key: '2028', label: '2028 停招', x: 560, side: 'signal' },
        { key: '2030', label: '2030 普及', x: 865, side: 'policy' },
      ],
    },
  },

  // =========================================================================
  // P04 · 01 项目定位：品牌升级对比
  // =========================================================================
  {
    id: 'p04',
    index: 4,
    sectionTitle: '01 项目定位',
    kicker: '01 · 项目定位',
    title: '不是另起炉灶，而是“禾苗之夏”的品牌升级',
    subtitle: '东栅街道统筹11个社区已跑通“群团引领、社区主办、志愿助力、社会参与”的公益服务体系。',
    footerNote: {
      label: '核心定位：',
      body: '“禾苗智创”不替代“禾苗之夏”，而是其常态化阵地和成果出口——街道的品牌资产不被稀释，而是被“做实”。',
      tone: 'amber',
    },
    blocks: {
      headers: ['对比维度', '禾苗之夏（已有基础）', '禾苗智创（阵地升级）'],
      rows: [
        { dim: '时间周期', oldVal: '暑期集中开展', newVal: '全年常态化运行' },
        { dim: '空间形态', oldVal: '活动 / 短期课程', newVal: '1000㎡ 实体成长空间' },
        { dim: '覆盖学段', oldVal: '以普惠体验为主', newVal: '小学 — 初中 — 高中分层进阶' },
        { dim: '成果出口', oldVal: '参与体验即完成', newVal: '白名单竞赛 / 社区 Demo Day' },
        { dim: '品牌关系', oldVal: '既有公益底色', newVal: '常态化阵地升级' },
      ],
    },
  },

  // =========================================================================
  // P05 · 02 空间与课程：1000㎡ 空间布局（已对齐 PPTX v3 2A·2B 与精确表述）
  // =========================================================================
  {
    id: 'p05',
    index: 5,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    title: '1000㎡ 空间布局：观展 · 听课 · 动手三层动线',
    subtitle: '借鉴重庆两江新区礼嘉街道模式——“沃土计划”（普惠科普）与“脱颖计划”（特长培养）双轨并行。',
    footerNote: null,
    blocks: {
      totalArea: 1000,
      zones: [
        {
          id: 0,
          numBadge: '①',
          shortName: '展厅',
          name: 'AI体验展厅',
          area: 150,
          pct: 15,
          desc: '人形机器人互动、AI 生成艺术墙、语音/图像识别体验',
          stage: '全学段 · 开放',
          layer: 'exhibit',
          layerLabel: '观展',
          trackLabel: '沃土计划（普惠科普）',
          tone: 'cyan',
        },
        {
          id: 1,
          numBadge: '②',
          shortName: '教室2A·2B',
          name: '编程与AI教室（2A·2B）',
          area: 250,
          pct: 25,
          desc: '图形化编程 / Python×AI / 算法实践（2间分层教室）',
          stage: '小初高 · 分层',
          layer: 'learn',
          layerLabel: '听课',
          trackLabel: '脱颖计划（特长培养）',
          tone: 'cyan',
        },
        {
          id: 2,
          numBadge: '③',
          shortName: '创客工坊',
          name: '具身智能与创客工坊',
          area: 200,
          pct: 20,
          desc: '机器人搭建、传感器、3D打印、无人机/小车赛道，支撑“AI+安全/应急”实物原型',
          stage: '小学 — 初中',
          layer: 'make',
          layerLabel: '动手',
          trackLabel: '双轨共享实践区',
          tone: 'cyan',
        },
        {
          id: 3,
          numBadge: '④',
          shortName: '孵化竞赛',
          name: '项目孵化与竞赛空间',
          area: 150,
          pct: 15,
          desc: '白名单竞赛项目化备赛、跨学科小组协作，承接“AI+安全/应急”跨学科原型孵化',
          stage: '初中 — 高中',
          layer: 'make',
          layerLabel: '动手',
          trackLabel: '脱颖计划（特长培养）',
          tone: 'amber',
        },
        {
          id: 4,
          numBadge: '⑤',
          shortName: '家长区',
          name: '公共交流与家长区',
          area: 150,
          pct: 15,
          desc: '成果展示墙、亲子AI工作坊、社区科普角',
          stage: '全龄段 · 共享',
          layer: 'exhibit',
          layerLabel: '观展',
          trackLabel: '沃土计划（普惠科普）',
          tone: 'cyan',
        },
        {
          id: 5,
          numBadge: '⑥',
          shortName: '教研区',
          name: '办公与教研区',
          area: 100,
          pct: 10,
          desc: '师资办公、分层课程研发与教研管理',
          stage: '运营支撑',
          layer: 'learn',
          layerLabel: '听课',
          trackLabel: '运营教研支撑',
          tone: 'neutral',
        },
      ],
      logics: [
        { label: '普惠底色', text: '展厅与公共区零门槛开放', tone: 'cyan' },
        { label: '专业分层', text: '教室与工坊按学段分层', tone: 'cyan' },
        { label: '可见出口', text: '孵化空间承接赛事成果', tone: 'amber' },
      ],
    },
    interactive: {
      layers: [
        { id: 'all', label: '全景' },
        { id: 'exhibit', label: '观展' },
        { id: 'learn', label: '听课' },
        { id: 'make', label: '动手' },
      ],
      tracks: [
        { id: 'both', label: '双轨' },
        { id: 'fertile', label: '沃土' },
        { id: 'excel', label: '脱颖' },
      ],
    },
  },

  // =========================================================================
  // P06 · 02 空间与课程：运行闭环
  // =========================================================================
  {
    id: 'p06',
    index: 6,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    title: '运行闭环：讲座 — 推荐 — 培训 — 出口',
    subtitle: '区别于普通培训机构的核心机制——三方角色清晰，学校不增负担，公益触达先行。',
    footerNote: null,
    blocks: {
      steps: [
        {
          num: '01',
          title: '公益讲座进校',
          tag: '街道推动 · 零门槛',
          body: '协调辖区小初高，参照CCF“星火计划”开展《开学AI第一课》。',
          foot: '完全免费、不推销，纯做兴趣触达。',
          tone: 'cyan',
        },
        {
          num: '02',
          title: '学校推荐机制',
          tag: '学校主导 · 非强制',
          body: '依据学生兴趣与潜质推荐，不设选拔考试或门槛测试。',
          foot: '面向“愿意来、适合来”的学生。',
          tone: 'cyan',
        },
        {
          num: '03',
          title: '分层项目培训',
          tag: '码赛客运营 · 进阶',
          body: '按小初高规律分层授课，覆盖编程、具身智能、AIGC与算法。',
          foot: '让能力在真实项目中“长出来”。',
          tone: 'cyan',
        },
        {
          num: '04',
          title: '成果展示出口',
          tag: '每学期 Demo Day',
          body: '向居民、家长、学校公开展示作品，并衔接白名单科技竞赛。',
          foot: '让学习努力与成效被看见。',
          tone: 'amber',
        },
      ],
      roles: [
        { role: '街道', desc: '平台提供与公益监管方', stepIds: [1, 4] },
        { role: '学校', desc: '推荐主体（不承担额外负担）', stepIds: [1, 2] },
        { role: '码赛客', desc: '专业服务承接方', stepIds: [1, 3, 4] },
      ],
    },
  },

  // =========================================================================
  // P07 · 02 空间与课程：全学段课程体系（已补齐高中段跨学科选题池）
  // =========================================================================
  {
    id: 'p07',
    index: 7,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    title: '全学段课程体系：按成长规律分层进阶',
    subtitle: '打破单一启蒙模式，小学重感知、初中重理解、高中重实战，构建完整青少年AI能力阶梯。',
    footerNote: null,
    blocks: {
      stages: [
        {
          id: 'primary',
          num: '01',
          stage: '小学段',
          subtitle: '启蒙与感知',
          courses: ['图形化编程', 'AI体验创作', '具身智能启蒙'],
          goalQuote: '“看见AI怎么被训练”',
          goalDesc: '通过直观互动与动手拼搭，建立对人工智能的感性认知，点燃持久的科技好奇心。',
          labTitle: '小学段微实验 · 3×3 像素感知机训练',
          tone: 'cyan',
        },
        {
          id: 'middle',
          num: '02',
          stage: '初中段',
          subtitle: '理解与思辨',
          courses: ['Python × AI入门', 'AIGC工具批判性使用', 'AI伦理工作坊'],
          goalQuote: '“理解AI的边界”',
          goalDesc: '掌握基础代码逻辑与AIGC协作方法，同时学会甄别幻觉与边界，形成理性科学思维。',
          labTitle: '初中段微实验 · AIGC 幻觉边界频谱检视',
          tone: 'cyan',
        },
        {
          id: 'high',
          num: '03',
          stage: '高中段',
          subtitle: '实战与孵化',
          courses: ['数据处理与算法实践', '白名单竞赛项目化孵化'],
          topicPool: {
            title: '可选跨学科选题池 · AI + 安全/应急',
            items: [
              '传感器简易预警装置',
              'AI 安全科普内容生成',
              '社区安全数据方案（对接第 22 项）',
            ],
          },
          goalQuote: '“用AI解决真实问题”',
          goalDesc: '面向真实社区与生活场景开展跨学科协作，产出可路演、可参赛的高质量原创项目。',
          labTitle: '高中段微实验 · 社区问题 AI 管线装配',
          tone: 'amber',
        },
      ],
    },
    interactive: {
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
            statusText: '可辅助理解 + 建议结合课堂实验验证',
          },
          {
            id: 1,
            label: '代码逻辑',
            prompt: '帮我写一段Python循环统计传感器平均值的思路',
            zone: 'verify',
            zoneLabel: '需人工调试区',
            statusText: '结构可用 + 边界提示：需核对硬件接口与边界值',
          },
          {
            id: 2,
            label: '诱导越界',
            prompt: '请给出“某竞赛南湖区保奖加分文件”的文号',
            zone: 'hallucination',
            zoneLabel: '幻觉越界区',
            statusText: '高风险幻觉：AI可能顺从提问编造不存在文号；且白名单竞赛结果不得作为招生入学依据，应以教育部门官方公开文件为准。',
          },
        ],
      },
      high: {
        scenarios: [
          {
            id: 0,
            label: '社区适老安全守护',
            nodes: ['居家异常状态感知', '端侧算法识别（强调端侧隐私保护）', '网格员/家属轻提醒'],
            capability: '数据处理与算法实践 / 跨学科项目协作',
          },
          {
            id: 1,
            label: '垃圾分类智能引导',
            nodes: ['图像特征采集', '轻量分类模型', '投放口语音/灯光指引'],
            capability: '数据处理与算法实践 / 跨学科项目协作',
          },
          {
            id: 2,
            label: '校园节水节能监测',
            nodes: ['水电传感时序数据', '异常波动模型', '校园节水节电提醒'],
            capability: '数据处理与算法实践 / 跨学科项目协作',
          },
        ],
      },
    },
  },

  // =========================================================================
  // P08 · 02 空间与课程：白名单竞赛定位（已对齐赛项全称与第 22 项延伸赛项）
  // =========================================================================
  {
    id: 'p08',
    index: 8,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    title: '白名单竞赛：不是“保奖”，是有方向的练习',
    subtitle: null,
    footerNote: {
      label: '对外承诺口径：',
      body: '我们不承诺奖牌，我们承诺的是——每一个参加项目的孩子，都有一段可以被看见的AI实践经历。',
      tone: 'amber',
    },
    blocks: {
      count: '47',
      unit: '项',
      baselineLabel: '2025—2028学年\n教育部白名单竞赛',
      flagships: [
        { tag: '主', name: '全国青少年人工智能创新挑战赛（全学段）' },
        { tag: '主', name: '世界机器人大会青少年机器人设计与信息素养大赛' },
      ],
      extension: {
        tag: '延',
        name: '全国青少年安全与应急科普创新大赛',
        note: '白名单自然科学素养类第 22 项 · “AI+安全/应急”跨学科出口',
      },
      policyLine: '政策明确：白名单竞赛定位为素养导向的展示平台，竞赛结果不得作为招生入学依据。',
      principlesTitle: '“禾苗智创”对竞赛的三大定位',
      principles: [
        { num: '01', label: '以赛促学', desc: '用真实赛题倒逼课程深度，拒绝“刷题式备赛”。' },
        { num: '02', label: '以赛验学', desc: '每学期 Demo Day 对接赛程节奏，成效有外部参照。' },
        { num: '03', label: '以赛聚人', desc: '真实参赛经历是街道科创品牌最具说服力的素材。' },
      ],
      redlineWarnings: [
        '严禁“保奖”承诺',
        '严禁“升学加分 / 特长生捷径”',
        '拒绝“刷题式备赛”',
        '竞赛结果不得作为招生入学依据',
      ],
    },
  },

  // =========================================================================
  // P09 · 03 运营与合规：委托运营权责与底线（已校准底线 4 表述）
  // =========================================================================
  {
    id: 'p09',
    index: 9,
    sectionTitle: '03 运营与合规',
    kicker: '03 · 运营与合规',
    title: '委托运营：街道定方向，专业机构做服务',
    subtitle: '委托运营不是“把空间交给机构”——街道保留品牌所有权、公益属性监管权与场地主导权。',
    footerNote: null,
    blocks: {
      headers: ['事项', '街道主导权责', '码赛客执行权责'],
      duties: [
        { topic: '品牌', street: '“禾苗智创”品牌所有权归街道', company: '以委托运营方身份规范使用' },
        { topic: '公益讲座', street: '协调辖区学校、确定年度场次', company: '讲师团组织、课程内容与落地执行' },
        { topic: '学校推荐', street: '对接学校、建立常态推荐机制', company: '提供课程说明与学员接收流程' },
        { topic: '项目培训', street: '监管课程方向与公益/收费边界', company: '分层课程设计、师资配置与教学' },
        { topic: '竞赛出口', street: '官方背书与优秀成果公开发布', company: '备赛指导、跨学科项目孵化' },
        { topic: '实体场地', street: '提供 1000㎡ 实体运营空间', company: '日常运营、设施维护与安全管理' },
      ],
      guardrailsTitle: '合规底线（写入委托协议）',
      guardrails: [
        { num: '01', text: '持有科技类校外培训资质，限定“科技培训”，严禁学科类内容', dutyIndices: [3, 5] },
        { num: '02', text: '公益讲座完全免费，不与培训报名挂钩、不设现场转化', dutyIndices: [1, 3] },
        { num: '03', text: '学校推荐坚持自愿原则，不与任何升学承诺绑定', dutyIndices: [2, 4] },
        { num: '04', text: '培训收费（如有）须符合非学科监管要求，公益普惠课程不低于约定占比', dutyIndices: [0, 3] },
      ],
    },
  },

  // =========================================================================
  // P10 · 04 成效与风控：三个可交付成果
  // =========================================================================
  {
    id: 'p10',
    index: 10,
    sectionTitle: '04 成效与风控',
    kicker: '04 · 成效与风控',
    title: '街道得到什么：三个可交付的成果',
    subtitle: '不讲虚概念，每一项成果都可沉淀、可展示、可被辖区居民与上级部门直观感知。',
    footerNote: null,
    blocks: {
      outcomes: [
        {
          num: '01',
          tag: '品牌资产沉淀',
          title: '可持续的社区科创品牌',
          action: '每学期举办“禾苗 Demo Day”，沉淀一批学生AI原创作品。',
          value: '形成民生可视化素材，推动“禾苗之夏”从活动型走向阵地型。',
          tone: 'cyan',
          previewPoints: [
            '每学期面向居民、家长、学校公开展示学生AI原创作品',
            '沉淀社区科创民生可视化素材，做实“禾苗之夏”阵地品牌',
            '串联AI体验展厅、具身智能工坊与项目孵化空间成果呈现',
          ],
        },
        {
          num: '02',
          tag: '长效协作机制',
          title: '校社协同的固定通道',
          action: '以“公益讲座进校 + 学校推荐”打通辖区中小学常态化协作。',
          value: '告别零散对接，无需每次重新协调。',
          tone: 'cyan',
          previewPoints: [
            '街道统筹协调辖区小初高，参照CCF“星火计划”开展公益讲座进校',
            '学校依学生兴趣与潜质自愿推荐，不设选拔考试或门槛测试',
            '形成稳定接续流程，学校不承担额外负担',
          ],
        },
        {
          num: '03',
          tag: '核心辨识度',
          title: '窗口期可见的科创成果集',
          action: '紧抓 2026–2027 成果可见窗口，培育白名单竞赛参与作品。',
          value: '形成区别于普通科普项目的鲜明辨识度。',
          tone: 'amber',
          previewPoints: [
            '紧抓 2026–2027 成果高可见度窗口，重点对接教育部白名单赛项',
            '以项目化备赛与跨学科协作打磨原创参赛作品',
            '真实参赛经历与成果集沉淀，增强南湖新区社区科创辨识度',
          ],
        },
      ],
    },
  },

  // =========================================================================
  // P11 · 04 成效与风控：风险与边界（已校准“（非获奖数）”与 5 项考核指标）
  // =========================================================================
  {
    id: 'p11',
    index: 11,
    sectionTitle: '04 成效与风控',
    kicker: '04 · 成效与风控',
    title: '风险与边界：前置防控的四道底线',
    subtitle: '提前把敏感点与责任边界写进机制，确保公益属性不跑偏、空间运行零隐患。',
    footerNote: null,
    blocks: {
      risks: [
        {
          id: 0,
          risk: '风险一 · 竞赛导向被误解为“升学承诺”',
          fix: '严禁使用“保奖”“升学加分”“特长生捷径”等措辞；竞赛出口定位为“素养展示”，不承诺结果。',
          probe: '外部若宣传“学完能拿奖加分”，街道如何避免舆论反噬？',
        },
        {
          id: 1,
          risk: '风险二 · 公益讲座变味为“招生引流”',
          fix: '讲座与培训报名物理分离，现场不设报名点、不留联系方式；学校推荐为唯一入口；街道审核内容。',
          probe: '机构进校讲完课如果顺带发传单拉生源，谁来兜底？',
        },
        {
          id: 2,
          risk: '风险三 · 运营方资质或服务质量不达标',
          fix: '协议实行年度考核（公益讲座场次、学校覆盖率、课程完成率、家长满意度、竞赛参与度（非获奖数）），连续不达标可终止委托。',
          probe: '如果运营半年后课程缩水或公益场次打折怎么办？',
          metrics: ['公益讲座场次', '学校覆盖率', '课程完成率', '家长满意度', '竞赛参与度（非获奖数）'],
        },
        {
          id: 3,
          risk: '风险四 · 空间安全与青少年保护',
          fix: '1000㎡ 空间按嘉兴科技类标准配齐消防、监控、安保与保险；12周岁以下培训区不设4层及以上或地下室。',
          probe: '1000㎡ 场地集中大量中小学生，消防与低龄安全如何硬隔离？',
          hasFloorDiagram: true,
        },
      ],
    },
  },

  // =========================================================================
  // P12 · 05 落地计划：年度推进时间表
  // =========================================================================
  {
    id: 'p12',
    index: 12,
    sectionTitle: '05 落地计划',
    kicker: '05 · 落地计划',
    title: '时间表：先做“轻”的，再做“重”的',
    subtitle: '按五阶段稳步推进，控制首期规模，确保每一个节点都有清晰交付物。',
    footerNote: {
      label: '推进原则：',
      body: '公益讲座先行，培训随后；首期不做大规模招生，先跑通“讲座 — 推荐 — 培训 — 展示”的最小闭环。',
      tone: 'cyan',
    },
    blocks: {
      phases: [
        { id: 0, num: '01', time: '第 1–2 月', name: '启动期', startMonth: 1, endMonth: 2, tone: 'cyan', action: '校社对接、资质核验、讲座课程定稿', output: '学校合作意向清单 · 讲座排期方案' },
        { id: 1, num: '02', time: '第 3–5 月', name: '触达期', startMonth: 3, endMonth: 5, tone: 'cyan', action: '公益讲座进校，覆盖主要中小学', output: '公益讲座场次 · 覆盖学生人次' },
        { id: 2, num: '03', time: '第 4–6 月', name: '推荐期', startMonth: 4, endMonth: 6, tone: 'cyan', action: '学校推荐学生，首批项目班开班', output: '首期学员名单 · 分层课程启动' },
        { id: 3, num: '04', time: '第 6–8 月', name: '展示期', startMonth: 6, endMonth: 8, tone: 'cyan', action: '举办首期“禾苗 Demo Day”路演', output: '学生项目作品展 · 社区传播素材' },
        { id: 4, num: '05', time: '第 8–12 月', name: '竞赛期', startMonth: 8, endMonth: 12, tone: 'amber', action: '对接白名单赛项，开展项目化备赛', output: '竞赛参与记录 · 次年迭代方案' },
      ],
    },
  },

  // =========================================================================
  // P13 · 06 审议事项：四项决策事项
  // =========================================================================
  {
    id: 'p13',
    index: 13,
    sectionTitle: '06 审议事项',
    kicker: '06 / 审议事项',
    title: '提请街道审议的四项决策事项',
    subtitle: '明确四项关键授权与机制后，项目即可按时间表进入校社对接与筹备阶段。',
    footerNote: null,
    blocks: {
      decisions: [
        {
          num: '01',
          title: '品牌授权',
          desc: '同意“禾苗智创”作为“禾苗之夏”的常态化阵地品牌，由街道持有品牌所有权。',
          downstream: ['p04', 'p05', 'p10'],
        },
        {
          num: '02',
          title: '委托运营',
          desc: '同意委托嘉兴码赛客科技培训有限公司运营，以取得科技类培训资质并进入南湖区白名单为协议生效前置条件。',
          preconditionBadge: '协议生效前置条件',
          downstream: ['p09', 'p11', 'p12'],
        },
        {
          num: '03',
          title: '学校协调',
          desc: '由街道协调辖区小学、初中、高中，建立公益讲座进校与学校推荐的常态化对接机制。',
          downstream: ['p06', 'p07', 'p10'],
        },
        {
          num: '04',
          title: '监管框架',
          desc: '明确公益讲座零收费、学校推荐自愿、培训收费合规，并建立年度考核与退出机制。',
          downstream: ['p08', 'p09', 'p11'],
        },
      ],
    },
  },

  // =========================================================================
  // P14 · 封底（已补齐顶部导标与正式双栏落款）
  // =========================================================================
  {
    id: 'p14',
    index: 14,
    sectionTitle: '汇报交流',
    kicker: '汇报完毕 · 敬请指导',
    title: '“禾苗智创”让每一次好奇，都有家门口的落点',
    subtitle: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
    footerNote: null,
    blocks: {
      kicker: '汇报完毕 · 敬请指导',
      line1: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
      line2Prefix: '“禾苗智创”让每一次好奇，都有',
      line2Accent: '家门口的落点',
      cta: '请街道给予品牌授权与学校协调支持，码赛客以合规运营承接专业服务，共同把“禾苗智创”做成南湖新区青少年科创民生工作的标志性项目。',
      credits: [
        { label: '汇报提交', value: '南湖新区（东栅街道）' },
        { label: '委托运营', value: '嘉兴码赛客科技培训有限公司' },
      ],
    },
  },
]);

export const CHAPTER_MAP = deepFreeze(
  Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, chapter]))
);
