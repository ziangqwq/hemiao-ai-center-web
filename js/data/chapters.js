function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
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
  footerRunningTitle: '“禾苗智创”青少年AI成长中心  ·  项目汇报',
  operator: '嘉兴码赛客科技培训有限公司',
  region: '南湖新区（东栅街道）',
  totalChapters: 14,
});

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
      imgSrc: './assets/cover_illustration.png',
      hotspots: [
        {
          id: 'exhibit',
          tag: '观展',
          title: 'AI体验展厅（150㎡）',
          desc: '人形机器人互动、AI艺术墙、语音/图像体验，全学段零门槛开放。',
          xPct: 37,
          yPct: 43,
        },
        {
          id: 'learn',
          tag: '听课',
          title: '编程与AI教室（250㎡）',
          desc: '2间分层教学教室，覆盖图形化编程、Python×AI与算法实践。',
          xPct: 54,
          yPct: 60,
        },
        {
          id: 'make',
          tag: '动手',
          title: '具身智能与创客工坊（200㎡）',
          desc: '机器人搭建、传感器、3D打印、无人机/小车赛道，让创意动手落地。',
          xPct: 33,
          yPct: 76,
        },
        {
          id: 'share',
          tag: '共享',
          title: '公共交流与家长区（150㎡）',
          desc: '成果展示墙、亲子AI工作坊、社区科普角，衔接项目孵化与每学期 Demo Day。',
          xPct: 79,
          yPct: 54,
        },
      ],
    },
    interactive: {
      ctaLabel: '进入 1000㎡ 空间孪生 →',
      ctaTarget: 'p05',
      hotspotPrompt: '点击图面锚点或标签，预览空间功能区',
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
        { text: '把 ', tone: 'ink', bold: false, lineBreak: false },
        { text: '国家要求', tone: 'cyan', bold: true, lineBreak: false },
        { text: '、', tone: 'ink', bold: false, lineBreak: false },
        { text: '街道品牌', tone: 'deepTeal', bold: true, lineBreak: false },
        { text: '、', tone: 'ink', bold: false, lineBreak: false },
        { text: '学校需求', tone: 'orange', bold: true, lineBreak: false },
        { text: '，接到 ', tone: 'ink', bold: false, lineBreak: false },
        { text: '1000㎡', tone: 'cyan', bold: true, lineBreak: false },
        { text: ' 实体空间里，', tone: 'ink', bold: false, lineBreak: true },
        { text: '补齐社区青少年科技素养培育的“实践出口”。', tone: 'ink', bold: false, lineBreak: false },
      ],
      pillars: [
        {
          id: 'nation',
          label: '对国家',
          sub: '补齐实践环节',
          tone: 'cyan',
          body: '2030年前AI教育要基本普及。学校课时有限、家庭资源不均，社区实体空间恰好补上“动手实践”这一环。',
        },
        {
          id: 'street',
          label: '对街道',
          sub: '做实既有品牌',
          tone: 'deepTeal',
          body: '“禾苗之夏”已有机器人编程基础，但缺常态化阵地、全学段进阶路径与可持续的成果展示出口。',
        },
        {
          id: 'student',
          label: '对学生',
          sub: '打通成长闭环',
          tone: 'orange',
          body: '公益讲座把兴趣点起来，学校推荐把苗子选出来，项目培训把能力长出来，白名单竞赛把成果亮出来。',
        },
      ],
    },
    interactive: {
      focusOptions: [
        { id: 'all', label: '三方协同全景' },
        { id: 'nation', label: '对国家' },
        { id: 'street', label: '对街道' },
        { id: 'student', label: '对学生' },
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
          '2026年4月五部门印发《“人工智能+教育”行动计划》',
          'AI课程纳入地方课程体系，鼓励融入课后服务与研学',
          '学校必须开课，但普遍缺少“动手场景”与“项目出口”',
        ],
      },
      signal: {
        badge: '浙江升学信号',
        kpi: '2026–2027',
        kpiLabel: '成果可见度\n最后两年',
        bullets: [
          '浙江省明确收紧特长生招生比例，2028年全面停止招收',
          '不做“升学捷径”，但这两年竞赛成果具备高可见度',
          '街道投入产生的民生实效，短期内可被家长与学校感知',
        ],
      },
    },
    interactive: {
      anchors: ['overview', '2026.04', '2026-2027', '2028', '2030'],
      insights: {
        overview: {
          label: '双窗口全景',
          side: 'both',
          summary: '政策刚需叠加成果高可见度窗口，当前是街道布局青少年AI阵地的最佳时机。不做“升学捷径”，聚焦社区AI实践出口。',
        },
        '2026.04': {
          label: '2026年4月',
          side: 'policy',
          summary: '2026年4月五部门印发《“人工智能+教育”行动计划》，AI课程纳入地方课程体系，鼓励融入课后服务与研学。',
        },
        '2026-2027': {
          label: '2026–2027',
          side: 'signal',
          summary: '成果可见度最后两年：不做“升学捷径”，但这两年竞赛成果具备高可见度，街道投入产生的民生实效，短期内可被家长与学校感知。',
        },
        2028: {
          label: '2028年',
          side: 'signal',
          summary: '浙江省明确收紧特长生招生比例，2028年全面停止招收；坚持素养导向，不做“升学捷径”。',
        },
        2030: {
          label: '2030年前',
          side: 'policy',
          summary: '2030 AI教育基本普及、深度融合发展格局；学校必须开课，但普遍缺少“动手场景”与“项目出口”。',
        },
      },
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
      tone: 'orange',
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
    interactive: {
      communityCount: 11,
      presets: [
        { value: 0, label: '0% · 禾苗之夏' },
        { value: 50, label: '50% · 过渡融合' },
        { value: 100, label: '100% · 禾苗智创' },
      ],
      scrubberLabel: '品牌升级推演滑块',
    },
  },

  // =========================================================================
  // P05 · 02 空间与课程：1000㎡ 空间布局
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
          name: 'AI体验展厅',
          area: 150,
          desc: '人形机器人互动、AI艺术墙、语音/图像体验',
          stage: '全学段 · 开放',
          layer: 'exhibit',
          tone: 'brightTeal',
        },
        {
          id: 1,
          numBadge: '②',
          name: '编程与AI教室（2间）',
          area: 250,
          desc: '图形化编程 / Python×AI / 算法实践',
          stage: '小初高 · 分层',
          layer: 'learn',
          tone: 'cyan',
        },
        {
          id: 2,
          numBadge: '③',
          name: '具身智能与创客工坊',
          area: 200,
          desc: '机器人搭建、传感器、3D打印、无人机/小车赛道',
          stage: '小学 — 初中',
          layer: 'make',
          tone: 'deepTeal',
        },
        {
          id: 3,
          numBadge: '④',
          name: '项目孵化与竞赛空间',
          area: 150,
          desc: '白名单竞赛项目化备赛、跨学科小组协作',
          stage: '初中 — 高中',
          layer: 'make',
          tone: 'orange',
        },
        {
          id: 4,
          numBadge: '⑤',
          name: '公共交流与家长区',
          area: 150,
          desc: '成果展示墙、亲子AI工作坊、社区科普角',
          stage: '全龄段 · 共享',
          layer: 'exhibit',
          tone: 'brightTeal',
        },
        {
          id: 5,
          numBadge: '⑥',
          name: '办公与教研区',
          area: 100,
          desc: '师资办公、分层课程研发与教研管理',
          stage: '运营支撑',
          layer: 'learn',
          tone: 'muted',
        },
      ],
      logics: [
        { label: '普惠底色', text: '展厅与公共区零门槛开放', tone: 'cyan' },
        { label: '专业分层', text: '教室与工坊按学段使用', tone: 'deepTeal' },
        { label: '可见出口', text: '孵化空间承接赛事成果', tone: 'orange' },
      ],
      tracks: {
        fertile: {
          id: 'fertile',
          label: '沃土计划（普惠科普）',
          desc: '观展体验、亲子AI工作坊与社区科普角零门槛开放，夯实普惠底色。',
        },
        excel: {
          id: 'excel',
          label: '脱颖计划（特长培养）',
          desc: '分层教室、具身智能工坊与项目孵化空间衔接白名单竞赛出口。',
        },
      },
    },
    interactive: {
      layers: [
        { id: 'all', label: '全景' },
        { id: 'exhibit', label: '观展' },
        { id: 'learn', label: '听课' },
        { id: 'make', label: '动手' },
      ],
      trackModes: [
        { id: 'both', label: '双轨并行' },
        { id: 'fertile', label: '沃土计划' },
        { id: 'excel', label: '脱颖计划' },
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
    footerNote: {
      label: '三方角色清晰：',
      body: '街道 = 平台提供与公益监管方   ｜   学校 = 推荐主体（不承担额外负担）   ｜   码赛客 = 专业服务承接方',
      tone: 'cyan',
    },
    blocks: {
      steps: [
        {
          num: '01',
          title: '公益讲座进校',
          tag: '街道推动 · 零门槛',
          tone: 'brightTeal',
          body: '协调辖区小初高，参照CCF“星火计划”开展《开学AI第一课》。',
          foot: '完全免费、不推销，纯做兴趣触达。',
        },
        {
          num: '02',
          title: '学校推荐机制',
          tag: '学校主导 · 非强制',
          tone: 'cyan',
          body: '依据学生兴趣与潜质推荐，不设选拔考试或门槛测试。',
          foot: '面向“愿意来、适合来”的学生。',
        },
        {
          num: '03',
          title: '分层项目培训',
          tag: '码赛客运营 · 进阶',
          tone: 'deepTeal',
          body: '按小初高规律分层授课，覆盖编程、具身智能、AIGC与算法。',
          foot: '让能力在真实项目中“长出来”。',
        },
        {
          num: '04',
          title: '成果展示出口',
          tag: '每学期 Demo Day',
          tone: 'orange',
          body: '向居民、家长、学校公开展示作品，并衔接白名单科技竞赛。',
          foot: '让学习努力与成效被看见。',
        },
      ],
      roles: [
        { role: '街道', desc: '平台提供与公益监管方', stepIds: [1, 4] },
        { role: '学校', desc: '推荐主体（不承担额外负担）', stepIds: [1, 2] },
        { role: '码赛客', desc: '专业服务承接方', stepIds: [1, 3, 4] },
      ],
    },
    interactive: {
      overviewLabel: '四步全景',
      playLabel: '推演闭环',
      pauseLabel: '暂停推演',
    },
  },

  // =========================================================================
  // P07 · 02 空间与课程：全学段课程体系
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
          stage: '小学段',
          subtitle: '启蒙与感知',
          tone: 'brightTeal',
          pills: ['图形化编程', 'AI体验创作', '具身智能启蒙'],
          goalQuote: '“看见AI怎么被训练”',
          goalDesc: '通过直观互动与动手拼搭，建立对人工智能的感性认知，点燃持久的科技好奇心。',
        },
        {
          id: 'middle',
          stage: '初中段',
          subtitle: '理解与思辨',
          tone: 'deepTeal',
          pills: ['Python × AI入门', 'AIGC工具批判性使用', 'AI伦理工作坊'],
          goalQuote: '“理解AI的边界”',
          goalDesc: '掌握基础代码逻辑与AIGC协作方法，同时学会甄别幻觉与边界，形成理性科学思维。',
        },
        {
          id: 'high',
          stage: '高中段',
          subtitle: '实战与孵化',
          tone: 'orange',
          pills: ['数据处理与算法实践', '白名单竞赛项目化孵化'],
          goalQuote: '“用AI解决真实问题”',
          goalDesc: '面向真实社区与生活场景开展跨学科协作，产出可路演、可参赛的高质量原创项目。',
        },
      ],
    },
    interactive: {
      tabLabels: {
        primary: '小学实验',
        middle: '初中实验',
        high: '高中实验',
      },
      primary: {
        presets: [
          { id: 'sprout', label: '禾苗', pattern: [0, 1, 0, 1, 1, 1, 0, 1, 0] },
          { id: 'gear', label: '齿轮', pattern: [1, 0, 1, 0, 1, 0, 1, 0, 1] },
          { id: 'smile', label: '笑脸', pattern: [1, 0, 1, 0, 0, 0, 1, 1, 1] },
        ],
        uiLabels: {
          input: '像素样本输入 (3×3)',
          weights: '特征权重连线',
          output: '输出类别匹配度',
          trainBtn: '训练一步 (+1)',
          resetBtn: '重置',
        },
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
        anchorLabel: '人工核验锚点',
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
        flowLabel: '传感数据采集 → 算法与数据处理 → 社区响应出口',
      },
    },
  },

  // =========================================================================
  // P08 · 02 空间与课程：白名单竞赛定位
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
      tone: 'orange',
    },
    blocks: {
      count: '47',
      unit: '项',
      baselineLabel: '2025—2028学年\n教育部白名单竞赛',
      flagshipTitle: '重点对接全学段代表赛项',
      flagships: [
        '全国青少年人工智能创新挑战赛（全学段）',
        '世界机器人大会青少年设计与信息素养大赛',
      ],
      policyLine: '政策明确：白名单竞赛定位为素养导向的展示平台，竞赛结果不得作为招生入学依据。',
      principlesTitle: '“禾苗智创”对竞赛的三大定位',
      principles: [
        {
          id: 0,
          label: '以赛促学',
          desc: '用真实赛题倒逼课程深度，拒绝“刷题式备赛”。',
          tone: 'cyan',
        },
        {
          id: 1,
          label: '以赛验学',
          desc: '每学期 Demo Day 对接赛程节奏，成效有外部参照。',
          tone: 'deepTeal',
        },
        {
          id: 2,
          label: '以赛聚人',
          desc: '真实参赛经历是街道科创品牌最具说服力的素材。',
          tone: 'orange',
        },
      ],
    },
    interactive: {
      redlineLabel: '政策红线核验',
      redlineWarnings: [
        '严禁“保奖”承诺',
        '严禁“升学加分/特长生捷径”',
        '拒绝“刷题式备赛”',
        '竞赛结果不得作为招生入学依据',
      ],
    },
  },

  // =========================================================================
  // P09 · 03 运营与合规：权责边界与合规底线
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
        {
          topic: '品牌',
          street: '“禾苗智创”品牌所有权归街道',
          company: '以委托运营方身份规范使用',
        },
        {
          topic: '公益讲座',
          street: '协调辖区学校、确定年度场次',
          company: '讲师团组织、课程内容与落地执行',
        },
        {
          topic: '学校推荐',
          street: '对接学校、建立常态推荐机制',
          company: '提供课程说明与学员接收流程',
        },
        {
          topic: '项目培训',
          street: '监管课程方向与公益/收费边界',
          company: '分层课程设计、师资配置与教学',
        },
        {
          topic: '竞赛出口',
          street: '官方背书与优秀成果公开发布',
          company: '备赛指导、跨学科项目孵化',
        },
        {
          topic: '实体场地',
          street: '提供 1000㎡ 实体运营空间',
          company: '日常运营、设施维护与安全管理',
        },
      ],
      guardrailsTitle: '合规底线（写入委托协议）',
      guardrails: [
        {
          text: '持有科技类校外培训资质，限定“科技培训”，严禁学科类内容',
          dutyIndices: [3, 5],
        },
        {
          text: '公益讲座完全免费，不与培训报名挂钩、不设现场转化',
          dutyIndices: [1, 3],
        },
        {
          text: '学校推荐坚持自愿原则，不与任何升学承诺绑定',
          dutyIndices: [2, 4],
        },
        {
          text: '收费符合非学科监管要求，保障公益普惠课程约定占比',
          dutyIndices: [0, 3],
        },
      ],
    },
    interactive: {
      roles: [
        { id: 'all', label: '全景对照' },
        { id: 'street', label: '街道主导' },
        { id: 'company', label: '码赛客执行' },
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
          title: '可持续的\n社区科创品牌',
          tag: '品牌资产沉淀',
          tone: 'brightTeal',
          paragraphs: [
            '每学期举办“禾苗 Demo Day”，沉淀一批学生AI原创作品。',
            '形成民生可视化素材，推动“禾苗之夏”从活动型走向阵地型。',
          ],
          previewTitle: '“禾苗 Demo Day” 展示样貌预览',
          previewPoints: [
            '每学期面向居民、家长、学校公开展示学生AI原创作品',
            '沉淀社区科创民生可视化素材，做实“禾苗之夏”阵地品牌',
            '串联AI体验展厅、具身智能工坊与项目孵化空间成果呈现',
          ],
        },
        {
          num: '02',
          title: '校社协同的\n固定通道',
          tag: '长效协作机制',
          tone: 'cyan',
          paragraphs: [
            '以“公益讲座进校 + 学校推荐”打通辖区中小学常态化协作。',
            '告别零散对接，无需每次重新协调。',
          ],
          previewTitle: '校社协同固定通道预览',
          previewPoints: [
            '街道统筹协调辖区小初高，参照CCF“星火计划”开展公益讲座进校',
            '学校依学生兴趣与潜质自愿推荐，不设选拔考试或门槛测试',
            '形成稳定接续流程，学校不承担额外负担',
          ],
        },
        {
          num: '03',
          title: '窗口期可见的\n科创成果集',
          tag: '核心辨识度',
          tone: 'orange',
          paragraphs: [
            '紧抓 2026–2027 成果可见窗口，培育白名单竞赛参与作品。',
            '形成区别于普通科普项目的鲜明辨识度。',
          ],
          previewTitle: '2026–2027 窗口期科创成果集预览',
          previewPoints: [
            '紧抓 2026–2027 成果高可见度窗口，重点对接教育部白名单赛项',
            '以项目化备赛与跨学科协作打磨原创参赛作品',
            '真实参赛经历与成果集沉淀，增强南湖新区社区科创辨识度',
          ],
        },
      ],
    },
    interactive: {
      previewBtnLabel: '展开交付样貌',
      closeBtnLabel: '收起预览',
    },
  },

  // =========================================================================
  // P11 · 04 成效与风控：四道前置防线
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
          fix: '协议实行年度考核（讲座场次、学校覆盖率、完课率、满意度、竞赛参与度），连续不达标可终止委托。',
          probe: '如果运营半年后课程缩水或公益场次打折怎么办？',
        },
        {
          id: 3,
          risk: '风险四 · 空间安全与青少年保护',
          fix: '1000㎡ 空间按嘉兴科技类标准配齐消防、监控、安保与保险；12周岁以下培训区不设4层及以上或地下室。',
          probe: '1000㎡ 场地集中大量中小学生，消防与低龄安全如何硬隔离？',
        },
      ],
    },
    interactive: {
      defenseLabel: '机制防线',
      probeLabel: '情景探测',
      probeBannerPrefix: '压力情景探测：',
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
        {
          id: 0,
          time: '第 1–2 月',
          name: '启动期',
          startMonth: 1,
          endMonth: 2,
          tone: 'brightTeal',
          action: '校社对接、资质核验\n讲座课程定稿',
          output: '学校合作意向清单\n讲座排期方案',
        },
        {
          id: 1,
          time: '第 3–5 月',
          name: '触达期',
          startMonth: 3,
          endMonth: 5,
          tone: 'cyan',
          action: '公益讲座进校\n覆盖主要中小学',
          output: '公益讲座场次\n覆盖学生人次',
        },
        {
          id: 2,
          time: '第 4–6 月',
          name: '推荐期',
          startMonth: 4,
          endMonth: 6,
          tone: 'deepTeal',
          action: '学校推荐学生\n首批项目班开班',
          output: '首期学员名单\n分层课程启动',
        },
        {
          id: 3,
          time: '第 6–8 月',
          name: '展示期',
          startMonth: 6,
          endMonth: 8,
          tone: 'cyan',
          action: '举办首期“禾苗\nDemo Day”路演',
          output: '学生项目作品展\n社区传播素材',
        },
        {
          id: 4,
          time: '第 8–12 月',
          name: '竞赛期',
          startMonth: 8,
          endMonth: 12,
          tone: 'orange',
          action: '对接白名单赛项\n开展项目化备赛',
          output: '竞赛参与记录\n次年迭代方案',
        },
      ],
    },
    interactive: {
      monthLabel: '推进月度指针',
      minMonth: 1,
      maxMonth: 12,
    },
  },

  // =========================================================================
  // P13 · 06 审议事项：四项决策事项
  // =========================================================================
  {
    id: 'p13',
    index: 13,
    sectionTitle: '06 审议事项',
    kicker: '06 · 审议事项',
    title: '提请街道审议的四项决策事项',
    subtitle: '明确四项关键授权与机制后，项目即可按时间表进入校社对接与筹备阶段。',
    footerNote: null,
    blocks: {
      decisions: [
        {
          num: '01',
          title: '品牌授权',
          desc: '同意“禾苗智创”作为“禾苗之夏”的常态化阵地品牌，由街道持有品牌所有权。',
          tone: 'cyan',
          downstream: ['p04', 'p05', 'p10'],
        },
        {
          num: '02',
          title: '委托运营',
          desc: '同意委托嘉兴码赛客科技培训有限公司运营，以取得科技类培训资质并进入南湖区白名单为协议生效前置条件。',
          tone: 'orange',
          preconditionBadge: '协议生效前置条件',
          downstream: ['p09', 'p11', 'p12'],
        },
        {
          num: '03',
          title: '学校协调',
          desc: '由街道协调辖区小学、初中、高中，建立公益讲座进校与学校推荐的常态化对接机制。',
          tone: 'cyan',
          downstream: ['p06', 'p07', 'p10'],
        },
        {
          num: '04',
          title: '监管框架',
          desc: '明确公益讲座零收费、学校推荐自愿、培训收费合规，并建立年度考核与退出机制。',
          tone: 'orange',
          downstream: ['p08', 'p09', 'p11'],
        },
      ],
    },
    interactive: {
      approveAllLabel: '一键全部授权',
      resetLabel: '重置推演',
      statusPrefix: '已确认审议事项：',
    },
  },

  // =========================================================================
  // P14 · 封底
  // =========================================================================
  {
    id: 'p14',
    index: 14,
    sectionTitle: '封底',
    kicker: 'THANKS  ·  汇报交流',
    title: '“禾苗智创”让每一次好奇，都有家门口的落点',
    subtitle: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
    footerNote: null,
    blocks: {
      kicker: 'THANKS  ·  汇报交流',
      lines: [
        '“禾苗之夏”让南湖新区的孩子暑假有地方去',
        '“禾苗智创”让每一次好奇，都有家门口的落点',
      ],
      cta: '请街道给予品牌授权与学校协调支持，码赛客以合规运营承接专业服务，\n共同把“禾苗智创”做成南湖新区青少年科创民生工作的标志性项目。',
    },
    interactive: {
      replayLabel: '返回封面 P01',
      replayTarget: 'p01',
    },
  },
]);

export const CHAPTER_MAP = deepFreeze(
  Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, chapter]))
);

export const CHAPTER_MOODS = deepFreeze({
  p01: { primary: [46, 230, 214], secondary: [255, 140, 66], accent: [20, 184, 166], intensity: 1.0, rising: false, label: '启幕 · 空间之光' },
  p02: { primary: [46, 230, 214], secondary: [16, 185, 129], accent: [255, 140, 66], intensity: 1.05, rising: false, label: '定位 · 三力汇聚' },
  p03: { primary: [46, 230, 214], secondary: [255, 140, 66], accent: [255, 176, 103], intensity: 1.1, rising: false, label: '时机 · 双轨交汇' },
  p04: { primary: [34, 211, 238], secondary: [46, 230, 214], accent: [255, 140, 66], intensity: 0.98, rising: false, label: '品牌 · 星群聚拢' },
  p05: { primary: [20, 184, 166], secondary: [56, 189, 248], accent: [255, 140, 66], intensity: 1.12, rising: false, label: '空间 · 建筑全息' },
  p06: { primary: [46, 230, 214], secondary: [94, 234, 212], accent: [255, 140, 66], intensity: 1.0, rising: false, label: '闭环 · 神经飞轮' },
  p07: { primary: [45, 212, 191], secondary: [129, 140, 248], accent: [255, 140, 66], intensity: 1.08, rising: false, label: '课程 · 思维跃迁' },
  p08: { primary: [255, 140, 66], secondary: [46, 230, 214], accent: [255, 176, 103], intensity: 1.06, rising: false, label: '竞赛 · 星阵领航' },
  p09: { primary: [13, 148, 136], secondary: [56, 189, 248], accent: [255, 140, 66], intensity: 0.95, rising: false, label: '运营 · 权责锚定' },
  p10: { primary: [46, 230, 214], secondary: [251, 191, 36], accent: [255, 140, 66], intensity: 1.04, rising: false, label: '成果 · 三联展柜' },
  p11: { primary: [255, 140, 66], secondary: [244, 63, 94], accent: [46, 230, 214], intensity: 0.94, rising: false, label: '风控 · 四道防线' },
  p12: { primary: [20, 184, 166], secondary: [255, 140, 66], accent: [46, 230, 214], intensity: 1.02, rising: false, label: '计划 · 年度推进' },
  p13: { primary: [46, 230, 214], secondary: [255, 176, 103], accent: [255, 140, 66], intensity: 1.08, rising: false, label: '审议 · 决策拍板' },
  p14: { primary: [46, 230, 214], secondary: [255, 140, 66], accent: [110, 231, 183], intensity: 1.25, rising: true, label: '收束 · 禾苗生长' },
});
