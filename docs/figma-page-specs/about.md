# About page revision 2026-12-03

- Route: /about
- Figma frame: 修改 / 04寰宇云医 - 关于我们
- Node ID: 5112:71
- Status: verified (2026-12-03 current About source and five-language responsive implementation)
- Desktop frame: 1440 × 12967
- Mobile frame: adapted from desktop at 320/390/430 and 768px
- Source baseline HTML: `docs/figma-source/about/revision-2026-12-03/desktop/baseline-2026-12-03.html`
- Source baseline CSS: `docs/figma-source/about/revision-2026-12-03/desktop/dev-styles-2026-12-03.css`
- Source asset manifest: `docs/figma-source/about/revision-2026-12-03/assets-2026-12-03.json`
- Source extraction run: 2026-12-03, official export (65), SHA256 65fa7e4cb8ac1dbc7a942e1603cb5b83bd737ff85fedebd70cf13f858485b564

## Layer Mapping

Every exact node is recorded in each set's node-to-code-2026-12-03.json. The desktop set includes 1530 nodes, FAQ 22, selection state 67, assessment dialog 36. HomeSourceNode.vue owns each concrete data-figma-node DOM element. Header and footer use PatientHeader.vue and PatientFooter.vue. Hero descendants 5112:87–135 are owned by AboutTeamMarquee.vue using the same source trees and exact image paints. FAQ owners use AboutRevisionFaq.vue and AccordionPanel.vue.

## Parameters and assets

Complete geometry, Auto Layout, type, colors, borders, effects, constraints, variables, visibility and image crop records are in native-parameters-2026-12-03.json and dev-mode-2026-12-03.json for all four sets. No fields inferred from screenshots.

## Sections

| Section node | Height | Source |
| --- | ---: | --- |
| 5112:74 | 757 | HomeRevisionSection / exact source tree |
| 5112:148 | 268 | HomeRevisionSection / exact source tree |
| 5112:179 | 1150 | HomeRevisionSection / exact source tree |
| 5112:381 | 1210 | HomeRevisionSection / exact source tree |
| 5112:504 | 744 | HomeRevisionSection / exact source tree |
| 5112:552 | 901 | HomeRevisionSection / exact source tree |
| 5112:673 | 788 | HomeRevisionSection / exact source tree |
| 5112:752 | 1066 | HomeRevisionSection / exact source tree |
| 5112:816 | 598 | HomeRevisionSection / exact source tree |
| 5112:888 | 1055 | HomeRevisionSection / exact source tree |
| 5112:1017 | 390 | HomeRevisionSection / exact source tree |
| 5112:1034 | 902 | HomeRevisionSection / exact source tree |
| 5112:1250 | 868 | HomeRevisionSection / exact source tree |
| 5112:1313 | 578 | HomeRevisionSection / exact source tree |
| 5112:1349 | 645 | HomeRevisionSection / exact source tree |
| 5112:1432 | 662 | HomeRevisionSection / exact source tree |

## Prototype And Motion

- Bookimed about-team observed live. Desktop tracks are 38s upward and 44s downward, linear infinite, pause on hover. Mobile reference uses opposite horizontal tracks at 30s/34s.
- Huanyu has four authored people, two per column. Duplicate copies are aria-hidden. Reduced motion exposes static original people.
- All FAQ cards start collapsed and use AccordionPanel.vue.
- Hospital/expert selection switches to the separate authored state 5113:66 on hover/focus/touch.
- Media cards link to the supplied Yahoo/StreetInsider reports. Registration links to the archived certificate.

## Verification

- Figma reference screenshot: artifacts/about-revision-20261203/native/about-figma-2x.png
- Current source comparison: artifacts/about-revision-20261203/source-before.json
- Live connection: artifacts/about-revision-20261203/native/connection-before.json
- Local desktop screenshot: `artifacts/about-revision-20261203/zh-1440-full.png`
- Local mobile screenshot: `artifacts/about-revision-20261203/zh-390-full.png`
- Verification run: `artifacts/about-revision-20261203/behavior.json`, 2026-12-03, internal hidden IAB only.
- Remaining differences: none
- Current-source final comparison: export (66), SHA256 `6144fe833064a1dfd251370f8fb0198b3dfe97894b33629f91b1f5ce6f8988e8`, all 1655 nodes and full-file assets/dependencies unchanged.
- Desktop native-position comparison is recorded in `artifacts/about-revision-20261203/design-comparison.json`. The 12 static section crops were visually reviewed. PNG/browser antialiasing and WebP color differences remain measurable, so this record makes no pixel-identity claim.
- Five languages checked at 320/390/430/768/1440px. Additional desktop checks at 1024 and 1920px. No horizontal text/document overflow, broken image or missing heading.
- Reduced-motion stylesheet was inspected through IAB. OS reduced-motion emulation is unavailable through this browser, so the actual OS-toggle state has not been exercised.

## Assets

| Asset | Source node | Export | Project path |
| --- | --- | --- | --- |
| First coordinator | 5112:92 | Native image paint, authored crop | `/images/figma/about-2026-12-03/image-49ddb68a5490e0df3552e03dfaf7961620f53f94.webp` |
| Second coordinator | 5112:102 | Native image paint, authored crop | `/images/figma/about-2026-12-03/image-1a5e26257610304bda6297b5d40021df76a53dc0.webp` |
| Third coordinator | 5112:115 | Native image paint, authored crop | `/images/figma/about-2026-12-03/image-34a4475b759c69f50bdd71afc1ca7710683d547a.webp` |
| Fourth coordinator | 5112:533 | Same-page fourth team member replaces repeated third hero portrait | `/images/figma/about-2026-12-03/image-e60e8654424c33804220c5b17d15b03a6fe5a030.webp` |

All 95 source images/vectors and node IDs are recorded in the asset manifest.

## Implementation choices

- Corrected obvious Unidctor/Unidoctor brand typos to Univadoc, and duplicate words in insurance/media headings.
- Four distinct people required by the user. The source hero repeats its third portrait, so the fourth person uses Leo's authored image from the coordinator section on this same page.
- The placeholder `真实姓名` and certification cadence `每 12 个月【待核实】` remain exactly as designed. They are frontend source values and require final content confirmation before a public release.
- FAQ defaults to all collapsed, following the user's existing global requirement. Complete answers come from independent state 5113:39.
- Mobile hospital/expert selectors and horizontally scrollable comparison table keep the desktop content accessible at narrow widths.
- Assessment dialog forwards entered name/contact/files in memory into the existing professional report form. Required clinical fields are completed there, using its existing generation path. No server submission occurs merely by opening the dialog.
- Runtime ownership overrides are in `docs/figma-source/about/revision-2026-12-03/runtime-node-to-code-2026-12-03.json`.
- Historical old specialty dialogs were superseded by the new source. Their source and prior evidence remain archived.

## Delivery checks

- TypeScript project build and Vite production build passed.
- Site language audit passed with no missing or invalid translations.
- 27 locale layout tests, 8 copy tests and 7 SEO tests passed.
- Current About audit passed through `node scripts/audit-figma-specs.mjs about.md`.
- Full `pnpm run audit:figma` remains failing for pre-existing source locks/evidence in other pages. Log is `artifacts/about-revision-20261203/figma-audit-final.log`.
- Production preview was checked in the hidden in-app browser at `http://127.0.0.1:5174/about`.
- Public deployment remains a separate release step for this About revision.


## 2026-12-03 卡片悬浮与患者评价轮播

- 当前 Figma 官方导出 `/Users/hhm/Downloads/寰宇云医 (69).fig`，时间 `2026-12-03T14:19:11.157Z`，SHA-256 `142747f5d5fd5168867d896dfea5d2b2c62dbb08149aae111fc7770e96efbbe4`。IAB 预检见 `artifacts/about-hover-20261203/connection.json`，选中 `5112:71`。与实现来源 `(65)` 比较见 `source-before.json`，关于我们主稿、专家悬浮态、FAQ 与评估弹窗共四个范围无差异。全文件变化位于牙科，无同名新方案。
- 图 1 对应 `5112:752`（医院展开）与 `5113:66`（专家展开）。沿用两个源树各自的静止布局，桌面状态高度 1066/1172 px，左右内宽 794.67/397.33 px，列间距 24 px。保留原有节点映射，新增两层淡入淡出和容器高度过渡，缩略栏支持手型、鼠标悬浮和点击，触屏及键盘支持按钮切换。
- 图 2 对应 `5112:824/833/842/851`，图 3、5 对应 `5112:972/995`，图 4 对应 `5112:896/901/906/911`。在原 `HomeSourceNode` 卡片保留自身圆角与静态尺寸，复用首页的悬浮上浮、浮阴影及描边参数。
- 图 6 对应 `AboutReviews` 的 `5112:1349`、三条评价 `5112:1357/1380/1403` 与原左右按钮。共用本站 5 秒定时和可见性、悬浮、触摸状态处理，采用单卡水平过渡。桌面三张、手机一张，每条评价在当前视窗中最多有一个可访问实例，视窗外的复制条对辅助技术隐藏。系统减弱动态时停用自动切换，保留手动按钮。
- 最终官方导出 `(70)`，时间 `2026-12-03T14:29:29.331Z`，SHA-256 `a326b103eacab7731a37d97fb735e6eedb47ae67c4d8d6db41847df7358288ba`。`source-final.json` 四个关于我们范围无变化，无未解析图片、矢量或完整性错误。
- 内置浏览器证据在 `artifacts/about-hover-20261203/`，`motion-checks.json` 记录切换中间高度、透明度、卡片手型、边框和阴影、评价轮播中间位移、悬浮停留和离开续播。`responsive-checks.json` 记录五语 × 320/390/430/768/1440px 共 25 组切换与轮播，无整页横向溢出，活动面板内容高度完整。`selection-final-*.png` 与 `reviews-final-*.png` 为更新后截图。手机端检查使用浏览器视口模拟，真实设备触摸手势与系统减弱动态开关未实测。
- About 专项设计审计、五语审计、类型检查和直接 Vite 生产构建通过。全站设计审计仍有其他页面的历史未通过项。

## 2026-12-03 医院／专家联动展开

- 本轮 IAB 连接见 `artifacts/about-selection-20261203/connection.json`。官方导出 `(71)` 于 `2026-12-03T14:38:44.122Z` 保存，SHA-256 `ac1c88b6929ab87a427cf08dd8f8554930e41cd6079d7c2907a42b779f34c13d`。`source-before.json` 对比实际实现源 `(65)`，关于我们主稿及三个独立状态均无改动，无同名新方案，其他差异来自牙科。
- `AboutSelection` 以现有源树 `5112:752`／`5113:66` 对应四个栏位节点 `5112:759/787`、`5113:107/73`。始终保留医院、专家两个实体，桌面列比从 2:1 连续过渡至 1:2，原版 1216 px 内容宽、24 px 列隙、48 px 标题至双栏间距。保持栏目间距 20 px、内圆角 24 px、外圆角 32 px、40 px 栏内边距、24 px 卡片内边距；详述徽章 56 px、缩略 32 px，详述行由源稿文字密度决定内在高度。各栏 `data-figma-node` 依据展开态指向原对应节点，每条卡片与其文本、徽章沿用原始源树 ID。两栏的详情以同一次布局过渡展开和收起，不再更换整段 DOM。
- 主标题沿用默认稿 `5112:755` 的 36 px，切换时保持标题和双栏顶部稳定。手机上下堆叠，通过各栏标题按钮切换，支持键盘。减弱动态时直接显示目标状态。
- 最终官方导出 `(72)`，时间 `2026-12-03T14:51:59.436Z`，SHA-256 `70f42b2e0219364ec6c96d91ca14f68c00f580992d84243435757962e940ddc4`。`source-final.json` 校验四个范围仍与原实施源一致。两个网格的实时 Inspect 文本分别见 `figma-5112-758.txt`、`figma-5113-72.txt`。
- 内置浏览器 `motion-final.json` 记录桌面 794.66／397.34 px 与 397.33／794.67 px 两端及双向中间帧，收起栏详情高归零。`responsive.json` 记录五语 × 五种宽度均通过。`desktop-hospital-final.png`、`desktop-expert-final.png`、`mobile-pt.png` 和 `mobile-click.png` 保存对照。页面专项设计审计、i18n 审计、类型检查、Vite 构建通过。全站设计审计仍有历史未通过项。

## 2026-12-05 主体可查证书预览

- IAB 2 / tab 5 预检及 `5112:285` Inspect 记录见 `artifacts/about-certificate-20261205/`。本轮官方导出 `(75).fig`，SHA-256 `ed18900f6bc9ab40df6cac9668878b6138311df30b0af517c336c5b40545eca4`。与实施源 `(65).fig` 比较，`5112:71`、`5113:39`、`5113:66`、`5113:133` 四个源范围均无差异，无同名替换、缺失图片或矢量。
- `HomeSourceNode` 沿用信任区 `5112:179` 中的「主体可查」卡 `5112:285`，侧栏内容盒为 387×423，1 px 边框、24 px 圆角，原生外框 389.33×425。原图片 `5112:288` 高 244 px，正文容器 `5112:289` 内边距 28 px。入口 `5112:295/296/297/298` 保持原布局、文字和图标（入口文字 16/16 px，字重 600，#2563EB，图标 16×16）。
- `CertificatePreview.vue` 在原卡片内提供覆盖式按钮，复用首页证书照片预览及已有两页 WebP 原件，关闭后恢复焦点和滚动位置。
- 最终官方导出 `(76).fig`，SHA-256 `f730663d91fc490692b2a525703c7a5ffcbf4085b1bda7e1667ee5ef60fc363d`，四个范围无差异。已核对证书卡片源图 `figma-card-reference.png`、本地桌面和手机的打开、关闭截图。五语分别在 320、390、430、768、1440 px 视口验证了原位及焦点恢复、两页图加载和键盘操作，并复测首页入口，见 `qa.json`。
- 类型检查、站点 i18n 审计及生产构建通过。全站 Figma 审计仍有其他页面历史源及证据未通过，详见 `audit-figma.log`。

## 2026-12-07 Figma 修订

- 「修改」主帧 `5112:71` 和三个独立状态通过 `source-refreshed.json` 对照实施源 `(65).fig`，无同名替换。当前导出 SHA-256 `c04f54f82ed828a7bfcd807aa1105987fe9d7b2f838b6e8505eb9d26ab4f4167`，Inspect 见 `artifacts/home-about-20261207/`。
- `5112:96` / `5112:129` 映射到 AboutTeamMarquee 的协调员姓名，分别为 Alex（41×20）和 Mike（46×20）。字重 600、字号 20 px。保留两条轨道与原卡片。
- `5112:1438` 映射到 AboutView 最后一个区块的 HomeSourceNode。新版写明医学协调员审阅资料，文本区 1092×52、16/26 px、字重 400。按五语词条渲染。
- 「主体可查」的注册证明入口沿用照片弹窗，蓝字常驻。
- 交付原生导出 SHA-256 `3468e27fa24aa28fcc29b71a74e8dec405ea11c0a33198a9035d49d2b147c296`，主帧及三种状态相对本轮源无进一步变化。五语下复核协调员姓名、说明、证书入口常驻和预览，公网复核移动端英文版本。

## 2026-12-30 中文版对照与多语排版

5112:71 内 5112:609 仍用原 64 × 24 标签框。英语“方案依据”缩写为 Care rationale，避免单词中间断行。设计源连接、比对范围及本地截图见 [五语回归记录](site-i18n.md#2026-12-30-中文版对照与多语排版)。

### 2026-12-30 多语言布局复核

5112:188 同行卡片的末尾操作保持 28px 底距，文字与箭头横向对齐。 核对范围与本地证据见[五语布局记录](site-i18n.md#2026-12-30-逐页五语布局核对)。


### 2026-12-30 专家筛选说明

针对以省略号结束的源标题使用“核实专家资质与临床经验”及对应译文。卡片的图文层级和原始链接保持不变。[源文件和回归记录](site-i18n.md#2026-12-30-逐页内容和交互复核)。

## 2026-12-30 数据栏与团队卡片

同批设计连接和官方导出 42 见 why-china.md。5112:71（1,530 个节点）相对 12 月 26 日基线无变化。按 5112:148 的桌面 Auto Layout，149 内为五个 224 宽的单元，间距 24。152、157、162、167、176 均单行，高 40。154、159、164、169、178 的说明文字在数字下方留 16，起点为 56，额外译文行只向下延伸。5112:504 的团队卡片先按同排标签最高值排版，再放置人名和说明。窄屏保留单列自适应。

## 2027-01-01 免费报告入口

同会话 IAB 2 的设计标签 1 由项目连接脚本确认，Design、Layers、Properties 于 03:08:53 UTC 可读。官方副本 60 于 03:19:14 UTC 导出，SHA-256 为 `765a9bb045fc3cbc81695939878c2d535319b81fad00f4ec87fc7ad8278351b0`。对照上一轮实际使用的 `artifacts/dec26/source-before.fig`，全稿 68,167 个节点均已扫描。当前 5112:71 的 1,530 个节点、5113:39 问答、5113:66 选择状态、5113:133 弹窗及同名候选均无变化。资料见工作区 `tmp/accept-0101/entry-design/pre`，保留最初的交付记录和映射。

Inspect 复核了 5112:71 的 1440 × 12967 和 5112:82 内容框 124 × 20，原内边距 16 × 24，间距 8，外框 172 × 52。5112:1029、1440 原 136 × 50。保留布局与样式。免费评估从 82、301、1029、1440 直接到当前语言的报告表单。取消评估前 5113:133 的重复收集，附件在专业版流程按所属报告提交。

官网说明使用 5112:394 的完整两段文案节点，内容框 762.666687 × 168。免费入口保留病情说明和报告生成流程。病历上传仍在专业评估的申请流程内。通过站内路由名称跳转，语言目录由历史适配器统一添加。

### 交付复查 2027-01-01

同会话 IAB 2 的标签 1 在 05:32:03 UTC 经项目脚本确认 Design、Layers、Properties 可读。05:35:41 UTC 导出的官方副本 62（SHA-256 为 `661f26eafe03834b129e83c6d2147726d3ab926dde132f856ae44da338902af8`）已重新对照实施基线。扫描全稿 68,167 个节点、同名候选、隐藏状态和共享依赖，本轮 28,100 个节点数据与实施前一致，图像和向量依赖无缺失。已验证 中英文入口点击 22 次，均进入同语言报告页。详细对照在 `tmp/accept-0101/entry-design/post/`。
