# 牙科医生详情独立页面

- Route: `/dental/doctors/:slug?tab=profile|treatment|cases|reviews|services`
- Status: verified — 2026-11-03；本次桌面页面及案例组件通过，移动端按用户要求冻结并保留原流程。
- Figma frame: 05医生简介、06治疗流程、07案例集、08患者评价、09在华就医保障服务及独立滚动/案例状态。
- Source baseline HTML: `docs/figma-source/dental-pages-2026-11-03/profile/baseline-2026-11-03.html`
- Source baseline CSS: `docs/figma-source/dental-pages-2026-11-03/profile/dev-styles-2026-11-03.css`
- Source asset manifest: `docs/figma-source/dental-pages-2026-11-03/assets-2026-11-03.json`
- Source export: `artifacts/dental-page-20261103/source/huanyu-2026-11-03.fig`
- Source SHA256: `226e87c1db70c194a959bf0a74a5549f8592ed6d2f6b02fe2031adadd71d02cc`
- ExportedAt: 2026-11-03T09:47:45.482Z
- Live connection: `figma-connect.mjs`；current session `01a0bebd-b6f9-7fd3-bf5a-b79501589b80`，IAB tab4，Design/Layers/Properties 均通过。完整证据 `artifacts/dental-page-20261103/connection-evidence.json`。
- 原实现比较: `artifacts/figma-source-gate/latest-dental.json`，旧详情7帧已删除，主流程/机构不变。
- 同名候选: `3423:5659` 已在 live Design 核对，为徐宇中国医生页，不属于牙科本次范围；`3421:1925` 等草稿保留历史意义，不作为新页面源。
- Final connection check: 2026-11-03T12:58:17.044Z，同一IAB tab4/session；Design/Layers/Properties 均可读，选中案例图片 `3423:6067`。此连接核验与页面比对分别记录。
- Final official export: `artifacts/dental-page-20261103/source/huanyu-final-2026-11-03.fig`；导出2026-11-03T12:41:19.646Z；SHA256 `6c33f3d56ac70481f6c462def8d3496c42bf3d2655969b4de75fb399a9ae3e9f`。
- Current-source comparison: `artifacts/dental-page-20261103/final-source-comparison.json`，针对下表7个源及共享依赖均无变化，无缺失图像、向量或完整性错误。全文件另有徐宇候选页3项属性变化，明确排除牙科范围，未自动接受任何新基线。

## 源与逐节点映射

| 状态 | Node ID | Desktop frame | Nodes |
| --- | --- | --- | ---: |
| profile | `3421:2534` | 1440 × 1493 | 277 |
| treatment | `3421:2810` | 1440 × 1980 | 303 |
| cases | `3421:3113` | 1440 × 1528 | 267 |
| reviews | `3421:3380` | 1440 × 2016 | 318 |
| services | `3421:3698` | 1440 × 1698 | 312 |
| scroll | `3423:4315` | 1440 × 1087 | 147 |
| case-detail | `3423:5936` | 888 × 478 | 20 |

所有1644节点的完整父子关系、兄弟顺序、可见性、选中URL及Dev Mode CSS/SVG、原生几何/字形基线、资产填充均在 `docs/figma-source/dental-pages-2026-11-03/<state>/` 下的 `ui-layers`、`dev-mode`、`native-inventory`、`native-parameters`、`native-image-paints`。在 Vue 改动之前已生成 `baseline-2026-11-03.html`、`dev-styles-2026-11-03.css`、`source-tree-2026-11-03.json`、`node-to-code-2026-11-03.json` 和不可覆盖的 baseline-lock。每个Node均映射到 `HomeSourceNode.vue[data-figma-node]`，动态资料子树由 `DentalDoctorPageContent.vue` 以 `data-figma-source-node` 保留来源。

## 几何、字体与资源

- 页宽1440，顶部公共导航65。内容起点x112/y113；左右列304/888，间距24；主内容宽1216。侧卡448高，内边距32，头像110×110。
- 右侧内宽824，左右padding32。菜单高33，内容起点相对右侧top77/81；白底圆角24。
- 主内容结束后48间距到相关推荐；推荐卡三列，单卡389.33334×284，列距24；相关推荐尾至页脚96。
- 字体、字号、行高、字重、颜色、小数坐标、填充变换以各节点Dev Mode及native参数完整记录为准，不从截图估值。
- 原始图片与精确SVG在 `/images/figma/dental-pages-20261103/`，manifest `assets-2026-11-03.json`。医生头像另按2026-11-03供稿更新，保留ZIP与映射。

## Assets

| 资产 | Node ID | 使用方式与路径 |
| --- | --- | --- |
| 资质图标 | `3421:2631` | 原始Dev Mode SVG，`public/images/figma/dental-pages-20261103/node-3421-2631.svg` |
| 案例箭头 | `3423:6063` | 原始Dev Mode SVG，`public/images/figma/dental-pages-20261103/node-3423-6063.svg` |
| 案例缩略图样式 | `3423:6067` | 原生FILL，80×80、圆角16；供稿图片生成 `public/images/dental-cases/case-01-thumb.webp` 等 |
| 原医生头像 | `3421:2582` | 原生110×110头像蒙版；六位新增医生按供稿替换内容，具名映射见资料README |

其余138条资产映射、图像源哈希与填充变换见完整manifest及各状态native-image-paints；SVG内部向量保留精确所属导出节点。运行时JSON、生产SVG/WebP、资料文档入Git；截图、Dev Mode导出记录、.fig、82MB原图ZIP仅本地留档并忽略Git。

## Prototype And Motion

- 查看详情与卡片案例入口进入同一个医生独立页面；五标签为同一页面的内容状态，可直接链接与刷新。机构介绍仍使用原机构弹窗。
- 用户2026-11-03补充：案例默认收起，保留标题及80×80缩略图，点击右侧24×24箭头展开/收起说明。对应 `3423:5936` 展开/收起设计；条目824宽、圆角24、padding24、间距24。新内容按自然高度排版，无硬裁切。
- 六位文档医生依列表顺序分别分配案例1–18，每人三个；谭兆林保留原案例并补充19–20。全部内容与编号追溯到原文档/图片ZIP，不生成医生或患者事实。
- 点击获取报价回到原牙科第3步，携带doctorId；返回列表保留筛选/项目/排序及输入状态。新路由无移动端导航入口。
- 按注释 `3423:4659`：左侧医生卡与菜单容器同步吸顶，卡片top113、菜单文字top137（容器内24），主内容滚完、相关推荐到达时同步释放，相关推荐与侧卡保留48间距；1024宽时按源比例缩放。
- 不添加改变布局的入场动画；箭头状态、自然滚动在reduced-motion下即时可用；不改报告和管理端。
- 报价输入与上传仅在内存保留，不写localStorage。保留已提交请求以防重复；更换意向医生或申请内容则使用新请求编号。

## Verification

- Verification run: 2026-11-03T13:22:37.390Z；`scripts/dental-doctor-pages-qa.cjs`，开发与生产预览均通过；`scripts/audit-dental-doctor-pages.mjs`独立校验源、全部节点覆盖、不可覆盖基线、供稿/资产哈希和证据时效。
- Figma reference screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/artifacts/dental-page-20261103/reference/native-3421-2534-figma.png`
- Local desktop screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/artifacts/dental-page-20261103/production-qa/profile-page.png`
- Local mobile screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/artifacts/dental-page-20261103/production-qa/mobile-regression-390.png`
- 全部5标签、原侧卡及案例展开/收起状态分别截图；7个可直接对照的区域同时满足nMAE<1%、pixelmatch<1%。最大差异为案例展开区域0.654%/0.892%，包含字体渲染及压缩差异。供稿替换的简介、头像、案例数与相关推荐按授权数据检查，不以Figma旧示例文字作业务数据。
- 7位医生逐一访问5标签、案例默认收起/展开/收起、放大/Escape、机构介绍和键盘标签导航；1024/1440/1920宽吸顶及释放边界和横向溢出均通过。
- 真实列表筛选→详情→返回→案例→报价→资料保留；模拟提交验证医生关联、相同请求防重复与换医生后新请求。未向真实后端提交患者资料。
- 390/430宽保留旧移动流程，新详情链接回到原移动列表；本次不开发移动端版式。
- 类型检查和Vite生产构建通过。本次页面门禁单独运行；全站审计仍会报告其他历史页面的旧证据失效，原历史基线和门禁未放宽。
- Remaining differences: none


## 2026-11-05：医生资料卡与品牌更新（实施前参数记录）

- 当前源：`/Users/hhm/Downloads/寰宇云医 (52).fig`，导出 `2026-11-05T02:39:46.682Z`，SHA256 `40cfc2a778a324a311807aa26d51799bdfde168e33c00bfb9800f28d62ea1de5`。历史2026-11-03锁与截图保留。
- 连接：唯一入口 `figma-connect.mjs`，本会话 IAB tab22，Design/Layers/Inspect 均通过；证据 `artifacts/doctor-brand-20261105/connection-start.json`。
- 当前源比较：`artifacts/doctor-brand-20261105/source-start-dental.json`；五个标签与滚动状态的卡片已替换为新子树。未改变节点保留此前逐节点 Dev Mode 记录，比较器逐字段及共享依赖确认一致；变更及新增节点重新选中 live Layers，抄录 Dev Mode。完整当前层级与 Node→DOM 映射记录在 `docs/figma-source/dental-pages-2026-11-05/<state>/`。
- 新资料卡：profile `3800:7081`、treatment `3800:7116`、cases `3800:7151`、reviews `3800:7186`、services `3800:7221`；滚动样式 `3796:7024`。对应 `HomeSourceNode[data-dental-doctor-card]`，每个子节点精确映射 `[data-figma-node="ID"]`。
- 资料卡304×489，padding32，圆角24，白底，无阴影；垂直gap20。头像110×110在x97/y32；姓名/职称组y154；分隔线`3800:7090/7091` x32/y216、240×1，#F3F4F6。资料组`3800:7092` x32/y237、240×52，两行gap12；评分/参考价组`3800:7103` x61/y309、182×32；按钮组`3800:7110` x32/y361、240×96，两按钮240×42、gap12。
- profile右侧同时新增分隔线`3741:6491/6492` x32/y177、824×1，说明内容`3421:2625`由y177变为202；右侧与主区高度489，相关推荐y585。对应尺寸由新的精确源树承接。
- 头像、姓名、职称、城市及经验、参考价继续使用既有供稿数据；长文本需在授权内容替换时居中并保持原分隔线与模块间距，不能依赖旧child索引。
- Logo节点 `3796:7061/7063/7065/7067/7069/7071` 均148×48、FILL，图像SHA1 `db2b7822dd673324ce608b02dd62b1f1ca8bdc36`，与用户提供图2核对。所有品牌入口保留各页原Logo容器与首页导航行为。
- Status: static implementation；当前仅桌面修改，移动版式冻结，仅回归。


## 2026-11-05 scoped entry, hover and scroll fixes

- Scope: the reported interaction defects, not a new whole-page or whole-site design acceptance. Per the latest user instruction, all unfinished footer links and placeholder contact details are retained; shared and report footers are unchanged. Source Footer subtrees explicitly preserve their existing entries.
- Connection: current-session browser2/tab22 verified through the unique connector at 2026-11-05T07:57:35.089Z; Design/Layers/Properties readable. Evidence: `artifacts/entry-hover-scroll-20261105/connection-final.json`.
- Official final export: exportedAt `2026-11-05T08:03:05.948Z`, SHA256 `0c82c204361fb010701848646b65c42c6bbe51152113e81bc5d46df5e50d2442`. Reports `final-home-original.json` and `final-physicians-original.json` compare with the original implementation exports. The homepage main frame and the physician 306-node frame remain unchanged. `final-dental-original.json` compares the current dental implementation export (52): card/content/tabs unchanged, header navigation changed. `final-current.json` verifies all 16636 pc-page nodes and dependencies unchanged between (54) and final (56). Reports are in `artifacts/entry-hover-scroll-20261105/`; historical locks are untouched.
- Live navigation reread: 853x28, gap2; Home44x28 with24x16 text; services text/arrow #4B5563. Header replacement IDs map to the existing semantic public navigation component by label/route; dental and its detail routes highlight Dental only. Live `1523:59` unbound its variable, retaining the #1E3A5F over #DD6B20 fill,14 radius,52 height already rendered as resolved CSS.
- Final production build: `20261105083000`. `production-final/qa.json`:60 physician cards,4 homepage cards,5 dental tabs,6 supplied doctors,12 translated checks,12 narrow-screen regressions; no browser errors, failed assets or horizontal overflow. `production-behavior-final/qa.json`:14 route entrance checks, frame-by-frame hover,3 desktop widths x5 languages; card/name drift0, scroll style mutations0, synchronized release. No patient data submitted.
- Final screenshot comparison: `visual-final/comparison.json`; physician hover nMAE0.9010%/pixelmatch0.2798%, homepage expert hover0.3984%/0.1090%, dental card0.3636%/0.2681%, profile content0.1632%/0.0028%. Actual source DPR/fractional crop used, without stretching the card to the export's pixel width. Desktop, hover, pinned/released and English captures personally reviewed.
- Type checking, five-language catalog checks, image preparation, production build and diff checks passed. Full `audit:figma` still fails historical whole-site evidence/source locks, including old expert dialogs replaced in current Design. This scoped evidence does not mark those pages complete and no historical gate was weakened.
- Replace per-scroll reactive transforms with native sticky tracks: header top0, card top113, tab container top133 with the original text baseline. Card and tabs release at the same content boundary, 48px above related recommendations. CSS zoom preserves source coordinates at scaled desktop widths. ResizeObserver only updates translated card height; scrolling writes no styles.

## 2026-12-01 手机布局复测

- 保留 701–900px 独立医生详情，较长职称允许使用两行；转至手机竖屏后保留医生及标签入口。通用牙医弹窗标题为关闭按钮留出空间。截图与状态见 `artifacts/mobile-audit-20261201/iab-mobile-dental-dialog-pt.jpg`、`artifacts/mobile-audit-20261201/verify-rotation-final/` 和 `artifacts/mobile-audit-20261201/verify-narrow-final/`。

## 案例集三列版：本轮核对记录（尚未实施）

- 范围：牙科医生详情「案例集」；不是首页患者故事、独立患者案例或种植牙落地页。移动端原流程也读取 `dentalPhysicianCases()`，分配时应保证两个端的数据一致。匹配卡案例预览及详情标签计数以实际分配为准。
- 当前源连接阻塞：通过规定的 `scripts/figma-connect.mjs` 入口调用，REPL 工具返回 `Local browser access is unavailable for this chat`，未返回连接证据或脚本级阶段；不能据此认定 Figma 缺标签、未登录或无权限。
- 只读检查本机 12 月 14 日官方导出 `(87).fig`，导出时间 `2026-12-14T07:59:45.791Z`，SHA256 `a6172398e6930cb2c81a0d73c0933ff5ba681a58bb42cd2bb6ac2c3650a03294`。其 `3421:3113` 仍是旧案例帧，未含截图里的新案例标题；不能当作本轮当前源。本机同名 `(52).fig` 的哈希也与 11 月 5 日实现记录不符，不能直接用作原始基准。
- 用户提供图 1 可见 24 张卡。按截图阅读顺序，前 19 张的图片可与 `src/data/dentalCaseSupplements.json` 中的 `nord-01`、`04`、`15`、`03`、`17`、`18`、`19`、`05`、`06`、`07`、`08`、`09`、`10`、`11`、`12`、`13`、`14`、`16`、`20` 逐项对应。`nord-02` 和现有 `tan-original` 不能默认额外加入新版清单；待实时设计源核对是否还有独立状态或未入镜的卡片。这里的图片比对仅用于盘点，不作为尺寸、裁切、字体或上线级资产验收。
- 图 2 指定给谭兆林的 5 张：上颌种植前/治疗前微笑；种植体/义齿模型/微笑效果；无牙颌/X光/愈合基台/下颌牙冠；愈合基台/全口修复/X光；下颌基台/上下颌基台/最终修复。左侧 `nord-20` 不在红框内。当前资料库中的 `tan-original` 旧图与其中部分照片相似，但不是这 5 张卡的完整原图，不能拿来替代。
- 如实时源确认就是截图里的 24 张，分配结果应为谭兆林 5 张、其他六位为 4/3/3/3/3/3，且同一张只展示一次。此为展示分配，不增加“该医生亲自诊治”的文案或未经证实的归属。
- 未解析：当前节点 ID/层级、网格参数、尺寸与间距、字体、图片填充与导出文件、卡片点击状态，以及当前源与原实现的比较。待本会话 IAB 恢复后完成两次当前源对比、提取并记录新增五张原图，再改代码及验证，不以历史截图或上述盘点替代。

## 2026-12-22 修改页案例集

- 范围为医生详情的案例列表、展示分配及匹配预览。修改页 4542:3528 下 5508:1112，1440 × 3458。IAB 5/tab 1，session 01a278b5-247f-74d1-b439-3cf4fc81d4f6 于 08:44:09 UTC 验证 Design/Layers/Properties。官方 (88).fig 导出于 08:50:43 UTC，SHA256 5bbddb9ec68b912d296f44c3a36aaaaf57f0c98900a5500e886bafb0f9a8f184。
- 证据 artifacts/cases1222/ 下 connection.json、original.json（11/3 案例原始实现及展开态）、original-parameters-diff.json（11/5 锁定参数与当前旧画板）、start.json（同日较晚的完整副本与当前全文件）。11/5 原始 .fig 无匹配哈希，不能将同日副本视为原件。旧画板 3421:3113 与草稿 3421:2011 均排除。新画板 724 节点全量记录在 5508:1112/native-*.json。重复项按原生字段逐层读取，实时 Inspect 抽取网格、两种卡片、文字及内容层，见 5508-*.txt。
- 静态 HTML、CSS、逐项映射和图像来源见 docs/figma-source/dental-cases-2026-12-22/。5508:1195 右栏宽 888，5508:1196 标签栏下间隔 24，5508:1207 对应 DentalDoctorPageContent.vue 的 .dental-doctor-content--cases，x32 y77，宽824，3列间隔16，按医生实际行数自适应。隐藏组 5508:1208 及隐藏按钮不渲染。5508:1304 至 5508:1661 的 24 个 Article 映射到 article、button、img、标题及说明。264 × 274，圆角20，#f3f4f6；图片264 × 158，按原生填充矩阵遮罩导出，文字区域横向20、顶部16，PingFang SC 标题600 16/26 #13202a，说明400 14/24 #6b7280，间隔8。保留图片预览及 Esc 关闭，无新增动画。移动端沿用现有入口。
- 5 张 TAN 专属谭兆林。其余 19 张沿用 17 张既有展示关系，19、20 分至车英林，分配为4/3/3/3/3/3。标签按实际计数，不用设计样例 1。
- 交付复查 (89).fig，2026-12-22T09:00:35.553Z，2ed07f1f171ef871fd22045850113e90a8689e058e501325554083b287f08793。artifacts/cases1222/final.json 全文件 60866 节点、目标 724 节点无变化，无缺失图像与依赖；original-final.json 保留与原始实现的变化。组件 DentalDoctorPageContent.vue 和手机弹窗复用 DentalCaseGrid.vue，article > button > img + span.case-copy（标题 strong、说明 span）。
- 专项验收 artifacts/cases1222/verify.cjs，dev 和 prod2 的 qa.json 各 21 组通过，comparison.json 为静态参数基准与浏览器卡片的 RGB 平均绝对误差，生产预览最高 0.474%。全站 audit:figma 仍有旧证据过期、旧版分配等问题，before.log 和 after.log 报错项一致，未放宽历史检查。逐项原生导出 + 代表性实时 Inspect，不等同于逐一人工选取 724 个图层。
- 主站 20261222085820 已发布，两个域名各 7 位医生回归成功，artifacts/deployment/20261222085820/public-recheck.json 146 项通过，retention.log 中 web plan 0。回滚版本 20261221165714。

## 2026-12-23 按患者分组的案例集

- IAB 2 tab 1，session 01a278b5-247f-74d1-b439-3cf4fc81d4f6，figma-connect.mjs 04:28:49 UTC 通过。官方导出 104，2026-12-23T04:31:22.283Z，SHA256 aa50c5fd50a3695a25e1a352525a2f3e56a7f25a5269972a00d189e8a91a5c21。artifacts/cases1223/start.json 对照实现基准 88，旧 5508:1112 已删除。使用修改 4542:3528 下 5548:4732，1440 × 4618。5548:5609 属于另一页 3421:1924，3421:3113 及草稿 3421:2011 为旧稿。
- 原生 818 节点见 artifacts/cases1223/tree.json，映射及图像裁切见 docs/figma-source/dental-cases-2026-12-23/ 下 nodes.json、assets.json、baseline.html 和 baseline.css。实时 Inspect 5548:4827 显示 824 × 3464，12 行 3 列。5548:4815 右栏 888 × 3573，5548:4816 标签栏 824 × 33，案例网格位于 (32,77)。5548:4828 隐藏，不渲染。
- DentalCaseGrid.vue 内每个患者组单独起行，图片对应 article、button、img、.case-copy。列宽 264，高 274，横纵间距 16，底色 #f3f4f6，圆角 20。图片 264 × 158。标题 16/26 PingFang SC 600 #13202a，左右 20、顶部 16，说明 14/24 400 #6b7280，间隔 8。保留预览、Esc 和窄屏交互，无新增动效。按用户要求分医生展示，每位患者独占一行，设计总览中前 19 份单卡也不与他人拼行。
- 谭兆林五组按网格坐标排序，分别为 5209/5490、5226/5508/5527、5279/5244、5261/5588/5546 和 5296（节点前缀 5548）。保留原组 ID 与归属，最后一组使用原稿合成的单张图片。计数、分配、排序按组，预览按图片。

- 复查时在 IAB 2 tab 1 已选中 5548:5219，2026-12-23 04:35:36 UTC 再次通过 Design/Layers/Properties。导出 105，2026-12-23T04:38:11.772Z，SHA256 50a0f8fc4773256cd68bba0783b3413773abbab200436c21da3afe2d990cd034。artifacts/cases1223/final.json 对照 104，全文件 63489 节点与本页 818 节点无变化。
- 实测证据在 artifacts/cases1223/ 下，verify.cjs、dev3/qa.json、prod3/qa.json 记录各 39 组。桌面 prod3/tan-zhaolin-1440-zh.png，手机 prod3/tan-zhaolin-390-zh.png。固定视口验证 320/390/430/768/1440，七位医生，另四种语言抽测。comparison.cjs 对照静态基准逐卡核对 30 张，生产卡片 RGB 平均绝对误差最大 0.485%。match.cjs 验证七张匹配卡只取首组图，详情预览按图打开，Esc 关闭。历史全页审计仍指向 11 月 3 日旧合集和过期导出，见 audit.log，未改旧审计规则。

### 2026-12-26 英文详情防溢出
IAB 2 / tab 1 verified 2026-12-26T13:19:00.717Z, session 01a278b5-247f-74d1-b439-3cf4fc81d4f6. 3421:2534 与 2026-11-03 源逐节点比较见 artifacts/figma-source-gate/dec26-before-profile.json。当前 282 节点，导航、侧卡和正文有历史变化，3424:6375 位置改变，推荐卡内部源参数未改。本次仅修复翻译后排版，保留实际供稿与当前导航，未接受整页新基线。推荐卡内 24px 边距，60px 头像，269px 标题区；以同行最高标题对齐下方属性和两行专长。

交付核验见 artifacts/figma-source-gate/dec26-final-profile.json 和 dec26-final-delta.json。两次现场导出间 3421:2534 无变化。artifacts/dec26/multi*4.png、layout.log 记录中、英、印尼、马来、葡萄牙语桌面 1440 和手机 390 检查。详情容器声明 translate=no 以保护原生本地化和币种，模拟文本增高测试检查正文与推荐区间距。未复现客户浏览器的自动翻译环境。
