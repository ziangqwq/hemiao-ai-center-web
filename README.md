# “禾苗智创”青少年AI成长中心 · 交互式数字展厅（V11.0.0）

面向 **南湖新区（东栅街道）** 的《“禾苗智创”青少年AI成长中心项目汇报》交互式 HTML5 网页演示项目。采用**零外部 CDN、零第三方 JS/CSS 库**的纯原生 ES Modules + CSS + 内联 SVG 架构，升级为 **`v9.0.0` 零拖沓 6 步原子定速纵向舞台**——桌面端默认通过 `.stage-track` GPU 整屏纵向滑移配合 **`AtomicStageDirector`** 实现「归零 → 滑入 → 定格 → 定速演播 → `0ms` 解锁」与**双向对称底缘进度条**，移动端及可选 `?mode=scroll` 为 **100% 纯原生无锁自由长卷**（`IntersectionObserver` 独立触发 `0% → 100%` 防吞动画），静息 **`IDLE_RAF_CALLS_600MS === 0`**。

> **维护契约**：本项目每次版本迭代、文案修订、交互增改或架构调整，均须同步更新 [项目白皮书（WHITEPAPER.md）](./WHITEPAPER.md) 与其版本变更日志。

---

## 在线预览（GitHub Pages）

- **主站入口（桌面默认 6 步原子舞台 / 移动默认无锁长卷）**：https://ziangqwq.github.io/hemiao-ai-center-web/#p01
- **纯原生无锁自由长卷**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=scroll&theme=dark#p01
- **明亮投影主题（青白瓷宣昼 · 1:1 对齐 PPTX v3）**：https://ziangqwq.github.io/hemiao-ai-center-web/?theme=light#p01

*(提示：页面通过 URL 参数 `?mode=deck|scroll&theme=dark|light&motion=full|calm|off#p01..p14` 支持精准分享到任意章节、主题、浏览模式与动效等级。)*

---

## V11.0.0「14 幕实体装置艺术（Kinetic Exhibition Installations）」升级亮点

- **14 幕彼此零重复的宏观物理/光学机械装置**（完整保留 `P05` 双向液态波浪与 `P08` 高亮黄斜切荧光笔双标杆，严禁复制到其他幕）：
  - **P01**：6 片机械光圈快门 + 建筑规划线稿→中庭实景显影；**P02**：中心光缝对开隔断门 + `1000㎡` 竖向光学折射透镜；
  - **P03**：双向剪刀光闸物理夹逼 `2026–2027` 窗口；**P04**：直线弯折成环弹性拓扑形变 + 3D 机械翻牌账本；
  - **P06**：黑白/青白反相极性扫描胶囊接力；**P07**：3D 立体折纸建筑展台铰链立起；**P08**：47 点阵磁力雷达校准锁位；
  - **P09**：权责中轴劈分 + 4 条朱砂官印三维落章；**P10**：美术馆竖向百叶旋开 + 上下双半切片大字对焦；
  - **P11**：全幅 X 光建筑安检激光扫描 + 剖面蓝图显影；**P12**：精密计算尺滑轨归位 + 高斯波浪放大月份游标；
  - **P13**：可伸缩游标卡尺逐项框定并在第 `02` 项顿挫锁死；**P14**：引力光滴加速坠落 + 同心圆弧相移涟漪 + 禾苗萌芽。
- **4 大新增确定性原语（`js/core/motion.js`）**：`easeGravity`、`easeSnapClick`、`gaussianWave`、`lineToRingCoords`，纯原生零依赖、静息 **`IDLE_RAF_CALLS_600MS === 0`**。
- **全量 CDP 实证通过**：`verify_v11_0.mjs` **`44 / 44 PASS`**（解锁延迟 `0.7ms`，23 处 `<defs>` ID 全局唯一，P05 `p05ZoneAnims/p05ExplodeAnims: 0`，P11 垂直居中 `[0, 0, 0.01, 0.01]px`，P04 居中 `0px`，`1920/1440/1280/390` 全零溢出）。

---

## V10.0.0「建筑光影与有机形变」升级亮点

- **底部 Whisper Dock 新增 `GitHub` 字样 + 水印微调**：`‹ 01 / 14 · 为什么建 › | ☀ 昼 ⛶ [🐙 GitHub]`（`345×34px`）；水印亮度微调至 `--wm-opacity: 0.135` / `--wm-opacity-p05: 0.155`（亮主题 `0.105` / `0.12`）。
- **5 大原生零依赖灵动原语（`js/core/motion.js`）**：`easeSpring`、`setGradientSweep`、`lerpColor`、`lerpPathPoints`、`applyGlint` / `applyWatermarkDrift`，静息 **`IDLE_RAF_CALLS_600MS === 0`**。
- **P01–P14 一幕一景有机演绎**：涵盖 P01 准星形变、P02 流动光束与面板充能扫光、P03 面积渐变裁剪与菱→圆脉冲、P04 琥珀→矿石青实时色相转化、P05 波浪高光描边与纯 `rAF` 2.5D 弹簧拔高/分层（`p05ZoneAnims: 0` / `p05ExplodeAnims: 0`）、P08 斜切角荧光笔刷高亮黄矩形、P13 锁梁咬合形变与 P14 禾苗抽茎舒叶萌芽形变。

---

## V9.3.0 细节打磨亮点

- **背景大字水印再提亮**：`dark` 主题 `--wm-opacity: 0.16`、`--wm-opacity-p05: 0.18`（`light` 主题 `0.125` / `0.145`），大字层次更鲜明。
- **底部 Whisper Dock 新增 GitHub 按钮**：全屏按钮右侧新增仓库直达图标（`https://github.com/ziangqwq/hemiao-ai-center-web`，新标签安全打开），尺寸保持精致的 `294×34px`。

---

## V9.2.0 视觉与交互精修亮点

- **背景大字水印提亮并移除 P01 被遮水印**：新增双主题令牌 `--wm-opacity`（`dark`: `0.11` / `light`: `0.085`）与 `--wm-opacity-p05`（`0.13` / `0.10`），删除 P01 被照片遮挡的 `AI 2026`。
- **修复 P05 切区板块跳动 bug**：瞬时快照隔离双槽位 SVG 2.5D 模型（`.p05-iso-svg.is-instant`），切区期间零多余 CSS 过渡抖动。
- **去除多余小字说明**：移除 P05 `滚轮 / 点选切换六区`、`轻点建筑模型...` 与 P06 SVG 内 `↺ 每学期闭环迭代 · 持续回流`。
- **重塑 P08 对外承诺句高亮黄矩形**：保持 `.p08-promise` 外框浅琥珀底不变，承诺句后底色升级为规整高亮黄圆角矩形（`#F5C842` / 亮主题 `#FDE047` + `#16120B` 加粗字）。

---

## V9.1.0 极简开场与底部浮标升级亮点

- **移除 P01 `开启汇报 →` 按钮**，前 3 页（P01–P03）新增醒目纯 CSS 零 `rAF` **下滑视觉指引胶囊（`.scroll-cue`）**（动态鼠标滚轮 + 错落双向下箭头，点击直达下一幕）。
- **重构底部 Whisper Dock**：移除 `开始/暂停`、`目录`、`自由长卷` 三个按钮，仅保留 **`‹ 01 / 14 · 为什么建 › | ☀ 昼 ⛶`**（实测 `266×34px` 毛玻璃浮标，键盘 `G`/`M` 目录、`P` 暂停、`V` 长卷切换及右侧 `.arch-rail` 完整保留）。

---

## V9.0.0「零拖沓 6 步原子定速纵向舞台 + 双向进度条 + 全操作防冲突」核心亮点

1. **纵向全屏 GPU 轨道与 6 步原子流程（`AtomicStageDirector`）**：
   - 根视口锁定 `100dvh; overflow: hidden`（`scrollHeight === innerHeight`，零原生滚动条、零系统惯性），14 幕在 `.stage-track` 内纵向排布，切幕采用单一 GPU 属性 `translate3d(0, calc(var(--stage-index) * -100dvh), 0)`。
   - 严格顺序：**`PREPARE`（图形归 `0%`、文字永久 `opacity: 1`）→ `SLIDING`（`380ms`）→ `SETTLED`（`100ms` 定格）→ `ANIMATING`（正向 `840–980ms` / 反向 `~0.8×`）→ `UNLOCK`（`0ms` 固定缓冲！）→ `IDLE`**。
   - **非续期 `<= 70ms` 触控板尾波识别**：彻底删除 `180–300ms` 拖沓缓冲死区；仅忽略 `70ms` 硬上限内严格衰减的同向微弱惯性尾波，任何按键、点击、反向滑动或新波峰 **`0ms` 瞬间响应**（实测解锁延迟 `0.3–0.6ms`）。
2. **双向对称底缘进度条（`.beat-progress-bar`）**：
   - `2px` 极简微光条（`transform-origin: left center`，无 CSS `transform` 过渡延迟）：下滑/正向时 **`scaleX: 0 → 1`** 从左往右拉长；上滑/反向（含 P05 内部 `06→01`）时 **`scaleX: 1 → 0`** 从右往左减短收回。
3. **复杂操作防冲突与自愈状态机**：
   - 单调令牌 `epoch` 过滤一切旧 `rAF` / 定时器 / WAAPI 回调；`2200ms` 可暂停看门狗杜绝死锁；`P` 键精确冻结与续播；点击右侧 `.arch-rail`、目录、P05 圆点、`跳过本幕 ↓` 即时打断清理；全局 `Esc`、弹窗/抽屉 `inert`（同步覆盖 `.arch-rail`）及 `visibilitychange` / `blur` / 跨 `860px` `resize` 自动自愈回 `IDLE`。
4. **修复 `?mode=scroll` 与移动端（`≤ 860px`）吞动画 & 定向精修**：
   - 长卷与移动端离屏板块初始化为 `progress = 0`（文字保持 `opacity: 1`），由 `IntersectionObserver`（`threshold: [0, 0.30]`）在滚入视口时独立定速演播至 `100%`；
   - 修复 P03 `stroke-linecap="round"` 在 `0%` 态的端点残留微点、P05 入场模型 `0%→100%` 衔接、P12 甘特柱真零点起步；
   - 完整继承 `02 CLASSROOM` 标杆美学、P04 居中演进标（偏差 `0px`）、P09 18 格 `opacity: 1` 与 4 红线闭合、P11 红字垂直居中（偏差 `≤ 0.01px`）与 P14 满屏零穿帮。

---

## 快捷键速查

| 按键 | 功能 |
| :--- | :--- |
| `↑` / `↓` / `PageUp` / `PageDown` / `Space` | 定速步进上一拍 / 下一拍（含 P05 内部 6 档） |
| `G` 或 `M` | 打开 / 关闭四篇汇报目录抽屉（直达任意幕） |
| `P` | 暂停 / 恢复演播与循环动效（精确冻结剩余进度） |
| `V` | 切换 **全屏原子舞台（`deck`）** / **无锁自由长卷（`scroll`）** |
| `T` | 切换 **深黑曜石（`dark`）** / **青白瓷宣昼（`light`）** |
| `F` | 进入 / 退出浏览器全屏 |
| `Esc` | 关闭目录/弹窗或立即收尾归位 `IDLE` |

---

## 本地运行与预览

```bash
python3 -m http.server 8848 --directory .
```

启动后访问 **`http://127.0.0.1:8848/#p01`**（勿附带 `?mode=scroll`）即可体验默认桌面 6 步原子纵向舞台。

---

## 文档与授权

- **完整架构、内容与演进规范**：请阅读 [WHITEPAPER.md（项目白皮书 · v11.0.0）](./WHITEPAPER.md)
- **开源许可**：本项目遵循 [MIT License](./LICENSE)
