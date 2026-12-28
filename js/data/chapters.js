/**
 * chapters.js — V5.0.0 Canonical Single Source of Truth
 * High-scan `headline + shortSummary` schema, zero internal draft memos, zero speaker notes.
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
  makeChapter({
    id: 'p01',
    index: 1,
    sectionTitle: '封面',
    kicker: '禾苗之夏 · 阵地化升级',
    headline: '“禾苗智创”青少年AI成长中心',
    shortSummary: '让南湖新区的每一个孩子，在家门口接住AI时代',
    footerNote: null,
    blocks: {
      markLabel: '禾苗之夏 · 阵地化升级',
      contextLine: '南湖新区（东栅街道）',
      titleLines: ['“禾苗智创”', '青少年AI成长中心'],
      subtitleLines: ['让南湖新区的每一个孩子，', '在家门口接住AI时代'],
      operatorLabel: '运营：嘉兴码赛客科技培训有限公司',
      metaLine: '常态化 · 全学段 · 1000㎡ 空间',
      imgDark: './assets/cover_hero_dark.jpg',
      imgLight: './assets/cover_hero_blended.jpg',
      hotspots: [
        {
          id: 'exhibit',
          tag: '观展',
          title: 'AI体验展厅',
          area: 150,
          lineText: '观展 150㎡ · 机器人与AI艺术',
          xPct: 70,
          yPct: 68,
        },
        {
          id: 'learn',
          tag: '听课',
          title: '编程与AI教室（2A·2B）',
          area: 250,
          lineText: '听课 250㎡ · 2A·2B 分层教学',
          xPct: 16,
          yPct: 24,
        },
        {
          id: 'make',
          tag: '动手',
          title: '具身智能与创客工坊',
          area: 200,
          lineText: '动手 200㎡ · 具身智能与创客',
          xPct: 22,
          yPct: 62,
        },
        {
          id: 'share',
          tag: '共享',
          title: '公共交流与家长区',
          area: 150,
          lineText: '共享 150㎡ · 展示与亲子角',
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

  // =========================================================================
  // P02 · 01 项目定位
  // =========================================================================
  makeChapter({
    id: 'p02',
    index: 2,
    sectionTitle: '01 项目定位',
    kicker: '01 · 项目定位',
    headline: '不是新建“培训班”，而是 1000㎡ 社区AI实践阵地',
    shortSummary: null,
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
        { text: '补齐青少年AI素养“实践出口”。', key: null },
      ],
      pillars: [
        {
          id: 'nation',
          num: '01',
          label: '对国家',
          keyword: '补实践',
          summary: '2030普及，补社区动手一环。',
        },
        {
          id: 'street',
          num: '02',
          label: '对街道',
          keyword: '做实品牌',
          summary: '升级“禾苗之夏”，建常态阵地。',
        },
        {
          id: 'student',
          num: '03',
          label: '对学生',
          keyword: '通闭环',
          summary: '讲座、推荐、实训、竞赛贯通。',
        },
      ],
    },
  }),

  // =========================================================================
  // P03 · 01 项目定位：双重时间窗口
  // =========================================================================
  makeChapter({
    id: 'p03',
    index: 3,
    sectionTitle: '01 项目定位',
    kicker: '01 · 项目定位',
    headline: '为什么是现在：双重“窗口期”',
    shortSummary: '政策刚需叠加成果可见窗口，布局正当时。',
    footerNote: null,
    blocks: {
      policy: {
        badge: '国家课程要求',
        kpi: '2030',
        kpiLabel: 'AI教育基本普及',
        bullets: [
          { text: '2026.04《“人工智能+教育”行动计划》印发', anchor: '2026.04' },
          { text: '学校须开课，缺动手场景与出口', anchor: '2030', key: true },
        ],
      },
      signal: {
        badge: '浙江升学信号',
        kpi: '2026–2027',
        kpiLabel: '成果高可见度窗口',
        bullets: [
          { text: '浙江2028年全面停招特长生', anchor: '2028' },
          { text: '不做“升学捷径”，短期可见实效', anchor: '2026-2027', key: true },
        ],
      },
      anchors: [
        { key: '2026.04', label: '2026.04', x: 118, side: 'policy' },
        { key: '2026-2027', label: '2026–2027', x: 325, side: 'signal' },
        { key: '2028', label: '2028 停招', x: 560, side: 'signal' },
        { key: '2030', label: '2030 普及', x: 865, side: 'policy' },
      ],
    },
  }),

  // =========================================================================
  // P04 · 01 项目定位：品牌升级对比（Interaction #1）
  // =========================================================================
  makeChapter({
    id: 'p04',
    index: 4,
    sectionTitle: '01 项目定位',
    kicker: '01 · 项目定位',
    headline: '不是另起炉灶，而是“禾苗之夏”阵地升级',
    shortSummary: '统筹 11 社区公益体系，做实阵地与出口。',
    footerNote: null,
    blocks: {
      headers: ['维度', '禾苗之夏', '禾苗智创'],
      rows: [
        { dim: '周期', oldVal: '暑期集中', newVal: '全年常态' },
        { dim: '空间', oldVal: '短期活动', newVal: '1000㎡ 阵地' },
        { dim: '学段', oldVal: '普惠体验', newVal: '小初高进阶' },
        { dim: '出口', oldVal: '体验完成', newVal: '白名单 / 路演' },
        { dim: '品牌', oldVal: '公益底色', newVal: '阵地做实' },
      ],
    },
    interactive: {
      hintText: '向右拖动 · 连成全年阵地',
    },
  }),

  // =========================================================================
  // P05 · 02 空间与课程：1000㎡ 空间布局（Interaction #2）
  // =========================================================================
  makeChapter({
    id: 'p05',
    index: 5,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    headline: '1000㎡ 空间布局：六大功能区协同',
    shortSummary: '“沃土”（普惠）与“脱颖”（特长）双轨并行。',
    footerNote: null,
    blocks: {
      totalArea: 1000,
      zones: [
        {
          id: 0,
          numBadge: '①',
          watermark: '01 EXHIBIT',
          name: 'AI体验展厅',
          area: 150,
          pct: 15,
          summary: '机器人与AI艺术，零门槛开放。',
          stage: '全学段 · 沃土',
          tone: 'cyan',
        },
        {
          id: 1,
          numBadge: '②',
          watermark: '02 CLASSROOM',
          name: '编程与AI教室（2A·2B）',
          area: 250,
          pct: 25,
          summary: '双分层教室，承接编程与算法。',
          stage: '小初高 · 脱颖',
          tone: 'cyan',
        },
        {
          id: 2,
          numBadge: '③',
          watermark: '03 MAKER LAB',
          name: '具身智能与创客工坊',
          area: 200,
          pct: 20,
          summary: '机器人、3D打印与赛道原型制作。',
          stage: '小初 · 双轨',
          tone: 'cyan',
        },
        {
          id: 3,
          numBadge: '④',
          watermark: '04 INCUBATOR',
          name: '项目孵化与竞赛空间',
          area: 150,
          pct: 15,
          summary: '白名单备赛，孵化“AI+安全/应急”。',
          stage: '初高 · 脱颖',
          tone: 'amber',
        },
        {
          id: 4,
          numBadge: '⑤',
          watermark: '05 COMMONS',
          name: '公共交流与家长区',
          area: 150,
          pct: 15,
          summary: '作品展示墙与亲子社区科普角。',
          stage: '全龄 · 沃土',
          tone: 'cyan',
        },
        {
          id: 5,
          numBadge: '⑥',
          watermark: '06 STUDIO',
          name: '办公与教研区',
          area: 100,
          pct: 10,
          summary: '师资办公、课程研发与教研支撑。',
          stage: '运营支撑',
          tone: 'neutral',
        },
      ],
    },
    interactive: {
      ctaLabel: '点此展开 · 2.5D 立体空间',
      collapseLabel: '收起 · 恢复平面视图',
    },
  }),

  // =========================================================================
  // P06 · 02 空间与课程：运行闭环
  // =========================================================================
  makeChapter({
    id: 'p06',
    index: 6,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    headline: '运行闭环：讲座 — 推荐 — 培训 — 出口',
    shortSummary: '三方权责清晰，学校不增负，公益先行。',
    footerNote: null,
    blocks: {
      steps: [
        {
          num: '01',
          title: '公益进校',
          body: '《开学AI第一课》进校。',
          bottomLine: '免费不推销',
          tone: 'cyan',
        },
        {
          num: '02',
          title: '学校推荐',
          body: '依兴趣推荐，零选拔。',
          bottomLine: '自愿零门槛',
          tone: 'cyan',
        },
        {
          num: '03',
          title: '分层培训',
          body: '分学段编程与算法实训。',
          bottomLine: '项目中成长',
          tone: 'cyan',
        },
        {
          num: '04',
          title: '成果出口',
          body: 'Demo Day 接白名单。',
          bottomLine: '成效被看见',
          tone: 'amber',
        },
      ],
      roles: [
        { role: '街道', desc: '平台与公益监管', stepIds: [1, 4] },
        { role: '学校', desc: '自愿推荐不增负', stepIds: [1, 2] },
        { role: '码赛客', desc: '专业运营承接', stepIds: [1, 3, 4] },
      ],
    },
  }),

  // =========================================================================
  // P07 · 02 空间与课程：全学段课程体系（Interaction #3）
  // =========================================================================
  makeChapter({
    id: 'p07',
    index: 7,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    headline: '全学段课程体系：按成长规律分层进阶',
    shortSummary: '小学重感知、初中重思辨、高中重实战。',
    footerNote: null,
    blocks: {
      stages: [
        {
          id: 'primary',
          num: '01',
          stage: '小学段',
          verb: '看',
          subtitle: '启蒙与感知',
          courses: ['图形化编程', 'AI体验创作', '具身启蒙'],
          goalQuote: '“看见AI怎么被训练”',
          tone: 'cyan',
        },
        {
          id: 'middle',
          num: '02',
          stage: '初中段',
          verb: '懂',
          subtitle: '理解与思辨',
          courses: ['Python×AI', 'AIGC批判', 'AI伦理'],
          goalQuote: '“理解AI的边界”',
          tone: 'cyan',
        },
        {
          id: 'high',
          num: '03',
          stage: '高中段',
          verb: '做',
          subtitle: '实战与孵化',
          courses: ['数据与算法', '白名单孵化'],
          topicPool: {
            title: 'AI+安全/应急选题',
            items: [
              '传感器预警',
              '安全科普生成',
              '社区安全方案（对接第 22 项）',
            ],
          },
          goalQuote: '“用AI解决真实问题”',
          tone: 'amber',
        },
      ],
    },
    interactive: {
      ctaLabel: '点此体验 · AI 课堂微实验',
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
  }),

  // =========================================================================
  // P08 · 02 空间与课程：白名单竞赛定位
  // =========================================================================
  makeChapter({
    id: 'p08',
    index: 8,
    sectionTitle: '02 空间与课程',
    kicker: '02 · 空间与课程',
    headline: '白名单竞赛：不是“保奖”，是有方向练习',
    shortSummary: null,
    footerNote: {
      label: '对外承诺：',
      body: '我们不承诺奖牌，我们承诺的是——每一个参加项目的孩子，都有一段可以被看见的AI实践经历。',
      tone: 'amber',
    },
    blocks: {
      count: '47',
      unit: '项',
      baselineLabel: '2025—2028学年\n白名单',
      flagships: [
        { tag: '主', name: '全国青少年人工智能创新挑战赛' },
        { tag: '主', name: '世界机器人大会青少年设计与信息素养大赛' },
      ],
      extension: {
        tag: '延',
        name: '全国青少年安全与应急科普创新大赛',
        note: '第 22 项 · AI+安全/应急',
      },
      policyLine: '竞赛结果不得作为招生入学依据',
      principlesTitle: '三大定位',
      principles: [
        { num: '01', label: '以赛促学', desc: '真赛题倒逼，拒刷题。' },
        { num: '02', label: '以赛验学', desc: '路演对标赛程验成效。' },
        { num: '03', label: '以赛聚人', desc: '参赛经历做实品牌。' },
      ],
      redlineWarnings: [
        '严禁“保奖”',
        '严禁“升学加分/特长生捷径”',
        '拒绝“刷题式备赛”',
        '竞赛结果不得作为招生入学依据',
      ],
    },
  }),

  // =========================================================================
  // P09 · 03 运营与合规：委托运营权责与底线
  // =========================================================================
  makeChapter({
    id: 'p09',
    index: 9,
    sectionTitle: '03 运营与合规',
    kicker: '03 · 运营与合规',
    headline: '委托运营：街道定方向，专业机构做服务',
    shortSummary: '街道保留品牌、公益监管与场地主导权。',
    footerNote: null,
    blocks: {
      headers: ['事项', '街道主导', '码赛客执行'],
      duties: [
        { topic: '品牌', street: '品牌所有权归街道', company: '规范使用委托品牌' },
        { topic: '讲座', street: '协调学校定场次', company: '讲师组织与执行' },
        { topic: '推荐', street: '建校社推荐机制', company: '课程说明与接收' },
        { topic: '培训', street: '监管方向与公益', company: '分层教研与教学' },
        { topic: '竞赛', street: '官方背书与发布', company: '备赛与项目孵化' },
        { topic: '场地', street: '提供 1000㎡ 空间', company: '日常运营与安保' },
      ],
      guardrailsTitle: '合规底线（入协议）',
      guardrails: [
        { num: '01', title: '资质合规', text: '持科技类资质，严禁学科内容', dutyIndices: [3, 5] },
        { num: '02', title: '讲座纯益', text: '公益讲座全免费，不挂钩报名', dutyIndices: [1, 3] },
        { num: '03', title: '自愿推荐', text: '学校推荐全自愿，不绑升学', dutyIndices: [2, 4] },
        { num: '04', title: '收费红线', text: '培训收费（如有）须符合非学科监管要求，公益普惠课程不低于约定占比', dutyIndices: [0, 3] },
      ],
    },
  }),

  // =========================================================================
  // P10 · 04 成效与风控：三个可交付成果
  // =========================================================================
  makeChapter({
    id: 'p10',
    index: 10,
    sectionTitle: '04 成效与风控',
    kicker: '04 · 成效与风控',
    headline: '街道得到什么：三个可交付的成果',
    shortSummary: '成果可沉淀、可展示、可直观感知。',
    footerNote: null,
    blocks: {
      outcomes: [
        {
          num: '01',
          title: '可持续的科创品牌',
          how: '每学期办 Demo Day 沉淀作品。',
          value: '“禾苗之夏”转向常态阵地。',
          tone: 'cyan',
        },
        {
          num: '02',
          title: '校社协同固定通道',
          how: '“讲座进校+推荐”常态协作。',
          value: '告别零散对接，学校不增负。',
          tone: 'cyan',
        },
        {
          num: '03',
          title: '窗口期可见成果集',
          how: '紧抓 2026–2027 窗口育作品。',
          value: '形成鲜明社区科创辨识度。',
          tone: 'amber',
        },
      ],
    },
  }),

  // =========================================================================
  // P11 · 04 成效与风控：风险与边界
  // =========================================================================
  makeChapter({
    id: 'p11',
    index: 11,
    sectionTitle: '04 成效与风控',
    kicker: '04 · 成效与风控',
    headline: '风险与边界：前置防控的四道底线',
    shortSummary: '前置明确边界，公益不跑偏、运行零隐患。',
    footerNote: null,
    blocks: {
      risks: [
        {
          id: 0,
          risk: '风险一 · 竞赛误解为升学',
          defenseKeyword: '严禁“保奖/加分”',
          fix: '定位素养展示，严禁“保奖”“加分”。',
        },
        {
          id: 1,
          risk: '风险二 · 讲座变相引流',
          defenseKeyword: '物理分离零转化',
          fix: '不设报名点与联系方式，学校唯一入口。',
        },
        {
          id: 2,
          risk: '风险三 · 资质质量滑坡',
          defenseKeyword: '年度考核可退出',
          fix: '五维年度考核，不达标可终止委托。',
          metrics: ['公益讲座场次', '学校覆盖率', '课程完成率', '家长满意度', '竞赛参与度（非获奖数）'],
        },
        {
          id: 3,
          risk: '风险四 · 空间低龄隐患',
          defenseKeyword: '1F–3F 硬隔离',
          fix: '1000㎡ 配安保，12岁以下禁设4层以上/地下室。',
          hasFloorDiagram: true,
        },
      ],
    },
  }),

  // =========================================================================
  // P12 · 05 落地计划：年度推进时间表
  // =========================================================================
  makeChapter({
    id: 'p12',
    index: 12,
    sectionTitle: '05 落地计划',
    kicker: '05 · 落地计划',
    headline: '时间表：先做“轻”的，再做“重”的',
    shortSummary: '五阶段推进，先通最小闭环再扩规模。',
    footerNote: null,
    blocks: {
      phases: [
        { id: 0, num: '01', time: 'M1–M2', name: '启动期', startMonth: 1, endMonth: 2, tone: 'cyan', action: '校社对接核资质', output: '意向与排期' },
        { id: 1, num: '02', time: 'M3–M5', name: '触达期', startMonth: 3, endMonth: 5, tone: 'cyan', action: '公益讲座进学校', output: '场次与人次' },
        { id: 2, num: '03', time: 'M4–M6', name: '推荐期', startMonth: 4, endMonth: 6, tone: 'cyan', action: '学校推荐首开班', output: '名单与开课' },
        { id: 3, num: '04', time: 'M6–M8', name: '展示期', startMonth: 6, endMonth: 8, tone: 'cyan', action: '首期路演展示', output: '作品与传播' },
        { id: 4, num: '05', time: 'M8–M12', name: '竞赛期', startMonth: 8, endMonth: 12, tone: 'amber', action: '白名单项目备赛', output: '参赛与迭代' },
      ],
    },
  }),

  // =========================================================================
  // P13 · 06 审议事项：四项决策事项
  // =========================================================================
  makeChapter({
    id: 'p13',
    index: 13,
    sectionTitle: '06 审议事项',
    kicker: '06 · 审议事项',
    headline: '提请街道审议的四项决策事项',
    shortSummary: '明确四项授权后，即启动校社对接。',
    footerNote: null,
    blocks: {
      decisions: [
        {
          num: '01',
          title: '品牌授权',
          desc: '同意“禾苗智创”为常态阵地品牌，街道持有所有权。',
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
          desc: '协调辖区中小学，建公益讲座与推荐对接机制。',
        },
        {
          num: '04',
          title: '监管框架',
          desc: '明确讲座免费、推荐自愿、收费合规及考核退出。',
        },
      ],
    },
  }),

  // =========================================================================
  // P14 · 封底
  // =========================================================================
  makeChapter({
    id: 'p14',
    index: 14,
    sectionTitle: '汇报交流',
    kicker: '汇报完毕 · 敬请指导',
    headline: '“禾苗智创”让每一次好奇，都有家门口的落点',
    shortSummary: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
    footerNote: null,
    blocks: {
      kicker: '汇报完毕 · 敬请指导',
      line1: '“禾苗之夏”让南湖新区的孩子暑假有地方去',
      line2Prefix: '“禾苗智创”让每一次好奇，都有',
      line2Accent: '家门口的落点',
      cta: '请街道给予品牌授权与学校协调支持，码赛客以合规运营承接服务，共同把“禾苗智创”做成南湖新区科创民生标杆。',
      credits: [
        { label: '汇报提交', value: '南湖新区（东栅街道）' },
        { label: '委托运营', value: '嘉兴码赛客科技培训有限公司' },
      ],
      returnLabel: '返回封面 ↺',
    },
  }),
]);

export const CHAPTER_MAP = deepFreeze(
  Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, chapter]))
);
