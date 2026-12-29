# 《“禾苗智创”青少年AI成长中心》交互式数字展厅 · 项目白皮书

> **文档元信息**
> - **项目名称**：`hemiao-ai-center-web`（“禾苗智创”青少年AI成长中心交互式 HTML5 数字展厅）
> - **当前版本**：`v15.0.2`（主题：**「全站水印严格 1:1 回溯 `v14.1.0` · 修复 P05 波浪完成竞态」**）
> - **基准版本**：`v15.0.1`（commit `21bc6bb`）
> - **发布状态**：已上线（GitHub Pages 静态托管）
> - **最后更新**：`2026-12-29`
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
3. [视觉设计系统、建筑美学标杆与双主题规范](#3-视觉设计系统建筑美学标杆与双主题规范)
4. [前端技术架构与双端物理隔离引擎规格](#4-前端技术架构与双端物理隔离引擎规格)
5. [仓库目录结构与文件清单](#5-仓库目录结构与文件清单)
6. [质量保障、自动化巡检与多视口验收基线](#6-质量保障自动化巡检与多视口验收基线)
7. [本地开发、内容维护与 GitHub Pages 部署指南](#7-本地开发内容维护与-github-pages-部署指南)

---

## 1. 版本演进与变更日志（Version History）

| 版本 | 日期 | 阶段定位 | 核心变更与里程碑 |
| :--- | :--- | :--- | :--- |
| **`v1.0.0`** | `2026-12-28` | 架构规划基线 | 解析 14 页定稿 PPTX 与原始文稿，确立零外部 CDN、双模式展示、暖白青橙编辑风基线与 14 页交互蓝图（设计阶段，未发布独立代码）。 |
| **`v2.0.0`** | `2026-12-28` | Teamwork 初版落地与复盘 | 完成固定 `1920×1080` 等比缩放舞台 + 移动端 `scroll` 双引擎实现并通过 88 项自动化测试；复盘问题为 16:9 黑边感强、视觉偏静态。 |
| **`v3.0.0`** | `2026-12-28` | 全出血光场重构与首次发布 | 去除黑边升级为 `100vw × 100dvh` 舞台并上线 GitHub Pages；复盘发现视觉堆砌、假数字滚轮及移动端顶栏裁切问题。 |
| **`v4.0.0`** | `2026-12-28` | Apple Keynote Obsidian 极简建筑感重构 | 彻底“去 AI 味”；建立双主题 23 语义令牌（默认 `dark` `#080A0D` / 备选 `light` `#F3F8F9`）；对齐 PPTX v3 事实与措辞；修复移动端 Topbar、`mobile_p07` 空白与 Modal `inert` 锁定。 |
| **`v4.1.0`** | `2026-12-28` | 「Living Motion」动效与视觉指引基线（`5c63d37`） | 建立动效导演 `js/core/motion.js` 与 `css/motion*.css`、四拍入场节奏、`P` 键暂停、顶部 `1px` 进度线刻度点与跨篇章过场幕布。 |
| **`v5.0.0`** | `2026-12-28` | 极致降噪与流体幕布电影感（`9400295`） | 交互收束并引入 `waveCurtain` 双层 SVG 液态波浪幕布与 P05 7 层舞台。 |
| **`v6.0.0`** | `2026-12-28` | 按需单循环 ScrollChoreographer（`9f7ff74`） | 建立按需 `rAF` 单循环（静息 `0` 调用）；四篇叙事主线重写；P04 去方框滑块改 GPU 星环；P07 升格三阶上升画廊；P09 消除右列压暗；P11 重绘极简建筑立面斜线剖面 SVG。 |
| **`v7.0.0`** | `2026-12-28` | 全幕双向定速演播长卷（`cbfef8c`） | 引入 `BidirectionalBeatDirector`、`100svh` 独立舞台、P05 双向液态波浪与 `跳过本幕 ↓`；修复 P04 居中、P11 `0.5px` 垂直居中、P02 汇聚线与 P09 4 红线闭合。真机触控板实测暴露“半自由滚动强拉定位与系统惯性打架”导致的黑屏空屏、P05 闪退、上滑乱跳与顶栏裁切问题。 |
| **`v8.0.0`** | `2026-12-28` | 桌面零惯性全屏步进舞台 × 移动纯原生自由长卷（`1a0a90d`） | 物理隔离双端引擎：桌面端 `deck`（`100dvh; overflow: hidden`）+ `FixedBeatStageDirector` + 右侧 `.arch-rail`；移动端及 `?mode=scroll` 回归无锁自由长卷。实测暴露入场动画被吞、缺少纵向滑移定格节拍、播完存在 `180–300ms` 拖沓缓冲及长卷模式提前定格问题。 |
| **`v9.0.0`** | `2026-12-28` | 零拖沓 6 步原子定速纵向舞台 + 双向进度条 + 全操作防冲突（`badc5f6`） | 新增 `.stage-track` GPU 纵向轨道与 `AtomicStageDirector` 6 步原子流程（`PREPARE → SLIDING 380ms → SETTLED 100ms → ANIMATING → UNLOCK 0ms → IDLE`）、非续期 `<= 70ms` 尾波过滤、双向 `.beat-progress-bar`、`epoch` 防竞态与 `2200ms` 看门狗、修复 `?mode=scroll` 与移动端吞动画及 P03 端点微点/P12 真零点甘特。 |
| **`v9.1.0`** | `2026-12-28` | 封面去按钮极简开场 + P01–P03 醒目下滑视觉指引 + 极简底部 Whisper Dock（`3252c74`） | 移除 P01 `开启汇报 →` 按钮；P01–P03 新增纯 CSS `.scroll-cue` 下滑胶囊指引；Whisper Dock 移除 `motion`/`drawer`/`mode` 收敛为 `266×34px`；资源追加 `?v=9.1.0` 防缓存。 |
| **`v9.2.0`** | `2026-12-28` | 建筑水印提亮精简 + P05 切区零跳动修复 + P08 高亮黄矩形重塑（`b524432`） | 新增水印令牌并删去 P01 被遮 `AI 2026` 水印；修复 P05 切区 CSS 过渡导致的板块跳动；删去 P05/P06 多余小字说明；P08 承诺句后重构为规整高亮黄矩形且外框浅琥珀底不变。 |
| **`v9.3.0`** | `2026-12-28` | 建筑水印再提亮 + 底部浮标新增 GitHub 仓库入口（`39344b7`） | 提亮背景大字水印（dark `0.16` / `0.18`，light `0.125` / `0.145`）；底部 Whisper Dock 右侧新增 GitHub 图标链接入口（`294×34px`）；资源防缓存参数升级 `?v=9.3.0`（`101 / 101 PASS`）。 |
| **`v10.0.0`** | `2026-12-28` | 建筑光影与有机形变 + GitHub 显式入口 + 水印精细回调（`591f411`） | Whisper Dock 补齐 `GitHub` 文字标签（`345×34px`）；水印微调（`0.135/0.155` dark，`0.105/0.12` light）；新增 5 大原生动效原语与双主题高光令牌（`107 / 107 PASS`）。 |
| **`v11.0.0`** | `2026-12-28` | 14 幕实体装置艺术（Kinetic Exhibition Installations）（`9e82626`） | 保留 P05/P08 双标杆，新增 `easeGravity` / `easeSnapClick` / `gaussianWave` / `lineToRingCoords` 与双主题装置令牌，升级其余 12 幕零重复实体装置（`44 / 44 PASS`）。 |
| **`v11.1.0`** | `2026-12-28` | 「P04 合环零卡顿修复 + P06/P07 动效重塑 + 全站 60fps 性能优化」（`ca90f1d`） | P04 `C¹` 连续闭环焊合；P06 精密琴键与底部三方电路；P07 液压阶梯拔升；全站 `onPrepare()` 缓存实现 `render(p)` 零布局读取（`21 / 21 PASS`）。 |
| **`v12.0.0`** | `2026-12-29` | 全站宏观剧场级动效统一（Macro Architectural Theater）（`81bb03e`） | 保留 P02/P03/P12、P05 内部 `01↔06` 波浪与 P08 底部高亮黄标杆不动，将 11 处视觉幕升格为宏观占屏体量 + 高对比色域 + 多区联动剧场级演播；资源防缓存参数覆盖 `index.html` 与全部 11 条 ES Module 子导入（`?v=12.0.1`），`verify_v12_0.mjs` **`23 / 23 PASS`**，11 幕全满帧 `avg 16.4–16.5ms` / `max 16.8ms`。 |
| **`v12.1.0`** | `2026-12-29` | P01 晨光羽化显影 + P05 开场对角线退隐 + Whisper Dock 灵动岛流光跑道（`17c53c3`） | P01 晨光羽化与 4 角 L 型取景框、P05 对角线仅限开场且内部隐藏、双层分离 Whisper Dock 灵动岛流光跑道取代底缘 `.beat-progress-bar`（`?v=12.1.0`、`17 / 17 PASS`、`instantUnlock: 1ms`、`idleRaf600ms: 0`）。 |
| **`v13.0.0`** | `2026-12-29` | 首尾破格 · 全出血映画封面 × 中轴穹顶落幕（`b89186f`） | P01 重构为 `100vw × 100dvh` 全出血建筑映画海报（`1120ms`），P14 重构为绝对中轴对称建筑穹顶落幕（`1160ms`，偏差 `≤ 0.02px`）；`?v=13.0.0`、`15 / 15 PASS`、`avg 16.7ms` / `max 16.8ms`。 |
| **`v14.0.0`** | `2026-12-29` | 温润米宣护眼浅色 × 移动端原生建筑画册重构（`496dd4a`） | 浅色换血为 `#F3EDE2` 温润米宣（零纯白卡），视口优先模式自愈，`50px` 移动端吸顶栏与 14 幕画册重排；`?v=14.0.0`、`18 / 18 PASS`、`avg 16.7ms` / `max 16.8ms`。 |
| **`v14.1.0`** | `2026-12-29` | 移动端全幕排版精修 × 畸形图表全面重构（`7c42553`） | 新增 P03 移动端专属 `420×220` 图表（`ratioDiff: 0`）、P08 汇流线、P11 楼层标牌居中、隐藏全站移动端水印并精修 14 幕卡片与比例；`?v=14.1.0`、`11 / 11 PASS`。 |
| **`v15.0.0`** | `2026-12-29` | 博物馆级建筑美学与去卡片化全面精雕（`26995a8`） | 纯 UI 视觉、版式构图与材质肌理跃迁（核心引擎、60fps 与合规零退化）：① 新增静态宣纸/黑曜石微噪肌理层（`.stage-grain`）、蓝图空心细描边水印（`--wm-stroke` / `--wm-fill` + 渐隐羽化）、Whisper Dock 玻璃高光与环境投影精雕、`.arch-rail` 四篇罗马数字分组标尺 `I/II/III/IV`，并修正主题/快捷键提示文案；② 消除 5 处画面破绽与全面去卡片化：P02 破界全出血深墨青宣言横幅 + 衬线/数字对撞；P05 真实三面光照梯度 + 屋顶前缘高光脊线 + 坐标网格底板 + 偏置接触影（`p05ZoneAnims: 0`）；P06 开放式建筑流道与去双编号；P07 清除叠在学段标签上的重复数字水印并升格轻体 `24px` 序号；P08 右栏等高对齐左海报（`topDiff: 0 / botDiff: 0`）+ 开放索引行 + 衬线承诺句；P09 撤掉外层“大红盒套盒”且 `0.75..98.5` 四角零锯齿；P10 美术馆三栏开放画册（去重复小号、左 `3px` 锚柱柔光衬线引言标牌）；P13 移除左侧孤岛灰盒升格瑞士非对称衬线双栏；P14 禾苗外围精密双环建筑印章框（同心偏差 `0.00px`）；③ 全图防缓存升级 `?v=15.0.0`（19 处），`verify_v15_0.mjs` **`11 / 11 PASS`**，`defsCount: 32 (dupes: [])`，`instantUnlock: 1.6ms`，`idleRaf600ms: 0`。 |
| **`v15.0.1`** | `2026-12-29` | P05 水印一致性修复 · 消除波浪收起后背景瞬间变浓（`21bc6bb`） | 彻底消除 P05 波浪切区结束与入场落定时水印突然变暗、背景瞬间变浓的 3 处叠加缺陷：① 删除 `js/scenes/scenes-a.js` 中对 `z1Watermark` 的内联 `opacity` 压暗覆盖（与 `z2Watermark` 统一继承 `.p05-watermark { opacity: 1 }`，波浪中段与落定态 `0.0px` 偏移、零亮度跳变）；② 移除 `.p05-enter-backdrop` 径向变浓背板（CSS 置 `display: none` 并删除入场透明度/缩放驱动）；③ 删除 `.p05-stage--bleed` 上滞后的 `transition: background-color 280ms ease;`，确保底色 `0ms` 对齐 `--p05-z{N}`。全图防缓存同步升级 `?v=15.0.1`（19 处）；`verify_v15_0_1.mjs` **`4 / 4 PASS`**，`verify_v15_0.mjs` **`11 / 11 PASS`**，7 幕全满帧 `avg 16.7ms / p95 16.7ms / max 16.8ms`，`instantUnlock: 1.2ms`，`idleRaf600ms: 0`。 |
| **`v15.0.2`** | `2026-12-29` | **「全站水印严格 1:1 回溯 `v14.1.0` · 修复 P05 波浪完成竞态」（当前版本）** | ① 将全站所有大字背景水印严格 1:1 回溯至 `v14.1.0`（commit `7c42553`）：清理 `css/tokens.css` 的 4 个空心令牌（`--wm-stroke*`/`--wm-fill*`），将 `css/motion.css` 的 `.scene-watermark` 与 `css/motion-a.css` 的 `.p05-watermark` 逐字还原为实心粗体建筑水印（`git diff 7c42553` 零差异），并还原 `js/scenes/scenes-a.js` 中 `z1Watermark` 的 `--wm-opacity-p05`（暗 `0.155` / 亮 `0.115`），同时 100% 保留 `v15.0.0` 其余 UI 精雕、`v15.0.1` 的 P05 背景防变浓修复与移动端零水印压字；② 顺手根治 `js/core/motion.js` 中 `stageMorph` 在帧卡顿时提前 `cancel` WAAPI 导致 `curtainOpts.onFinish` 漏触发的竞态（新增幂等 `finishCurtainOnce` 并在 `660ms` 清理前兜底落位）；③ 全图防缓存同步升级 **`?v=15.0.2`**（19 处）；`verify_v15_0_2.mjs` **`9 / 9 PASS`**，7 幕全满帧 `avg 16.7ms / p95 16.7–16.8ms / max 16.8ms`，`instantUnlock: 0.8ms`，`idleRaf600ms: 0`。 |

### 未来版本记录模板

后续每次变更请在本表新增一行，并在下方追加条目：

- `vX.Y.Z`（`YYYY-MM-DD`）：简要说明变更动机、涉及文件、新增/调整交互、白皮书同步章节及复测结果。

---

## 2. 项目定位、业务背景与 14 幕内容总纲

### 2.1 项目基本面

- **项目名称**：“禾苗智创”青少年AI成长中心
- **属地与汇报对象**：南湖新区（东栅街道）
- **委托运营管理方**：嘉兴码赛客科技培训有限公司
- **载体规模与定位**：在街道既有“禾苗之夏”品牌（统筹 `11 社区`）基础上，呼应国家 2026 年 4 月《“人工智能+教育”行动计划》，建设一个**全年常态化、全学段贯通、`1000㎡` 专属空间**的青少年 AI 素养实践阵地。
- **核心标语**：“让南湖新区的每一个孩子，在家门口接住AI时代”

### 2.2 四篇汇报叙事主线与自然人话表达结构

[js/data/chapters.js](./js/data/chapters.js) 采用**四段式汇报主线**与 `makeChapter`（`headline + shortSummary`）结构，全站顶部统一左对齐两段式面包屑坐标（如 `第一篇 · 为什么建 / 02 项目定位`），彻底消灭生硬电报体碎片与同句重复：

1. **第一篇 · 为什么建（P01–P04）**：国家 `2030` 普及要求与浙江 `2028` 停招特长生叠加，`2026–2027` 是成果高可见度窗口；把东栅 `11 社区` 暑期公益基础升级为 `1000㎡` 全年实体阵地。
2. **第二篇 · 建成什么（P05–P08）**：`1000㎡` 六大功能区双轨动线 + 校社四步纯公益闭环 + 小初高三阶进阶课程 + `47 项` 教育部白名单出口（不保奖，重真实实践经历）。
3. **第三篇 · 怎么管好（P09–P12）**：街道定方向、码赛客做服务（四条底线写入协议）+ 街道收获 3 项可交付民生资产 + 四道前置风控防线 + 先轻后重全年五阶段推进。
4. **第四篇 · 提请审议（P13–P14）**：提请街道审议四项关键授权事项（含协议生效前置条件）+ 剧场级满屏结语收束。

- **`㎡` 分离渲染铁律**：全站 `1000㎡`、`250㎡`、`200㎡`、`150㎡`、`100㎡` 统一经 `.area-pair` 双 `<span>`（`--font-num` 数字 + `--font-sans` `㎡`）分离渲染。

### 2.3 P01–P14 逐幕宏观剧场级演播索引（V15.0.2）

| 幕 | 所属篇章 | 正向定速时长（反向 `0.8×`） | 标题结论与宏观剧场级装置要点（文字骨架永久 `opacity: 1` 零黑屏） |
| :--- | :--- | :--- | :--- |
| **P01** | 第一篇 · 为什么建 | `1120ms` | **禾苗智创 / 青少年 AI 成长中心**：**全出血建筑映画 × 展览海报刊头**——右侧 `76%` 全出血中庭实景水平/垂直羽化融入主底色（彻底清除旧框体、4 枚图钉、字幕条与角标）；顶部通栏报头（`1px` 中心发丝线展开）+ 超大无衬线刊头主标 + `56×3px` 青琥珀标尺 + 温润衬线标语 + 底部全宽 4 格无框建筑参数铭牌（`1000㎡` / `11 个社区` / `观展 · 听课 · 动手 · 共享` / `嘉兴码赛客科技培训有限公司`）；演播期间上下 `26px` 宽银幕遮幅条 `easeOutQuad` 退收、实景 `scale(1.09→1.00)` 拉远、羽化层内 `118deg` 晨光光束斜扫与 4 格铭牌顶部 `2px` 刻度微梁依次展开（保留 `.scroll-cue`）。 |
| **P02** | 第一篇 · 为什么建 | `1000ms` | **我们要建的不是普通培训班，而是 1000㎡ 社区AI实践阵地**：**【标杆完整保留】中心单缝对开隔断门 + 光学裂隙折射**——`.p02-door-stage` 自 `2px` 竖直光缝对称推开并推送三列论点；竖向光学透镜扫过 `1000㎡` 触发 `scaleY(1.24)` 纵向拉伸折射。 |
| **P03** | 第一篇 · 为什么建 | `1080ms` | **为什么必须现在启动：两大时间窗口正在交汇**：**【标杆完整保留】双向剪刀光闸**——左右闸板在图表绘制区上方真实向内夹逼成 `2026–2027` 亮窗，双政策曲线与交汇点在窄缝内精准落锁。 |
| **P04** | 第一篇 · 为什么建 | `1120ms` | **不是另起炉灶，而是把“禾苗之夏”升级为全年阵地**：**左盘径向天光底盘与 `C¹` 闭环焊合 × 右表五维全宽色带瀑布**——保留 `lineToRingCoords` 与 `.p04-arc-seam` 零卡顿焊合，新增径向矿石青天光底盘与外围 12 月刻度环；右表 5 行自左向右强力铺满青色色带与 `3px` 亮青竖标柱（`0px` 底部居中）。 |
| **P05** | 第二篇 · 建成什么 | `980ms` 入场 + `760ms/720ms` 档 | **1000㎡ 空间布局：六大功能区构成“沃土·脱颖”双轨动线**：**开场磁吸沙盘拼装（对角线仅限开场） + 【内部 `01↔06` 标杆完整保留】**——切入时中心底光展开、`.p05-diag-group` 内 4 道全宽对角坐标轴于 `p: 0.01→0.42` 拉通引导、`01 EXHIBIT` 滑移 `72px→0`、6 块等轴测分区由 `±38px` 离散态磁吸咬合归位；`p: 0.56→0.96` 对角线退收淡出，`p >= 0.98` 及内部 `01↔06` 双向液态波浪切区、圆点切换、2.5D 分层（`p05ZoneAnims: 0`）全过程严格保持 `opacity: 0; visibility: hidden`。 |
| **P06** | 第二篇 · 建成什么 | `1100ms` | **空间怎么活起来：校社四步闭环让公益自然流动**：**四幕全卡色域接力 × 粗体箭桥 × `3.5px` 双轨回流与三方基座托举**——零白块克隆；步骤间设 3 座动态箭桥，卡片依次铺满矿石青/琥珀柔底、展开 `4px` 实心顶梁并大尺度跃起 `14px` 提亮大号序号；底部双轨 `3.5px` 回流脉冲依次铺满深墨青实体底色并托起三方卡 `12px`，汇回 `01` 激起双环共振。 |
| **P07** | 第二篇 · 建成什么 | `1120ms` | **孩子在这里学什么：按小初高规律分层进阶的三阶课程**：**三阶 `20/64/112px` 实体建筑基座柱拔升 × `2.5px` 阶梯光桥**——零 `rotateX`；三座正面展台由 `LEVEL 01/02/03` 全宽渐变基座柱托举至真实大跨度海拔差（`1440`: `184px` / `1280`: `166px`，零重叠），顶部恢复大号淡水印，`2.5px` 渐变折线光桥攀升贯穿 `4px` 顶梁并铺底暖琥珀选题池；保留无障碍微实验弹窗。 |
| **P08** | 第二篇 · 建成什么 | `1080ms` | **白名单竞赛不是“保奖承诺”，而是有方向的实践出口**：**上半 47 格发光方阵墙与三原则横梁卡 + 【底部高亮黄荧光笔标杆保留】**——深墨青海报底自左向右划展（零黑屏），宽幅 47 格方阵墙对角波翻亮，3 枚核心格翻转暖琥珀并垂直射下 3 道导引光束点亮主赛与第 22 项；右栏 3 项原则化作 `4px` 粗柱横梁卡自右推入 `48px→0`；底部黄框荧光笔扫亮 100% 不变。 |
| **P09** | 第三篇 · 怎么管好 | `1080ms` | **委托运营怎么管：街道把握方向与底线，码赛客承接专业服务**：**`3px` 分界光柱大跨度分流 × 四道朱砂重磅闸板**——18 单元格永久 `opacity: 1`；中轴 `3px` 光柱劈通，左右双栏对向推分 `22px` 并铺开深墨青/矿石青阵营色带；底部 4 道闭合红线升级 `4px` 实心顶梁朱砂闸板自 `-26px` 重磅砸落并扫过警示高光。 |
| **P10** | 第三篇 · 怎么管好 | `1080ms` | **街道能收获什么：三项看得见、留得下的民生资产**：**全列宽建筑展柜 × `±38px` 切片巨字剪合 × 实体铭牌铺底**——三列整列升位 `34px→0` 并拉通 `3px` 檐梁与展柜柔光底幕，`01/02/03` 双半切片由 `±38px` 咬合对焦，图标放大至 `44px` 液态填色；底部「街道收获」铺开深墨青/琥珀铜高对比实体铭牌。 |
| **P11** | 第三篇 · 怎么管好 | `1100ms` | **风险与边界：把四道防控防线建在项目启动之前**：**`64px` 宽幅安检光幕 × 5 考核芯片弹射 × 高对比剖面双闸**——光幕自顶向下纵扫，逐行铺开朱砂柔底、`4px` 实心警戒柱与青色关键词底标；风险三 5 项指标化作圆角芯片依次横向弹射（保留 `（非获奖数）`）；风险四 `1F–3F` 实色蓝图填充配「直通地面出口」胶囊，`4F+`/`B1` 双侧朱砂斜栅闸门合拢（四行红字严格垂直居中 `≤ 0.01px`）。 |
| **P12** | 第三篇 · 怎么管好 | `1100ms` | **全年五阶段推进：先做“轻”的跑通闭环，再做“重”的扩规模**：**【标杆完整保留】精密计算尺滑块归位 + 高斯波浪游标**——5 条真比例甘特游标条由左侧 `M1` 停泊线滑行卡位，竖向光学游标扫过 `M1–M12` 触发局部放大波浪。 |
| **P13** | 第四篇 · 提请审议 | `1080ms` | **提请街道审议的四项关键决策事项**：**四项横梁推入 × 实心青章编号 × `02` 金铜高亮封签**——4 项决议自右大跨度推入 `46px→0`，编号翻亮为 `36×36` 实心矿石青方章；核心第 **`02` 项**展开暖铜琥珀高亮框底、`4px` 标柱与实心金铜「协议生效前置条件」封签，左侧游标卡尺全高框定。 |
| **P14** | 第四篇 · 提请审议 | `1160ms` | **“禾苗智创”让每一次好奇，都有家门口的落点**：**绝对中轴对称建筑穹顶 × 碑铭级诗意落幕**——彻底移除左下灰字说明段与偏置弧线；以 `(50%, 46%)` 为圆心绘制 4 圈同心穹顶环 + 12 枚全年方位刻度 + 十字标尺；`p: 0→0.24` 中轴引力光束加速坠落激发双环波与青琥珀渐变底划线（高光严格裁剪于 `.p14-quote-glint-mask`）；居中 **`64px`** 禾苗图腾破土舒展、双向发丝长线、对称双栏落款（`汇报提交 · 南湖新区（东栅街道）` / `委托运营 · 嘉兴码赛客科技培训有限公司`）与居中 `回到首页 ↑`（中轴偏差 `≤ 0.02px`，移动端语义断行不拆词）。 |

### 2.4 对外口径红线清单（100% 逐字锁定）

1. **P08 对外承诺句**：`我们不承诺奖牌，我们承诺的是——每一个参加项目的孩子，都有一段可以被看见的AI实践经历。`
2. **P08 常驻政策红线**：`竞赛结果不得作为招生入学依据`。
3. **P13 第 02 条协议生效前置条件**：`同意委托嘉兴码赛客科技培训有限公司运营，以取得科技类培训资质并进入南湖区白名单为协议生效前置条件。`
4. **P09 底线 04**：`培训收费（如有）须符合非学科监管要求，公益普惠课程不低于约定占比`。
5. **P11 风险三 5 项考核指标**：`公益讲座场次`、`学校覆盖率`、`课程完成率`、`家长满意度`、`竞赛参与度（非获奖数）`。
6. **核心事实数字零丢失**：`2026.04`、`2026–2027`、`2028`、`2030`、`1000㎡`、`11 社区`、`2A·2B`、`47 项`、`第 22 项`。
7. **安全红线**：不添加任何面向内部使用的辅助讲稿浮层，严禁出现任何内部核查备忘信息。

---

## 3. 视觉设计系统、建筑美学标杆与双主题规范

全部视觉令牌集中定义于 [css/tokens.css](./css/tokens.css)，通过 `html[data-theme="dark" | "light"]` 实现一键零闪烁切换。

### 3.1 23 语义令牌双主题表

| 序号 | 语义令牌 | `dark`（Apple Keynote Obsidian · 默认） | `light`（温润米宣 · Warm Parchment） | 用途与对比度 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `--bg-canvas` | `#080A0D` | `#F3EDE2` | 全局主画布纯净底色 |
| 2 | `--bg-radial` | `radial-gradient(..., rgba(14,107,119,0.14), transparent 70%)` | `radial-gradient(..., rgba(14,107,119,0.055), transparent 72%)` | 顶部极微弱静态舞台天光 |
| 3 | `--surface-elevated` | `#101419` | `#FAF6EE` | 柔光象牙米抬升面 / 表格 / 抽屉（零纯白眩光） |
| 4 | `--surface-receded` | `#0C0F13` | `#E8E0D1` | 浅亚麻米退后对比区 / 胶囊底座 |
| 5 | `--surface-anchor` | `#0B4650` | `#0B4650` | 深墨青结构锚点（内文 `#F8F5EE`） |
| 6 | `--surface-hud` | `rgba(16, 20, 25, 0.84)` | `rgba(247, 242, 232, 0.90)` | Whisper Bar / Topbar（fallback `#F7F2E8`） |
| 7 | `--ink-primary` | `#F5F7F8` | `#1C2424` | 深暖炭墨主标题/正文（light **> 13.5:1**） |
| 8 | `--ink-secondary` | `#B8C5CA` | `#3F4A4A` | 次级正文（light **> 7.5:1**） |
| 9 | `--ink-muted` | `#84949A` | `#606663` | 注释 / 图例 / 表头（light **≥ 5.0:1**） |
| 10 | `--ink-faint` | `#5B6B71` | `#878A82` | 纯装饰刻度 / 分隔符号 |
| 11 | `--accent-cyan` | `#3BB8C3` | `#0E6B77` | 矿石青主轨迹与图形 |
| 12 | `--accent-cyan-text` | `#62D0DA` | `#0B5D68` | 青色高亮文字 / 指标 |
| 13 | `--accent-cyan-soft` | `rgba(59, 184, 195, 0.11)` | `#E3ECE8` | 青色柔雾底 |
| 14 | `--accent-amber` | `#E59445` | `#C96B1C` | 暖铜琥珀主图形 / 轨道 |
| 15 | `--accent-amber-text` | `#F0A960` | `#9E4A08` | 小号琥珀文字 |
| 16 | `--accent-amber-soft` | `rgba(229, 148, 69, 0.12)` | `#F4E7D3` | 暖琥珀柔底 |
| 17 | `--alert-red` | `#E06363` | `#B23636` | 独立朱砂警示红（仅 P09 / P11） |
| 18 | `--alert-soft` | `rgba(224, 99, 99, 0.09)` | `#F5E4E1` | 浅警示底（仅 P09 / P11） |
| 19 | `--line-hairline` | `rgba(245, 247, 248, 0.09)` | `#D9D0BF` | `1px` 暖石建筑级发丝分隔线 |
| 20 | `--line-cyan` | `rgba(98, 208, 218, 0.28)` | `#9EB8B4` | 青色激活态发丝框线 |
| 21 | `--line-amber` | `rgba(240, 169, 96, 0.30)` | `#DEC4A2` | 琥珀态发丝框线 |
| 22 | `--line-alert` | `rgba(224, 99, 99, 0.28)` | `#DFB8B3` | 警示态发丝框线（仅 P09 / P11） |
| 23 | `--focus-ring` | `0 0 0 2px #080A0D, 0 0 0 4px #62D0DA` | `0 0 0 2px #F3EDE2, 0 0 0 4px #0E6B77` | `:focus-visible` 高对比焦点环 |

### 3.2 `02 CLASSROOM` 建筑空间美学与字体排版纪律

- **标杆视觉原则**：全站以 P05 `02 CLASSROOM` 为审美标杆——大尺度建筑水印（`.scene-watermark` 由语义令牌 `--wm-opacity` 统一驱动，`dark` `0.135` / `light` `0.10`；P05 `--wm-opacity-p05` `dark` `0.155` / `light` `0.115`；移动端 `≤ 860px` 压低至 `0.055` / `0.06`；P01 已移除被照片遮挡的水印）、纤细 `1px` 发丝坐标标尺、通透暗场/暖宣呼吸感、零重框卡片堆砌与零冗余操作小字说明。各幕根据自身数据语义定制结构，严禁机械照搬三栏或等轴测模板。
- **双主题材质扫光、米宣融底与装置表面令牌**：`css/tokens.css` 维护 `--glint-sheen`、`--glint-cyan`、`--glint-amber` 以及 `V11.0.0` 装置表面令牌 `--shutter-veil`、`--shutter-edge`、`--invert-bg`、`--invert-ink`、`--invert-muted`、`--invert-accent`、`--invert-amber`、`--laser-core`；`light` 主题升级为低眩光「温润米宣」，同步将 `meta[name="theme-color"]` 切为 `#F3EDE2`，P01 浅色封面实景叠加轻度 `sepia(0.08)` 与 `rgba(243, 237, 226, 0.14)` 暖米润色层消除冷白接缝，全站零 `#FFFFFF` 纯白大背景与纯白卡片。
- **零 CDN 字体栈**：`--font-sans` / `--font-serif` / `--font-num` 全部采用跨平台系统字体栈配合 `tabular-nums`，严禁外部字体请求、`SimSun` 与等宽数字。
- **P05 双主题克制色域令牌**：`--p05-z0`–`--p05-z5`（`dark`: `#080A0D / #071519 / #0A1118 / #081615 / #14100C / #0E1114`；`light` 暖米宣: `#F3EDE2 / #EDEBE3 / #EFEAE0 / #E9ECE6 / #F4EADE / #ECE7DD`）与 `--ease-wave: cubic-bezier(0.22, 1, 0.36, 1)`。

---

## 4. 前端技术架构与双端物理隔离引擎规格

### 4.1 零依赖模块架构图（V15.0.2）

```mermaid
flowchart TD
    HTML["index.html<br/>(语义主壳 + 1px 进度线 + 右侧 .arch-rail + 双层灵动岛 Whisper Dock + Topbar + 弹窗)"] --> APP["js/app.js<br/>(URL 解析、.stage-track 纵向轨道挂载与引擎注入)"]
    APP --> DATA["js/data/chapters.js<br/>(deepFreeze 唯一真源 · 四篇叙事主线)"]
    APP --> STORE["js/core/store.js<br/>(响应式状态容器 AppStore)"]
    APP --> MOT["js/core/motion.js<br/>(AtomicStageDirector · 6 步原子流程 · epoch 防竞态 · 灵动岛流光跑道 · 看门狗)"]
    APP --> NAV["js/core/navigation.js<br/>(deck/scroll 双引擎 · .arch-rail 刻度 · 全局 Esc · inert)"]
    APP --> SA["js/scenes/scenes-a.js + motion-a.css<br/>(P01–P05 · 零黑屏文字 · P04 GPU 星环 / P05 双向波浪)"]
    APP --> SB["js/scenes/scenes-b.js + motion-b.css<br/>(P06–P09 · P07 三阶画廊弹窗 / P09 18 格全可读)"]
    APP --> SC["js/scenes/scenes-c.js + motion-c.css<br/>(P10–P14 · P11 居中立面剖面 / P12 真零点甘特 / P14 满屏剧场)"]
    NAV --> MOT
    NAV --> DATA
    SA --> STORE
    SB --> STORE
    SC --> STORE
```

### 4.2 零拖沓 6 步原子定速纵向舞台与双端引擎规格（[js/core/motion.js](./js/core/motion.js)）

- **唯一按需单循环 `rAF`**：所有 `registerBeat` 图形演播与星环拖拽阻尼统一运行在唯一 `tick()` 循环上；一旦 `activeTweens.size === 0`，立即调用 `cancelAnimationFrame` 彻底休眠，确保 **`IDLE_RAF_CALLS_600MS === 0`**。
- **方案 A · 桌面端默认纵向全屏原子舞台（`mode === 'deck'`, `> 860px`）**：
  - 根容器与 `#exhibition-stage` 锁定 `width: 100vw; height: 100dvh; overflow: hidden;`（**`scrollHeight === innerHeight`**，物理消除原生竖向滚动条与系统惯性）；
  - 14 幕在 `.stage-track` 内纵向排布（每幕 `flex: 0 0 100dvh`），通过单一 GPU 属性 `transform: translate3d(0, calc(var(--stage-index) * -100dvh), 0)` 实现整屏丝滑推拉；
  - **`AtomicStageDirector` 6 步原子流程**（`IDLE | PREPARE | SLIDING | SETTLED | ANIMATING`，单调令牌 `epoch++` 防竞态）：
    1. **`PREPARE`**：将目标幕图形/数据层强制重置为 `progress = 0`（主标题、副标题、卡片、表格与正文永久保持 `opacity: 1` 零黑屏）；
    2. **`SLIDING`（`380ms`）**：`cubic-bezier(0.22, 1, 0.36, 1)` 将 `.stage-track` 推至目标幕正位；
    3. **`SETTLED`（`100ms`）**：精准停驻正位 `100ms`，看清标题与 `0%` 初始图形（绝不抢跑）；
    4. **`ANIMATING`（正向 `800–1120ms` / 反向 `~0.8×`）**：固定速度从 `0% → 100%` 演播完毕，期间完全吞掉多余输入（不排队、不加速、不打断）；
    5. **`UNLOCK`（`0ms` 固定缓冲）**：到达 `100%` 的**同一帧**立即切回 `IDLE`；仅在硬上限 **`<= 70ms`**（**绝不续期**）内忽略满足「同方向 + 间隔 `< 45ms` + `|deltaY|` 严格递减且 `< 18`」的触控板残余微弱尾波，任何按键、点击、反向滑动或新波峰 **`0ms` 瞬间响应**；
    6. **`IDLE`**：立刻响应下一次滑动或指令。
  - **Whisper Dock 灵动岛流光跑道（V12.1.0 · 方案 A，彻底取代旧底缘 `.beat-progress-bar`）**：
    - 双层防抖分离结构：底层 `.whisper-island-shell` 承载毛玻璃底板、液态内充光膜（`--dock-liquid-fwd` / `--dock-liquid-rev`）、`2px` 圆角 SVG 外缘流光跑道 `<path pathLength="1">`（全局唯一 `dock-grad-fwd` / `dock-grad-rev`）与外缘解锁脉冲环 `.whisper-unlock-pulse`；顶层 `.whisper-island-content` 承载全部按钮与文字，演播期间 100% 锐利静止零缩放。
    - 双向极性对称反馈（覆盖普通幕切幕与 P05 内部 `01↔06` 切区）：正向（`dir = +1`）矿石青外缘顺时针充满（`stroke-dashoffset: 1 → 0`）+ 液态内充从左向右 `scaleX(0 → 1)`；反向（`dir = -1`）丝滑切换暖铜琥珀色，外缘逆时针收回（`stroke-dashoffset: 0 → 1`）+ 液态内充从右向左 `scaleX(1 → 0)`。
    - 呼吸舒展与瞬时解锁脉冲：`ANIMATING` 期间强制 `opacity: 1` 并纯 GPU 微幅舒展 `scale(1.02, 1.06)`（零 `width` 重排）；抵达 `100%` 并切回 `IDLE` 的同一帧（`0ms` 延迟！），外壳触发绑定 `epoch` 的 `240ms` WAAPI 阻尼回弹，`.whisper-unlock-pulse` 向外释放 `300ms` 非阻塞发丝脉冲环（`scale(1,1) → (1.07, 1.48)`）；移动端 `390×844`、`?mode=scroll`、`?motion=off` 与 `prefers-reduced-motion` 下安全跳过。
    - 几何尺寸通过 `measureIsland()` 在 `start()` 与防抖 `resize` 中缓存，**`render(p)` 内零布局读取**。
  - **防卡死与自愈**：所有定时器、`rAF` 回调与 WAAPI 句柄绑定 `epoch` 校验；`2200ms` 可暂停看门狗杜绝死锁；`P` 键精确冻结/续播（含 `stageTimer`、`watchdog`、WAAPI 与 `rAF`）；高优先级跳转（`.arch-rail`、目录、P05 圆点、`跳过本幕 ↓`）即时打断清理；监听 `visibilitychange`、`blur`、跨 `860px` `resize` 与全局 `Esc` 自动收尾回 `IDLE`；弹窗/抽屉开启时对 `#exhibition-stage`、`whisperBar`、`scrollTopbar` 与 `.arch-rail` 同步施加 `inert`。
- **方案 B · 移动端默认及桌面可选自由长卷（`mode === 'scroll'`，`≤ 860px` 视口优先自愈）**：
  - **视口优先硬规则**：无论 URL 是否携带 `?mode=deck`，只要 `window.innerWidth <= 860` 强制切入 `data-mode="scroll"`，彻底解除 `100dvh; overflow: hidden` 锁死；跨 `860px` 防抖 `resize` 实时热切换并复位 `.stage-track` 的 `translate3d` 与 `--stage-index`；桌面端默认 `deck` 不再主动向 URL 写入 `?mode=deck`，避免分享链接污染手机端；
  - **移动端专属 `50px` 吸顶栏（`.scroll-topbar`）**：`≤ 860px` 彻底隐藏 `.whisper-bar`、`.arch-rail` 与全站 `.scene-watermark`（杜绝水印压标题）；顶栏左置简洁章节指示（如 `01 / 14 · 封面`），右置严格 3 枚 `40×40px` 纯图标按钮（`gap: 6px`：昼夜切换 / 目录抽屉 / GitHub 外链），底缘内嵌 `2px` 矿石青全卷滚动进度细线（被动 `scaleX` 更新，零 `rAF` 驻留）；
  - **100% 纯原生无锁滚动与画册重排**：彻底移除一切 `wheel` / `touchmove` `preventDefault()` 与强拉定位逻辑；离屏板块初始化严格为 `progress = 0`（文字永久 `opacity: 1`）；由 `IntersectionObserver`（`threshold: [0, 0.18]`、`visH >= vh * 0.28`）在滚入视口时独立定速演播至 `100%`。全 14 幕按 `≤ 860px` 原生建筑画册精修：P01 上下三段式全宽海报、P02 去 `<br>` 与汇聚线、P03 专属 `420×220` SVG 图表（`≤ 560px` 单列双卡）、P04 删除线对比、P05 独立横向触控 6 区芯片栏 + `680:416` 等比模型与统一卡片（隐藏水印与虚线）、P06/P10 全宽纵排、P07 左侧 `4px` 渐进色条三阶卡（隐藏叠加数字水印）、P08 限宽汇流点阵、P09 红框圆角卡与浅青街道主导底带（隐藏变形 `p09-gr-svg`）、P11 楼层标牌居中无穿线（隐藏扫线小短横）、P12 单行横滑月份条（高 `30px`）、P13 统一标题区与规整卡片、P14 中轴穹顶居中且语义断行。
- **无障碍与暂停降级**：`P` 键冻结或恢复全部动画，`G`/`M` 键唤起目录抽屉，`V` 键切换长卷/原子舞台，`Esc` 随时退出目录/弹窗或收尾解锁，`?motion=off` 与 `prefers-reduced-motion: reduce` 直出清晰最终态。
- **9 大原生确定性动效原语（`js/core/motion.js` 导出，全确定性映射 `p ∈ [0, 1]`）**：
  1. **建筑级微弹性缓动（`subProgress` + `easeSpring(t, overshoot = 0.04)`）**：分窗映射与克制的 `2%–5%` 阻尼过冲回弹；
  2. **动态渐变推进器（`setGradientSweep`）**：实时推进 SVG `<linearGradient>` / `<radialGradient>` 端点与光头（全站 23 处 `<defs>` ID 按幕前缀全局唯一，`p <= 0.01` 自动收隐光尖）；
  3. **主题感知色相平滑转化（`lerpColor` + `resolveThemeColor`）**：支持跨主题即时切换的 RGB 线性色相形变（如 P04 暖铜琥珀 → 矿石青）；
  4. **SVG 路径顶点插值（`lerpPathPoints`）**：同拓扑路径控制点 60fps 几何形变（P01 准星、P03 交汇菱形/圆环、P13 锁梁咬合、P14 禾苗抽芽舒叶）；
  5. **单次材质扫光与水印微漂移（`applyGlint` + `applyWatermarkDrift`）**：斜切 `115deg` 高光带落定单次掠过，`ANIMATING` 期间水印执行克制纵深微漂移并于 `p = 1` 回归 `transform: none`；
  6. **引力加速度缓动（`easeGravity`）**：驱动 P14 引力光滴加速坠落；
  7. **机械顿挫卡位缓动（`easeSnapClick`）**：驱动 P04 3D 翻牌、P09 官印落章、P13 卡尺锁死；
  8. **高斯局部波峰函数（`gaussianWave`）**：驱动 P12 计算尺月份刻度波浪放大与 P14 同心圆弧相移涟漪；
  9. **弹性线→环拓扑映射器（`lineToRingCoords`）**：驱动 P04 11 枚社区节点与脊柱路径从水平暖琥珀直线真实弯折为圆环（并配独立 `.p04-arc-seam` 连续焊合）。
- **60fps 零布局抖动与稳态 GPU 纪律（V11.1.0）**：
  - `registerBeat` 支持 **`onPrepare()`** 生命周期钩子，仅在 `PREPARE`（帧循环外）及防抖 `resize`（`120ms`）缓存布局几何（如 P07 断点、P11 `ledgerH`、P13 `rowBoxes`），全站 **`render(p)` 内零布局读取 API 调用**；
  - `applyGlint`、`applyWatermarkDrift`、P04 文本/颜色/路径与 P12 阶段徽标均加入值变化脏检查；
  - 尾帧保持稳态 `translate3d(0px, 0px, 0px)` 消除合成层卸载顿挫；`.scene-watermark`、`.p04-ring-side`、`.p06-track-stage`、`.p07-hydraulic-stage`、`.p11-ledger--v6`、`.p12-gantt-v6`、`.p13-list--v7`、`.p14-wrap` 施加 `contain: layout paint` 缩小重绘边界。
- **极简控场与下滑指引（V12.1.0）**：
  - 桌面端底部 **Whisper Dock 灵动岛**（`.whisper-bar`）为 **`343×34px`** 双层分离毛玻璃胶囊：`‹ 01 / 14 · 为什么建 › | ☀ 昼 ⛶ [GitHub 图标 + GitHub]`（最右侧内联 GitHub 按钮带显式 `GitHub` 文字标签直达仓库 `https://github.com/ziangqwq/hemiao-ai-center-web`，新标签页安全打开 `rel="noopener noreferrer"`），演播时熔铸双向 SVG 跑道与液态内充反馈；
  - P01–P03 底部居中渲染纯 CSS 动画、零 `rAF` 的 **`.scroll-cue`** 胶囊（鼠标滚轮滑动 + 双向下箭头交错律动，点击直达下一幕）；`deck` 模式于 P01–P03 预留 `padding-bottom: clamp(102px, 12vh, 120px)` 保证 `1280×800` 及以上全视口零遮挡。

### 4.3 `AppStore` 状态字段字典（[js/core/store.js](./js/core/store.js)）

| 组别 | 状态键 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| **1 · 视图 / 主题 / 导航 / 动效** | `mode` | `'deck'`（≤860px 取 `'scroll'`） | `'deck' \| 'scroll'` |
| | `theme` | `'dark'` | `'dark' \| 'light'` |
| | `activeChapter` | `'p01'` | 当前活跃幕 `'p01'..'p14'` |
| | `direction` | `1` | 翻幕方向 `1 \| -1` |
| | `drawerOpen` | `false` | 四篇汇报目录抽屉开关 |
| | `reducedMotion` | OS 媒体查询 | 系统 `prefers-reduced-motion` |
| | `motionMode` | `'full'` | `?motion=full \| calm \| off` |
| | `motionPaused` | `false` | `P` 键 / `⏸/▶` 全局冻结 |
| **2 · P04 星环演进** | `p04Progress` | `0` | 拖拽进度 `0`–`100` |
| **3 · P05 空间透视** | `p05Zone` / `p05Exploded` | `0` / `false` | 当前分区与平面/立体分层态 |
| **4 · P07 微实验弹窗** | `p07ActiveLab` | `null` | `null \| 'primary' \| 'middle' \| 'high'` |
| | `p07PrimaryPattern` / `Steps` / `Weights` | 禾苗 / `0` / `[0.35,0.35,0.35]` | 小学段像素训练状态 |
| | `p07MiddlePrompt` / `p07HighScenario` | `0` / `0` | 初中段幻觉与高中段管线索引 |

### 4.4 P05 双向逐档液态波浪剧场规格（Z1–Z7）

- **舞台容器硬约束**：`.p05-stage--bleed` 宽度铺满视口、`position: relative; overflow: hidden;`；Z1–Z5 均采用 `position: absolute; inset: 0; overflow: hidden;`，禁用 `position: fixed`。
- **双向擦除与可读性修复**：
  - 下滑（`dir = +1`）：Z2 幕布自 `-118% → 0%` 顶到底波浪擦除（`740ms` 锁定 + 底缘进度条 `scaleX: 0 → 1`）；
  - 上滑（`dir = -1`）：Z2 幕布添加 `.is-reverse` 翻转波浪边至顶部，自 `118% → 0%` 底到顶反向擦除（`700ms` 锁定 + 底缘进度条 `scaleX: 1 → 0`）；
  - 右侧单句定位栏切换仅做 `140ms` 轻柔过渡（最高 `blur(4px)`、最低 `opacity: 0.60`），`200ms` 中线替换文案后立即锐化回 `opacity: 1; filter: none`，根治模糊发暗问题。
- **可控与快捷跳过**：支持底栏 `01–06` 圆点直达、点击 2.5D 模型或右上 `平面视图 / 立体分层` 胶囊切换透视，以及右下角 **`跳过本幕 ↓`** 快速直达 P06。

---

## 5. 仓库目录结构与文件清单

```text
hemiao-ai-center-web/
├── index.html                  # 主入口外壳（资源 `?v=15.0.0` 防缓存）、静态微肌理层 `.stage-grain`、玻璃精雕灵动岛 Whisper Dock、50px 移动端 Topbar 与弹窗
├── .nojekyll                   # 禁用 GitHub Pages 默认 Jekyll 解析
├── .gitignore                  # Git 忽略规则
├── LICENSE                     # MIT License（Copyright 2026 ziangqwq）
├── README.md                   # 项目简介、在线入口、快捷键与本地启动说明（v15.0.2）
├── WHITEPAPER.md               # 本项目白皮书（v15.0.2，单一权威文档）
├── assets/
│   ├── cover_hero_dark.jpg     # 暗调羽化挑高中庭封面图（dark 默认，1200×900）
│   └── cover_hero_blended.jpg  # 挑高中庭浅色封面图（light 温润米宣 `sepia(0.08)` + 暖米润色融底）
├── css/
│   ├── tokens.css              # 23 双主题语义设计令牌（dark Obsidian / light 温润米宣 `#F3EDE2`）+ P05 暖宣色域 + 装置/融底令牌
│   ├── layout.css              # 桌面 100dvh 零惯性舞台、`.arch-rail`、Whisper Dock、`50px` `.scroll-topbar` 与 `≤ 860px` 画册节奏
│   ├── scenes.css              # P01–P14 极简建筑感共享样式与 `≤ 860px` 移动端卡片/时间线/米宣融底规则
│   ├── motion.css              # `.scene-watermark`、零黑屏动效原语（已移除旧 `.beat-progress-bar`）
│   ├── motion-a.css            # P01–P05 样式（含 P01 移动端三段式海报、P04 居中演进标、P05 `.p05-mob-chips` 与统一卡片）
│   ├── motion-b.css            # P06–P09 样式（P06 纵排卡、P07 三阶渐进色条卡、P09 键值卡与全可读表）
│   └── motion-c.css            # P10–P14 样式（P11 移动卡片左留白、P13 移动隐去卡尺、P14 中轴穹顶与 64px/56px 禾苗图腾）
└── js/
    ├── app.js                  # 启动入口：视口优先模式判定、URL 解析、14 幕挂载与 `?v=14.0.0` 导入
    ├── data/
    │   └── chapters.js         # 导出四篇叙事主线深度冻结真源（含海报版 P01 与极简中轴 P14）
    ├── core/
    │   ├── store.js            # 响应式 AppStore
    │   ├── navigation.js       # 双模式引擎（干净 URL、`#F3EDE2` theme-color、`2px` Topbar 阅读进度与 ScrollSpy）
    │   └── motion.js           # AtomicStageDirector（跨 `860px` 热切换 + `threshold:[0,0.18]` + `epoch` 防竞态 + 灵动岛跑道）
    └── scenes/
        ├── scenes-a.js         # P01–P05 零黑屏定速演播（P05 `.p05-mob-chips` 触控芯片与移动无对角线缓存）
        ├── scenes-b.js         # P06–P09 零黑屏定速演播与 P07 tablist 微实验弹窗（移动端等平基线）
        └── scenes-c.js         # P10–P14 零黑屏定速演播（P11 立面剖面 / P14 中轴穹顶）
```

---

## 6. 质量保障、自动化巡检与多视口验收基线

### 6.1 `v15.0.2` 实测验收结论（`2026-12-29`）

基于 `http://127.0.0.1:8848/?cb=1502&nolive=1#p01` 运行 `verify_v15_0_2.mjs`，实测 **`9 / 9 PASS`（failed: 0）**，并完成暗/亮双主题 `p02`、`p03`、`p05_01`、`p05_02_midwave`、`p05_02_settled` 共 10 张截图人工核验：

- **全站水印严格 1:1 回溯 `v14.1.0`（`7c42553`）实证**：
  - `git diff 7c42553` 对 `css/motion.css`、`css/tokens.css` 水印令牌及 `css/motion-a.css` `.p05-watermark` 均为 **零差异**；
  - 双主题下 `.scene-watermark` 与 `.p05-watermark` 计算样式均为 `fontWeight: "700"`、`webkitTextStrokeWidth: "0px"`、`maskImage: "none"`，`--wm-stroke*` / `--wm-fill*` 均未定义；暗色 `opacity: "0.135" / "0.155"`、亮色 `opacity: "0.1" / "0.115"`；
  - 移动端 `390×844` `allWmHidden: true`、`scrollW === 390`；
- **P05 波浪落定竞态修复实证**：幂等 `finishCurtainOnce` 修复后，暗/亮双主题切换至 `02 CLASSROOM` 后 `z1Watermark.textContent === "02 CLASSROOM"` 均 100% 稳定落位，`.p05-enter-backdrop` `display: "none"`、`.p05-stage` `transitionDuration: "0s"`；
- **零退化与满帧 60fps**：保留全部 `v15.0.0` 其余 UI 精雕（`grainExists: true`、`actLabels: ["I","II","III","IV"]`、`p02BannerW: 1440`、`p08Align: topDiff 0 / botDiff 0`、`p13AsideBg: transparent`、`p14SealCenterDelta: 0`、`dupeNums: 0`、`p05ZoneAnims: 0`）；`defsCount: 32 (dupes: [])`、`areaPairs: 11 (badPairs: 0)`、`instantUnlock: 0.8ms`、**`idleRaf600ms: 0`**；7 幕满帧 **`avg 16.7ms / p95 16.7–16.8ms / max 16.8ms`**；防缓存同步 **`?v=15.0.2`**（19 处）。

### 6.2 `v15.0.1` 历史基线（`2026-12-29`）

基于 `http://127.0.0.1:8848/?cb=1501&nolive=1#p05`（及 `#p01` 全量回归）依次运行 `verify_v15_0_1.mjs` 与 `verify_v15_0.mjs`，实测 **`4 / 4 PASS` + `11 / 11 PASS`（failed: 0）**，并人工核验 `dark` / `light` 双主题共 6 张 P05 截图（`01 落定`、`01→02 波浪中段`、`02 落定`）：

- **P05 水印一致性与零变浓实证（`verify_v15_0_1.mjs`）**：
  - 双主题 `z1Watermark` 与 `z2Watermark` 计算 `opacity` 均为 `"1"`（`z1InlineOp: ""`），彻底消除波浪结束瞬间的透明度骤降；
  - `dark` 与 `light` 的 `02` 波浪中段（`dark: top 293.2, left 580.8`）与落定态（`top 293.2, left 580.8`）对齐 **`0.0px` 无位移跳变**；
  - `.p05-enter-backdrop` 计算 `display === "none"`，`.p05-stage` `transitionDuration === "0s"`，切至 `03 MAKER LAB` 即刻命中精确底色（`dark: rgb(10, 17, 24)` / `light: rgb(239, 234, 224)`），零滞后变浓回闪。
- **全站零退化与满帧 60fps（`verify_v15_0.mjs`）**：`hasModeParam: false`、`dockW: 343 / dockH: 34 / ghText: "GitHub"`、`defsCount: 32 (dupes: [])`、`areaPairs: 11 (badPairs: 0)`、`p05ZoneAnims: 0`、`p08Align: topDiff 0 / botDiff 0`、`p14SealCenterDelta: 0`、`instantUnlock: 1.2ms`、**`idleRaf600ms: 0`**；全部 7 幕满帧 **`avg 16.7ms` / `p95 16.7ms` / `max 16.8ms`**；全图防缓存同步至 **`?v=15.0.1`**（19 处）。

### 6.3 `v15.0.0` 历史基线（`2026-12-29`）

基于 `http://127.0.0.1:8848/?cb=1500&nolive=1#p01` 运行 `verify_v15_0.mjs` 执行 **11 项博物馆级 UI 精雕、桌面 1280/1440 双主题零碰撞、60fps 遥测与移动端三视口回归断言**，实测 **`11 / 11 PASS（failed: 0）`**，并完成桌面暗色 9 幕、桌面温润米宣 9 幕、`1280×800` 及移动端 `390×844` 9 幕全部 29 张截图（含微调后 6 张复核图）人工精检：

- **博物馆级 UI 精雕实证（`v150_museum_ui_craft`）**：
  - `grainExists: true`（零 `rAF` 静态宣纸/黑曜石微噪肌理）、`wmStroke` 空心蓝图水印生效、`actLabels: ["I", "II", "III", "IV"]`、Whisper Dock `343×34px`（含 `GitHub`）玻璃高光精雕；
  - `dupeNums: { p06Big: 0, p07Wm: 0, p10Num: 0 }`（彻底清除 P06/P07/P10 重复双编号）；
  - `p02BannerW: 1440 / innerW: 1440 / scrollW: 1440`（全出血深墨青宣言横幅零横向溢出，且 `1000㎡` 基线 `-0.14em` 精准齐平衬线行高）；
  - **`p08Align: { posterH: 445, indexH: 445, topDiff: 0, botDiff: 0 }`**（左右严格上下齐平）；
  - `p05ZoneAnims: 0`（三面建筑光照梯度 + 屋顶脊线高光 + 网格底板 + 偏置接触影）；
  - `p13AsideBg: "rgba(0, 0, 0, 0)"`（移除左侧孤岛灰盒，升格瑞士非对称衬线双栏）；
  - **`p14SealCenterDelta: 0`**（双环建筑印章框与禾苗图腾严格同心）；
  - `1280×800` 全部改造幕零 Dock 碰撞、`pureWhiteCards: 0`、`mobile_390` `p03RatioDiff: 0` / `p05RatioDiff: 0` / `allWmHidden: true` / `sceneOverflows: []`；
- **性能与零退化基线**：`hasModeParam: false`、`defsCount: 32 (dupes: [])`、`areaPairs: 11 (badPairs: 0)`、`instantUnlock: 1.6ms`、**`idleRaf600ms: 0`**、P04/P09（18 格 `opacity: 1`、`openRects: 0`）/P11（`≤ 0.5px`）/合规口径/禁词 `0` 命中全过；7 幕 60fps 遥测：
  - `P02`: `61` 帧，`avg 16.7ms` / `p95 16.7ms` / `max 16.8ms`
  - `P05`: `59` 帧，`avg 16.7ms` / `p95 16.7ms` / `max 16.7ms`
  - `P06`: `66` 帧，`avg 16.9ms` / `p95 16.8ms` / `max 33.4ms`
  - `P07`: `68` 帧，`avg 16.7ms` / `p95 16.7ms` / `max 16.7ms`
  - `P09`: `63` 帧，`avg 17.2ms` / `p95 16.8ms` / `max 50.0ms`
  - `P10`: `65` 帧，`avg 16.7ms` / `p95 16.7ms` / `max 16.8ms`
  - `P14`: `70` 帧，`avg 16.7ms` / `p95 16.7ms` / `max 16.8ms`
- **统一防缓存**：`?v=15.0.0` 覆盖 `index.html`（8 处）与全部 11 条 ES Module 相对 `import`（共 19 处）。

### 6.4 `v14.1.0` 历史基线（`2026-12-29`）

- 移动端全幕排版精修与畸形图表重构（P03 专属 `420×220` 图表、P08 汇流线、P11 楼层标牌居中、隐藏移动端水印），`verify_v14_1.mjs` **`11 / 11 PASS`**，三视口全部 `ratioDiff: 0`（commit `7c42553`）。

### 6.5 `v14.0.0` 历史基线（`2026-12-29`）

- 温润米宣护眼浅色（`#F3EDE2`，零纯白卡）、视口优先模式自愈、`50px` 移动端吸顶栏与 14 幕画册重排，`verify_v14_0.mjs` **`18 / 18 PASS`**，6 幕满帧 `avg 16.7ms` / `p95 16.7–16.8ms` / `max 16.8ms`，`instantUnlock: 1ms`，`idleRaf600ms: 0`（commit `496dd4a`）。

### 6.6 `v13.0.0` 历史基线（`2026-12-29`）

- 首尾破格：P01 全出血映画海报（`1120ms`）与 P14 绝对中轴对称建筑穹顶落幕（`1160ms`，偏差 `≤ 0.02px`），`verify_v13_0.mjs` **`15 / 15 PASS`**，6 幕满帧 `avg 16.7ms` / `max 16.8ms`，`instantUnlock: 0.8ms`，`idleRaf600ms: 0`（commit `b89186f`）。

### 6.7 `v12.1.0` 历史基线（`2026-12-29`）

- P01 晨光羽化与 L 型取景框、P05 对角线仅限开场退隐、双层分离 Whisper Dock 灵动岛流光跑道（`343×34px`），`verify_v12_1.mjs` **`17 / 17 PASS`**，7 幕满帧 `avg 16.4–16.6ms` / `max 16.8ms`，`instantUnlock: 1ms`，`idleRaf600ms: 0`（commit `17c53c3`）。

### 6.8 `v12.0.0` 历史基线（`2026-12-29`）

- 11 幕全站宏观剧场级动效统一（保留 P02/P03/P12、P05 内部波浪与 P08 底部黄框标杆），`verify_v12_0.mjs` **`23 / 23 PASS`**，11 幕满帧 `avg 16.4–16.5ms` / `max 16.8ms`，`idleRaf600ms: 0`，`defsCount: 24 (dupes: [])`（commits `8e6a971`、`81bb03e`）。

### 6.9 `v11.1.0` 历史基线（`2026-12-28`）

- P04 `C¹` 连续焊合、P06 精密琴键与底部三方电路、P07 液压阶梯拔升、全站 `onPrepare()` 缓存实现 6 幕满帧 `avg 16.4–16.6ms` / `max 16.8ms`，`21 / 21 PASS`（commit `ca90f1d`）。

### 6.10 `v11.0.0` 历史基线（`2026-12-28`）

- 14 幕实体装置艺术（P01–P04 / P06–P14 零重复物理/光学机械装置，保留 P05/P08 双标杆），`44 / 44 PASS`（commit `9e82626`）。

### 6.11 `v10.0.0` 历史基线（`2026-12-28`）

- Whisper Dock 显式 `GitHub` 标签（`345×34px`）、水印回调（`0.135/0.155` dark，`0.105/0.12` light）、5 大原生动效原语与 P01–P14 有机演播，`107 / 107 PASS`（commit `591f411`）。

### 6.12 `v9.3.0` 历史基线（`2026-12-28`）

- 提亮背景大字水印（dark `0.16` / `0.18`，light `0.125` / `0.145`），底部 Whisper Dock 右侧新增 GitHub 图标链接入口（`294×34px`），`101 / 101 PASS`（commit `39344b7`）。

### 6.13 `v9.2.0` 历史基线（`2026-12-28`）

- 提亮背景大字水印并删除 P01 被遮水印、修复 P05 切区板块跳动 bug、移除 P05/P06 多余小字说明、重塑 P08 高亮黄承诺句矩形，`101 / 101 PASS`（commit `b524432`）。

### 6.14 `v9.1.0` 历史基线（`2026-12-28`）

- 移除 P01 `开启汇报 →` 按钮、P01–P03 新增纯 CSS `.scroll-cue` 下滑胶囊指引、底部 Whisper Dock 精简至 `266×34px`，`95 / 95 PASS`（commits `43b41d7`、`3252c74`）。

### 6.15 `v9.0.0` 历史基线（`2026-12-28`）

- 升级 `.stage-track` 纵向轨道与 `AtomicStageDirector` 6 步原子流程、双向 `.beat-progress-bar`、`epoch` 防竞态与长卷/移动端防吞动画，`89 / 89 PASS`（commit `badc5f6`）。

### 6.16 `v8.0.0` 历史基线（`2026-12-28`）

- 物理隔离桌面 `deck`（`FixedBeatStageDirector` + `.arch-rail`）与移动/长卷无锁 `scroll`，`IDLE_RAF_CALLS_600MS === 0`（commit `1a0a90d`）。

### 6.17 `v7.0.0` 历史基线（`2026-12-28`）

- 引入 `BidirectionalBeatDirector`、`100svh` 独立舞台、P05 双向液态波浪、P04 居中与 P11 `0.5px` 垂直居中（commit `cbfef8c`）。

### 6.18 `v6.0.0` 历史基线（`2026-12-28`）

- 引入按需单循环 `ScrollChoreographer`（静息 `rAF = 0`）、四篇叙事主线重写、P04 GPU 星环、P07 三阶画廊、P09 `minOpacity: 1` 及 P11 极简建筑立面剖面 SVG（commit `9f7ff74`）。

### 6.19 `v5.0.0` 历史基线（`2026-12-28`）

- 交互收敛、文案重构为 `headline + shortSummary`、落地 `waveCurtain` 双层 SVG 波浪幕布与 P05 7 层自演播舞台（commit `9400295`）。

### 6.20 `v4.1.0` 历史基线（`2026-12-28`）

- 14 / 14 幕演播覆盖、`leakedCount: 0`、1920 / 1280 / 390 零溢出与 `P` 键暂停验证通过（commit `5c63d37`）。

### 6.21 `v4.0.0` 历史基线（`2026-12-28`）

- 静态合规、双主题 23 语义令牌、`1440×900` / `1280×720` / `390×844` 零溢出零黑屏（commit `ec1b73d`）。

---

## 7. 本地开发、内容维护与 GitHub Pages 部署指南

### 7.1 本地静态预览

```bash
python3 -m http.server 8848 --directory /Users/ziang/.gemini/antigravity/scratch/hemiao-ai-center-web
```

- **桌面零拖沓 6 步原子定速纵向舞台（默认推荐）**：`http://127.0.0.1:8848/#p01`
- **纯原生无锁自由长卷模式**：`http://127.0.0.1:8848/?mode=scroll&theme=dark#p01`
- **温润米宣主题（Warm Parchment）**：`http://127.0.0.1:8848/?theme=light#p01`
- 动效等级参数：`&motion=full`（默认完整定速图形演播）、`&motion=calm`、`&motion=off`（关闭动效，直出静态最终态）；演播中按 **`P`** 键冻结/恢复。

### 7.2 GitHub Pages 部署与日常更新

仓库已开启 GitHub Pages（源分支 `main`，目录 `/`），包含 `.nojekyll` 标记：

```bash
git add .
git commit -m "feat/docs: describe change and sync whitepaper"
git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push origin main
```

约 30～60 秒后自动生效于 https://ziangqwq.github.io/hemiao-ai-center-web/ 。

### 7.3 每次修改后的白皮书同步检查清单

- [ ] 更新顶部元信息的 `当前版本` 与 `最后更新`；
- [ ] 在第 1 章 `版本演进与变更日志` 追加本次变更记录；
- [ ] 若调整了文案/指标/红线，同步更新第 2 章；
- [ ] 若调整了配色/字体/动效/主题，同步更新第 3 章；
- [ ] 若调整了引擎/状态键/文件结构，同步更新第 4、5 章；
- [ ] 若执行了新一轮巡检，同步更新第 6 章（确保节号连续无重复）。
