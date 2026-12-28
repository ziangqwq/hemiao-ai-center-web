# 《“禾苗智创”青少年AI成长中心》交互式数字展厅 · 项目白皮书

> **文档元信息**
> - **项目名称**：`hemiao-ai-center-web`（“禾苗智创”青少年AI成长中心交互式 HTML5 数字展厅）
> - **当前版本**：`v10.0.0`（主题：**「建筑光影与有机形变（Organic Architectural Motion）+ GitHub 显式入口 + 水印精细回调」**）
> - **基准版本**：`v9.3.0`（commit `39344b7`）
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
| **`v10.0.0`** | `2026-12-28` | **「建筑光影与有机形变（Organic Architectural Motion）+ GitHub 显式入口 + 水印精细回调」（当前版本）** | 1. **Whisper Dock 新增 `GitHub` 文字标签**：底部浮标 GitHub 入口补齐图标+文字 `GitHub`（尺寸收敛为 **`345×34px`**）；<br>2. **水印亮度微调回调与双主题高光令牌**：`dark` `--wm-opacity: 0.135` / `--wm-opacity-p05: 0.155`（`light` `0.105` / `0.12`；移动端 `0.095` / `0.105`），新增双主题扫光令牌 `--glint-sheen` / `--glint-cyan` / `--glint-amber`；<br>3. **5 大原生灵动动效原语**：`js/core/motion.js` 导出 `subProgress`、`easeSpring`、`setGradientSweep`、`lerpColor`（含 `resolveThemeColor`）、`lerpPathPoints`、`applyGlint`、`applyWatermarkDrift`（零外部依赖、静息 `rAF = 0`）；<br>4. **P01–P14 一幕一景有机演播**：全站 22 处 SVG `<defs>` ID 全局唯一零冲突，覆盖流光描边、面积渐变填充、暖琥珀→矿石青动态色相转化、P05 液面高光与纯 `rAF` 弹簧拔高（`p05ZoneAnims: 0` / `p05ExplodeAnims: 0`）、P08 斜切角荧光笔刷扫亮与单次扫光、P11 建筑材质渐变与百叶展开、P13 锁梁咬合形变、P14 禾苗抽芽舒叶形变；资源防缓存参数升级为 `?v=10.0.0`。 |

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

### 2.3 P01–P14 逐幕内容与定速图形演播索引（V10.0.0）

| 幕 | 所属篇章 | 正向定速时长（反向 `0.8×`） | 标题结论与灵动演播要点（文字骨架永久 `opacity: 1` 零黑屏） |
| :--- | :--- | :--- | :--- |
| **P01** | 第一篇 · 为什么建 | `860ms` | **“禾苗智创”青少年AI成长中心**：已移除被照片遮挡的 `AI 2026` 水印、中庭实景极微缓推镜；十字坐标 `1px` 标线通过 `p01-grad-cross-h/v` 流光笔尖展开，4 处空间锚点由细十字**几何形变展开为坐标准星**并激起单圈淡青同心涟漪；底部居中呈现 `.scroll-cue` 动态胶囊指引。 |
| **P02** | 第一篇 · 为什么建 | `860ms` | **我们要建的不是普通培训班，而是 1000㎡ 社区AI实践阵地**：`1000㎡` 水印同步微漂移；3 条汇聚曲线升级为 `p02-grad-beam-0/1/2` 流动渐变光束，抵达中心 `1000㎡` 深青宣言面板后触发**径向渐变充能 + `2.5%` 微弹性落定 + 单次斜切扫光**，底部居中 **`继续向下滑动`** 指引。 |
| **P03** | 第一篇 · 为什么建 | `960ms` | **为什么必须现在启动：两大时间窗口正在交汇**：`2026—2030` 水印轻微横向漂移；双政策曲线同步拉出**纵向渐隐面积渐变填充**（`p03-grad-cyan-area` / `p03-grad-amber-area` + `p03-clip-area`，零值隐藏杜绝端点微点）；交汇点触发**琥珀菱形 → 圆环形变脉冲**，`2026–2027` 窗口带柔光垂落，底部居中 **`继续向下滑动`** 指引。 |
| **P04** | 第一篇 · 为什么建 | `1000ms` | **不是另起炉灶，而是把“禾苗之夏”升级为全年阵地**：`360°` 水印微漂移；11 社区轨道从暖琥珀“暑期弧”沿贝塞尔张力舒展为 360°“全年阵地环”，同步执行 **暖铜琥珀 → 矿石青动态 `lerpColor` 色相转化**（读取主题令牌）；11 节点依次波浪微跃；右侧 5 维对照表逐行扫过柔和矿石青底色（保留星环正下方居中状态演进标 `0px` 对齐与直接拖拽）。 |
| **P05** | 第二篇 · 建成什么 | `800ms` 入场 + `760ms/720ms` 档 | **1000㎡ 空间布局：六大功能区构成“沃土·脱颖”双轨动线**：全站美学标杆（`02 CLASSROOM` 水准），Z2 双层 SVG 液态波浪切缘叠加 **`p05-grad-wave-edge` 高光液面描边**（正反向自适应）；2.5D 选中功能区通过纯 `rAF` 弹簧 `onSubProgress` **弹性拔高 + 唯一 `p05-${slotRole}-glint` 屋顶单次玻璃扫光**；`平面视图 / 立体分层` 改用纯 `rAF` `explodeTween` 错峰展开（彻底保持 `p05ZoneAnims: 0` / `p05ExplodeAnims: 0` 零跳动），含 `01–06` 点选与 `跳过本幕 ↓`。 |
| **P06** | 第二篇 · 建成什么 | `920ms` | **空间怎么活起来：校社四步闭环让公益自然流动**：`01—04` 水印微漂移；`p06-grad-flow` 流光拖尾沿 `01 → 04` 依次击中圆标触发**边框充能 + `3%` 微弹**，SVG 回流弧闭合瞬间闪过 **`p06-grad-sheen` 环形扫光**，底部三方责任灯渐次点亮。 |
| **P07** | 第二篇 · 建成什么 | `880ms` | **孩子在这里学什么：按小初高规律分层进阶的三阶课程**：三阶上升展台带 **`3%` 弹性过冲**依次升起并涌入**三阶渐进天光渐变底**（`.p07-tier-tint--*`），阶梯折线拐点由圆点**几何形变舒展为镂空菱形节点**；底部幽灵线框胶囊开启无障碍弹窗（`role="dialog"` + `tablist` + `inert` 锁）。 |
| **P08** | 第二篇 · 建成什么 | `960ms` | **白名单竞赛不是“保奖承诺”，而是有方向的实践出口**：`47` 水印微漂移；47 枚点阵呈水波纹弹性点亮（2 主赛与第 22 项琥珀双环标定）；外部浅琥珀框不变，内部规整高亮黄矩形（`#F5C842` / `#FDE047`，深墨字 `#16120B`）升级为**斜切角荧光笔刷渐变扫满（diagonal `clip-path`）+ 单次 `.p08-hl-glint` 轻柔高光**。 |
| **P09** | 第三篇 · 怎么管好 | `880ms` | **委托运营怎么管：街道把握方向与底线，码赛客承接专业服务**：`RULES` 水印微漂移；全表双栏 18 单元格永久 `opacity: 1` 清晰可读，每行 `.p09-row-beam` 发丝微光划通；底部 4 条朱砂红线四角落标合口闭合并注入极淡 **`.p09-gr-seal` 朱砂柔光渐变底**（底线 04 逐字锁定）。 |
| **P10** | 第三篇 · 怎么管好 | `880ms` | **街道能收获什么：三项看得见、留得下的民生资产**：`01/02/03` 列序水印随三列节拍反向微漂移；3 枚定制线稿图标收笔瞬间触发 `p10-clip-0/1/2` **自下而上液态渐变微填充**，三列文字与 `1px` 竖隔轻盈落定。 |
| **P11** | 第三篇 · 怎么管好 | `940ms` | **风险与边界：把四道防控防线建在项目启动之前**：`GUARD` 水印微漂移；四行左侧朱砂红标题**严格垂直居中（偏差 `≤ 0.01px`）**并配渐变朱砂竖标 `.p11-accent-bar`；风险四极简建筑立面剖面 SVG 由 **`p11-grad-safe` + `p11-clip-safe` 安全区矿石青渐变铺满** 与 `B1 / 4F+` 斜线百叶 `clip-path` 顺次斜向展开演绎。 |
| **P12** | 第三篇 · 怎么管好 | `980ms` | **全年五阶段推进：先做“轻”的跑通闭环，再做“重”的扩规模**：`M1—M12` 水印微漂移；5 阶段甘特柱从真零点 `scaleX(0)` 生长为**动态线性渐变推进柱体**，月度探针扫过并行重叠期时柔和亮起 **青琥珀融合 `.p12-overlap-bg` 高亮带**。 |
| **P13** | 第四篇 · 提请审议 | `900ms` | **提请街道审议的四项关键决策事项**：`1px` 治理纵轴线向下延伸并顺次分叉出 4 条 `.p13-branch-line` 水平引线；第 `02` 项（逐字锁定前置条件）旁线稿锁扣升级为 **`lerpPathPoints` 真实“锁梁下压咬合”几何形变**（`easeSpring(..., 0.05)` + 单次青色金属扫光）。 |
| **P14** | 第四篇 · 提请审议 | `920ms` | **“禾苗智创”让每一次好奇，都有家门口的落点**：独立满屏居中剧场；右上同心圆弧通过 `p14-grad-arc` 径向渐变扩散，青色光点落定激起**水墨光环涟漪**；线稿禾苗由 `p = 0` 真实萌发——主茎先微弹性抽高，随后两片嫩叶经 **`lerpPathPoints` 贝塞尔舒展张开**并注入 `p14-grad-leaf` 柔光填充，`回到首页 ↑`。 |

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

| 序号 | 语义令牌 | `dark`（Apple Keynote Obsidian · 默认） | `light`（青白瓷宣昼 · 1:1 PPTX v3） | 用途与对比度 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `--bg-canvas` | `#080A0D` | `#F3F8F9` | 全局主画布纯净底色 |
| 2 | `--bg-radial` | `radial-gradient(..., rgba(14,107,119,0.14), transparent 70%)` | `radial-gradient(..., rgba(14,107,119,0.06), transparent 70%)` | 顶部极微弱静态舞台天光 |
| 3 | `--surface-elevated` | `#101419` | `#FFFFFF` | 抬升内容面 / 表格 / 抽屉 |
| 4 | `--surface-receded` | `#0C0F13` | `#EBF1F2` | 退后对比区 / 胶囊底座 |
| 5 | `--surface-anchor` | `#0B4650` | `#0B4650` | 深墨青结构锚点 |
| 6 | `--surface-hud` | `rgba(16, 20, 25, 0.84)` | `rgba(255, 255, 255, 0.90)` | Whisper Bar / Topbar |
| 7 | `--ink-primary` | `#F5F7F8` | `#112226` | 主标题 / 正文（dark **18.6:1** / light **15.3:1**） |
| 8 | `--ink-secondary` | `#B8C5CA` | `#374C50` | 次级正文（dark **10.9:1** / light **8.48:1**） |
| 9 | `--ink-muted` | `#84949A` | `#4E6266` | 注释 / 图例 / 表头 |
| 10 | `--ink-faint` | `#5B6B71` | `#7A8D91` | 纯装饰刻度 / 分隔符号 |
| 11 | `--accent-cyan` | `#3BB8C3` | `#0E6B77` | 矿石青主轨迹与图形 |
| 12 | `--accent-cyan-text` | `#62D0DA` | `#0E6B77` | 青色高亮文字 / 指标 |
| 13 | `--accent-cyan-soft` | `rgba(59, 184, 195, 0.11)` | `#E6F2F4` | 青色柔雾底 |
| 14 | `--accent-amber` | `#E59445` | `#D97724` | 暖铜琥珀主图形 / 轨道 |
| 15 | `--accent-amber-text` | `#F0A960` | `#B45309` | 小号琥珀文字 |
| 16 | `--accent-amber-soft` | `rgba(229, 148, 69, 0.12)` | `#FDF1E4` | 暖琥珀柔底 |
| 17 | `--alert-red` | `#E06363` | `#B83B3B` | 独立朱砂警示红（仅 P09 / P11） |
| 18 | `--alert-soft` | `rgba(224, 99, 99, 0.09)` | `#FBF0F0` | 浅警示底（仅 P09 / P11） |
| 19 | `--line-hairline` | `rgba(245, 247, 248, 0.09)` | `#D5E2E5` | `1px` 建筑级发丝分隔线 |
| 20 | `--line-cyan` | `rgba(98, 208, 218, 0.28)` | `#9CC7CE` | 青色激活态发丝框线 |
| 21 | `--line-amber` | `rgba(240, 169, 96, 0.30)` | `#F2CFA9` | 琥珀态发丝框线 |
| 22 | `--line-alert` | `rgba(224, 99, 99, 0.28)` | `#E8C4C4` | 警示态发丝框线（仅 P09 / P11） |
| 23 | `--focus-ring` | `0 0 0 2px #080A0D, 0 0 0 4px #62D0DA` | `0 0 0 2px #F3F8F9, 0 0 0 4px #0E6B77` | `:focus-visible` 高对比焦点环 |

### 3.2 `02 CLASSROOM` 建筑空间美学与字体排版纪律

- **标杆视觉原则**：全站以 P05 `02 CLASSROOM` 为审美标杆——大尺度建筑水印（`.scene-watermark` 由语义令牌 `--wm-opacity` 统一驱动，`dark` `0.135` / `light` `0.105`；P05 `--wm-opacity-p05` `dark` `0.155` / `light` `0.12`；移动端 `0.095` / `0.105`；P01 已移除被照片遮挡的水印）、纤细 `1px` 发丝坐标标尺、通透暗场呼吸感、零重框卡片堆砌与零冗余操作小字说明。各幕根据自身数据语义定制结构，严禁机械照搬三栏或等轴测模板。
- **双主题材质扫光令牌**：`css/tokens.css` 新增 `--glint-sheen`、`--glint-cyan`、`--glint-amber`——`dark` 主题采用克制的冷白/青色微光，`light`（青白瓷宣昼）主题采用矿石青水墨晕染高光，避免亮底白光失真。
- **零 CDN 字体栈**：`--font-sans` / `--font-serif` / `--font-num` 全部采用跨平台系统字体栈配合 `tabular-nums`，严禁外部字体请求、`SimSun` 与等宽数字。
- **P05 双主题克制色域令牌**：`--p05-z0`–`--p05-z5`（`dark`: `#080A0D / #071519 / #0A1118 / #081615 / #14100C / #0E1114`；`light`: `#F3F8F9 / #EBF4F6 / #EEF2F5 / #ECF4F1 / #F7F3EC / #F1F3F5`）与 `--ease-wave: cubic-bezier(0.22, 1, 0.36, 1)`。

---

## 4. 前端技术架构与双端物理隔离引擎规格

### 4.1 零依赖模块架构图（V10.0.0）

```mermaid
flowchart TD
    HTML["index.html<br/>(语义主壳 + 1px 进度线 + 右侧 .arch-rail + 极简 Whisper Dock + Topbar + 弹窗)"] --> APP["js/app.js<br/>(URL 解析、.stage-track 纵向轨道挂载与引擎注入)"]
    APP --> DATA["js/data/chapters.js<br/>(deepFreeze 唯一真源 · 四篇叙事主线)"]
    APP --> STORE["js/core/store.js<br/>(响应式状态容器 AppStore)"]
    APP --> MOT["js/core/motion.js<br/>(AtomicStageDirector · 6 步原子流程 · epoch 防竞态 · 双向进度条 · 看门狗)"]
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
    4. **`ANIMATING`（正向 `800–1000ms` / 反向 `~0.8×`）**：固定速度从 `0% → 100%` 演播完毕，期间完全吞掉多余输入（不排队、不加速、不打断）；
    5. **`UNLOCK`（`0ms` 固定缓冲）**：到达 `100%` 的**同一帧**立即切回 `IDLE`；仅在硬上限 **`<= 70ms`**（**绝不续期**）内忽略满足「同方向 + 间隔 `< 45ms` + `|deltaY|` 严格递减且 `< 18`」的触控板残余微弱尾波，任何按键、点击、反向滑动或新波峰 **`0ms` 瞬间响应**；
    6. **`IDLE`**：立刻响应下一次滑动或指令。
  - **双向对称底缘进度条（`.beat-progress-bar`）**：移除 `transform` CSS 过渡，统一 `transform-origin: left center`；正向切幕与 P05 下滑时 **`scaleX: 0 → 1`**（从左往右拉长），反向切幕与 P05 上滑时 **`scaleX: 1 → 0`**（从右往左减短收回），播完淡隐。
  - **防卡死与自愈**：所有定时器、`rAF` 回调与 WAAPI 句柄绑定 `epoch` 校验；`2200ms` 可暂停看门狗杜绝死锁；`P` 键精确冻结/续播（含 `stageTimer`、`watchdog`、WAAPI 与 `rAF`）；高优先级跳转（`.arch-rail`、目录、P05 圆点、`跳过本幕 ↓`）即时打断清理；监听 `visibilitychange`、`blur`、跨 `860px` `resize` 与全局 `Esc` 自动收尾回 `IDLE`；弹窗/抽屉开启时对 `#exhibition-stage`、`whisperBar`、`scrollTopbar` 与 `.arch-rail` 同步施加 `inert`。
- **方案 B · 移动端默认及桌面可选自由长卷（`mode === 'scroll'`）**：
  - **100% 纯原生无锁滚动**：彻底移除一切 `wheel` / `touchmove` `preventDefault()` 与强拉定位逻辑；
  - 除初始入视口幕（如 P01，停驻 `100ms` 后自动播完）外，离屏板块初始化严格为 `progress = 0`（文字永久 `opacity: 1`）；由 `IntersectionObserver`（`threshold: [0, 0.30]`）在滚入视口时独立定速演播至 `100%`，滑出视口后重置为 `0`，彻底根治提前定格问题。
- **无障碍与暂停降级**：`P` 键冻结或恢复全部动画，`G`/`M` 键唤起目录抽屉，`V` 键切换长卷/原子舞台，`Esc` 随时退出目录/弹窗或收尾解锁，`?motion=off` 与 `prefers-reduced-motion: reduce` 直出清晰最终态。
- **5 大原生灵动动效原语（`js/core/motion.js` 导出，全确定性映射 `p ∈ [0, 1]`）**：
  1. **建筑级微弹性缓动（`subProgress` + `easeSpring(t, overshoot = 0.04)`）**：分窗映射与克制的 `2%–5%` 阻尼过冲回弹；
  2. **动态渐变推进器（`setGradientSweep`）**：实时推进 SVG `<linearGradient>` / `<radialGradient>` 端点与光头（全站 22 处 `<defs>` ID 按幕前缀全局唯一，`p <= 0.01` 自动收隐光尖）；
  3. **主题感知色相平滑转化（`lerpColor` + `resolveThemeColor`）**：支持跨主题即时切换的 RGB 线性色相形变（如 P04 暖铜琥珀 → 矿石青）；
  4. **SVG 路径顶点插值（`lerpPathPoints`）**：同拓扑路径控制点 60fps 几何形变（P01 准星、P03 交汇菱形/圆环、P13 锁梁咬合、P14 禾苗抽芽舒叶）；
  5. **单次材质扫光与水印微漂移（`applyGlint` + `applyWatermarkDrift`）**：斜切 `115deg` 高光带落定单次掠过，`ANIMATING` 期间水印执行克制纵深微漂移并于 `p = 1` 回归 `transform: none`。
- **极简控场与下滑指引（V10.0.0）**：
  - 桌面端底部 **Whisper Dock**（`.whisper-bar`）为 **`345×34px`** 双组极简毛玻璃胶囊：`‹ 01 / 14 · 为什么建 › | ☀ 昼 ⛶ [GitHub 图标 + GitHub]`（最右侧内联 GitHub 按钮带显式 `GitHub` 文字标签直达仓库 `https://github.com/ziangqwq/hemiao-ai-center-web`，新标签页安全打开 `rel="noopener noreferrer"`）；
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
├── index.html                  # 主入口外壳（资源 `?v=10.0.0` 防缓存）、内联 SVG Favicon、进度线、极简 Whisper Dock（含 GitHub 文字按钮）、Topbar 与弹窗
├── .nojekyll                   # 禁用 GitHub Pages 默认 Jekyll 解析
├── .gitignore                  # Git 忽略规则
├── LICENSE                     # MIT License（Copyright 2026 ziangqwq）
├── README.md                   # 项目简介、在线入口、快捷键与本地启动说明（v10.0.0）
├── WHITEPAPER.md               # 本项目白皮书（v10.0.0，单一权威文档）
├── assets/
│   ├── cover_hero_dark.jpg     # 暗调羽化挑高中庭封面图（dark 默认，1200×900）
│   └── cover_hero_blended.jpg  # 瓷白融合挑高中庭封面图（light 备选）
├── css/
│   ├── tokens.css              # 23 双主题语义设计令牌 + P05 色域与 `--ease-wave`
│   ├── layout.css              # 桌面 100dvh 零惯性舞台、右侧 `.arch-rail`、移动端无锁长卷、Whisper/Topbar 与弹窗
│   ├── scenes.css              # P01–P14 极简建筑感共享样式与响应式规则
│   ├── motion.css              # `.beat-progress-bar`、`.scene-watermark`、零黑屏动效原语
│   ├── motion-a.css            # P01–P05 样式（含 P04 居中演进标、P05 反向波浪与跳过按钮）
│   ├── motion-b.css            # P06–P09 样式（P07 三阶水印画廊、P09 全可读表）
│   └── motion-c.css            # P10–P14 样式（P11 严格垂直居中、P13 治理纵轴、P14 满屏剧场）
└── js/
    ├── app.js                  # 启动入口：URL 解析、14 幕挂载与 motion/nav 注入
    ├── data/
    │   └── chapters.js         # 导出四篇叙事主线深度冻结真源
    ├── core/
    │   ├── store.js            # 响应式 AppStore
    │   ├── navigation.js       # 双模式引擎（`.arch-rail` 刻度构建、`stepBeat` 统一路由与 ScrollSpy）
    │   └── motion.js           # AtomicStageDirector（6 步原子流程 + epoch 防竞态 + 0ms 解锁 + 双向进度条）
    └── scenes/
        ├── scenes-a.js         # P01–P05 零黑屏定速图形演播与 P04/P05 交互
        ├── scenes-b.js         # P06–P09 零黑屏定速图形演播与 P07 tablist 微实验弹窗
        └── scenes-c.js         # P10–P14 零黑屏定速图形演播（P11 立面剖面 / P14 满屏结语）
```

---

## 6. 质量保障、自动化巡检与多视口验收基线

### 6.1 `v10.0.0` 实测验收结论（`2026-12-28`）

基于 `http://127.0.0.1:8848/` 全量 CDP 验收脚本（`verify_v10_0.mjs`）执行 **107 项硬核断言**，实测 **`107 / 107 PASS（failed: 0）`**，并完成暗/亮双主题 P01、P03、P04、P05（`02/06`）、P06、P08、P11、P13、P14 关键截图人工审阅（渐变填充柔和高级、形变流畅自然、无霓虹重发光感）：

- **V10.0.0 增量验收**：
  - 全站 SVG `<defs>` ID 全局唯一零冲突（`totalDefsIds: 22, dupes: []`），`js/scenes/*.js` 零直调 `requestAnimationFrame` / `setInterval`；
  - 底部 Whisper Dock GitHub 显式文字标签按钮校验通过（`dockW: 345, dockH: 34, ghValid: true`）；
  - 背景水印回调实测：P03 `opacity: 0.135`、P05 `opacity: 0.155`；
  - 灵动原语动态演化实证：P04 轨道动态色相转化（中段 `rgb(163, 162, 118)` → 终态 `rgb(59, 184, 195)`）、P05 纯 `rAF` 弹簧零跳动（`p05ZoneAnims: 0, p05ExplodeAnims: 0`）、`p13_lock_shackle_morph: PASS`、`p14_seedling_leaf_morph: PASS`；
  - 静息零耗电：P04、P05、P08、P14 落定后均满足 **`idleRaf600ms: 0`**（`p14IdleRaf: 0`）。
- **核心引擎与合规回归（全部 `PASS`）**：动画播完即刻解锁（`0.4–1.8ms`）、双向进度条正常、P08 高亮黄矩形与斜切扫光正常、P11 四行居中 `[0, 0, 0.01, 0.01]px`、P04 居中 `0px`、P09 18 格 `minOpacity: 1` 且 4 红线闭合、移动端（`390×844`）无锁长卷（`mode: "scroll", scrollW: 390, innerW: 390, railHidden: true, p04Prog: 0, minHeadingOp: 1`）、全部锁定红线 `missing: []`、`.area-pair: 11`、`replayBtns: 0`、禁词 `banned: []`、`railTicks: 14`、零控制台与外部请求错误。

### 6.2 `v9.3.0` 历史基线（`2026-12-28`）

- 提亮背景大字水印（dark `0.16` / `0.18`，light `0.125` / `0.145`），底部 Whisper Dock 右侧新增 GitHub 图标链接入口（`294×34px`），`101 / 101 PASS`（commit `39344b7`）。

### 6.3 `v9.2.0` 历史基线（`2026-12-28`）

- 提亮背景大字水印并删除 P01 被遮水印、修复 P05 切区板块跳动 bug、移除 P05/P06 多余小字说明、重塑 P08 高亮黄承诺句矩形，`101 / 101 PASS`（commit `b524432`）。

### 6.4 `v9.1.0` 历史基线（`2026-12-28`）

- 移除 P01 `开启汇报 →` 按钮、P01–P03 新增纯 CSS `.scroll-cue` 下滑胶囊指引、底部 Whisper Dock 精简至 `266×34px`，`95 / 95 PASS`（commits `43b41d7`、`3252c74`）。

### 6.5 `v9.0.0` 历史基线（`2026-12-28`）

- 升级 `.stage-track` 纵向轨道与 `AtomicStageDirector` 6 步原子流程、双向 `.beat-progress-bar`、`epoch` 防竞态与长卷/移动端防吞动画，`89 / 89 PASS`（commit `badc5f6`）。

### 6.6 `v8.0.0` 历史基线（`2026-12-28`）

- 物理隔离桌面 `deck`（`FixedBeatStageDirector` + `.arch-rail`）与移动/长卷无锁 `scroll`，`IDLE_RAF_CALLS_600MS === 0`（commit `1a0a90d`）。

### 6.7 `v7.0.0` 历史基线（`2026-12-28`）

- 引入 `BidirectionalBeatDirector`、`100svh` 独立舞台、P05 双向液态波浪、P04 居中与 P11 `0.5px` 垂直居中（commit `cbfef8c`）。

### 6.8 `v6.0.0` 历史基线（`2026-12-28`）

- 引入按需单循环 `ScrollChoreographer`（静息 `rAF = 0`）、四篇叙事主线重写、P04 GPU 星环、P07 三阶画廊、P09 `minOpacity: 1` 及 P11 极简建筑立面剖面 SVG（commit `9f7ff74`）。

### 6.9 `v5.0.0` 历史基线（`2026-12-28`）

- 交互收敛、文案重构为 `headline + shortSummary`、落地 `waveCurtain` 双层 SVG 波浪幕布与 P05 7 层自演播舞台（commit `9400295`）。

### 6.10 `v4.1.0` 历史基线（`2026-12-28`）

- 14 / 14 幕演播覆盖、`leakedCount: 0`、1920 / 1280 / 390 零溢出与 `P` 键暂停验证通过（commit `5c63d37`）。

### 6.11 `v4.0.0` 历史基线（`2026-12-28`）

- 静态合规、双主题 23 语义令牌、`1440×900` / `1280×720` / `390×844` 零溢出零黑屏（commit `ec1b73d`）。

---

## 7. 本地开发、内容维护与 GitHub Pages 部署指南

### 7.1 本地静态预览

```bash
python3 -m http.server 8848 --directory /Users/ziang/.gemini/antigravity/scratch/hemiao-ai-center-web
```

- **桌面零拖沓 6 步原子定速纵向舞台（默认推荐）**：`http://127.0.0.1:8848/#p01`
- **纯原生无锁自由长卷模式**：`http://127.0.0.1:8848/?mode=scroll&theme=dark#p01`
- **青白瓷宣昼主题**：`http://127.0.0.1:8848/?theme=light#p01`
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
