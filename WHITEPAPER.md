# 《“禾苗智创”青少年AI成长中心》交互式数字展厅 · 项目白皮书

> **文档元信息**
> - **项目名称**：`hemiao-ai-center-web`（“禾苗智创”青少年AI成长中心交互式 HTML5 数字展厅）
> - **当前版本**：`v6.0.0`（主题：**「电影级滚轮叙事长卷 · 极简建筑美学重构」**）
> - **基准版本**：`v5.0.0`（commit `9400295`）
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
| **`v4.1.0`** | `2026-12-28` | **「Living Motion」动效与视觉指引基线（commit `5c63d37`）** | 1. 新增零依赖动效导演引擎 `js/core/motion.js` 与 `css/motion*.css`，建立 8 种标准动效原语与四拍入场节奏；<br>2. 14 / 14 幕全自动演播循环（悬停/点击/拖动/聚焦接管，静置 8s 恢复），保留 6 处手动操作；<br>3. L1/L2/L3 三级视觉指引（青点徽记 + 幽灵手势 + 10s 呼吸提醒）；<br>4. 新增 `P` 键 / `⏸/▶` 冻结、顶部 `1px` 进度线 6 篇章刻度点与跨篇章 `chapter-curtain` 过场幕布。 |
| **`v5.0.0`** | `2026-12-28` | 极致降噪与流体幕布电影感（commit `9400295`） | 交互收敛至 3 处高光交互 + 11 页纯观赏；`chapters.js` 重构为 `headline + shortSummary`；新增 `waveCurtain` 双层 SVG 液态波浪幕布与 P05 7 层舞台。 |
| **`v6.0.0`** | `2026-12-28` | **「电影级滚轮叙事长卷 · 极简建筑美学重构」（当前版本）** | 1. **激活按需单循环 `ScrollChoreographer`（`IDLE_RAF_CALLS_600MS === 0`）**：在 `js/core/motion.js` 建立全站唯一按需 `requestAnimationFrame` 单循环（Lerp 阻尼插值 + `scrollDrive` + `tween`），收敛且静置 `150ms` 后立即 `cancelAnimationFrame` 休眠，`js/scenes/` 保持零直调 `rAF`/`setInterval`；<br>2. **桌面 `scroll` 模式升级为 Sticky 钉住滚轮电影**：P03（`180svh`）、P04（`200svh`）、P05（`260svh`）、P06（`180svh`）、P12（`200svh`）随滚轮丝滑、可逆驱动曲线自绘、星环演化、波浪换区、闭环流动与甘特探针；移动端（`≤ 860px`）自动平滑降级为常规流式章节（`position: relative`）；<br>3. **四段式汇报叙事主线与自然人话重写**：目录与页眉统一为 `第一篇 · 为什么建` / `第二篇 · 建成什么` / `第三篇 · 怎么管好` / `第四篇 · 提请审议`（左对齐面包屑坐标），消除电报体碎片与 P11 风险一同句重复，全部红线与核心数字 100% 逐字锁定；<br>4. **根治 5 项实测画面与动效硬伤**：P04 删除暗色方框滑块，改为纯 GPU `rotate/translate3d` 星环 + 桌面滚动直驱 / `deck` 星环直接拖拽拨动；P05 升级为全出血通透舞台 + 方向感知波浪换区 + 建筑模型本身点击与极简 `平面视图 / 立体分层` 胶囊；P07 清除繁杂微缩图与孤立大字，升级为三阶上升建筑画廊 + `体验三学段 AI 课堂微实验 ↗` 幽灵线框胶囊；P09 移除所有列/行透明度压暗（全表 18 单元格 `opacity === 1`）；P11 重绘为极简建筑立面斜线剖面 SVG，彻底消除刺眼边框矩形与巨大 `X` 号；`scroll` 模式加速入场揭示避免半透明残影。 |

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

### 2.2 V5.0.0 内容瘦身、三级视觉层级与 `headline + shortSummary` 结构

- **数据结构收敛**：[js/data/chapters.js](./js/data/chapters.js) 采用 `makeChapter` 将 14 幕统一重构为 `headline + shortSummary` 高扫描结构（同时向下兼容暴露 `title` 与 `subtitle` 供目录抽屉与无障碍标签读取），全站实测渲染字数由 `v4.1.0` 精简约 **43–45%** 至 **`2270` 字**。
- **三级视觉层级**：
  1. **第一眼（视觉权重 50%）**：超大号核心锚点或数字（`1000㎡`、`2030`、`2026–2027`、`47 项`、`01–04`、`看 / 懂 / 做`）；
  2. **第二眼**：`4～6` 字加粗高亮中心词 + `≤16` 字灰阶精简短句；
  3. **零同义重复**：彻底删除 P10 底部重复详情带（`.p10-detail-band`）、取消 P11「防线 ⇄ 追问」翻面切换、清理 P05 重复标签与全站 10 余句操作说明废话。
- **`㎡` 分离渲染铁律**：全站 `1000㎡`、`250㎡`、`200㎡`、`150㎡`、`100㎡` 统一经 `.area-pair` 双 `<span>`（`--font-num` 数字 + `--font-sans` `㎡`）分离渲染。

### 2.3 P01–P14 逐幕内容索引（V5.0.0 精简版 · 100% 对齐对外口径）

| 编号 | 所属章节 | 交互定位 | `headline` 与精简结构要点 |
| :--- | :--- | :--- | :--- |
| **P01** | 封面 | 纯观赏（+进入按钮） | **“禾苗智创”青少年AI成长中心**：禾苗之夏 · 阵地化升级；运营：嘉兴码赛客科技培训有限公司；常态化 · 全学段 · `1000㎡` 空间；4 锚点自动轮巡（每锚点仅亮一行短词，如 `观展 150㎡ · 机器人与AI艺术`）；仅留 1 枚 `开启汇报 →` 按钮。 |
| **P02** | 01 项目定位 | 纯观赏 | **不是新建“培训班”，而是 1000㎡ 社区AI实践阵地**：国家要求 + 街道品牌 + 学校需求汇入 `1000㎡` 阵地；三列精简为 `补实践` / `做实品牌` / `通闭环` + 单句短释义。 |
| **P03** | 01 项目定位 | 纯观赏 | **为什么是现在：双重“窗口期”**：左栏 `2030`（`2026.04` 五部门发文 + 缺动手场景与出口）与右栏 `2026–2027`（浙江 `2028` 年全面停招特长生 + 不做“升学捷径”）各浓缩为 1 个大数字 + 2 条短句。 |
| **P04** | 01 项目定位 | **高光交互 #1** | **不是另起炉灶，而是“禾苗之夏”阵地升级**：统筹 `11 社区` 公益体系；5 维对照表只留短词对比；底部大轨道滑块 + `向右拖动 · 连成全年阵地`（取消上方双按钮）。 |
| **P05** | 02 空间与课程 | **高光交互 #2** | **1000㎡ 空间布局：六大功能区协同**：“沃土”（普惠）与“脱颖”（特长）双轨并行；① AI体验展厅 `150㎡`、② **编程与AI教室（2A·2B）** `250㎡`、③ 具身智能与创客工坊 `200㎡`、④ 项目孵化与竞赛空间 `150㎡`、⑤ 公共交流与家长区 `150㎡`、⑥ 办公与教研区 `100㎡`；仅留底部 `01 / 06` 纯观赏进度点 + `点此展开 · 2.5D 立体空间` 大按钮。 |
| **P06** | 02 空间与课程 | 纯观赏 | **运行闭环：讲座 — 推荐 — 培训 — 出口**：`01` 公益进校（免费不推销）→ `02` 学校推荐（自愿零门槛）→ `03` 分层培训（项目中成长）→ `04` 成果出口（Demo Day 接白名单 · 成效被看见）；底部三方责任灯（街道 / 学校 / 码赛客）随闭环流动自动亮灯。 |
| **P07** | 02 空间与课程 | **高光交互 #3** | **全学段课程体系：按成长规律分层进阶**：三大超大动词锚点 **`看`（小学段） / `懂`（初中段） / `做`（高中段）** + 金句 + 精炼短签（高中保留 3 项 `AI+安全/应急选题` 含 `对接第 22 项`）；底部居中合并为 1 枚 `点此体验 · AI 课堂微实验` 按钮，弹窗内切换小学/初中/高中。 |
| **P08** | 02 空间与课程 | 纯观赏 | **白名单竞赛：不是“保奖”，是有方向练习**：2025—2028 学年教育部白名单 **`47 项`**；2 项主赛（全国青少年人工智能创新挑战赛、世界机器人大会青少年设计与信息素养大赛）+ 延伸赛项 `第 22 项 · AI+安全/应急`；常驻政策红线与 4 条禁令条；三大定位（`以赛促学 / 以赛验学 / 以赛聚人`）+ 逐字锁定对外承诺句。 |
| **P09** | 03 运营与合规 | 纯观赏 | **委托运营：街道定方向，专业机构做服务**：6 行权责短语对照（街道主导 vs 码赛客执行）；4 条写入协议底线（`01 资质合规` / `02 讲座纯益` / `03 自愿推荐` / `04 收费红线`，底线 4 逐字锁定）。 |
| **P10** | 04 成效与风控 | 纯观赏 | **街道得到什么：三个可交付的成果**：`01` 可持续的科创品牌、`02` 校社协同固定通道、`03` 窗口期可见成果集（`2026–2027`）；每列仅留线稿图标 + 8 字标题 + 1 句做法 + 1 句价值，删除底部重复详情带。 |
| **P11** | 04 成效与风控 | 纯观赏 | **风险与边界：前置防控的四道底线**：4 行静态高扫描行（红字风险短标题 → 加粗防线词 + 精简说明），保留风险三 5 项考核指标与 `（非获奖数）` 及风险四 `1F–3F 硬隔离` 剖面图（12 岁以下禁设 4 层及以上或地下室）。 |
| **P12** | 05 落地计划 | 纯观赏 | **时间表：先做“轻”的，再做“重”的**：5 阶段（`M1–M2` 启动期、`M3–M5` 触达期、`M4–M6` 推荐期、`M6–M8` 展示期、`M8–M12` 竞赛期）甘特条依次生长 + 月度探针自动扫过 `M1→M12`。 |
| **P13** | 06 审议事项 | 纯观赏 | **提请街道审议的四项决策事项**：`01` 品牌授权、`02` 委托运营（**协议生效前置条件逐字锁定**）、`03` 学校协调、`04` 监管框架；取消 12 处依据跳转链，专注四项审议条款慢速领读。 |
| **P14** | 汇报交流 | 纯观赏（+返回按钮） | **“禾苗智创”让每一次好奇，都有家门口的落点**：顶部导标 `汇报完毕 · 敬请指导`；双句结语在 `390px` 移动端单行不溢出；正式双栏落款 + `返回封面 ↺` 按钮。 |

### 2.4 对外口径红线清单（严禁在迭代中违背）

1. **竞赛承诺逐字锁定（P08）**：`我们不承诺奖牌，我们承诺的是——每一个参加项目的孩子，都有一段可以被看见的AI实践经历。`
2. **协议前置条件逐字锁定（P13 第 2 条）**：`同意委托嘉兴码赛客科技培训有限公司运营，以取得科技类培训资质并进入南湖区白名单为协议生效前置条件。`
3. **政策底线与考核口径逐字锁定**：
   - P08 常驻红线：`竞赛结果不得作为招生入学依据`（配套常驻 4 条：`严禁“保奖”` / `严禁“升学加分/特长生捷径”` / `拒绝“刷题式备赛”` / `竞赛结果不得作为招生入学依据`）。
   - P09 底线 04：`培训收费（如有）须符合非学科监管要求，公益普惠课程不低于约定占比`。
   - P11 风险三 5 项考核指标：`公益讲座场次`、`学校覆盖率`、`课程完成率`、`家长满意度`、`竞赛参与度（非获奖数）`。
   - 全站核心事实数字零丢失：`2026.04`、`2026–2027`、`2028`、`2030`、`1000㎡`、`11 社区`、`2A·2B`、`47 项`、`第 22 项`。
4. **安全红线**：不增加任何面向内部使用的辅助讲稿浮层，严禁出现任何内部核查备忘信息或未经定稿的口头承诺。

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

### 3.2 跨平台零 CDN 字体栈、`㎡` 分离、流体幕布与局部景深规格

- **字体栈**（严禁外部字体请求、严禁 `SimSun`、严禁 `monospace` 数字）：
  - `--font-sans`: `"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
  - `--font-serif`: `"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", Georgia, serif`
  - `--font-num`: `"DIN Alternate", "PingFang SC", "Noto Sans SC", system-ui, sans-serif`（配合 `tabular-nums`）
- **`㎡` 分离渲染铁律**：全站面积数字拆分为双 `<span>`（`--font-num` 数字 + `--font-sans` `㎡` 单位微间距 `0.12em`），杜绝基线跳变。
- **CJK 排印纪律**：中文严格 `letter-spacing: 0`，禁止 `uppercase`，标题 `text-wrap: balance`，长文 `text-wrap: pretty`。
- **P05 双主题克制色域令牌**（`css/tokens.css`）：在 23 语义令牌之外扩展 `--ease-wave: cubic-bezier(0.22, 1, 0.36, 1)` 与 6 大功能区色域变量 `--p05-z0`–`--p05-z5`（`dark`: `#080A0D / #071519 / #0A1118 / #081615 / #14100C / #0E1114`；`light`: `#F3F8F9 / #EBF4F6 / #EEF2F5 / #ECF4F1 / #F7F3EC / #F1F3F5`），全部文字对比度满足 WCAG AA。
- **V5.0.0 动效原语与电影级零 `rAF` 编排**（`css/motion.css` + `js/core/motion.js`，严格零 `rAF` 循环、零 `setInterval`、**严禁全屏 `filter: blur()` 转场**）：
  - 基础转场与曲线：`--ease-enter` / `--m-ease-out: cubic-bezier(0.16, 1, 0.3, 1)`（460ms 进场）、`--ease-exit: cubic-bezier(0.4, 0, 1, 1)`（280ms 退场）、`--ease-wave` / `--m-ease-wave: cubic-bezier(0.22, 1, 0.36, 1)`（流体波浪擦除）、`--m-ease-settle: cubic-bezier(0.34, 1.56, 0.64, 1)`（4% 落定回弹）。
  - 编排时长与四拍入场节奏：`--m-dur-enter: 720ms`、`--m-dur-draw: 1400ms`、`--m-dur-cycle: 3600ms`、`--m-dur-loop-slow: 14s`、`--m-stagger: 70ms`；四拍起手时刻 `--m-beat-title: 0ms`（0–400ms 标题揭幕）→ `--m-beat-visual: 250ms`（250–900ms 图形/SVG 描绘）→ `--m-beat-facts: 500ms`（500–1100ms 核心事实错峰落位）→ `--m-beat-loop: 1200ms`（1200ms+ 进入单焦点 `AutoCycle` 与慢循环）。
  - 原语扩展：保留 `rise / up / fade / left / right / settle / grow-x / grow-y / draw / breathe / float / ripple / dash-flow`，新增横向左到右标题遮罩揭示 `.m-clip-x`（`clip-path: inset(0 100% 0 0) → inset(0 0 0 0)`，`420ms`）、`waveCurtain`（`420ms` 双层错相 SVG 三次贝塞尔液态波浪幕布）、`stageMorph`（`850ms` P05 7 层编排调度器）及暂停感知 `ctx.later(fn, ms)`。
  - **局部景深与舞台容器硬约束**：仅允许在 P05 右侧单句场景面板切换时使用短促**局部**景深虚化（`filter: blur(9px); opacity: 0.25; translate3d(0, 6px, 0)` → `520ms` 后锐化复位 `blur(0px); opacity: 1`），以及 P05 Z5 边缘几何碎片静态局部 `filter: blur(5px)`；严禁对全屏或整幕执行 `blur()`。Z1–Z5 波浪幕布与视差层严格约束于 `.p05-stage`（`position: relative; overflow: hidden;`）内部使用 `position: absolute; inset: 0; overflow: hidden;`，**严禁 `position: fixed`**。
  - **桌面 `deck` 作用域单焦点领读**：`html[data-mode="deck"] .scene[data-play][data-loop] [data-lead="focus"] > :not([data-active="true"])` 退隐至 `opacity: 0.38`，活跃领读项保持 `opacity: 1` + `.m-cycle-bar`；在 `html[data-mode="scroll"]`（含 `390×844` 移动端纵向堆叠卡片）、`?motion=calm|off`、`prefers-reduced-motion: reduce` 与 `@media print` 下强制 `opacity: 1 !important`。
  - **跨篇章波浪 `chapter-curtain`**：`deck` 模式跨篇章切换触发 `380ms` WAAPI 双层 SVG 波浪下缘擦除（总周期 ≤ `610ms`），并在全局暂停（`P` / `⏸/▶`）、快速翻页、抽屉打开或切后台时立即调用 `cancelChapterCurtain()` 清理，杜绝幕布冻在页面上方。
  - **独立留白高光引导（`.hm-cta-guide`）**：彻底移除分散 L1 小青点与正上方幽灵手势浮层；仅 P04 / P05 / P07 拥有独立留白 `.hm-cta-guide` 容器 + 双层柔和脉冲环（`.hm-pulse-ring`）+ 引导短语；首次用户交互（`pointerdown` / `input` / `click` / `keydown`，滚轮不触发）写入 `sessionStorage`（`hm-guide:p04-slider` / `hm-guide:p05-expand` / `hm-guide:p07-lab`）并仅收起脉冲环与提示语（`data-guide-dismissed="true"`），永不隐藏交互控件本身。
  - 减弱动效 / 打印 / `?motion=off`：全部停止动画并直出完整最终画面（`opacity: 1`），同时锁显 `Whisper Bar`。

---

## 4. 前端技术架构与交互引擎规格

### 4.1 零依赖模块依赖图（V5.0.0）

V5.0.0 延续纯原生 ES Modules 零构建、零外部依赖架构，并由 `js/core/motion.js` 统一托管 `waveCurtain`、`stageMorph`、pause-aware `ctx.later`、380ms 波浪 `chapter-curtain` 与 `.hm-cta-guide` 引导（全站严格零 `rAF`、零 `setInterval`）：

```mermaid
flowchart TD
    HTML["index.html<br/>(语义主壳 + 1px 进度线 + Whisper/Topbar + ⏸/▶ + 目录 + P07 tablist 弹窗)"] --> APP["js/app.js<br/>(URL 解析与 14 幕挂载编排)"]
    APP --> DATA["js/data/chapters.js<br/>(deepFreeze 唯一真源 · headline + shortSummary · 6 篇章分组)"]
    APP --> STORE["js/core/store.js<br/>(4 组 / 16 键响应式 AppStore)"]
    APP --> NAV["js/core/navigation.js<br/>(deck/scroll 双引擎 · queueMicrotask · 6 篇章刻度 · ScrollSpy · inert)"]
    APP --> MOT["js/core/motion.js<br/>(Motion Director · waveCurtain · stageMorph · ctx.later · cancelChapterCurtain)"]
    APP --> SA["js/scenes/scenes-a.js + motion-a.css<br/>(P01–P05 · P04 滑块 / P05 7 层舞台)"]
    APP --> SB["js/scenes/scenes-b.js + motion-b.css<br/>(P06–P09 · P07 tablist 微实验弹窗)"]
    APP --> SC["js/scenes/scenes-c.js + motion-c.css<br/>(P10–P14 · 纯观赏单焦点)"]
    NAV --> DATA
    MOT --> DATA
    SA --> STORE
    SB --> STORE
    SC --> STORE
```

### 4.2 双引擎视图、动效调度与微信 WebView 兼容机制

- **URL 与模式同步**：读取 `?mode=deck|scroll`（缺省 `≤ 860px` 取 `scroll`，否则 `deck`）、`?theme=dark|light`（缺省 `dark`）、`?motion=full|calm|off`（缺省 `full`；`calm` 仅保留入场与利落切换不自动循环；`off` 静态最终帧）与 `#p01`–`#p14`，实时同步 `history.replaceState` 与 `meta[name="theme-color"]`（`#080A0D` / `#F3F8F9`）。
- **零 `rAF` 调度与场景零泄漏**：`navigation.js` 模式切换滚动定位由 `queueMicrotask` 执行，全站源码及运行时均保持 **`0` 个 `rAF`、`0` 个 `setInterval`**。仅当前幕（`deck`）或视口可见幕（`scroll`）持有 `[data-play]` / `[data-loop]`；切离任意幕时 `stopScene` 立即取消全部追踪中的 WAAPI 句柄（`anim.cancel()`）并清理全部暂停感知 `ctx.later` 定时器（`ctx._dispose()`），非当前幕动画泄漏数严格为 `leakedCount === 0`。P05 退出时 `onStop` 同步复位 Z1–Z6 内联状态，确保中断擦除后重入不留残影或模糊态。
- **单焦点 `AutoCycle` 与路演暂停**：`cycle(sec, opts)` 默认 `interactive: false`（V5 被动纯观赏幕不挂载悬停/点击/键盘接管监听）；按 **`P`** 键或点击 Whisper Bar `⏸/▶` 按钮时，立即调用 `cancelChapterCurtain()` 撤除在途过场幕布，同时冻结全站 CSS 关键帧、WAAPI 实例及 `ctx.later` 倒计时（`running: 0`），恢复后从剩余毫秒精确接续；`visibilitychange` 切后台与 `drawerOpen: true` 自动暂停。
- **`deck` 模式**：`100vh / 100svh / 100dvh` 渐进视口，`visibility + opacity + translate3d` 切换（严禁 `display: none`），顶部 `1px` `.progress-hairline` 使用纯 **`scaleX(...)`** 并标注 `6` 枚篇章刻度点；`Whisper Bar` 在 `3000ms` 无交互后淡至 `opacity: 0.40`，在 `:hover`、`:focus-within`、`html[data-drawer="open"]` 与 `prefers-reduced-motion` 下强制满显 `1`。
- **`scroll` 模式防黑屏保障**：
  1. `revealObserver` 采用 `{ threshold: 0.01, rootMargin: '0px 0px -4% 0px' }` 单向揭示；
  2. 初始化与 `#pXX` 锚点直达时立即揭示目标幕及其前后相邻幕；
  3. 挂载 **`300ms` 安全兜底定时器**与被动 `scroll` 复查，确保超长幕永不卡在 `opacity: 0`；
  4. `spyObserver` 采用 `{ rootMargin: '-40% 0px -40% 0px', threshold: 0 }` 视口中带检测，稳定同步吸顶页码。
- **移动 `scroll-topbar`**：严格 `3` 枚 `44×44px` 纯线性图标按钮（昼夜 / 模式 / 目录），`gap: 8px`，`390px` 屏幕右缘仍留 `12px` 充裕边距。
- **统一弹窗 `inert` 管理与 P07 `tablist`**：打开 `#chapter-drawer`（6 篇章双栏目录）或 `#p07-lab-dialog`（底部居中大按钮触发，默认进入 `小学段`，内置 `role="tablist"` 三学段按钮支持点击及左右方向键切换）时，同步对 `#exhibition-stage`、`.whisper-bar` 及 `.scroll-topbar` 施加 `inert`，内置 `Tab` / `Shift+Tab` 焦点环回、`Esc` 关闭及焦点精确归还。

### 4.3 `AppStore` 状态字段字典（4 组 / 16 键，[js/core/store.js](./js/core/store.js)）

*(注：V5.0.0 彻底清理了 16 个已收束的幕内冗余交互状态键——`p01Hotspot`, `p02Focus`, `p03Anchor`, `p05Zone`, `p05Layer`, `p05Track`, `p06Role`, `p06ActiveStep`, `p08Principle`, `p09Role`, `p09Guardrail`, `p10Focus`, `p11ShowProbe`, `p11RowProbe`, `p12Month`, `p13Focused`；高光引导已读标记 `hm-guide:*` 独立持久化于 `sessionStorage`。)*

| 组别 | 状态键 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| **1 · 视图 / 主题 / 导航 / 无障碍 / 动效（8 键）** | `mode` | `'deck'`（≤860px 取 `'scroll'`） | 展示模式：`'deck' \| 'scroll'` |
| | `theme` | `'dark'` | 双主题：`'dark' \| 'light'` |
| | `activeChapter` | `'p01'` | 当前活跃幕 `'p01'..'p14'` |
| | `direction` | `1` | 翻幕方向 `1 \| -1` |
| | `drawerOpen` | `false` | 6 篇章目录抽屉开关态 |
| | `reducedMotion` | OS 媒体查询 | 系统 `prefers-reduced-motion` 同步态 |
| | `motionMode` | `'full'` | `?motion=full \| calm \| off` |
| | `motionPaused` | `false` | `P` 键 / `⏸/▶` 全局冻结开关 |
| **2 · 交互 #1：P04 滑块（1 键）** | `p04Progress` | `0` | 11 社区“暑期弧 → 全年阵地”拖动进度（`0`–`100`） |
| **3 · 交互 #2：P05 2.5D 展开态（1 键）** | `p05Exploded` | `false` | P05 六大功能区 2.5D 立体分层展开/收起态 |
| **4 · 交互 #3：P07 微实验弹窗与三学段状态（6 键）** | `p07ActiveLab` | `null` | 当前打开学段 `null \| 'primary' \| 'middle' \| 'high'` |
| | `p07PrimaryPattern` | `[0,1,0,1,1,1,0,1,0]` | 小学段 3×3 像素训练样本（默认禾苗） |
| | `p07PrimarySteps` | `0` | 小学段模型训练迭代步数 |
| | `p07PrimaryWeights` | `[0.35, 0.35, 0.35]` | 小学段模型特征权重 |
| | `p07MiddlePrompt` | `0` | 初中段 AIGC 幻觉边界测试提示索引 |
| | `p07HighScenario` | `0` | 高中段真实社区场景管线选择索引 |

### 4.4 P01–P14 逐幕 V5.0.0 演播与交互规格（11 纯观赏 + 3 高光交互）

| 幕 | 交互分类 | 编排与交互规格 |
| :--- | :--- | :--- |
| **P01** | 纯观赏（+1 进入按钮） | 实景慢推镜 + 14s 呼吸循环；标题遮罩升起；4 锚点非点击 `AutoCycle` 自动轮巡（仅亮 1 行短词）；**仅留 1 枚 `开启汇报 →` 按钮**（移除 4 准星点击、移动 `2×2` 标签、`查看蓝图 →` 及 `.p01-next-cue`）。 |
| **P02** | 纯观赏 | 3 条 SVG 汇聚线描绘 + `ctx.flow` 光点持续流入 `1000㎡`；3 列非点击单焦点轮流领读（桌面 `deck` `1 vs 0.38`）同步点亮宣言关键词。 |
| **P03** | 纯观赏 | 左右双极数字（`2030` / `2026–2027`）+ 双曲线 SVG + 琥珀窗口带 + 交汇点脉冲；播放头匀速扫过曲线自动高亮对应短句（移除刻度点击与 `显示全景`）。 |
| **P04** | **交互 #1** | 入场自动演示 1 次零 `rAF` `0% → 100% → 0%` 星环演进与 5 维对照翻新（可随时被交互/切离打断）；保留加粗青色轨道滑块 + 独立留白 `.hm-cta-guide`（脉冲环 + `向右拖动 · 连成全年阵地`），首次拖动/输入持久化 `hm-guide:p04-slider` 并仅收起引导指示（移除上方双按钮）。 |
| **P05** | **交互 #2** | **7 层自演播舞台（Z1–Z7，见 §4.5）**：`AutoCycle` 每 `4500ms`（`startDelay: 1400ms`）切换 `01/06 → 06/06`，每次执行 `850ms` `stageMorph`；底部 Z7 放非交互 `01 / 06` 进度点 + 唯一实心大按钮 `点此展开 · 2.5D 立体空间`（`hm-guide:p05-expand`），删光动线 4 键、双轨 3 键、标尺 6 键与蓝图热区。 |
| **P06** | 纯观赏 | 4 步非点击纵向列；发光点沿 `01→04→01` SVG 回流弧持续循环，同步点亮底部责任方（街道 / 学校 / 码赛客）（移除角色筛选点击与操作提示）。 |
| **P07** | **交互 #3** | 三阶展台超大 50% 权重动词锚点（`看 / 懂 / 做`）+ 3 组内嵌纯 CSS/SVG 迷你演示错峰单焦点高亮；三卡片按钮合并为底部居中 1 枚 `点此体验 · AI 课堂微实验`（`hm-guide:p07-lab`），点击打开 `#p07-lab-dialog`（默认 `小学段`，含 `role="tablist"` 三学段切换与 `inert` 焦点锁）。 |
| **P08** | 纯观赏 | `47` 点阵径向波纹点亮（2 主赛项 + 第 22 项亮琥珀环）→ 三大定位桌面 `deck` 单焦点领读 → 锁定承诺句琥珀高亮扫过；政策红线与 4 条禁令常驻展示（取消右侧点击）。 |
| **P09** | 纯观赏 | 6 行权责精简矩阵 + 4 条朱砂红线；自动按「街道主导 → 码赛客执行 → 4 条红线逐条落锁并联动对应权责行」循环播放（移除顶部视角 3 键与底线点击）。 |
| **P10** | 纯观赏 | 3 枚线稿图标依次描绘 → 三列单焦点缓慢轮转放大领读（彻底移除底部 `.p10-detail-band` 与列点击）。 |
| **P11** | 纯观赏 | 4 行静态风控台账自上而下依次高亮扫读；风险四楼层剖面自动堆叠、朱砂斜线划除禁用层、儿童图标落定 `1F–3F`（取消 `防线 ⇄ 追问` 翻面与全局切换开关）。 |
| **P12** | 纯观赏 | 5 条甘特条依次生长 → 月度探针自动从 `M1` 平滑扫至 `M12`（并行期同屏高亮，`M12` 停 `3s` 循环），移动端纵向时间轴同步亮灯（取消 12 月份点击与拖动探针）。 |
| **P13** | 纯观赏 | 庄重 `140ms` 错峰入场 → `5s/项` 慢速桌面 `deck` 单焦点竖线领读，第 02 项旁线稿锁扣稳重合上（移除 12 处依据跳转链接与行点击）。 |
| **P14** | 纯观赏（+1 返回按钮） | 诗句遮罩升起 + 青色落点激起 `1px` 涟漪 + 同心圆弧 14s 舒缓呼吸 + 线稿禾苗描绘一次静止；`390px` 移动端两句诗单行不溢出；仅留 1 枚 `返回封面 ↺` 按钮。 |

### 4.5 P05「1000㎡ 6 大功能区」7 层自演播舞台规格（Z1–Z7）

- **空间容器硬约束**：`.p05-stage` 建立 `position: relative; overflow: hidden;` 剪裁边界，Z1–Z5 均采用 `position: absolute; inset: 0; overflow: hidden;`，**禁用 `position: fixed`**，在 `scroll` 长卷模式及 `390×844` 移动竖排堆叠下零串屏、零横向溢出。
- **7 层分工与 `850ms` `stageMorph` 时序**：
  1. **Z1（静态底层）**：低饱和区色（`--p05-z0`..`--p05-z5`）+ 超大低不透明度水印字（`01 EXHIBIT` .. `06 STUDIO`，`opacity: 0.06~0.09`）。
  2. **Z2（零 `rAF` 双层 SVG 液态波浪幕布，`waveCurtain`）**：初始悬于 `-118%`，内部承载新分区底色与裁剪水印，底缘挂接 2 层错相重叠的宽幅三次贝塞尔 SVG 波浪条（5–7 波峰）；`140~560ms` 由 WAAPI `420ms`（`--ease-wave`）自上而下擦过，双波浪做反向微横移与波幅呼吸（`scaleY(1.45) → 0.35`），`onfinish` 固化至 Z1 并复位 `-118%`。
  3. **Z3（中景动线与锚点层）**：建筑标线与“沃土/脱颖” `ctx.flow()` 流动点，切换时做 `1.25×` 水平视差错位进出。
  4. **Z4（中央双主体同框滑移层）**：承载 `outgoing` 与 `incoming` 两套纯矢量 2.5D 等轴测分区高亮视图（透传 `p05Exploded` 展开态），`140~640ms` 保持约 `250ms+` 双主体并排同框水平滑移（旧主体 `0 → -65%` 微缩淡出，新主体 `+65% → 0` 落定，`460ms cubic-bezier(0.16, 1, 0.3, 1)`）。
  5. **Z5（前景景深虚化层）**：2–3 枚极简建筑几何小碎片（静态局部 `filter: blur(5px)`），以 `1.7×` 高速带微弧掠过舞台边缘。
  6. **Z6（左栏逐字揭示 + 右栏局部景深复位）**：`0~160ms` 右侧面板短促局部景深虚化（`filter: blur(9px); opacity: 0.25; translate3d(0, 6px, 0)`）与左栏旧题淡出 → `500~760ms` 左栏区名按 `clip-path: inset(0 100% 0 0) → inset(0 0 0 0)` 揭幕（`260ms`），真实面积数字（`2A·2B` 等，严禁假数滚轮）错峰落位 → `520ms` 通过暂停感知 `ctx.later` 替换新分区 1 句核心场景并锐化至 `blur(0px); opacity: 1`。
  7. **Z7（底部进度点与唯一高光大按钮）**：非交互 `01 / 06` 六点进度指示条 + 独立留白 `.hm-cta-guide` 内的 `点此展开 · 2.5D 立体空间` 大按钮。

---

## 5. 仓库目录结构与文件清单

```text
hemiao-ai-center-web/
├── index.html                  # 主入口外壳、内联 SVG Favicon、1px 发丝进度线、Whisper Bar、Topbar、目录与 P07 抽屉
├── .nojekyll                   # 禁用 GitHub Pages 默认 Jekyll 解析
├── .gitignore                  # Git 忽略规则
├── LICENSE                     # MIT License（Copyright 2026 ziangqwq）
├── README.md                   # 项目简介、在线入口、快捷键与本地启动说明
├── WHITEPAPER.md               # 本项目白皮书（v6.0.0，单一权威文档）
├── assets/
│   ├── cover_hero_dark.jpg     # 暗调羽化挑高中庭封面图（dark 默认，1200×900，179KB）
│   └── cover_hero_blended.jpg  # 瓷白融合挑高中庭封面图（light 备选，768KB，1:1 贴合 PPTX v3）
├── css/
│   ├── tokens.css              # 23 双主题语义设计令牌 + P05 Z1/Z2 色域与 `--ease-wave`
│   ├── layout.css              # 静态天光舞台、纯 GPU 转场、Whisper Bar、Topbar、6 篇章目录与 Sheet
│   ├── scenes.css              # P01–P14 极简建筑感专属样式与移动端响应式规则
│   ├── motion.css              # V5.0.0 动效原语（含 `.m-clip-x`）、`.hm-cta-guide` 留白引导、deck 单焦点与 380ms 波浪过场
│   ├── motion-a.css            # P01–P05 动效与 P05 7 层舞台/波浪幕布/局部景深样式
│   ├── motion-b.css            # P06–P09 动效与 P07 tablist 弹窗及内嵌迷你演示样式
│   └── motion-c.css            # P10–P14 动效与单焦点领读样式
└── js/
    ├── app.js                  # 启动入口：解析 URL 参数、挂载 14 幕、启动导航与动效导演
    ├── data/
    │   └── chapters.js         # 导出 SHARED_CHROME、CHAPTER_GROUPS、CHAPTERS、CHAPTER_MAP（V5.0.0 精简架构）
    ├── core/
    │   ├── store.js            # 导出 createStore（4 组 / 16 键）
    │   ├── navigation.js       # 导出 createNavigationEngine（queueMicrotask 定位 + 6 篇章刻度点 + inert）
    │   └── motion.js           # 导出 createMotionDirector（waveCurtain / stageMorph / ctx.later / cancelChapterCurtain）
    └── scenes/
        ├── scenes-a.js         # 导出 mountP01 – mountP05（P04 滑块 / P05 7 层自演播舞台）
        ├── scenes-b.js         # 导出 mountP06 – mountP09（P07 单按钮 + 三学段 tablist 弹窗）
        └── scenes-c.js         # 导出 mountP10 – mountP14（纯观赏单焦点演播）
```

*(注：P05 延续纯矢量 2.5D SVG 建筑蓝图以实现双主题零白边切换与局部抬升交互，未引入白底静态位图。)*

---

## 6. 质量保障、自动化巡检与多视口验收基线

### 6.1 `v6.0.0` 实测验收结论（`2026-12-28`）

以下结论均基于 `http://127.0.0.1:8848/` 全量 CDP 自动化巡检与暗/亮双主题截屏复核：

- **按需单循环 `ScrollChoreographer` 与静息零耗电**：
  - 静态扫描确认 `js/scenes/` 零直调 `requestAnimationFrame` / `setInterval`（全站唯一循环托管于 `js/core/motion.js`）。
  - 滚动期间平滑触发 60fps 阻尼帧（`activeRafDuringScroll`: P03 `32` / P04 `33` / P05 `33` / P06 `33` / P12 `33`；连续采样中间帧 P04 `12` / P12 `12` / P06 `9` / P03 `5` / P05 `3` 档）。
  - 停止滚动 `450ms` 后连续采样 `600ms`：**`IDLE_RAF_CALLS_600MS === 0`**（P03/P04/P05/P06/P12 全部 `0`；P04 `deck` 入场动画收敛后 `0`；按 `P` 键暂停后 `0`；`prefers-reduced-motion: reduce` 下 `0`）。
- **Sticky 钉住舞台与多视口零溢出**：
  - 桌面 `scroll` 模式（`1440×900`）P03/P04/P05/P06/P12 的 `.scene-pin` 实测全部为 `position: sticky`（外层轨道高度 `1620 / 1800 / 2340 / 1620 / 1800 px`）；移动端 `390×844` 全部平滑降级为 `position: relative`。
  - 全视口零横向溢出：`1920×1080`（`1920 === 1920`）、`1440×900`（`1440 === 1440`）、`1280×800`（`1280 === 1280`）、`390×844`（`390 === 390`）。
- **文案、红线与交互专项核验**：
  - 全部逐字锁定条款与核心数字 `PASS`（P08 承诺句与常驻政策红线、P13 第 02 条、P09 底线 04、P11 五维考核指标与 `（非获奖数）`、`2026.04` / `2026–2027` / `2028` / `2030` / `1000㎡` / `11 社区` / `2A·2B` / `47 项` / `第 22 项`），P11 风险一 `保奖` 词频为 `1`（无同句重复）。
  - 纯中文渲染字数 `3429`（含 P05/P12 双视图隐藏节点文本计数）；禁词静态扫描 `0` 匹配。
  - P04 已彻底移除 `<input type="range">`，`deck` 模式星环直接拖拽更新至 `44%`；P05 Z1–Z5 零 `position: fixed`；P07 微缩图表已清除，`#p07-lab-dialog` 弹窗与 `inert` 锁定/释放及 `tablist` 切换均通过；P09 表格 18 个单元格最小 `opacity === 1`（彻底消除右列压暗）；P11 新版极简建筑立面 SVG 零刺眼红/青线框及巨大 `X`。
  - 控制台报错 `errors: []`、失败请求 `failed: []`、外部请求 `external: []`。

### 6.2 `v5.0.0` 历史基线（`2026-12-28`）

以下结论均基于 `http://127.0.0.1:8848/` 全量自动化 CDP 巡检实测（`qa_report.json`）：

- **交互收敛与独立留白引导**：
  - 全站严格收敛为 **3 处高光交互** + **11 页纯观赏**（P02/P03/P06/P08/P09/P10/P11/P12/P13 页内交互控件数均实测 `0`；P01 仅留 `开启汇报 →`、P14 仅留 `返回封面 ↺`；P10 底部重复详情带已移除、P11 翻面按钮已移除、全站操作提示废话为 `0`）。
  - 3 处高光交互（P04 滑块、P05 2.5D 立体空间大按钮、P07 课堂微实验弹窗大按钮）均配备 `.hm-cta-guide` 独立留白脉冲环与标语；首次交互后持久化 `sessionStorage`（`hm-guide:p04-slider` / `hm-guide:p05-expand` / `hm-guide:p07-lab` 为 `'1'`），刷新后引导收起（`data-guide-dismissed="true"`）而控件始终保持可见可用。
  - P07 点击大按钮打开 `role="dialog"` 弹窗并锁定 `#exhibition-stage`、`.whisper-bar`、`.scroll-topbar` 为 `inert`；内置 `role="tablist"` 支持 `小学段`（默认选中）、`初中段`、`高中段` 切换，`Esc` 关闭后准确释放 `inert`。
- **文案瘦身与逐字口径核验**：
  - 全站 14 幕实测渲染总字数为 **`2270` 字**（较 `v4.1.0` 精简约 43–45%），逐页分布：`P01: 89`、`P02: 123`、`P03: 148`、`P04: 111`、`P05: 114`、`P06: 158`、`P07: 198`、`P08: 270`、`P09: 262`、`P10: 166`、`P11: 151`、`P12: 200`、`P13: 184`、`P14: 96`。
  - P08 对外承诺句与常驻政策红线/4 条禁令条、P13 第 02 条前置条件、P11 5 项指标及 `（非获奖数）`、P09 底线 04 与 4 条底线，以及 `2026.04` / `2026–2027` / `2028` / `2030` / `1000㎡` / `11 社区` / `2A·2B` / `47 项` / `第 22 项` 全部核验 `PASS`；全站 `10` 处 `.area-pair` 双 `<span>` 分离渲染零异常（`badPairs: 0`）。
- **零 `rAF`、零泄漏与全局冻结控制**：
  - 静态扫描 `ZERO_RAF_INTERVAL_IN_SCENES: PASS`（`index.html`、`js/`、`css/` 下 `0` 匹配）；CDP 采样 `p01/p04/p05/p07/p12` 1000ms 内 `rAF === 0`。
  - 场景隔离：`p07` 激活时其余 13 幕运行动画泄漏数为 **`0`**（`leakedCount: 0`）；P05 在 `stageMorph` 擦除中段切离并重入后，标题透明度 `1`、`clip-path: none`、右栏 `filter: none`，干净复位无残影。
  - `P` 键与 Whisper Bar `⏸/▶` 冻结验证通过：全站动画归零（`running: 0`），恢复后正常续播（`running: 6`）；在途 `chapter-curtain` 遇到暂停立即撤销（`curtainShown: false, running: 0`）。
  - `?motion=calm` 模式下 P05 不触发自动循环（`loopAttr: false, cycleRun: 0`）；`?motion=off` 与 OS `prefers-reduced-motion: reduce` 下 `running: 0` 且桌面/长卷所有幕与卡片均为 `opacity: "1"`（无暗化项）。
- **多视口、双主题多节点与安全扫描**：
  - `ERRORS: 0`、`FAILED_REQS: 0`、`EXTERNAL_REQS: 0`、`P05_NO_FIXED_Z1_Z5: PASS`、`READONLY_REF_DIRS_UNTOUCHED: PASS`、`FORBIDDEN_WORDS_SCAN: PASS`（禁词 `0` 匹配）。
  - `1920×1080` 与 `1280×800`（`deck` 暗/亮双主题）溢出数组均为空（`[]`）；`390×844`（`scroll` 暗/亮双主题）全部 14 幕均满足 `scrollW === 390 === innerW`、`opacity === "1"`、`minCardOpacity === 1`，P05 严格约束在 `.p05-stage` 内部（`p05Contained: true`），P14 两句结语均保持单行不溢出（`l1: 1, l2: 1`）。
  - `1440×900` 与 `390×844` `scroll` 模式 `0% / 25% / 50% / 75% / 100%` 五节点（暗/亮双主题，无黑屏、无横向溢出、P05 `p05FixedCount: 0`）以及 P05 波浪擦除中段、`01/06 → 06/06` 落位与 2.5D 立体展开态抓图全部通过。

### 6.2 `v4.1.0` 历史基线（`2026-12-28`）

- 14 / 14 幕全自动演播覆盖、`leakedCount: 0`、`ZERO_RAF_INTERVAL_IN_SCENES: PASS`、`1920×1080` / `1280×800` / `390×844` 零溢出与 P 键暂停验证通过。

### 6.3 `v4.0.0` 历史基线（`2026-12-28`）

- 静态合规、`IDLE_RAF_CALLS_600MS: 0`、`1440×900` / `1280×720` / `390×844` 零溢出零黑屏，完成 32 张截图两轮视觉精修。

---

## 7. 本地开发、内容维护与 GitHub Pages 部署指南

### 7.1 本地静态预览

```bash
python3 -m http.server 8848 --directory /Users/ziang/.gemini/antigravity/scratch/hemiao-ai-center-web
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
