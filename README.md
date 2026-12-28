# “禾苗智创”青少年AI成长中心 · 交互式数字展厅（V3.0）

面向 **南湖新区（东栅街道）** 的《“禾苗智创”青少年AI成长中心项目汇报》交互式 HTML5 网页演示项目。采用**零外部 CDN、零第三方 JS/CSS 库**的纯原生 Web 技术栈构建，兼顾**现场大屏全屏路演**与**电脑/手机端微信自由滑屏浏览**两种场景，开箱即用部署于 GitHub Pages。

> **维护契约**：本项目每次版本迭代、文案修订、交互增改或架构调整，均须同步更新 [项目白皮书（WHITEPAPER.md）](./WHITEPAPER.md) 与其版本变更日志。

---

## 在线预览（GitHub Pages）

- **主站入口（默认自适应）**：https://ziangqwq.github.io/hemiao-ai-center-web/
- **桌面暗色全屏展厅（深邃翡翠科创夜）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=deck&theme=dark#p01
- **桌面明亮投影主题（朗润宣纸昼）**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=deck&theme=light#p01
- **手机 / 长卷自由滑屏模式**：https://ziangqwq.github.io/hemiao-ai-center-web/?mode=scroll&theme=dark#p01

*(提示：页面通过 URL 参数 `?mode=deck|scroll&theme=dark|light#p01..p14` 支持精准分享到任意章节、主题与浏览模式。)*

---

## 核心亮点

1. **零黑边全出血舞台 + 双模式无缝热切换**：桌面端（`> 860px`）默认全屏 `100vw × 100dvh` 3D 方向景深转场（告别固定 `1920×1080` 黑边缩放框）；移动端（`≤ 860px`）自动切换为吸顶精简导航与纵向自由滑屏长卷，支持一键互切并保留当前章节。
2. **双主题昼/夜一键切换（快捷键 `T`）**：默认「深邃翡翠科创夜（`dark`）」，可零闪烁切换为适合明亮会议室投影的「朗润宣纸昼（`light`）」，全部 SVG 图形与界面文字均绑定语义化 CSS 变量。
3. **活体光场 `LivingCosmos` 与物理微交互**：全屏 Canvas 三团极光柔光球随 14 幕主题平滑插值变色；引力星网感应鼠标连线并响应点击涟漪；全局内置光标聚光边框（`--mx/--my`）、阻尼 3D 倾斜（`[data-tilt]`）、磁吸按钮（`[data-magnetic]`）、数字滚轮递增与弹簧微粒爆点。
4. **P01–P14 定制级交互场景**：
   - 悬浮发光建筑灯箱与雷达脉冲热点（P01）
   - 三力贝塞尔光珠汇聚反应器（P02）
   - `2026–2030` 双轨光波交汇仪与激光标尺（P03）
   - 东栅 11 社区星群聚拢时空演进器（P04）
   - `1000㎡` 2.5D 全息轴测建筑数字孪生沙盘 + **立体分层拆解** + 双轨动线模拟（P05）
   - 四步闭环神经导管推演（P06）与三座原生微型 AI 实验室（P07：3×3 LED 感知机 / 幻觉边界频谱仪 / 社区问题管线）
   - 47 项黄金螺旋星阵与政策红线激光扫描仪（P08）、双翼权责 + 合规护盾联动（P09）
   - 3D 成果展柜与预览抽屉（P10）、2×2 风险防线 ⇄ 追问翻卡与楼层安全剖面 SVG（P11）
   - 重叠感知 12 月交叉甘特演播器（P12）、四项审议盖章拍板台（P13）、向上生长星穹收束仪式（P14）。
5. **纯原生零阻塞工程标准**：无构建步骤、无 npm 运行时依赖、无外部字体或 CDN 请求，内联 SVG Favicon，原生支持 `prefers-reduced-motion` 与 `@media print` 打印导出。

---

## 路演快捷键速查

| 按键 | 功能 |
| :--- | :--- |
| `←` / `↑` / `PageUp` | 上一幕（仅 `deck` 模式） |
| `→` / `↓` / `PageDown` / `Space` | 下一幕（仅 `deck` 模式；聚焦按钮时不劫持 `Space`） |
| `Home` / `End` | 跳转首幕 `P01` / 尾幕 `P14` |
| `1` – `9` | 直达对应 `P01` – `P09` |
| `G` 或 `M` | 打开 / 关闭 14 幕全景目录抽屉 |
| `V` | 切换 **全屏路演（`deck`）** / **长卷滑屏（`scroll`）** 模式 |
| `T` | 切换 **深邃翡翠科创夜（`dark`）** / **朗润宣纸昼（`light`）** 主题 |
| `F` | 进入 / 退出浏览器全屏沉浸模式 |
| `Esc` | 关闭全景目录抽屉 |

*(桌面 `deck` 模式亦支持防抖鼠标滚轮翻幕与触控左右滑动翻幕。)*

---

## 项目目录结构

```text
hemiao-ai-center-web/
├── index.html                  # 主入口外壳、内联 SVG Favicon、HUD、目录抽屉
├── .nojekyll                   # GitHub Pages 纯静态发布标记
├── .gitignore                  # Git 忽略规则
├── LICENSE                     # MIT 开源许可证
├── README.md                   # 项目说明与快速上手
├── WHITEPAPER.md               # 项目完整白皮书（随每次迭代同步维护）
├── assets/
│   └── cover_illustration.png  # 封面暖木青碧建筑剖面插画（1152×864）
├── css/
│   ├── tokens.css              # 双主题语义设计令牌、对比度色阶与减弱动效规则
│   ├── layout.css              # 全出血舞台、3D 转场、长卷模式、Dock/Topbar/星轨/目录
│   └── scenes.css              # P01–P14 专属交互样式与移动端响应式适配
└── js/
    ├── app.js                  # 启动编排、URL 参数解析与 14 幕挂载入口
    ├── data/
    │   └── chapters.js         # 深度冻结的 P01–P14 文案单一真源与环境色域注册表
    ├── core/
    │   ├── store.js            # 集中式响应式状态容器
    │   ├── fx-engine.js        # LivingCosmos 极光星网、光标聚光、3D 倾斜、磁吸、滚轮、爆点
    │   └── navigation.js       # 双模式引擎、URL 同步、星轨、目录、键鼠与触控导航
    └── scenes/
        ├── scenes-a.js         # P01–P05 交互场景实现
        ├── scenes-b.js         # P06–P09 交互场景实现
        └── scenes-c.js         # P10–P14 交互场景实现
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
