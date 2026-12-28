# “禾苗智创”青少年AI成长中心 · 交互式数字展厅（V4.1.0）

面向 **南湖新区（东栅街道）** 的《“禾苗智创”青少年AI成长中心项目汇报》交互式 HTML5 网页演示项目。采用**零外部 CDN、零第三方 JS/CSS 库**的纯原生 Web 技术栈构建，以 **Apple Keynote 深黑曜石 × 矿石青品牌基因** 实现克制、建筑级、零“AI 科幻套路”的沉浸式路演与手机微信端自由滑屏双体验。

> **维护契约**：本项目每次版本迭代、文案修订、交互增改或架构调整，均须同步更新 [项目白皮书（WHITEPAPER.md）](./WHITEPAPER.md) 与其版本变更日志。

---

## 在线预览（GitHub Pages）

- **主站入口（默认自适应）**：https://ziangqwq.github.io/hemiao-ai-center-web/
- **桌面默认深色展厅（Apple Keynote Obsidian）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=deck&theme=dark#p01
- **桌面明亮投影主题（青白瓷宣昼 · 1:1 对齐 PPTX v3）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=deck&theme=light#p01
- **手机 / 长卷自由滑屏模式**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=scroll&theme=dark#p01

*(提示：页面通过 URL 参数 `?mode=deck|scroll&theme=dark|light&motion=full|calm|off#p01..p14` 支持精准分享到任意章节、主题、浏览模式与动效等级。)*

---

## V4.1.0「Living Motion」核心亮点

1. **14 / 14 幕自动演播 + 克制 Apple Keynote 美学**：新增零依赖动效导演引擎 [motion.js](./js/core/motion.js) 与 8 种标准动效原语（`rise/draw/flow/grow/morph/cascade/focus/settle`），杜绝“AI 科幻粒子/霓虹”装饰，全站零 `rAF` / 零 `setInterval` 循环，非当前幕动画隔离为 `0`。
2. **自动播放循环 + 随时接管**：原需点击浏览的内容全部升级为 `AutoCycle` 自动演播与循环，用户悬停/点击/拖动/聚焦立即接管，静置 **8s** 自动恢复。
3. **6 项保留交互 + 三级视觉指引**：P04 滑块演化、P05 立体拆解、P06 角色反选、P07 深入体验微实验弹窗（卡片内已内嵌自动运行迷你演示）、P11 防线/追问切换、P12 月份探针拖动，统一配备 L1 常驻青点、L2 首次幽灵手势示范（`sessionStorage` 去重）与 L3 空闲提醒。
4. **3 项体验精修与路演控场**：P06 升级真闭环回流弧（移除播放按钮）、P08 政策红线常驻展示、P10 改为固定高度详情带（零版面跳动）；新增 `P` 键一键冻结/恢复全站动效、顶部 `1px` 进度线 6 篇章刻度点与跨篇章过场幕布。

## V4.0.0 基础能力

1. **彻底“去 AI 味”的克制高级美学**：移除全屏粒子星网、64px 监控网格、霓虹发光边框、光标聚光玻璃盒、彩虹渐变文字、礼花爆点与假数字滚轮；静息态 **`0` 个常驻 `rAF`**，全站纯事件驱动、首帧数字精准直出（`2030`、`47 项`）。
2. **双主题 23 语义令牌系统（快捷键 `T`）**：主默认 **Apple Keynote Obsidian（`#080A0D`）** 配合矿石青（`#3BB8C3` / `#62D0DA`）、暖铜琥珀（`#E59445` / `#F0A960`）与独立朱砂警红（`#E06363`，仅限 P09/P11）；一键无缝切换至 1:1 贴合升级版 PPTX 的 **青白瓷宣昼（`#F3F8F9`）**。
3. **零黑边全出血双引擎 + 微信端深度适配**：桌面端（`> 860px`）默认 `100vw × 100dvh` 零 `blur()` 纯 GPU 方向转场 + 闲置淡隐 `Whisper Bar`；移动端（`≤ 860px`）自动切换为 **3 图标 `44×44px` 零裁切吸顶栏** + 纵向自由滑屏长卷（`threshold: 0.01` + `300ms` 兜底显示 + 中带 ScrollSpy，彻底杜绝超长幕空白黑屏）。
4. **全面对齐升级版 PPTX v3 与极简创新交互**：
   - **P01**：无框暗调羽化挑高中庭实景 + `1px` 十字坐标准星（移动自动转 `2×2` 标签条）
   - **P02–P04**：`#0B4650` 深墨青宣言条光学透镜、轴线直联双曲线交汇图、11 社区星环演进账本
   - **P05**：纯矢量主题自适应 2.5D 建筑蓝图（含 `2A·2B`）+ **交互式 100% 面积比例标尺即选择器**（移动转 `2×3` 网格）
   - **P06–P08**：开放四栏时间轨 + 角色反选、**错落上升三阶台 + 按需幕内无障碍微实验抽屉**（含高中段“AI+安全/应急”选题池）、`#0B4650` 白名单海报（含第 22 项延伸赛项与常驻政策声明）
   - **P09–P11**：一体三列治理表 + 独立朱砂底线联动、开放三列成果展台 + 列内 `0fr → 1fr` 手风琴、四行横对位风控台账（含 `（非获奖数）` 与楼层安全剖面 SVG）
   - **P12–P14**：桌面三栏泳道甘特（**移动自动切换 6+6 月份芯片 + 纵向 5 阶段时间轴，零横向滚动**）、非对称 `35/65` 庄重审议分栏（第 2 条前置条件锁定）、Keynote 剧场留白与双栏正式落款。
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
├── WHITEPAPER.md               # 项目完整白皮书（v4.1.0，随每次迭代同步维护）
├── assets/
│   ├── cover_hero_dark.jpg     # 暗调羽化挑高中庭封面图（dark 主题，1200×900）
│   └── cover_hero_blended.jpg  # 瓷白融合挑高中庭封面图（light 主题，对齐 PPTX v3）
├── css/
│   ├── tokens.css              # 23 双主题语义设计令牌、跨平台零 CDN 字体栈与动效变量
│   ├── layout.css              # 静态天光舞台、纯 GPU 转场、Whisper Bar、Topbar、6 篇章目录与 Sheet
│   ├── scenes.css              # P01–P14 极简建筑感专属样式与移动端响应式规则
│   ├── motion.css              # Living Motion 8 种原语、三级指引、章节过场与降级规则
│   ├── motion-a.css            # P01–P05 动效与微布局样式
│   ├── motion-b.css            # P06–P09 动效与 P07 内嵌迷你演示样式
│   └── motion-c.css            # P10–P14 动效与固定高度详情带样式
└── js/
    ├── app.js                  # 启动编排、URL 参数解析与 14 幕挂载入口
    ├── data/
    │   └── chapters.js         # 深度冻结的 P01–P14 唯一真源数据（已对齐 PPTX v3）
    ├── core/
    │   ├── store.js            # 19 组 / 31 键响应式状态容器
    │   ├── navigation.js       # 双模式引擎、ScrollSpy/Reveal、inert 弹窗与 6 篇章刻度点
    │   └── motion.js           # 动效导演、AutoCycle、Guide、章节过场与 P 键暂停
    └── scenes/
        ├── scenes-a.js         # P01–P05 交互与动效场景
        ├── scenes-b.js         # P06–P09 交互与动效场景
        └── scenes-c.js         # P10–P14 交互与动效场景
```

---

## 本地运行与预览

因项目使用原生 ES Modules（`<script type="module">`），请通过任意本地静态 HTTP 服务打开：

```bash
python3 -m http.server 8765 --directory .
```

启动后访问 `http://127.0.0.1:8765/` 即可体验。

---

## 文档与授权

- **完整架构、内容与演进规范**：请阅读 [WHITEPAPER.md（项目白皮书）](./WHITEPAPER.md)
- **开源许可**：本项目遵循 [MIT License](./LICENSE)
