# “禾苗智创”青少年AI成长中心 · 交互式数字展厅（V8.0.0）

面向 **南湖新区（东栅街道）** 的《“禾苗智创”青少年AI成长中心项目汇报》交互式 HTML5 网页演示项目。采用**零外部 CDN、零第三方 JS/CSS 库**的纯原生 ES Modules + CSS + 内联 SVG 架构，升级为 **`v8.0.0` 双端物理隔离引擎**——桌面端默认**零惯性全屏步进舞台（`FixedBeatStageDirector`）**，移动端及可选 `?mode=scroll` 为 **100% 纯原生无锁自由长卷**，静息 **`IDLE_RAF_CALLS_600MS === 0`**。

> **维护契约**：本项目每次版本迭代、文案修订、交互增改或架构调整，均须同步更新 [项目白皮书（WHITEPAPER.md）](./WHITEPAPER.md) 与其版本变更日志。

---

## 在线预览（GitHub Pages）

- **主站入口（桌面默认全屏步进 / 移动默认无锁长卷）**：https://ziangqwq.github.io/hemiao-ai-center-web/
- **纯原生无锁自由长卷**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=scroll&theme=dark#p01
- **明亮投影主题（青白瓷宣昼 · 1:1 对齐 PPTX v3）**：https://ziangqwq.github.io/hemiao-ai-center-web/?theme=light#p01

*(提示：页面通过 URL 参数 `?mode=deck|scroll&theme=dark|light&motion=full|calm|off#p01..p14` 支持精准分享到任意章节、主题、浏览模式与动效等级。)*

---

## V8.0.0「桌面零惯性全屏步进舞台 × 移动纯原生自由长卷」核心亮点

1. **双端物理隔离，彻底根除滚动锁与系统惯性冲突**：
   - **桌面端（`> 860px` 默认 `deck`）**：根容器锁定 `100dvh; overflow: hidden`（`scrollHeight === innerHeight`，无原生竖向滚动条、无浏览器惯性位移），配备 **`FixedBeatStageDirector`（`idle | playing | tail-guard`）**。
   - **1 次滑动 = 严格 1 拍**：播放期完全吞掉多余滚轮/按键（不排队、不加速、不打断）；播完经 `>= 180ms` 静默缓冲及 MacBook 触控板惯性尾波衰减检测后才解锁。暴力连发 10 次滚轮仍精准只推进 `1` 步。
   - **移动端（`≤ 860px` 默认）及 `?mode=scroll`**：零 `wheel` / `touchmove` `preventDefault()`、零强拉定位，100% 交还浏览器原生滚动；`IntersectionObserver` 在滚入视口时独立驱动图形演播。
2. **零黑屏视觉铁律 & 零顶栏裁切**：
   - 全部 14 幕主标题、副标题、卡片、表格与正文**永久保持 `opacity: 1`**（严禁在 `p === 0` 时隐去文字），仅图形 / SVG / 数据层做 `0 → 1` 60fps 定速演播。
   - `.scene-inner` 统一预留顶部与底栏安全边距（实测 `1920×1080`、`1440×900`、`1280×800` 全幕 `headingTop >= 48px`）。
3. **右侧 `01–14` 建筑发丝刻度导轨（`.arch-rail`）**：
   - 桌面步进舞台右缘按四篇分组排列 14 枚极简刻度，悬停显幕名、当前幕青色高亮、点击直达任意幕；移动端与 `scroll` 模式自动隐藏。
4. **完整保留 `v7.0.0` 建筑展厅标杆美学与定向精修**：
   - **P04**：360° GPU 星环 + 正下方居中状态演进标（偏差 `0px`），保留直接拖拽微调；
   - **P05**：`02 CLASSROOM` 标杆美学、6 档双向定速液态波浪切区（下滑 `760ms` / 上滑 `720ms`）、右栏锐利清晰（`opacity: 1; filter: none`）、2.5D 模型点击与 `平面视图 / 立体分层` 胶囊及 **`跳过本幕 ↓`**；
   - **P09**：全表 18 格永久 `opacity: 1`，底部 4 条朱砂红线框架 100% 闭合；
   - **P11**：4 行左侧朱砂红标题严格垂直居中（偏差 `0.5px`），楼层立面剖面 SVG 自下而上展开；
   - **P14**：独立满屏居中剧场，无锁长卷滚至底部时 P13 完全离屏（`p13Bottom === 0`）。

---

## 快捷键速查

| 按键 | 功能 |
| :--- | :--- |
| `↑` / `↓` / `PageUp` / `PageDown` / `Space` | 定速步进上一拍 / 下一拍（含 P05 内部 6 档） |
| `G` 或 `M` | 打开 / 关闭四篇汇报目录抽屉（直达任意幕） |
| `P` | 暂停 / 恢复演播与循环动效 |
| `V` | 切换 **全屏步进舞台（`deck`）** / **无锁自由长卷（`scroll`）** |
| `T` | 切换 **深黑曜石（`dark`）** / **青白瓷宣昼（`light`）** |
| `F` | 进入 / 退出浏览器全屏 |
| `Esc` | 关闭目录/弹窗或释放尾波缓冲 |

---

## 本地运行与预览

```bash
python3 -m http.server 8848 --directory .
```

启动后访问 `http://127.0.0.1:8848/?v=8#p01` 即可体验。

---

## 文档与授权

- **完整架构、内容与演进规范**：请阅读 [WHITEPAPER.md（项目白皮书 · v8.0.0）](./WHITEPAPER.md)
- **开源许可**：本项目遵循 [MIT License](./LICENSE)
