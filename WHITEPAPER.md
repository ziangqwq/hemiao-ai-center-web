# 《“禾苗智创”青少年AI成长中心》交互式数字展厅 · 项目白皮书

> **文档元信息**
> - **项目名称**：`hemiao-ai-center-web`（“禾苗智创”青少年AI成长中心交互式 HTML5 数字展厅）
> - **当前版本**：`v4.1.0`
> - **发布状态**：已上线（GitHub Pages 静态托管）
> - **最后更新**：`2026-12-28`
> - **代码仓库**：https://github.com/ziangqwq/hemiao-ai-center-web
> - **在线访问**：https://ziangqwq.github.io/hemiao-ai-center-web/
> - **开源协议**：MIT License（详见 [LICENSE](./LICENSE)）
> - **服务对象**：南湖新区（东栅街道）｜ **委托运营管理**：嘉兴码赛客科技培训有限公司

> [!IMPORTANT]
> **强制同步维护契约**：本白皮书是本项目的唯一完整技术与内容基线文档。**后续每一次对项目的修改**（包括但不限于版本升级、文案调整、视觉令牌变更、动效或交互重构、文件增删、部署方式变化、巡检结论更新），**必须同步修订本白皮书对应章节及第 1 章版本变更日志**，禁止代码与白皮书出现版本或事实漂移。

---

## 目录

1. [版本演进与变更日志（Version History）](#1-版本演进与变更日志version-history)
2. [项目定位、业务背景与 14 幕内容总纲](#2-项目定位业务背景与-14-幕内容总纲)
3. [视觉设计系统与双主题规范](#3-视觉设计系统与双主题规范)
4. [前端技术架构与交互引擎规格](#4-前端技术架构与交互引擎规格)
5. [仓库目录结构与文件清单](#5-仓库目录结构与文件清单)
6. [质量保障、自动化巡检与多视口验收基线](#6-质量保障自动化巡检与多视口验收基线)
7. [本地开发、内容维护与 GitHub Pages 部署指南](#7-本地开发内容维护与-github-pages-部署指南)

---

## 1. 版本演进与变更日志（Version History）

| 版本 | 日期 | 阶段定位 | 核心变更与里程碑 |
| :--- | :--- | :--- | :--- |
| **`v1.0.0`** | `2026-12-28` | 架构规划基线 | 解析 14 页定稿 PPTX 与原始文稿，确立零外部 CDN、双模式展示、暖白青橙编辑风基线与 14 页交互蓝图（设计阶段，未发布独立代码）。 |
| **`v2.0.0`** | `2026-12-28` | Teamwork 初版落地与复盘 | 完成固定 `1920×1080` 等比缩放舞台 + 移动端 `scroll` 双引擎实现并通过 88 项自动化测试；复盘问题为 16:9 黑边感强、视觉偏静态。 |
| **`v3.0.0`** | `2026-12-28` | 全出血光场重构与首次发布 | 去除黑边升级为 `100vw × 100dvh` 舞台并上线 GitHub Pages；复盘与实地诊断发现“AI 科幻粒子/霓虹边框/毛玻璃堆砌”审美问题、`animateOdometers` 截屏中间假数、`mobile_p01` 顶栏/图钉裁切及 `mobile_p07` 超长章节空白黑屏缺陷。 |
| **`v4.0.0`** | `2026-12-28` | Apple Keynote Obsidian 极简建筑感重构 | 1. 彻底“去 AI 味”，删除 `js/core/fx-engine.js`；2. 双主题 23 语义令牌（默认 `dark` `#080A0D` / 备选 `light` `#F3F8F9`）；3. 对齐 6 组 PPTX v3 事实与措辞；4. 修复移动端 Topbar、`mobile_p07` 空白黑屏与 Modal `inert` 锁定；静息态 `rAF = 0`。 |
| **`v4.1.0`** | `2026-12-28` | **「Living Motion」动效与视觉指引升级（当前版本）** | 1. **新增零依赖动效导演引擎**：落盘 `js/core/motion.js` 与 `css/motion.css`（及分幕样式 `css/motion-a/b/c.css`），建立 8 种标准动效原语（`rise/draw/flow/grow/morph/cascade/focus/settle`）与四拍入场节奏；<br>2. **14 / 14 幕全自动演播循环**：将原需点击浏览的 ~22 处内容全部升级为 `AutoCycle` 自动演播并循环（悬停/点击/拖动/聚焦立即接管，静置 **8s** 自动恢复），仅保留 6 处高价值手动操作；<br>3. **L1/L2/L3 三级视觉指引**：常驻青点徽记 + 首次进入幽灵手势示范（`sessionStorage` 去重，滚轮不误关）+ 10s 空闲呼吸提醒；<br>4. **3 项体验精修**：P06 删除 `▶ 推演闭环` 按钮升级真闭环回流弧；P08 政策红线取消折叠常驻显示；P10 手风琴改为底部固定高度 `AutoCycle` 详情带（零版面跳动）；P07 三张卡片内嵌纯 CSS/SVG 自动运行迷你演示；<br>5. **路演控制增强**：新增 `P` 键 / Whisper Bar `⏸/▶` 一键冻结与恢复全站动效、顶部 `1px` 进度线 6 篇章刻度点、跨篇章 `chapter-curtain` 过场幕布、`?motion=full|calm|off` 参数及 `visibilitychange` 后台暂停；全站零 `rAF` / 零 `setInterval` 循环。 |

### 未来版本记录模板

后续每次变更请在本表新增一行，并在下方追加条目：

- `vX.Y.Z`（`YYYY-MM-DD`）：简要说明变更动机、涉及文件、新增/调整交互、白皮书同步章节及复测结果。

---

## 2. 项目定位、业务背景与 14 幕内容总纲

### 2.1 项目基本面

- **项目名称**：“禾苗智创”青少年AI成长中心
- **属地与汇报对象**：南湖新区（东栅街道）
- **委托运营管理方**：嘉兴码赛客科技培训有限公司
- **载体规模与定位**：在街道既有“禾苗之夏”品牌（统筹 11 个社区）基础上，呼应教育部等五部门 2026 年 4 月《“人工智能+教育”行动计划》，建设一个**常态化、全学段、`1000㎡` 实体空间**的青少年 AI 素养培育载体。
- **核心标语**：“让南湖新区的每一个孩子，在家门口接住AI时代”

### 2.2 P01–P14 逐幕内容索引（已 100% 对齐升级版 PPTX v3 对外口径）

| 编号 | 所属章节 | 页面标题 | 关键数据 / 结构要点 |
| :--- | :--- | :--- | :--- |
| **P01** | 封面 | “禾苗智创”青少年AI成长中心 | 禾苗之夏 · 阵地化升级；教育部“人工智能+教育”行动计划；委托运营管理：嘉兴码赛客科技培训有限公司；4 大空间锚点（观展 `150㎡` / 听课 `250㎡` / 动手 `200㎡` / 共享 `150㎡`）。 |
| **P02** | 01 项目定位 | 不是新建“培训班”，而是 1000㎡ 社区AI实践阵地 | 国家要求（2030 年前 AI 教育基本普及）+ 街道品牌（做实“禾苗之夏”）+ 学校需求（打通成长闭环）汇聚 `1000㎡` 实体空间。 |
| **P03** | 01 项目定位 | 为什么是现在：一个明确的“窗口期” | 国家课程要求（`2026.04` 五部门发文 → `2030` 基本普及）；浙江升学信号（收紧特长生比例、`2028` 全面停止招收，`2026–2027` 为成果可见度最后两年；**坚持不做“升学捷径”**）。 |
| **P04** | 01 项目定位 | 不是另起炉灶，而是“禾苗之夏”的品牌升级 | 东栅街道统筹 `11` 个社区跑通公益服务体系；5 维对比升级（时间周期 / 空间形态 / 覆盖学段 / 成果出口 / 品牌关系）。 |
| **P05** | 02 空间与课程 | 1000㎡ 空间布局：观展 · 听课 · 动手三层动线 | 借鉴重庆两江新区礼嘉街道模式，“沃土计划”（普惠科普）与“脱颖计划”（特长培养）双轨并行。6 大功能区合计 `1000㎡`：① AI体验展厅 `150㎡`（人形机器人互动、AI 生成艺术墙、语音/图像识别体验）、② **编程与AI教室（2A·2B）** `250㎡`、③ 具身智能与创客工坊 `200㎡`、④ 项目孵化与竞赛空间 `150㎡`、⑤ 公共交流与家长区 `150㎡`、⑥ 办公与教研区 `100㎡`。逻辑 2 为 **`教室与工坊按学段分层`**。 |
| **P06** | 02 空间与课程 | 运行闭环：讲座 — 推荐 — 培训 — 出口 | `01` 公益讲座进校（参照 CCF“星火计划”《开学AI第一课》，完全免费不推销）→ `02` 学校推荐机制（非强制、不设选拔考试）→ `03` 分层项目培训 → `04` 成果展示出口（每学期 Demo Day + 白名单竞赛）。三方角色：街道（平台提供与公益监管）、学校（推荐主体不增负担）、码赛客（专业服务承接）。 |
| **P07** | 02 空间与课程 | 全学段课程体系：按成长规律分层进阶 | **小学段**（图形化编程 / AI体验创作 / 具身智能启蒙，“看见AI怎么被训练”）；**初中段**（Python×AI入门 / AIGC工具批判性使用 / AI伦理工作坊，“理解AI的边界”）；**高中段**（数据处理与算法实践 / 白名单竞赛项目化孵化 + **可选跨学科选题池 · AI + 安全/应急**：传感器简易预警装置、AI 安全科普内容生成、社区安全数据方案（对接第 22 项），“用AI解决真实问题”）。 |
| **P08** | 02 空间与课程 | 白名单竞赛：不是“保奖”，是有方向的练习 | 2025—2028 学年教育部白名单 `47` 项；2 项主对接赛项：`全国青少年人工智能创新挑战赛（全学段）`、**`世界机器人大会青少年机器人设计与信息素养大赛`**；延伸赛项 **`[延] 全国青少年安全与应急科普创新大赛`**（白名单自然科学素养类第 22 项 · “AI+安全/应急”跨学科出口）；政策明确竞赛结果不得作为招生入学依据（**常驻展示，不可折叠隐藏**）；三大定位：以赛促学、以赛验学、以赛聚人。 |
| **P09** | 03 运营与合规 | 委托运营：街道定方向，专业机构做服务 | 6 项权责矩阵（品牌 / 公益讲座 / 学校推荐 / 项目培训 / 竞赛出口 / 实体场地）；4 条写入委托协议的合规底线，底线 4 精确为：**`培训收费（如有）须符合非学科监管要求，公益普惠课程不低于约定占比`**。 |
| **P10** | 04 成效与风控 | 街道得到什么：三个可交付的成果 | `01` 可持续的社区科创品牌（Demo Day 沉淀民生可视化素材）、`02` 校社协同的固定通道（常态协作）、`03` 窗口期可见的科创成果集（`2026–2027` 培育辨识度）。 |
| **P11** | 04 成效与风控 | 风险与边界：前置防控的四道底线 | 风险一（升学承诺误解）、风险二（讲座变味引流）、风险三：**`协议实行年度考核（公益讲座场次、学校覆盖率、课程完成率、家长满意度、竞赛参与度（非获奖数）），连续不达标可终止委托。`**、风险四（空间安全：消防/监控/安保/保险齐全，**12 周岁以下培训区不设 4 层及以上或地下室**）。 |
| **P12** | 05 落地计划 | 时间表：先做“轻”的，再做“重”的 | 5 阶段重叠推进：启动期（第 1–2 月）、触达期（第 3–5 月）、推荐期（第 4–6 月）、展示期（第 6–8 月）、竞赛期（第 8–12 月）。原则：公益讲座先行，培训随后；首期先跑通最小闭环。 |
| **P13** | 06 审议事项 | 提请街道审议的四项决策事项 | `01` 品牌授权、`02` 委托运营（**协议生效前置条件锁定**）、`03` 学校协调、`04` 监管框架。 |
| **P14** | 汇报交流 | 封底结语 | 顶部导标 **`汇报完毕 · 敬请指导`**；结语：“禾苗之夏”让南湖新区的孩子暑假有地方去；“禾苗智创”让每一次好奇，都有家门口的落点。正式双栏落款：`汇报提交：南湖新区（东栅街道）` / `委托运营：嘉兴码赛客科技培训有限公司`。 |

### 2.3 对外口径红线清单（严禁在迭代中违背）

1. **竞赛承诺逐字锁定（P08）**：`我们不承诺奖牌，我们承诺的是——每一个参加项目的孩子，都有一段可以被看见的AI实践经历。`
2. **协议前置条件逐字锁定（P13 第 2 条）**：`同意委托嘉兴码赛客科技培训有限公司运营，以取得科技类培训资质并进入南湖区白名单为协议生效前置条件。`
3. **政策底线**：不出现“保奖”“升学加分”“特长生捷径”等误导性承诺；不增加面向内部使用的辅助讲稿浮层；**严禁在公开仓库及文档中写入任何未经对外定稿的内部核查备忘信息**。

---

## 3. 视觉设计系统与双主题规范

全部视觉令牌集中定义于 [css/tokens.css](./css/tokens.css)，通过 `html[data-theme="dark" | "light"]` 实现一键零闪烁切换。

### 3.1 V4.0.0 完整 23 语义令牌双主题表

| 序号 | 语义令牌 | `dark`（Apple Keynote Obsidian · 默认） | `light`（青白瓷宣昼 · 1:1 PPTX v3） | 用途与对比度 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `--bg-canvas` | `#080A0D` | `#F3F8F9` | 全局主画布纯净底色 |
| 2 | `--bg-radial` | `radial-gradient(..., rgba(14,107,119,0.14), transparent 70%)` | `radial-gradient(..., rgba(14,107,119,0.06), transparent 70%)` | 顶部极微弱静态舞台天光（零 rAF） |
| 3 | `--surface-elevated` | `#101419` | `#FFFFFF` | 抬升内容面 / 蓝图底座 / 表格 / 抽屉 |
| 4 | `--surface-receded` | `#0C0F13` | `#EBF1F2` | 退后对比区（P04 旧态 / P12 偶行） |
| 5 | `--surface-anchor` | `#0B4650` | `#0B4650` | 深墨青结构锚点（内部显式使用 `#F5F7F8` / `#FFFFFF` 文字） |
| 6 | `--surface-hud` | `rgba(16, 20, 25, 0.84)`（fallback `#101419`） | `rgba(255, 255, 255, 0.90)`（fallback `#FFFFFF`） | Whisper Bar / Topbar（先实色降级后渐进模糊） |
| 7 | `--ink-primary` | `#F5F7F8` | `#112226` | 主标题 / 核心正文（dark **18.6:1** / light **15.3:1**） |
| 8 | `--ink-secondary` | `#B8C5CA` | `#374C50` | 常规正文 / 要点（dark **10.9:1** / light **8.48:1**） |
| 9 | `--ink-muted` | `#84949A` | `#4E6266` | 注释 / 图例 / 表头（dark **5.88:1** / light **≥5.63:1**） |
| 10 | `--ink-faint` | `#5B6B71` | `#7A8D91` | 纯装饰刻度 / 禁用态占位 |
| 11 | `--accent-cyan` | `#3BB8C3` | `#0E6B77` | 矿石青主交互 / 图标 / 主轨迹 |
| 12 | `--accent-cyan-text` | `#62D0DA` | `#0E6B77` | 小号青色标签 / 指标（dark **10.9:1** / light **≥5.4:1**） |
| 13 | `--accent-cyan-soft` | `rgba(59, 184, 195, 0.11)` | `#E6F2F4` | 青色柔雾底 |
| 14 | `--accent-amber` | `#E59445` | `#D97724` | 暖铜琥珀大图形 / 轨道 |
| 15 | `--accent-amber-text` | `#F0A960` | `#B45309` | 小号琥珀文字（dark **9.8:1** / light **≥4.51:1**） |
| 16 | `--accent-amber-soft` | `rgba(229, 148, 69, 0.12)` | `#FDF1E4` | 暖琥珀柔底（承诺口径 / 选题池 / 窗口高亮） |
| 17 | `--alert-red` | `#E06363` | `#B83B3B` | **独立朱砂警示红（仅 P09/P11，Hue 0°）** |
| 18 | `--alert-soft` | `rgba(224, 99, 99, 0.09)` | `#FBF0F0` | 浅警示底（仅 P09/P11） |
| 19 | `--line-hairline` | `rgba(245, 247, 248, 0.09)` | `#D5E2E5` | `1px` 建筑级发丝分隔线 |
| 20 | `--line-cyan` | `rgba(98, 208, 218, 0.28)` | `#9CC7CE` | 青色激活态发丝框线 |
| 21 | `--line-amber` | `rgba(240, 169, 96, 0.30)` | `#F2CFA9` | 琥珀态发丝框线 |
| 22 | `--line-alert` | `rgba(224, 99, 99, 0.28)` | `#E8C4C4` | 警示态发丝框线（仅 P09/P11） |
| 23 | `--focus-ring` | `0 0 0 2px #080A0D, 0 0 0 4px #62D0DA` | `0 0 0 2px #F3F8F9, 0 0 0 4px #0E6B77` | `:focus-visible` 高对比双环焦点指示器 |

### 3.2 跨平台零 CDN 字体栈、`㎡` 分离与编辑级动效参数

- **字体栈**（严禁外部字体请求、严禁 `SimSun`、严禁 `monospace` 数字）：
  - `--font-sans`: `"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
  - `--font-serif`: `"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", Georgia, serif`
  - `--font-num`: `"DIN Alternate", "PingFang SC", "Noto Sans SC", system-ui, sans-serif`（配合 `tabular-nums`）
- **`㎡` 分离渲染铁律**：全站面积数字拆分为双 `<span>`（`--font-num` 数字 + `--font-sans` `㎡` 单位微间距 `0.12em`），杜绝基线跳变。
- **CJK 排印纪律**：中文严格 `letter-spacing: 0`，禁止 `uppercase`，标题 `text-wrap: balance`，长文 `text-wrap: pretty`。
- **动效令牌与「Living Motion」原语**（`css/tokens.css` + `css/motion.css`，仅允许 `transform` / `opacity` / SVG `stroke-dashoffset` 纯 GPU 合成属性，零 `rAF` 循环、零全屏 `filter: blur()` 转场）：
  - 基础转场：`460ms cubic-bezier(0.16, 1, 0.3, 1)` 进场 / `280ms cubic-bezier(0.4, 0, 1, 1)` 退场 / `160ms` 微交互
  - 编排参数：`--m-dur-enter: 720ms`、`--m-dur-draw: 1400ms`、`--m-dur-cycle: 3600ms`、`--m-dur-loop-slow: 14s`、`--m-stagger: 70ms`、`--m-ease-settle: cubic-bezier(0.34, 1.56, 0.64, 1)`
  - 8 种标准原语：`rise`（遮罩升起）、`draw`（`pathLength="1"` 线条描绘）、`flow`（WAAPI 沿路径流动）、`grow`（基线 `scaleX/Y` 生长）、`morph`（暑期弧 → 全年环演化）、`cascade`（网格/距离波纹点亮）、`focus`（焦点轮转）、`settle`（4% 落定回弹）
  - 四拍入场节奏：标题升起（0–400ms）→ 主图形描绘/生长（250–1000ms）→ 数据与正文错峰（600–1400ms）→ 进入 `AutoCycle` 与慢循环（1400ms+）
  - L1/L2/L3 三级视觉指引：L1 常驻青点 `.m-aff-dot`、L2 首次进入线稿幽灵手势（`sessionStorage` 键 `hm-guide:*` 去重，滚轮不误关，移动端芯片 `max-width: calc(100vw - 32px)` 防溢出）、L3 停留 10s 后外圈呼吸提醒 2 次
  - 减弱动效 / 打印 / `?motion=off`：全部停止动画并直出完整最终画面，同时锁显 `Whisper Bar`。

---

## 4. 前端技术架构与交互引擎规格

### 4.1 零依赖模块依赖图（V4.1.0）

V4.1.0 在 V4.0.0 纯净内核之上新增独立的动效导演模块 `js/core/motion.js` 与 `css/motion*.css`（严格零外部依赖、零 `rAF` 循环）：

```mermaid
flowchart TD
    HTML["index.html<br/>(语义主壳 + 1px 进度线 + Whisper/Topbar + ⏸/▶ + 抽屉)"] --> APP["js/app.js<br/>(URL 解析与 14 幕挂载编排)"]
    APP --> DATA["js/data/chapters.js<br/>(deepFreeze 唯一真源 + 6 篇章分组)"]
    APP --> STORE["js/core/store.js<br/>(19 组 / 31 键响应式 AppStore)"]
    APP --> NAV["js/core/navigation.js<br/>(deck/scroll 双引擎 + 6 篇章刻度 + ScrollSpy + inert 管理)"]
    APP --> MOT["js/core/motion.js<br/>(Motion Director + AutoCycle + Guide + 章节过场 + P 暂停)"]
    APP --> SA["js/scenes/scenes-a.js + motion-a.css<br/>(P01–P05)"]
    APP --> SB["js/scenes/scenes-b.js + motion-b.css<br/>(P06–P09)"]
    APP --> SC["js/scenes/scenes-c.js + motion-c.css<br/>(P10–P14)"]
    NAV --> DATA
    MOT --> DATA
    SA --> STORE
    SB --> STORE
    SC --> STORE
```

### 4.2 双引擎视图、动效调度与微信 WebView 兼容机制

- **URL 与模式同步**：读取 `?mode=deck|scroll`（缺省 `≤ 860px` 取 `scroll`，否则 `deck`）、`?theme=dark|light`（缺省 `dark`）、**`?motion=full|calm|off`**（缺省 `full`；`calm` 仅保留入场不循环；`off` 静态最终帧）与 `#p01`–`#p14`，实时同步 `history.replaceState` 与 `meta[name="theme-color"]`（`#080A0D` / `#F3F8F9`）。
- **场景隔离与 `AutoCycle`**：仅当前幕（`deck`）或视口可见幕（`scroll`）持有 `[data-play]` / `[data-loop]`，其余幕动画数严格为 **`0`**；支持 `stepDelay(idx)` 动态单步时长（如 P04 满环驻留 6s、P12 M12 驻留 3s）。用户悬停、点击、拖动、聚焦立即切换至 `manual` 暂停，静置 **`8s`** 后平滑恢复自动播放。
- **路演暂停与跨章节过场**：按 **`P`** 键或点击 Whisper Bar `⏸/▶` 按钮可全局冻结/恢复全站动效；`visibilitychange` 切到后台自动暂停；`deck` 模式跨越编号篇章时插入轻盈 `chapter-curtain` 过场幕布；顶部 `1px` 进度线标注 `6` 枚篇章刻度点。
- **`deck` 模式**：`100vh / 100svh / 100dvh` 渐进视口，`visibility + opacity + translate3d` 切换（严禁 `display: none`），顶部 `1px` `.progress-hairline` 使用纯 **`scaleX(...)`**；`Whisper Bar` 在 `3000ms` 无交互后淡至 `opacity: 0.40`，在 `:hover`、`:focus-within`、`html[data-drawer="open"]` 与 `prefers-reduced-motion` 下强制满显 `1`。
- **`scroll` 模式防黑屏保障**：
  1. `revealObserver` 采用 `{ threshold: 0.01, rootMargin: '0px 0px -4% 0px' }` 单向揭示；
  2. 初始化与 `#pXX` 锚点直达时立即揭示目标幕及其前后相邻幕；
  3. 挂载 **`300ms` 安全兜底定时器**与被动 `scroll` 复查，确保超长幕永不卡在 `opacity: 0`；
  4. `spyObserver` 采用 `{ rootMargin: '-40% 0px -40% 0px', threshold: 0 }` 视口中带检测，稳定同步吸顶页码。
- **移动 `scroll-topbar`**：严格 `3` 枚 `44×44px` 纯线性图标按钮（昼夜 / 模式 / 目录），`gap: 8px`，`390px` 屏幕右缘仍留 `12px` 充裕边距。
- **统一弹窗 `inert` 管理**：打开 `#chapter-drawer`（6 篇章双栏目录）或 `#p07-lab-dialog`（按需挂载微实验 Sheet）时，同步对 `#exhibition-stage`、`.whisper-bar` 及 `.scroll-topbar` 施加 `inert`，内置 `Tab` / `Shift+Tab` 焦点环回、`Esc` 关闭及焦点精确归还。

### 4.3 `AppStore` 状态字段字典（19 组 / 31 键，[js/core/store.js](./js/core/store.js)）

*(注：V4.1.0 新增 `motionMode`、`motionPaused`，移除已常驻显示的 `p08ShowRedline`，并将 `p10Expanded` 替换为 `p10Focus`；指引去重状态 `hm-guide:*` 独立持久化于 `sessionStorage`。)*

| 组别 | 状态键 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| 1–3b | `mode`, `theme`, `activeChapter`, `direction`, `drawerOpen`, `reducedMotion`, `motionMode`, `motionPaused` | `'deck'`, `'dark'`, `'p01'`, `1`, `false`, OS, `'full'`, `false` | 全局视图、主题、章节、无障碍及动效播放控制状态 |
| 4 | `p01Hotspot` | `'exhibit'` | P01 封面坐标准星自动巡游/手动选中项 |
| 5 | `p02Focus` | `'all'` | P02 光学透镜聚焦 |
| 6 | `p03Anchor` | `'overview'` | P03 基轴年份标尺锚点 |
| 7 | `p04Progress` | `0` | P04 11 社区星环演化进度（`0`–`100`） |
| 8 | `p05Zone`, `p05Layer`, `p05Track`, `p05Exploded` | `0`, `'all'`, `'both'`, `false` | P05 空间分区、动线、双轨与立体拆解 |
| 9 | `p06Role`, `p06ActiveStep` | `'all'`, `0` | P06 角色反选与自动闭环推演步 |
| 10–12 | `p07ActiveLab`, `p07PrimaryPattern`, `p07PrimarySteps`, `p07PrimaryWeights`, `p07MiddlePrompt`, `p07HighScenario` | `null`, 禾苗, `0`, `[0.35×3]`, `0`, `0` | P07 无障碍微实验抽屉及三座实验状态 |
| 13 | `p08Principle` | `0` | P08 三大定位自动轮播索引（政策红线已改为常驻显示） |
| 14 | `p09Role`, `p09Guardrail` | `'all'`, `-1` | P09 视角轮巡与朱砂底线落锁联动 |
| 15 | `p10Focus` | `0` | P10 固定高度详情带聚焦索引 |
| 16 | `p11ShowProbe`, `p11RowProbe` | `false`, `[false×4]` | P11 防线 ⇄ 追问全局开关与单行波动翻面态 |
| 17 | `p12Month` | `1` | P12 年度推进月度探针/移动芯片演播（`1`–`12`） |
| 18 | `p13Focused` | `-1` | P13 慢速审议聚焦与依据溯源行索引 |

### 4.4 P01–P14 逐幕动效与交互设计详表

| 幕 | 模块 | V4.1.0 动效编排、自动演播与保留手动指引 |
| :--- | :--- | :--- |
| **P01** | `scenes-a.js` | 实景进场推镜 + 14s 呼吸推镜循环；标题按行遮罩升起；4 枚十字准星 `AutoCycle` 巡游（`1px` 引线描绘至字幕条 + 面积上升 + 移动 `2×2` 同步）；底部前进微提示。 |
| **P02** | `scenes-a.js` | 三列升起 + 3 条汇聚线描绘至中央 `1000㎡` + 3 颗错峰流动光点 + `1000㎡` 轻微落定脉冲；三列 `AutoCycle` 联动深墨青宣言高亮。 |
| **P03** | `scenes-a.js` | KPI 遮罩升起 + 时间轴与双曲线描绘 + 琥珀窗口带生长 + 交汇点涟漪 + 9s 匀速扫描播放头；年份锚点 `AutoCycle`（手动锁定即隐扫描头）。 |
| **P04** | `scenes-a.js` | 11 社区节点错峰落定 → 自动演化为全年完整圆环（2.4s，满环驻留 6s 后往返循环，零 `rAF`）+ 右侧 5 维账本同步翻新；**保留手动滑块 + L1/L2 拖动幽灵手势指引**。 |
| **P05** | `scenes-a.js` | 6 个 2.5D 等轴测分区落位回弹 + 100% 面积标尺生长 + 双轨人群圆点沿路径流动 + 分区 `AutoCycle` 抬升巡游；**保留「立体拆解」按钮 + L2 点击指引**。 |
| **P06** | `scenes-b.js` | 四步升起 + 下方 SVG 真闭环回流弧（10s 流动点沿 `01→04→01` 循环同步高亮步骤与对应角色）；已移除 `▶ 推演闭环` 按钮；**保留角色图例筛选 + L1 指引**。 |
| **P07** | `scenes-b.js` | 三阶展台从基线生长 + 上升折线（圆点独立 SVG 外定位零拉伸）；每阶内嵌纯 CSS/SVG 自动演示（小学 3×3 训练格 / 初中幻觉频谱扫动 / 高中社区管线 `ctx.flow()` 流动点）；**保留「深入体验 ↗」微实验抽屉 + 仅小学卡配 L2 点击指引**。 |
| **P08** | `scenes-b.js` | `47` 升起 + 47 点阵径向波纹点亮（2 主赛项与第 22 项亮琥珀环脉动）；三大定位 `AutoCycle`；锁定承诺句背后琥珀柔底从左向右生长；**政策红线常驻展示**。 |
| **P09** | `scenes-b.js` | 治理表按行波纹点亮；视角 `AutoCycle`（全景 → 街道 → 码赛客）；4 条朱砂底线逐条 SVG 框线描绘落锁并联动受约束行。 |
| **P10** | `scenes-c.js` | 3 枚定制线稿图标描绘 + 标题要点升起；**改为底部固定高度详情带 + `p10Focus` `AutoCycle` 推移切换**（替代手风琴，零版面跳动）。 |
| **P11** | `scenes-c.js` | 4 行风险升起；错峰自动推移翻面（情景追问 ⇄ 机制防线，无 3D）；**保留全局开关 + L1 指引**；风险四三层楼层安全剖面堆叠 + 朱砂斜线划除 + 儿童图标落定。 |
| **P12** | `scenes-c.js` | 5 条甘特条生长 + `M1→M12` 自动演播探针（GPU `translate3d`，M12 停 3s 循环）；**保留表头拖动/点击 + L1/L2 拖动指引**；移动垂直进度线 `scaleY` 随月份填充。 |
| **P13** | `scenes-c.js` | 4 项议题 `140ms` 稳重错峰升起；`5s/项` 慢速 `AutoCycle` + 左侧 `2px` 竖线倒计时 + 第 02 项线稿锁扣落定合上（逐字锁定条款未改）。 |
| **P14** | `scenes-c.js` | 导标与两句金句遮罩升起 + 青色圆点落定「家门口的落点」激起 1px 涟漪 + 右上同心圆弧 14s 呼吸扩散 + 落款旁线稿禾苗描绘生长一次静止（390px 两句诗均单行不溢出）。 |

---

## 5. 仓库目录结构与文件清单

```text
hemiao-ai-center-web/
├── index.html                  # 主入口外壳、内联 SVG Favicon、1px 发丝进度线、Whisper Bar、Topbar、目录与 P07 抽屉
├── .nojekyll                   # 禁用 GitHub Pages 默认 Jekyll 解析
├── .gitignore                  # Git 忽略规则
├── LICENSE                     # MIT License（Copyright 2026 ziangqwq）
├── README.md                   # 项目简介、在线入口、快捷键与本地启动说明
├── WHITEPAPER.md               # 本项目白皮书（v4.1.0，单一权威文档）
├── assets/
│   ├── cover_hero_dark.jpg     # 暗调羽化挑高中庭封面图（dark 默认，1200×900，179KB）
│   └── cover_hero_blended.jpg  # 瓷白融合挑高中庭封面图（light 备选，768KB，1:1 贴合 PPTX v3）
├── css/
│   ├── tokens.css              # 23 双主题语义设计令牌、跨平台零 CDN 字体栈、动效变量
│   ├── layout.css              # 静态天光舞台、纯 GPU 转场、Whisper Bar、Topbar、6 篇章目录与 Sheet
│   ├── scenes.css              # P01–P14 极简建筑感专属样式与移动端响应式规则
│   ├── motion.css              # V4.1.0 Living Motion 8 种原语、三级指引、章节过场与降级规则
│   ├── motion-a.css            # P01–P05 动效与微布局覆写
│   ├── motion-b.css            # P06–P09 动效与内嵌迷你演示样式
│   └── motion-c.css            # P10–P14 动效与固定高度详情带样式
└── js/
    ├── app.js                  # 启动入口：解析 URL 参数、挂载 14 幕、启动导航与动效导演
    ├── data/
    │   └── chapters.js         # 导出 SHARED_CHROME、CHAPTER_GROUPS、CHAPTERS、CHAPTER_MAP（均 deepFreeze）
    ├── core/
    │   ├── store.js            # 导出 createStore（19 组 / 31 键）
    │   ├── navigation.js       # 导出 createNavigationEngine（含 6 篇章进度刻度点）
    │   └── motion.js           # 导出 createMotionDirector（AutoCycle / Guide / flow / 章节过场 / P 暂停）
    └── scenes/
        ├── scenes-a.js         # 导出 mountP01 – mountP05
        ├── scenes-b.js         # 导出 mountP06 – mountP09
        └── scenes-c.js         # 导出 mountP10 – mountP14
```

*(注：P05 延续纯矢量 2.5D SVG 建筑蓝图以实现双主题零白边切换与局部抬升交互，未引入白底静态位图。)*

---

## 6. 质量保障、自动化巡检与多视口验收基线

### 6.1 `v4.1.0` 实测验收结论（`2026-12-28`）

- **动画覆盖率与隔离性**：**`14 / 14` 幕**（100%，远超 `4/5` 目标）激活即运行动画（P01:4 / P02:4 / P03:2 / P04:5 / P05:14 / P06:6 / P07:20 / P08:5 / P09:1 / P10:1 / P11:4 / P12:5 / P13:2 / P14:7）；在 P07 激活时其余 13 幕动画数为 **`0`**（`leakedCount: 0`）。
- **零 `rAF` / 零 `setInterval`**：`js/scenes/` 扫描 `ZERO_RAF_INTERVAL_IN_SCENES: PASS`；CDP 采样 `p01/p04/p07/p12` 1000ms 内 `rAF` 调用均为 **`0`**。
- **接管恢复与 `P` 键暂停**：P02 自动轮播验证 `run → manual → (8.4s) → run`；P05 按 `P` 验证关键帧/WAAPI 动画归零（`running: 0`），再按 `P` 恢复（`running: 13`）。
- **指引去重与降级**：P04 幽灵手势指引验证 `shown: true → dismissed: true → afterReloadShown: false`；`?motion=off` 与系统 `prefers-reduced-motion` 下运行动画数均为 **`0`** 且内容完整可见（`opacity: 1`）。
- **多视口与安全合规**：`1920×1080`、`1280×800`、`390×844` 全零横向/纵向溢出（`overflow1920: []`、`overflow1280: []`、移动 `scrollW: 390 / innerW: 390`）；P07 弹窗 `inert` 开关验证通过；`ERRORS: 0`、`FAILED_REQS: 0`、`EXTERNAL_REQS: 0`；两条逐字锁定口径、P11 `（非获奖数）`、P08 常驻红线、P06 去播放按钮、P10 详情带及违禁词扫描全部 `PASS`。

### 6.2 `v4.0.0` 历史基线（`2026-12-28`）

- 静态合规、`IDLE_RAF_CALLS_600MS: 0`、`1440×900` / `1280×720` / `390×844` 零溢出零黑屏，完成 32 张截图两轮视觉精修。

---

## 7. 本地开发、内容维护与 GitHub Pages 部署指南

### 7.1 本地静态预览

```bash
python3 -m http.server 8765 --directory /Users/ziang/.gemini/antigravity/scratch/hemiao-ai-center-web
```

- 暗色全屏展厅：`http://127.0.0.1:8848/?mode=deck&theme=dark#p01`
- 青白瓷宣昼主题：`http://127.0.0.1:8848/?mode=deck&theme=light#p01`
- 手机长卷阅读：`http://127.0.0.1:8848/?mode=scroll&theme=dark#p01`
- 动效模式切换：追加 `&motion=full`（默认完整自动演播）、`&motion=calm`（仅入场不循环）、`&motion=off`（静态最终帧）；路演中按 **`P`** 键一键冻结/恢复。

### 7.2 内容与视觉修改指引

- **修改文字/数据**：编辑 [js/data/chapters.js](./js/data/chapters.js) 中 `CHAPTERS` 对象，保持与升级版 PPTX v3 对外口径一致。
- **调整双主题配色、字阶或动效曲线**：编辑 [css/tokens.css](./css/tokens.css) 中的 23 个语义令牌与动效时长变量。

### 7.3 GitHub Pages 部署与日常更新

仓库已开启 GitHub Pages（源分支 `main`，目录 `/`），包含 `.nojekyll` 标记。推送即自动发布：

```bash
git add .
git commit -m "feat/docs: describe change and sync whitepaper"
git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push origin main
```

约 30～60 秒后自动生效于 https://ziangqwq.github.io/hemiao-ai-center-web/ 。

### 7.4 每次修改后的白皮书同步检查清单

- [ ] 更新顶部元信息的 `当前版本` 与 `最后更新`；
- [ ] 在第 1 章 `版本演进与变更日志` 追加本次变更记录；
- [ ] 若调整了文案/指标/红线，同步更新第 2 章索引与口径清单；
- [ ] 若调整了配色/字体/动效/主题，同步更新第 3 章 23 语义令牌；
- [ ] 若调整了状态键/交互组件/文件结构，同步更新第 4、5 章；
- [ ] 若执行了新一轮巡检，同步更新第 6 章实测基线与验收结论。
