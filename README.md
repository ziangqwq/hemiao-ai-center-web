# “禾苗智创”青少年AI成长中心 · 交互式数字展厅（V6.0.0）

面向 **南湖新区（东栅街道）** 的《“禾苗智创”青少年AI成长中心项目汇报》交互式 HTML5 网页演示项目。采用**零外部 CDN、零第三方 JS/CSS 库**的纯原生 ES Modules + CSS + 内联 SVG 架构，内置唯一按需单循环 **`ScrollChoreographer`**（滚动/拖拽 60fps 阻尼直驱，静息 **`IDLE_RAF_CALLS_600MS === 0`**），兼顾 **Apple Keynote 深黑曜石 / 青白瓷宣昼双主题**、**桌面 `scroll` 钉住滚轮电影长卷** 与 **`deck` 100dvh 现场路演翻页**。

> **维护契约**：本项目每次版本迭代、文案修订、交互增改或架构调整，均须同步更新 [项目白皮书（WHITEPAPER.md）](./WHITEPAPER.md) 与其版本变更日志。

---

## 在线预览（GitHub Pages）

- **主站入口（默认自适应）**：https://ziangqwq.github.io/hemiao-ai-center-web/
- **桌面默认深色展厅（Apple Keynote Obsidian）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=deck&theme=dark#p01
- **桌面明亮投影主题（青白瓷宣昼 · 1:1 对齐 PPTX v3）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=deck&theme=light#p01
- **滚动电影长卷模式（Sticky 钉住舞台）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=scroll&theme=dark#p01

*(提示：页面通过 URL 参数 `?mode=deck|scroll&theme=dark|light&motion=full|calm|off#p01..p14` 支持精准分享到任意章节、主题、浏览模式与动效等级。)*

---

## V6.0.0「电影级滚轮叙事长卷 · 极简建筑美学重构」核心亮点

1. **按需单循环 `ScrollChoreographer`（静息零耗电）**：废除离散定时器插值，在 [motion.js](./js/core/motion.js) 中建立全站唯一按需 `requestAnimationFrame` 单循环（Lerp 阻尼插值），仅在滚动、拖拽或过渡期间以 60fps 运行，收敛静置 `150ms` 后立即 `cancelAnimationFrame` 彻底休眠，实测 **`IDLE_RAF_CALLS_600MS === 0`**。
2. **桌面 `scroll` 模式升级为 Sticky 钉住滚轮电影**：P03（双曲线窗口 `180svh`）、P04（11 社区星环 `200svh`）、P05（全出血六区波浪舞台 `260svh`）、P06（四步运行闭环 `180svh`）、P12（全年五阶段甘特 `200svh`）均随滚轮丝滑、可逆推进；移动端（`≤ 860px`）自动平滑降级为流式章节且零横向溢出。
3. **四篇叙事主线与自然人话重写**：全站统一左对齐面包屑页眉坐标与 2×2 目录结构（`第一篇 · 为什么建` / `第二篇 · 建成什么` / `第三篇 · 怎么管好` / `第四篇 · 提请审议`），消除晦涩电报体与同句重复，全部逐字锁定红线与核心数字 100% 保留。
4. **定向视觉精修**：
   - **P04**：彻底移除暗色方框滑块，改为纯 GPU `rotate/translate3d` 60fps 星环演化，支持 `scroll` 直驱与 `deck` 模式直接在星环上左右拖拽拨动。
   - **P05**：全出血通透舞台 + 方向感知双层 SVG 液态波浪幕布（Z1–Z5 严格 `position: absolute` 舞台内约束）+ 点击建筑模型本身与右上角极简 `平面视图 / 立体分层` 胶囊切换。
   - **P07**：移除繁杂微缩图与孤立大字，升级为三阶上升建筑画廊，底部居中幽灵线框胶囊 `体验三学段 AI 课堂微实验 ↗` 打开无障碍弹窗（`role="dialog"` + `tablist` + `inert` 锁）。
   - **P09**：消除右列/左列透明度压暗，全部 18 个单元格始终保持 `opacity: 1` 清晰可读。
   - **P11**：彻底重绘为极简建筑立面斜线剖面 SVG（`4F+ / 3F / 1F–2F / B1` 标高线 + 低饱和斜线禁设区 + 柔和矿石青合规区），消除刺眼矩形边框与巨大 `X` 号。

## V4.0.0 基础能力

1. **彻底“去 AI 味”的克制高级美学**：移除全屏粒子星网、64px 监控网格、霓虹发光边框、光标聚光玻璃盒、彩虹渐变文字、礼花爆点与假数字滚轮；静息态 **`0` 个常驻 `rAF`**，全站纯事件驱动、首帧数字精准直出（`2030`、`47 项`）。
2. **双主题 23 语义令牌系统（快捷键 `T`）**：主默认 **Apple Keynote Obsidian（`#080A0D`）** 配合矿石青（`#3BB8C3` / `#62D0DA`）、暖铜琥珀（`#E59445` / `#F0A960`）与独立朱砂警红（`#E06363`，仅限 P09/P11）；一键无缝切换至 1:1 贴合升级版 PPTX 的 **青白瓷宣昼（`#F3F8F9`）**。
3. **零黑边全出血双引擎 + 微信端深度适配**：桌面端（`> 860px`）默认 `100vw × 100dvh` 零 `blur()` 纯 GPU 方向转场 + 闲置淡隐 `Whisper Bar`；移动端（`≤ 860px`）自动切换为 **3 图标 `44×44px` 零裁切吸顶栏** + 纵向自由滑屏长卷（`threshold: 0.01` + `300ms` 兜底显示 + 中带 ScrollSpy，彻底杜绝超长幕空白黑屏）。
4. **全面对齐升级版 PPTX v3 与极简创新交互**：
   - **P01**：无框暗调羽化挑高中庭实景 + 4 空间锚点自动轮巡一行短词 + 单一 `开启汇报 →` 按钮
   - **P02–P04**：`#0B4650` 深墨青宣言汇聚动画、双曲线交汇播放头自动扫描、11 社区星环演进账本（大轨道滑块 + 自动演示）
   - **P05**：纯矢量主题自适应 2.5D 建筑蓝图（含 `2A·2B`）+ **7 层自演播波浪幕布舞台（`01/06 → 06/06`）** + 单一「2.5D 立体空间」展开大按钮
   - **P06–P08**：四栏闭环自动亮灯、**超大动词锚点（`看 / 懂 / 做`）+ 内嵌自动演示 + 底部合并弹窗大按钮**、`#0B4650` 白名单海报（`47 项` + 第 22 项 + 常驻政策红线 + 逐字锁定承诺句）
   - **P09–P11**：一体三列治理表自动联动朱砂底线、极简三列成果单焦点轮转、四行静态风控台账（含 `（非获奖数）` 与 `1F–3F` 楼层安全剖面 SVG）
   - **P12–P14**：自动扫月甘特（移动同步纵向时间轴）、`5s/项` 庄重审议慢速领读（第 02 条前置条件逐字锁定）、Keynote 剧场留白与双栏正式落款（390px 两句诗单行不溢出）。
5. **纯原生零阻塞工程标准**：无构建步骤、无 npm 运行时依赖、无外部字体或 CDN 请求，内联 SVG Favicon，原生支持 `prefers-reduced-motion` 与 `@media print` 打印导出。

---

## 路演快捷键速查

| 按键 | 功能 |
| :--- | :--- |
| `←` / `↑` / `PageUp` | 上一幕（仅 `deck` 模式） |
| `→` / `↓` / `PageDown` / `Space` | 下一幕（仅 `deck` 模式；聚焦按钮时不劫持 `Space`） |
| `Home` / `End` | 跳转首幕 `P01` / 尾幕 `P14` |
| `1` – `9` | 直达对应 `P01` – `P09` |
| `G` 或 `M` | 打开 / 关闭 6 篇章全景目录抽屉 |
| `P` | 暂停 / 恢复全站自动演示与循环动效 |
| `V` | 切换 **全屏路演（`deck`）** / **长卷滑屏（`scroll`）** 模式 |
| `T` | 切换 **深黑曜石（`dark`）** / **青白瓷宣昼（`light`）** 主题 |
| `F` | 进入 / 退出浏览器全屏沉浸模式 |
| `Esc` | 关闭目录抽屉或 P07 微实验抽屉 |

---

## 项目目录结构

```text
hemiao-ai-center-web/
├── index.html                  # 主入口外壳、内联 SVG Favicon、1px 发丝进度线、Whisper Bar、Topbar、目录与 P07 抽屉
├── .nojekyll                   # GitHub Pages 纯静态发布标记
├── .gitignore                  # Git 忽略规则
├── LICENSE                     # MIT 开源许可证
├── README.md                   # 项目说明与快速上手
├── WHITEPAPER.md               # 项目完整白皮书（v6.0.0，随每次迭代同步维护）
├── assets/
│   ├── cover_hero_dark.jpg     # 暗调羽化挑高中庭封面图（dark 主题，1200×900）
│   └── cover_hero_blended.jpg  # 瓷白融合挑高中庭封面图（light 主题，对齐 PPTX v3）
├── css/
│   ├── tokens.css              # 23 双主题语义设计令牌 + P05 色域与 `--ease-wave`
│   ├── layout.css              # 静态天光舞台、纯 GPU 转场、Whisper Bar、Topbar、6 篇章目录与 Sheet
│   ├── scenes.css              # P01–P14 极简建筑感专属样式与移动端响应式规则
│   ├── motion.css              # V5.0.0 动效原语、`.hm-cta-guide` 留白引导、deck 单焦点与波浪过场规则
│   ├── motion-a.css            # P01–P05 动效与 P05 7 层波浪舞台样式
│   ├── motion-b.css            # P06–P09 动效与 P07 tablist 弹窗及内嵌迷你演示样式
│   └── motion-c.css            # P10–P14 动效与单焦点领读样式
└── js/
    ├── app.js                  # 启动编排、URL 参数解析与 14 幕挂载入口
    ├── data/
    │   └── chapters.js         # 深度冻结的 P01–P14 唯一真源数据（V5.0.0 `headline + shortSummary`）
    ├── core/
    │   ├── store.js            # 4 组 / 16 键响应式状态容器
    │   ├── navigation.js       # 双模式引擎（queueMicrotask 定位）、ScrollSpy/Reveal、inert 弹窗与 6 篇章刻度点
    │   └── motion.js           # 动效导演（waveCurtain / stageMorph / ctx.later / cancelChapterCurtain / P 暂停）
    └── scenes/
        ├── scenes-a.js         # P01–P05 演播与 P04/P05 交互场景
        ├── scenes-b.js         # P06–P09 演播与 P07 tablist 微实验弹窗场景
        └── scenes-c.js         # P10–P14 纯观赏单焦点演播场景
```

---

## 本地运行与预览

因项目使用原生 ES Modules（`<script type="module">`），请通过任意本地静态 HTTP 服务打开：

```bash
python3 -m http.server 8848 --directory .
```

启动后访问 `http://127.0.0.1:8848/` 即可体验。

---

## 文档与授权

- **完整架构、内容与演进规范**：请阅读 [WHITEPAPER.md（项目白皮书）](./WHITEPAPER.md)
- **开源许可**：本项目遵循 [MIT License](./LICENSE)
