## 2026-12-08 首屏五张轮播

- 页面 `4930:2932`，首屏顺序为 `4930:2935`、`5278:1092`、`5278:1126`、`5278:1159`、`5278:1189`，各 1440×754px。IAB 2 / Figma tab 5 确认 Design、Layers 与 Inspect 可读。官方源 SHA-256 `6afbfe6ea9a1fc421741c3c1bee25f7e8a79cad8033caa58f61ea946f4471e95` 与 12 月 7 日实施源比较，主帧和第一张无变化，新增四个独立状态。
- 逐节点参数表、源图哈希和控件映射见 `artifacts/report-home-20261208/`。节点 CSS 及精确 SVG 矢量与背景原图记录在 `docs/figma-source/home/revision-2026-12-08/` 和 `public/images/figma/home-2026-12-08/`；源码保留每个节点 ID。
- 正文位置与背景保留设计几何，移动端源节点转自然流。两侧按钮复用 `5278:1114–1119` 的 48px 控件，距画面左右 24px，垂直居中；底部使用 `5278:1120–1125` 的 104×10px 指示区，离底 24px。每个状态沿用同一个按钮组，避免切换时失去焦点。新入口 `5278:1109` 进入患者案例页、`5278:1142` 进入现有免费报告。
- 第一张为页面唯一 H1，标题容器 `4930:2946/2947` 的英文版按需求限制在左半侧。其余轮播标题为 H2。第 4 张源文案 `5278:1176` 去掉未填的月度人数占位，第 5 张 `5278:1203` 修正为「已验证签约医院」。

- 交付前官方副本 SHA-256 `e0694c7e95d79813cae0efe4a2642b2a52a9c432fde2a52f52759efc013f79f1`。首页主帧、五个首屏状态及相关图片和依赖无变化，见 `source-home-final.json`。轮播每 5 秒切换，手动箭头、圆点、键盘与触控沿用现有计时器，焦点进入时暂停，减少动态效果时保留手动切换。
- 通过内置浏览器检查五语 × 1440/390/320px × 五张状态，共 75 组；桌面及移动端按当前语言保持轮播高度一致。英文桌面首屏 662px 标题列与参考图同样分三行。验收截图与交互记录见 `artifacts/report-home-20261208/`。类型检查、五语词条审计和应用构建通过。全站设计审计仍受早期首页核验记录过期影响，本次六个页面/首屏来源范围逐一通过新旧源比较。

## 2026-12-01 首页陪伴卡展开与常驻入口

- 官方源 `(63).fig`（`ea557f59dedec196d0d4056b4b205af62b4461585161fb1f3536e7312d9fad8b`）相对本页实施源 `(62).fig`，主帧 `4930:2932`、收起区 `4930:4477`、报告 `4930:3643` 均逐节点一致。「修改」新增的同名展开示例是 `5082:973`，3 张卡均展开用于展示文案。新稿删除五组旧悬浮示例，用户要求保留现行悬浮反馈。连接、原生参数、实时图层和源比较见 `artifacts/home-care-accordion-20261201/`。
- 收起用现行位置 `4930:4477/4484`，展开内容用 `5082:973/980`。1440px 画布，1216px 主体，区块上下各 96px，卡列距 24px，卡宽 389⅓px、图片高 244px、圆角 24px、背景 #F5F6F7。卡本文四边 28px；摘要至入口 24px，入口至展开正文 24px，正文至小卡 24px。父区块和卡片用自然流增高，以容纳手风琴状态和长译文。
- `5082:1093/1127/1161` 为展开正文，16/24px、#4B5563，标题词 600、#13202A，正文 400，第一卡段距 8px。小卡组 `5082:1094/1128/1162` 间距 12px。第一、第二组小卡内距 16px、圆角 16px，第三组内距、圆角均 24px；白底、标题 18px 600、说明 14/22px、标题和说明间隔 12px。节点和中译来源映射至 `src/data/homeCareDetails.json` 与 `HomeCareSection.vue`。
- 流程 `4930:2996/3009/3022/3035`、来华优势 `4930:3155/3171/3187/3203/3219/3235` 与陪伴的详情入口在默认态显示。陪伴 `4930:4581/4597/4613` 对应展开稿 `5082:1077/1110/1144`，内联手风琴默认全收起，同组只展开一张，支持键盘及触屏并响应减少动态效果设置。第三张沿用首页主稿正确编号 3。

- 交付前官方导出 `(64).fig`（`e75afa8bd429b7f89c5c6e268f63d68702a05a7b93cc475d852088ee1abb78cb`）对 `(63).fig` 的 9 个相关范围无进一步变更。生产预览在 390/844/1440px × 五语核验 13 个常驻入口、三个展开正文、图片点击、键盘、展开互斥、减少动态效果和报告滚动。截图、`qa.json` 及全站历史门禁失败原因记录在该目录。
- 报告 `4930:3643` 以单张 `report-preview-a479277c.webp` 呈现，继续保留框内滚动。图层资源仍为 641×4096px，同版原始高分辨率稿未找到。单图输出保留已有的清晰首段和原正文，正文的信息分辨率未提高。

## 2026-12-01 首页卡片和报告预览

- 本轮只统一首页卡片。现行主帧 `4930:2932`、报告 `4930:3643`、鼠标悬浮示例和患者故事对照证据在 `artifacts/home-card-motion-20261201/`。实施源 `(59).fig` 和首次提取 `(60).fig` 的相关树一致。`(61).fig` 另核对两处实时修改：`4930:4462` 说明文字为 PingFang SC 400、16/24px、#13202A；`4930:4621` 第三张全程陪伴卡编号为 3、x7/w10。交付官方源 `(62).fig` 相对 `(61).fig`，首页、报告、悬浮、故事状态和相同名称候选均无进一步改变。
- `src/data/homeRevision.ts` 显式列出各版块卡片根节点。采用「为什么选择中国」的 -4px、阴影 0 18px 40px rgba(20,49,98,.08)、350ms cubic-bezier(.22,1,.36,1) 位移，配合描边和 180ms 详情入口淡入。流程和来华优势摘要上移 8px、专家摘要上移 16px。触屏直接显示入口，减少动态效果模式保留静态反馈。患者故事正文及合作伙伴标识卡也共用这套样式。故事正文点击打开原详情，轮播计时和暂停机制继续复用。
- 雅虎财经 `4930:4208` 和华尔街内参 `4930:4229` 改为整卡外链，分别保留 #7D2EFF 和 #A02224 的媒体描边。原入口 `4930:4224/4245` 由整卡悬浮或键盘聚焦触发显现。
- `4930:3643` 保持 596×500px 框、24px 圆角及独立滚动。原图 `a479277c…` 为 641×4096px，其他两张同版原图的正文像素更少。开头 486px 的文字与费用图表重绘成 SVG，后续 3610px 保留原图并轻度锐化。发布图片优化保留这段的原始分辨率。
- 交互检查为 21 类卡片 × 五语，共 105 次桌面悬浮。还覆盖卡片底边命中、两个媒体图面外链、键盘打开和关闭专家详情、患者故事整卡、手机无悬浮入口、减少动态效果及报告内部滚动。生产预览另逐一检查 52 张卡片 × 五语的手型、阴影与描边，并校验外语入口保持单行。主记录为 `artifacts/home-card-motion-20261201/qa.json` 与 `qa-coverage.json`。

## 2026-12-01 流程导航及报告预览

- 当前 Figma 导出 `(56).fig`（SHA256 `d587351c22624e7059f34e3886c6685efd3b7f46c8fbce27d642bd1142a72254`）相对实施源 `(54).fig` 的首页、导航及其余相关帧均无变化。实时连接和导航属性见 `artifacts/home-rail-center-20261201/` 中的 `connection.json`、`rail-inspect.json` 和 `source-before.json`。
- 桌面横向卡组 `4930:2988` 完全滚出后，`4930:3241` 的 44×288px 导航在视口中垂直居中固定。第四段 `4930:3498` 的底边到达视口顶部后才隐藏，向上滚回第四段时重新显示。高亮读取点仍为视口 38%（最小 120px）。矮视口缩小圆之间的距离，手机保留横向粘性导航。
- 专项修复前复核 `(58).fig`，相对上一轮 `(57).fig` 的首页、横向卡组、导航和第四段无变化，交付前再次导出 `(59).fig`，相关范围一致。五语和三个桌面视口实测第四段底边距视口顶部 2px 时仍可见，滚出 2px 后隐藏，回滚重新出现。证据见 `artifacts/home-rail-exit-20261201/`。
- 报告图 `4930:3643` 使用完整的 641×4096px Figma 原图和原始 596×500px 外框，延续原填充的 100% × 857.54011% 画幅比例。图片在框内独立滚动，保留 24px 圆角及 12px 白色外框。
- 交付导出 `(57).fig`，SHA256 `d57905c8c974af0738a8d551c8ae70682966bcfb29c8b42477ff9a86221398a8`。相关范围仅 `4930:3643` 图片纵向裁切起点变化（填充矩阵 m12 从 -0.0000547174 到 0.0406785384），像素源、画框及缩放比例一致。原图从报告页首进入滚动区，设计更新后的裁切位置可以通过滚动查看。
- 在 1643×901、1440×900、1024×420、844×390、390×780 测五语，检查横向卡组边界、左侧居中、四段返回和点击定位，以及报告框内滚轮、触屏和键盘滚动至末尾。截图与数值记录见 `artifacts/home-rail-center-20261201/`。


## 2026-12-01 首页交互和首屏更新

- 当前 Figma 会话通过 `figma-connect.mjs` 核验，IAB 2 / tab 3。官方导出 `(54).fig` 的 SHA256 为 `558a3acbc3923c39124516c5e1ef82abfebb532daf0cbde2b9152e1b5cfca639`。对实际实施源 `(47).fig` 比对，首页主帧 2,411 节点仅四层变化，原有六组鼠标悬浮/媒体、手机候选与故事轮播帧均一致。同文件的牙科项目、新版牙科长图和新闻页有页脚更新，部分页眉 Logo 资源同步替换，见同一报告。
- 首屏 `4930:2940` 的原生相对 y 从 194 改为 254、容器高 366 改为 246，`4930:2946` 标题容器高 172 改为 52，`4930:2948` 隐藏，`4930:2949` 按钮组 y 从 286 改为 166。新版 Dev Mode 数值和全树比较见 `artifacts/home-followup-20261201/live-inspect.json`、`source-comparison.json`。使用首屏源树，段落 `4930:2982` 继续按设计出现在流程区上方。
- `4930:3241` 导航采用原稿 44×288px，圆圈含边框 44×44px、每项 72px、连线 2×220px、选中外圈 6px。沿用旧首页的滚动读取点（视口 38%）和粘性定位，通过 `4930:3041 / 3255 / 3386 / 3498` 更新 01–04 状态。小屏为横排。四项真实链接指向对应版块。
- 报告 `4930:3643` 画框 596×500、圆角 24px、白色外框 12px。Figma 填充 `a479277cef912ee359b7e9e9be408c906f70124c` 原图 641×4096px，裁取原画框所用的约 478px 高顶部，保留全宽原像素。
- 桌面流程、来华优势、全程陪伴、信任与专家卡蓝色入口随鼠标悬浮或键盘聚焦显现。无悬浮能力的触屏直接显示。证书原 PDF 公网可直接打开，核对了两页及内容哈希。
- 交付前重新通过 IAB 导出 `(55).fig`，SHA256 `445ff941779b1142c97eb4e7b148373913115cedb0af333935e5de501e5a0cd6`。对 `(54).fig` 的九个范围均无新增变化，证据为 `artifacts/home-followup-20261201/source-final.json`、`connection-final.json`。
- 本地生产预览测了五语 × 390/844/1440px。桌面每种语言逐一校验 20 张可点卡片的隐藏态、悬浮态和手型，实测四个锚点、双向滚动、圆形尺寸与选中外圈，验收记录 `artifacts/home-followup-20261201/qa.json`。内置浏览器截图为 `iab-hero.jpg`、`iab-rail-desktop.jpg`、`iab-rail-mobile.jpg`，报告原像素裁切效果为 `report-1440.png`。


## 2026-11-30 修改栏首页改版

### 手机排版修复

- 沿用 `修改 / 01寰宇云医 - 首页` 的既有图层与文案。修复前正式导出 `寰宇云医 (52).fig` 与实施源 `(47).fig` 的九个范围全量一致。连接及比较记录见 `artifacts/mobile-audit-20261201/`。
- 流程卡 `4930:2989/3002/3015/3028` 保留原编号、标题和目标。文字容器按实际字体浮动高度，链接文字和原始箭头同一行。来华优势卡使用原图、外框及 `4930:3149` 等图片后的内容层，桌面快捷编号组 `4930:3241` 不占手机高度。专家卡 `4930:4729/4760/4792/4824` 保留原头像、机构、科室、简介和详情入口，各行按实际字体扩展高度。各图标保持原矢量坐标。

- 701–900px 沿用流式文字和双列卡片，解决部分外语专家卡入口被裁切的问题。交付源 `(53).fig` 与首页实施源 `(47).fig` 的九个核对范围无变化，见 `artifacts/mobile-audit-20261201/source-home-final.json` 和 `artifacts/mobile-audit-20261201/figma-connection-final.json`。手机流程、优势和专家截图及五语页面、弹窗验收见同目录。

- Route: `/`
- Figma frame: `修改 / 01寰宇云医 - 首页`
- Node ID: `4930:2932`
- Status: implementation — 新版首页已接入并完成本地复测，历史首页来源锁仍阻挡全站设计审计。

- 来源：当前会话 IAB 2 / Figma tab 3，入口脚本验证 Design、Layers、Inspect 可读。新桌面主帧 `4930:2932`（1440×16720）；`4930:2933`/ `4930:2934` 是正文壳，`4930:5200` 顶部导航与 `4930:5242` 页脚是共享组件，固定快捷入口 `4930:5333`、`4930:5338`。核对首页改版栏同名旧候选 `4014:103`、`4019:402`、`4333:1662`；新主帧和同栏悬浮示例的卡片、品牌、媒体及页脚内容吻合。媒体 `4930:3808` 是隐藏候选，实际显示 `4930:4024`。现有移动端稿 `1528:116` 与上次导出无变化，新增内容以这版桌面稿重排。
- 官方源 `寰宇云医 (45).fig`，导出 UTC 2026-11-30 09:05:15.527，SHA256 `a24577b5785d0a8f71e88f1108a78da3ae1cc8e54818a0d442312cc744ea0a6c`。注册首页比较仍因历史实施文件 SHA256 不符拒绝通过。对最近可用 `(44).fig` 的完整差异见 `artifacts/home-20261130/last-available-comparison.json`。本轮保留原锁，另建新源基线；不将中间稿当作原实施基线。
- 正文顺序与高度（px）：`2935` 首屏 754、`2979` 流程 674、`3041` 来华理由 1190、`3255` 医院医生匹配 1073、`3386` 费用安排 1073、`3498` 全程联系 1073、`3610` 报告 692、`3644` 信任背书 886、`4024` 媒体 938、`4250` 病种 984、`4350` 故事 716、`4397` 品牌历程 820、`4439` 团队 508、`4477` 陪伴 716、`4629` 服务团队 772、`4677` 医院 799、`4720` 专家 636、`4983` 实力 831、`5023` 合作伙伴 788、`5163` 行动 412。未标前缀均为 `4930:`。原生逐节点坐标、父节点、属性及图片见 `artifacts/home-20261130/source-raw.json`、`native-mapping.json`、`assets.json`、`baseline.html`；现场读取另记在 `live-inspect-roots.json` 和 `live-dev-all.jsonl`，覆盖情况独立报告。
- 悬浮配对：流程 `4928:1925`、来华理由 `4928:1985`、信任背书 `4930:5344`、就医陪伴 `4930:5737`、专家 `4930:5889`。上述蓝色描边均为 1px #2563EB；信任示例仅给有入口的协会、白皮书、医疗资源、保险四卡描边。报道 `4930:5509` 对应雅虎和 StreetInsider 边框 #7D2EFF 与 #A02224，1px、圆角 24px；正文源也保留这两种品牌色。描边采用内侧绘制避免整体尺寸改变。
- 证书入口 `4930:3661`（文案 `4930:3663`）指向 `public/documents/company-registration-certificate.pdf` 原件，2 页，SHA256 `431e99c24ca6ff857d0142bbaf77b1ddf2d708b83b923dc351ba42fb0c16199b`。媒体按钮 `4930:4224`、`4930:4245` 分别链接雅虎财经和 StreetInsider 原文。页脚 `4930:5251` 文案 12px/19.5px，`4930:5318` 内 Instagram `5319`、Facebook `5320`、YouTube `5321` 均为 32×32，间距 12。YouTube 按确认只显示图标。继续使用已确认的公司邮箱 `gh20260826@qq.com`；白皮书保留展示，尚无跳转地址。
- Logo `4930:5202`、`4930:5247` 已替换为 Figma 中与附件同版的透明原图。桌面导航 148×48，图像在原框内按 Dev Mode 的 -2.442px / -6.502px 和 103.677% × 127.907% 裁切；手机在既有 140×40 空间内等比适配。页脚 129×48，图像按 -13.791px / -7px 和 122.056% × 131.25% 裁切。原图哈希、变换和 Inspect 记录为 `goal-logo-native.json`、`goal-logo-live-inspect.json`。
- 患者故事首卡采用 `4930:4356` 的图片裁切和 `4930:4357` 的白底；医院署名的父节点 `4930:4376` 在当前源隐藏。桌面指示点压在照片下沿，保留六个独立轮播故事、5 秒间隔和滑入滑出；移动端将指示点放在卡片下方。实力的桌面按钮组 `4930:4996` 在 Figma 中隐藏，桌面保留键盘切换，手机显示三个控制按钮。
- 交付源 `寰宇云医 (46).fig`，导出 UTC 2026-11-30 09:33:35.153，SHA256 `93e014f5997b3c8572df7131d96a85d04e8bccc39b904353cb9804247bbdd1b2`。连接证据 `connection-final.json`，比较 `final-comparison.json`，主帧 2,411 节点、六组悬浮/媒体状态、旧移动稿和六案轮播源无变更。
- 本地 IAB 复测证据集中在 `artifacts/home-20261130/`。`final-viewport-matrix.json` 覆盖 320/390/430/768/1440/1920 × 五语；中文桌面正文各区块高度与上述顺序一致。五组描边在键盘聚焦时验证为 1px #2563EB，布局尺寸不变。另核对六案弹窗、来华理由和专家详情、咨询、媒体原文打开、PDF 响应、手机实力切换，以及桌面/手机 Logo 和共享页脚。全 20 个正文区块与页脚的实际 Figma 图见 `goal-img-reference-manifest.json`，整页对照见 `goal-final-21-section-comparison.jpg`。移动端以当前桌面稿重排，病例和报道截图为 `goal-final-patient-story-mobile.jpg` 与 `goal-final-news-mobile.jpg`。
- 本轮新源 `寰宇云医 (47).fig` 导出 UTC 2026-11-30 10:34:29.125，SHA256 `63fa0e2bd7f11097f7428cae375a197c8f7695b729904539daa3139cee7354cf`。`goal-source-comparison.json` 对比实施源 (45)，仅两个 Logo 填充和裁切更新。无新增或删除节点，六组参照及依赖无变化。实时连接存于 `connection-goal.json`。
- 验收后官方导出 `寰宇云医 (48).fig`，UTC 2026-11-30 12:26:59.192，SHA256 `25ca607db4992c75c2af8726d05611db720f49c28fae27f688a8926d686cc869`。`goal-delivery-comparison.json` 确认 (47) 到 (48) 的主稿、六组参照、移动稿及六案轮播源均无变化。最终连接证据为 `connection-goal-final.json`。
- 当前实现从原生导出恢复 279 个文本节点的分行与基线、32 个节点的字号内样式，并修复行动区原生 `multiply` 图层混合。页脚使用 `4930:5283/5289/5301` 的精确矢量。浏览器实际鼠标验证五类描边及专家详情入口。点击证书确实打开 PDF，媒体 URL、品牌色与三枚社交图标独立核对，证据见 `goal-real-pointer-*.json` 与 `goal-explicit-requirements.json`。30 组宽度与语言复查见 `goal-viewport-final.json`。
- 当前主稿的 2,411 个图层已逐项核对名称、顺序、层级和父节点。1,394 个可见图层均有完整实时 Inspect 记录，见 `goal-live/{coverage,ui-layers-2026-11-30,dev-mode-2026-11-30}.json`。运行资源清单为 `goal-rendered-asset-manifest.json`。
- 本轮将原生字形位置用于中文里程碑段落 `4930:4402` 的四行两端对齐。合作伙伴区在启用减弱动态效果时改为可聚焦的横向浏览区，展示全部标志。共享页脚补上与当前 Figma 对应的节点标识、SF Pro 字体与字距，五语端验证三枚图标均为 32px、间距 12px，见 `recheck-footer.json`。
- 交付复核使用 Figma 正式导出 `寰宇云医 (51).fig`，UTC 2026-11-30 12:50:56.348，SHA256 `54e770cb3b3bf2fbc5d1204e64236fc47b033c4ace723d3597d958d0d9c6d315`。与实际实施源 `(47).fig` 对照，九个来源范围及实际资源均无变化，见 `artifacts/figma-source-gate/latest-home-revision.json`。本次的实时连接记录为 `artifacts/home-20261130/delivery-connection.json`。
- 最终生产预览以 1440px 逐段对照 Figma，20 个正文区块及页脚的归一化平均绝对像素误差最高 0.93%。合作伙伴回到源位置 x=-1002px 时为 0.53%，页脚 0.56%，行动区 0.84%，里程碑 0.41%。流程区另取避开固定入口叠层的画面，误差 0.33%。完整截图与量化记录分别为 `delivery-production-desktop.jpg` 和 `delivery-production-pixel.json`。合作伙伴键盘聚焦可暂停，主副轨各 65 个图片图层并同步移动，轨间距 24px，见 `delivery-partner-motion.json`。
- 首页桌面固定入口的中文尺寸为 163×44，外语仅扩展宽度。五语右距 26px，按钮之间净距 12px。桌面 1440px 与手机 390px 的五语页脚到底后，链接点击位置均无遮挡。咨询弹窗、证书、报道与社交入口复测见 `delivery-footer-matrix.json`、`delivery-production-interactions.json`。
- 手机行动区用 16px 分隔按钮和三条说明，说明可整项换行，图标按源路径叠放。320/390/430/768/1440px × 五语无横向溢出或重叠，见 `delivery-cta-matrix.json`、`delivery-production-mobile-action.jpg` 及 `delivery-production-mobile-footer.jpg`。首页 TypeScript 与 Vite 生产构建通过，五语审计无缺失，证书静态响应的哈希与原件一致。
- 全站设计验收仍有历史证据失败。历史首页来源已检查 83 个可用本地导出，未找到对应的 2026-10-19 原档，记录在 `goal-historical-lock-search.json`。原验收及文件校验保持独立。

## 2026-11-24 首页专家卡片高度修正（进行中）

- 本次连接证据：当前会话 `01a0bebd-b6f9-7fd3-bf5a-b79501589b80` / IAB 2 / Figma tab 6，`2026-11-24T08:31:31Z` Design、Layers、Properties 可读。修改前官方导出 `(39).fig` SHA-256 `3f6c8c40509be398198aca8d21bd8e587a0baa398e6a4bb95a9c76b04452c022`。`1412:6350` 与可用 11 月 5 日中间源比较的 129 节点 unchanged；原实施源 SHA 不匹配，不能推定完整首页已通过门禁。
- 专家卡片 `1412:6419/1414:7095/1414:7128/1414:7161` 的中文基准为 286×328、圆角 24；摘要 `1412:6443/1414:7120/1414:7153/1414:7186` 为 16px/24px、原始三行。外语的已截断摘要应按三行参与高度计算，不为不可见的剩余文字预留空间；不同语言内容可增高，同时四卡同高、悬浮详情入口与文本不重叠。
- 交付前官方导出 `(40).fig` SHA-256 `a3d024a3284db95e3361bd9463753b039284d153c0f0439d698077e08ccd0b13`。`artifacts/expert-navigation-20261124/final-source-comparison.json` 中与可用 11 月 5 日中间稿相比，桌面专家 `1412:6350`（129 节点）、手机专家 `1528:656`（71 节点）各自 unchanged，无依赖变化或缺失图片；全文件总体 changed，且原始实施源 SHA 仍不匹配，不能据此判定首页全页已通过设计门禁。
- 本地 IAB 实测桌面五语每张卡片键盘聚焦均可见详情，摘要与上方资料、详情之间至少 8px；葡语 1440px 四卡从 476px 缩至 356px。手机 320/390/430px × 五语卡片与横向容器等高，摘要和详情完整露出，文档无横向溢出；外语摘要最多三行。截图 `artifacts/expert-navigation-20261124/final-desktop-pt.png` 和 `expert-mobile-pt.png`。
- 翻译布局及文案回归测试 35 项、类型检查、直接 Vite 构建与语言审计通过。全站 `audit:figma` 仍因历史基线、设计变化和截图时效失败；整页设计验收尚未通过。

## 2026-11-24 首页说明和行动按钮回归修正（进行中）

- 当前会话 IAB 2 / tab 6，`2026-11-24T07:44:06Z` 通过 `figma-connect.mjs` 核验 Design、Layers、Properties；修改前官方导出 `/Users/hhm/Downloads/寰宇云医 (36).fig`，SHA-256 `488971a333355d9cbf74b68ec75f386cfa7c4dbbb32831aacf64f3d8e31d07b5`。原实施源校验值不符，注册比较无法通过，继续保留既有源差异记录，不认定全页已验收。
- 局部处理 `1401:293/294` 说明文本随右侧 `1401:289` 可用宽度换行；`1401:268` 恢复源树绝对定位，保留 `1401:269/274` 外语单行适配。
- 交付前重新导出 `(37).fig`，SHA-256 `82e3fdff0b4545d72c60c1a7099c30e746e8501917123e74896479ef28451162`；以已知 11 月 5 日中间源对比，`1401:281`、`1401:49` 仍为 changed（各 80/232 节点），不是原实施源通过证明。`1523:119–123` 小助手按钮在外语保留源渐变与44px高度、横向容纳文案；中英印尼马来葡语均量得一行。局部截图 `artifacts/accordion-navigation-20261124/home-{en-faq,en-action,en-assistant,zh-action}.png`。

## 2026-11-24 首页多语言专项修正

- 通过 `figma-connect.mjs` 核验当前会话 IAB 2 / tab 6，`2026-11-24T05:48:00Z` 的 Design、Layers、Inspect 可读；现场查看流程 FAQ `1401:281`、行动 `1401:49`。修改前和交付前官方源分别为 `/Users/hhm/Downloads/寰宇云医 (34).fig`、`(35).fig`，SHA-256 分别为 `5c5c5ba19a57dd4561b7e1b4729a188225e86b4fb803f9f9d831a26a14f0a239`、`35bb7e9d6daa1cecc8ffee8ea4398fb80e927af16d520bcc622be474850f13b0`。
- 实际 10 月 19 日实施源文件已被覆盖、原 SHA 无法匹配，注册页门禁因此拒绝比较；与已记录的 11 月 5 日中间稿比较报告 `artifacts/figma-source-gate/home-{03-04-lang,delivery-lang}-20261124.json` 均为 changed：FAQ 根布局属性与位移改变，行动区部分高度、间距及位置改变。此次只处理用户指定的多语问答、按钮与空白，不将旧稿或中间稿误标为当前 Figma 全页一致。
- FAQ 标题占用行内可用宽度，箭头保留独立空间；使用实时内容高度代替重复估算，折叠与展开状态下 FAQ 最后按钮到该区底部保持约 94px。行动区两按钮及箭头在四种外语下保持单行。
- IAB 本地测量英文、印尼语、马来语和葡语，另检查 390px 手机切换语言；截图 `artifacts/language-layout-fixes-20261124/home-ms-faq.png`。类型检查、语言资源审计、直接 Vite 构建及布局测试通过；全站 `audit:figma` 仍有历史源锁、映射和截图证据失败，本页不得标为新一轮全页设计验收通过。

## 2026-11-17 手机状态复核（进行中）

- 当前连接 browser 3/tab 2，2026-11-16T16:51:52Z；官方导出 `寰宇云医 (21).fig`。已有实施基线对2026-11-05中间稿的报告见 `latest-home.json`；再与当前稿比较，首页主节点 `1412:5682` 和六个手机详情容器未变，`1401:17` 新增/变化，另见 `mobile-home-current-20261117.json`、`mobile-home-dialogs-20261117.json`。原始导出路径现已被覆盖，未直接比对；不能声明全页已通过当前稿验收。
- 手机详情弹窗长文本取消两端强制对齐，标题按可用宽度换行；患者故事详情复用桌面提供的五张详情原图和手机五个指示器，支持自动切换及手动切换。徐宇手机专业擅长原来误带病例流程，改用该医生桌面源中对应的四项内容。
- 390px 本地检查正文、故事第3张、自动轮播与徐宇详情；其他页面状态和宽度、最终生产包与发布仍需继续核验。

> 2026-11-03：用户授权更新公开邮箱/WhatsApp/Facebook，公共入口参数、源比较及专项截图回归见 [public-contacts.md](../public-contacts.md)。最终源导出新增徐宇详情同名候选 `3424:6069`，仍需后续独立设计任务核对，未自动接入。本次不重新声明全页 Figma 验收通过。

# 首页

## 2026-11-03 桌面公共导航修正

- 用户授权修正医疗服务的错误蓝色状态、各页面下拉不一致、中国医院缺箭头和已选子项名称。沿用 `1523:75/82` 源壳、透明首屏与实际SVG；状态/悬停/键盘逻辑统一到 `PatientDesktopNavigation.vue`。详细参数及当前源证据见 `patient-navigation.md`。
- 当前官方源 `(35).fig` 对原实施导出的首页主页面、独立首屏 `1523:31`、故事图片及登记详情无节点/资源/依赖变化；公共两菜单在live Layers/Dev Mode复核。保留源参数锁，只实施本次用户要求。
- 正式构建 `20261103210000` 的12路由公共导航、选择后名称/刷新保留、键盘/悬停行为通过，首页初始只有首页高亮，医疗服务为灰色。已复看透明首屏和两菜单截图 `artifacts/patient-navigation-avatars-20261103/production/home-services-open.png`、`home-hospitals-open.png`。320/390/430只回归冻结的原手机UI，不新增移动设计。本轮未发布公网。

## 2026-11-01 图文加载顺序优化

- Status: verified — desktop loading order, homepage screenshot/interaction regression and shared-route visual regression; mobile development remains deferred. Not deployed.
- 本次仅调整资源发现顺序和共享路由依赖，不新增设计稿参数。首屏 `1523:37`、Logo `2326:8518`、四个 Hero 状态及导航/页脚继续使用下文锁定原始节点和 CSS；图片分辨率、压缩质量、裁切、字体及文字显示规则不变。移动端开发仍冻结。
- 当前 IAB browser9/tab4 由唯一连接入口验证（`2026-10-31T16:44:55.738Z`），源tab保留handoff；交付前官方下载 `/Users/hhm/Downloads/寰宇云医 (28).fig`，导出时间 `2026-10-31T17:18:35.199Z`，SHA256 `f15f48ee863674781d0f9426744d12f2bd2836219f9e30137414c1cedb3077b2`。30组源、独立 Hero 和8个补充照片源对各实施基线逐节点 unchanged，无缺失图片/blob或完整性错误。完整文件差异及同名候选属于此前牙科调整/通用 Container，未据此替换本页源。
- 资源映射：`index.html` 只在桌面 `/` 请求 `1523:37` 和 `2326:8518` 的现有 WebP；Vite 从最终 bundle 生成该路由实际依赖的脚本/CSS 提前请求列表，使用本次构建真实哈希，不硬编码旧 chunk 名。字体仍使用既有本地包，不预载另一条路径的字体副本。
- `HomeHeroSection` 保留5000ms播放和已有过渡；可见图解码后按播放顺序低优先级预热其他原图，reduced-motion跳过自动播放的预热，卸载后不继续调度。没有隐藏文案等待图片。
- `PatientHeader`、`PatientFooter` 只在首页需要时引入 `HomeFigmaSection`；页头通过浅引用取得原始 `homeFigmaSource`，未复制/重写节点。医院页既有手机菜单仅导入同一个锁定导航子树（`homeMobileNavigation.ts`），避免桌面医院页依赖全部首页节点；该菜单内容与行为不改。
- 共享字体原先隐含依赖首页渲染器的样式；`PatientLayout` 显式引入既有 `/fonts/home-source-fonts.css`，保持报告页、流程页等原有字体可用。仅患者站布局生效，不修改后台全局样式或报告生成行为。
- 冷缓存、1440×1000/DPR2、1.6Mbps下载/150ms延迟/CPU4倍减速，各3次本机生产预览的中位数：对照上一轮本地优化版，LCP 3808→3128ms，文字先出后等图1026.7→0ms，CLS均0。FCP 2724→3000ms，带宽重新分配使初次文字绘制略晚；未隐藏文案等待图。图片发现从Vue/CSS阶段提前到HTML阶段，首图只请求一次；不能把模拟结果当作公网承诺。
- 正常动效下以真实时间重复同样慢网条件，Hero 4→1→2→3→4完整自动切换通过；三张后续原图均在首次切换到该图前完成请求，各图只请求一次，无页面错误。证据 `artifacts/home-loading-order/hero-warmup/qa.json`。
- 最后生产代码之后重跑首页8套回归及照片、加载2套专项，全部通过。13主分区、9补充状态、7详情、15专家状态均nMAE/pixelmatch<1%；照片5秒计时、图片hover暂停、4宽度Hero、导航、独立FAQ、图表、滚动联动及reduced-motion通过。证据 `artifacts/home-loading-order/final-suites.json` 和既有8套目录；已亲自复看首屏、故事、实力、详情底部对照图。
- 13个已开放患者路由首屏及适用的公共页脚与上一轮本地构建截图回归通过；其他12页不请求首页完整源包或首页预载，各页少解析约1.62–1.66MB JS，实际编码传输少约102–108KB。报告/流程字体修复后的对照已复看；无页面错误或横向溢出。此回归只验证本轮加载拆分未改变显示，不代替其他页面的最新Figma全页门禁。证据 `artifacts/home-loading-order/routes-final/qa.json`。
- 本次资源时效检查增加 `index.html`、`vite.config.ts`、共享页脚和患者布局；类型检查、直接Vite生产构建、diff检查通过。首页专项门禁及 `audit-figma-specs.mjs home.md` 已在最终证据后通过；全站其他页历史证据时效问题仍不视为通过。尚未发布外网，详见 `docs/performance-review-2026-10-31.md`。

## 2026-10-31 首页加载优化

- Status: verified — homepage desktop loading optimization, screenshots and interactions; mobile development deferred by user. This batch is not deployed.
- 本轮连接：唯一入口 `scripts/figma-connect.mjs` 于 `2026-10-31T16:10:57.541Z` 验证当前会话 `01a0bebd-b6f9-7fd3-bf5a-b79501589b80` 的 IAB browser9/tab4，Design/Layers/Properties 均可读；tab4 保留 handoff。官方导出 `/Users/hhm/Downloads/寰宇云医 (26).fig`，`exportedAt=2026-10-31T15:57:13.455Z`，SHA256 `ae80bc6bfa04ccb5a5c2cb853f5ab1091f58edd979f5ec72e992a414bb94e2d9`。
- 对照每份原始实施源，`latest-home.json` 的30组首页源、`current-home-hero.json` 的独立首屏、`current-home-photos.json` 的8个补充照片源逐节点 unchanged，图片/blob/依赖无缺失；完整文件其他模块差异未自动接受。静态参数、层级和下文逐节点映射复用原有锁定记录。
- 加载映射：`HomeFigmaSection > HomeSourceNode` 保留各源节点 DOM 和原始几何，900px 提前加载图片；首屏 `143:1190/1222/1251`、`1523:33` 显式即时加载。`HomePatientStories` 的5图、`HomeStrengthSection` 的3组图源、`HomePartnersSection` 的循环副本随所属模块准备，后续不卸载已加载图。未降低图片质量或改动裁切。
- `HomeSourceDialog` 及独立 `homeFigmaDialogSource.ts` 异步载入原有6组优势和患者详情；`HomeView > homeCharts.ts` 在图表接近视口时加载原有 ECharts。弹窗源锁、文字、图表参数不变，未改报告/后台业务。
- 同条件 production preview 1440×1000/DPR2/无缓存首屏：图片174→18个、响应体10,718,121→182,745B（−98.3%）；JS解码3,804,847→2,064,731B（−45.7%），CLS=0。10段实际滚动、图片解码、首次弹窗及返回已加载区域均通过，开发环境同样通过；该比例只表示首屏资源量，不能当作公网提速或整页流量降幅。
- 最后代码后重跑8组桌面回归到 `artifacts/figma-home-2026-10-28/`；13主分区、9补充状态、7详情、15专家状态均双指标<1%。当前原生照片专项 `artifacts/patient-updates-2026-10-31/home-carousel-qa/` 的10图最高 nMAE0.73135% / pixelmatch0.16556%，底部32px留白 nMAE0.56072%。1024/1440/1920px导航/流程/图表/动效、4宽度Hero、5秒图片hover播放规则和reduced-motion均通过。已亲自查看首屏、故事分区、实力首态及详情底部对照图。
- `audit-current-home.mjs` 和 `audit-figma-specs.mjs home.md` 通过；已把共享加载、轮播、弹窗源、图表代码列入证据时效检查。类型检查、Vite生产构建通过；全站其他页历史验收过期仍不能计为通过。本轮未部署，详细数据见 `docs/performance-review-2026-10-31.md`。

## 2026-10-31 当前桌面修复与验收

- Status: verified — current desktop photo autoplay, homepage regressions and production preview; mobile deferred by user. This batch is not deployed.
- 当前源：本会话 IAB `figma-connect.mjs` 验证 Design/Layers/Properties（2026-10-31T15:03:29.138Z，browser6/tab4），下载 `/Users/hhm/Downloads/寰宇云医 (25).fig`；导出时间 2026-10-31T15:08:23.937Z，SHA256 `b8e39c0623027d2db8c3a2e90400a4a353304c508ca64f916302c506a7f67854`。
- `latest-home.json` 的30组源、`current-home-hero.json` 和 `current-home-photos.json` 的首屏/8个补充照片源均与实施源逐节点比较 unchanged，无缺失图片/blob/依赖；报告位于 `artifacts/figma-source-gate/`。静态层级、CSS、裁切沿用下方锁定参数。
- 当前规则：首页和详情弹窗各5张照片，5000ms切换；只有图片 hover 暂停，移出后重新计5秒。文字、空白、圆点 hover/点击和键盘焦点继续轮播；手动选图重新计时。后台、不可见、触摸、显式暂停与 reduced-motion 保留可读性降级。
- 重复 IntersectionObserver 回调不再推迟倒计时，避免有时轮播非常慢。文案始终为同一患者；五张主页图与五张弹窗图分别使用自己的源图。
- 开发与 production preview 均通过完整5图循环、4.7秒未切/5.2秒已切、图片hover11秒不切、移出5秒恢复、文字/圆点/焦点继续、键盘循环及关闭后焦点/滚动恢复。10图最高 nMAE **0.73135%**、pixelmatch **0.16671%**；详情底部32px白边 nMAE **0.56073%**。4种Hero×1024/1440/1920/2560透明导航，无白边或溢出。
- 本轮重跑8套首页回归：`artifacts/figma-home-2026-10-28/{hero,page,states,dialogs,experts,interactions,site,behavior}/qa.json`。13分区、9补充状态、7详情、15专家状态均双指标<1%；动效、独立FAQ、ECharts、定位导航及咨询入口通过。新增 WhatsApp 控件单独验收；旧源截图比较只隐藏该新增控件，不改底层页面。
- 照片证据：`artifacts/patient-updates-2026-10-31/home-carousel-qa/qa.json`、`production-home/qa.json`；`scripts/audit-current-home.mjs` 通过。类型检查、直接 Vite 生产构建、diff 检查通过。本轮未发布外网；全站其他页面的历史证据时效问题不在本页通过结论内。
- 用户新增 WhatsApp 常驻入口，独立于原 Figma 构图：`PatientLayout > WhatsAppContact`，桌面 fixed、right24/bottom80、高44px，与首页固定助手间隔12px。当前账号为 `+86 158 5515 9472`，使用官方 `https://wa.me/8615855159472`；页脚同时提供用户确认的 Facebook 分享入口。`.env.example` 仍保留可选的官方号码覆盖配置。
- WhatsApp 实际浏览器验收：`artifacts/patient-updates-2026-10-31/whatsapp/qa.json`，开发/生产preview各13个已开放患者路由、4种桌面宽度、固定位置、唯一实例、原生modal遮挡及6种有效/无效配置均通过，页面错误0；未向外部发送消息。`/equipment`、`/visa`、`/professional-report` 继续由既有路由门禁拦截，手机入口不启用。已亲自复看生产preview的首页入口截图。

## 历史参数与验证记录

- Route: `/`
- Figma frame: `01寰宇云医 - 首页`
- Node ID: `1412:5682`; mobile `1528:115`
- Source baseline HTML: `docs/figma-source/home/baseline-2026-10-19.html`、`baseline-mobile-2026-10-19.html`
- Source baseline CSS: `docs/figma-source/home/dev-styles-2026-10-19.css`、`dev-styles-mobile-2026-10-19.css`
- Source asset manifest: `docs/figma-source/home/assets-2026-10-19.json`，对应 `public/images/figma/home-revision/`
- Source extraction run: `2026-10-19`，官方原生导出与UI Layers/逐节点Dev Mode交叉核验；主帧基线锁为 `baseline-lock-2026-10-19.json`；2026-10-28/29 以当前官方导出复核全部已接入源帧。
- Desktop frame: `1440 x 8921px`
- Mobile frame: 外容器 `1528:115` 为375×7652px；网站本体 `1528:116` 为375×7566.0625px
- Status: verified — desktop corrections against Figma, 2026-10-29; mobile deferred by user

### 患者照片轮播与宽屏修正 — 2026-10-29

用户确认：患者故事及详情均为同一位 Michael W. 的五张照片，病例文案不切换。此前从病例页/其他页面借用 Maria、James、新加坡及马来西亚患者内容的做法作废，删除首页相关数据与跳转。下文旧日期中“五个故事状态”的验收不能证明这项语义正确。

本轮官方源导出 `artifacts/figma-home-corrections-2026-10-29/current.fig`，导出时间 `2026-10-29T14:48:20.070Z`，SHA-256 `7ed9a18debe13572cfdbe58e2721d265e16395077040615b95a8116b6f8ee9bf`。现有首页根及弹窗源逐节点比较无变化；八个独立照片源新增提取记录已完成 live Layers/Dev CSS 及 native 父子顺序交叉核验，参数、源码、映射及锁位于该目录 `sources/`。照片不是新患者记录。

| 用途 | Figma 节点 → Vue 归属 | 精确静态参数 |
| --- | --- | --- |
| 主页五张照片 | `1466:843`、`1412:5862 > 1466:846`、`1466:848 > 1466:849`、`1466:850 > 1466:851`、`1466:852 > 1466:853` → `HomePatientStories > HomeSourceNode` | 外框389.33334×400，圆角24；后四张内部图片600×400，x分别−105、−105、−80、−16，y均0。保留首张原生填充变换。 |
| 详情五张照片 | `1407:20`、`1466:856`、`1466:865`、`1466:866`、`1466:867` → `HomeSourceDialog > HomeSourceNode` | 404×269.33334，圆角24，使用各自原图及原生图像填充。 |
| 详情照片圆点 | `1466:858 > 1466:859–863` → `HomeSourceDialog` | 容器104×10，x150、y243；活动32×10，其他10×10，间隔8。只切图片。 |
| 详情右侧滚动到底 | `1407:28/30`、底部状态`1414:7361/7363` → `HomeSourceDialog` | 视口404×532，内容404×778，底部状态y−278，得出白色尾部间距32；内容下圆角24。 |
| 宽屏首屏 | `143:1190/1222/1251`、`1523:33` → `HomeHeroSection` | 保留1440×754基线；宽度超过1440时按stretch约束扩展背景，文案保持1280版心，左右控件距视口边24，圆点居中。 |

运行数据为 `docs/figma-source/home/story-carousel/source-trees-2026-10-29.json`，所有照片使用 SHA1 校验的 Figma 原图压缩 WebP。开始 Vue 修改前已建立完整静态基线；接线后重新核验五张图片、同一病例文案、详情滚动、关闭焦点恢复、暂停/键盘/reduced-motion，以及1440/1920宽屏几何与截图。

顶部导航透明度：用户2026-10-29确认使用透明底。现场重新读取主帧导航 `1412:6749` 的 Dev Mode CSS，无背景填充，1440×64、absolute；子容器 `1412:6750` 为1280×64、x80、左右padding32。继续保留最新独立首屏 `1523:75` 的导航内容/Logo/菜单几何，仅桌面静止态采用主帧透明底，不沿用独立帧里的白色填充。参数证据 `artifacts/figma-home-corrections-2026-10-29/live-header-transparent.txt`。页面滚动后的已有可读性背景不影响首屏透明状态；手机冻结。

验收结果：主页及弹窗两组独立图片分别绑定自身的源节点，未将一组重新裁成另一组。通过 Figma 的 Copy as PNG 逐个导出10个节点，与浏览器原生DPR2逐张对照：最高nMAE 0.7314%，最高pixelmatch 0.1668%；照片正文始终为同一 Michael W. 病例。详情底部完整面板对照为0.5608%/0.2187%，右侧底部留白32px，关闭恢复焦点及页面位置。两组自动播放、悬停/聚焦暂停、键盘、reduced-motion通过。4个Hero状态在1024/1440/1920/2560宽度共16组合均无白边或横向溢出，首屏导航三层底色均透明。

证据：`artifacts/figma-home-corrections-2026-10-29/references/` 是两组各自的Figma节点图，`verification/qa.json`、`*-comparison.png` 是本轮逐图/底部/宽屏验收；已有八组首页回归已在本轮代码后重跑，`artifacts/figma-home-2026-10-28/` 的13分区、9状态、7详情、15专家状态均双指标<1%。`scripts/audit-current-home.mjs`新增10张照片、固定病例内容、32px留白、两组播放、透明导航与全宽检查；不使用旧的首张截图代替新增状态验证。

交付前另从同一IAB下载 `/Users/hhm/Downloads/寰宇云医 (17).fig`，完整首页、独立Hero及八个新照片源分别与各自实现源导出比较，相关源全部unchanged。原始源锁不更新。当前桌面这些修正剩余差异：无；手机按用户要求继续冻结。

外网发布版本 `20261029160923`，地址 `https://www.huanyumedical.com/`。完整 `pnpm build`（含42份规范门禁）、类型检查及 diff 检查通过；共享导航涉及的关于我们、病例、病种及专家目录已实际重跑回归。外网重新逐张核验两组共10张照片，最高 nMAE 0.7303%、pixelmatch 0.1656%；详情底部32px留白、关闭恢复位置和焦点、自动播放/暂停/键盘/reduced-motion，以及4个Hero状态×4种桌面宽度的透明导航与全宽检查均通过，无页面错误。证据为 `artifacts/figma-home-corrections-2026-10-29/online/qa.json`、`online-summary.json`，发布记录为 `artifacts/deployment/20261029160923/`。主站文件与发布清单2094项校验一致，API健康检查通过；后台与报告生成未改动。

### 历史桌面源稿与验收 — 2026-10-28（本次修正前）

当前独立首屏 `1523:31`（1440×754，89节点）已完整提取 Layers/Dev Mode 并接入；长页及原有桌面状态经完整官方源比较无变化。交付前最新官方导出为 `docs/figma-source/huanyu-current-2026-10-29.fig`（导出时间2026-10-28T19:56:21.274Z，SHA-256 `dd25ba88e97467ac8803951a3aebe3596f13f8e69c41ed30f5988b5408a40353`）；首页相关源帧逐节点比较 unchanged。Logo `2326:8518` 已使用准确选中导出资源。

当前代码后的八组桌面核验已通过：hero/page/states/dialogs/experts/interactions/site/behavior，证据位于 `artifacts/figma-home-2026-10-28/`。主帧13分区、补充9状态、六详情与15专家状态均为nMAE和pixelmatch双指标<1%。1024/1440/1920检验菜单hover/键盘、语言、固定助手、咨询开关、FAQ独立展开、焦点恢复、无横溢出；ECharts、滚动联动、轮播暂停及reduced-motion通过。完整源与证据门禁 `scripts/audit-current-home.mjs` 已通过。手机继续冻结；未部署。下文为按日期保留的历史过程，不能覆盖本节当前结论。

### 最新交接：按用户要求回到商业发展计划 — 2026-10-23

- 本轮六卡整卡/hover/focus及15个专家标签的实现、截图与行为已核验。最后人工复核发现图表透明父层继承问题，已按下方源参数修复，不进入下一页。
- 修复后重新执行类型检查、直接Vite生产构建及diff检查，全部通过；开发/生产preview重新截取13个主帧分区，双指标均<1%（两环境最高nMAE0.8774723%、pixelmatch0.7429469%）。费用图分区开发为0.5727888%/0.4634244%，生产为0.5092852%/0.3647476%（nMAE/pixelmatch），已亲自复看，透明文案不再显示。证据：`artifacts/figma-regression-2026-10-23/home/{development,production}/page/qa.json`。
- 关于我们联合专项通过；首页专项源参数/层级/透明度检查通过，但按证据时效规则拦截旧的`development/states`报告。最终改动后只重跑了整页13分区，不把此前9补充状态、弹窗及行为报告冒充最新代码后的全量通过。恢复时须真实重跑两环境states/site/behavior/dialogs/experts/expert-motion/interactions，再跑联合门禁；不修改时间戳或放松检查。
- 移动端仍暂停。未改后端、医院管理或报告生成，未提交、推送或部署。下一页仍为`/why-china`，首页最终专项通过后才能进入。

### 当前桌面回归：卡片交互补齐 — 2026-10-23

本轮按用户要求只做桌面；手机开发/验收继续暂停。主帧1138层已从当前Figma Layers全量展开交叉核对；30组桌面源共3237节点与最新官方`.fig`逐参数、矢量blob实际SHA256和图片字节比较均无变化，沿用完整已锁定Dev基线，不以截图估算新值。

当前六卡片`1412:5795/5810/5819/5827/5835/5844`整卡按钮已接对应六详情。补齐用户明确要求的hover/focus展示详情入口：源稿第一卡`1412:5799`是含入口的120px内容块，其他五卡是88px内容块；使用原差值32px作交互位移。入口完整复用`1412:5804`（341×32，顶padding16，gap4）、文字`1412:5806`（16px/16px，500，#2563EB）和精确SVG`1412:5807`（16×16），不新增推测样式或替代图标。其余五卡的入口用同源组件replica呈现，保留其原有文字和尺寸；静止态不显示入口，hover/键盘focus时出现。Figma整页第一卡显示的是展开示意态，截图核验显式悬停第一卡，不把交互态差异改成静态布局偏移。

具体运行映射：卡片 → `HomeView.vue` 的六整卡源按钮；内容`1412:5799/5814/5822/5830/5839/5848` → 各自源DOM；入口`1412:5804` → 第一卡源DOM，其余五卡由`HomeSourceNode`复用同一真实源节点并设replica，不伪造新Figma ID。淡入/位移使用既有Octagos式opacity/transform语言，300ms、cubic-bezier(.22,1,.36,1)，reduced-motion立即切换，卡片外框不移动。

本段为实现前的交互参数记录；最终截图和专项门禁记录在后续本日回归段，不以上述计划代替完成证据。

### 图表父层透明度修正 — 2026-10-23

截图人工复核发现费用图中多出文字“脊柱手术”。逐层核对 Figma Design/Dev Mode 与锁定原生参数：文字 `1412:6312` 为 SF Pro 12/18px、#1C1917；父层 `1412:6311`、`1412:6310`、`1412:6309` 的原生 opacity 均为0。现有图表转换只复制了文字自身参数，遗漏父层透明度。本次保留全部原生参数与节点映射，以相对 ECharts owner 的完整祖先链计算每个图表图元的有效透明度；不删除该源节点、不凭截图隐藏文字。仅重生成桌面派生 chart-spec 及对应派生文件哈希，移动源不改。修复与定向截图通过后暂停开发，回到商业发展计划；不据历史证据宣称新一轮首页全量门禁完成。

### 专家详情源锁与接入记录 — 2026-10-21

本次先完成源提取和静态基线再改 Vue。四位专家桌面15状态、手机15状态及柳光宇手机任职滚动状态，共31源集、2,117个逐节点 Layers/Dev Mode 记录，位于 `docs/figma-source/home/experts/<name>/`。每一源集含 `native-inventory`、`native-parameters`、`native-image-paints`、`ui-layers`、`dev-mode`、`source-tree`、`node-to-code`、`layers-crosscheck`、`baseline.html`、`dev-styles.css` 和 `dialog-model`（日期2026-10-19）。完整源锁由 `scripts/build-home-revision.cjs` 更新，聚合面板源文件 `experts/dialog-sources-2026-10-19.json` 只用于机械转换，不重新编写内容/样式。

| 首页卡片顺序 | 专家 | 桌面源状态 | 手机源状态 | 标签数 |
| --- | --- | --- | --- | --- |
| 1 | 徐宇 | `1432:7917/8267/8688` | `1552:39/166/377` | 3 |
| 2 | 周莉莉 | `1432:7741/7980/8329/8558` | `1552:104/216/318/438` | 4 |
| 3 | 柳光宇 | `1432:7801/8082/8386`、`1455:672` | `1556:581/701/883/991`；任职滚动态 `1648:1878` | 4 |
| 4 | 陈疾忤 | `1432:7861/8194/8443/8625` | `1556:643/815/942/1058` | 4 |

静态映射：`Frame 631` → `HomeExpertDialog.vue > HomeSourceNode`；原生根帧和全屏 Container → 同一原生dialog/遮罩；根节点的“信任页”截图和手机dragger是设计演示背景/设备装饰，不进入网站DOM。面板内每个子节点都按自己的ID映射，不以整张源截图代替。实际Figma头像和图标保持原填充/裁切，压缩为WebP或原生SVG。桌面面板宽896px、圆角24px、padding32px；手机宽343px、圆角20px、padding16px；各状态原始高度保存在对应 `dialog-model`，不统一硬套高度。偏离375px的手机宽度使用原Auto Layout转换的流式排版，不压缩字体/头像比例。

交互接入：卡片打开本人专业擅长；切换标签保留弹窗并更新本人源树；左右键/Home/End切换标签，Escape、关闭按钮和遮罩关闭；使用原生dialog并显式处理Tab首尾循环，关闭后恢复原触发点并保持页面滚动位置。柳光宇任职手机稿包含独立固定头部/可滚动正文版本，按实际源层级处理。90个标签/视口组合及额外短屏滚动态已通过截图、焦点锁定/恢复、关闭路径和滚动恢复回归；专家状态已验收。

### 当前批次验收进展 — 2026-10-21

本页已按新版 Figma `1412:5682`（桌面）与 `1528:116`（手机网站根）完成主帧逐节点源锁、Dev Mode 参数复制、Node-to-Vue 映射与截图检查。当前源锁包含56个源集、5,667个原生节点、484个锁定文件和609项资源；图表由 ECharts 绘制，图片使用真实 Figma 图源并压缩为 WebP。四位专家的31个桌面/手机标签源状态已逐一接入并核验。

- 交互：Hero 四状态、流程 01–04 定位、为什么来中国就医六状态弹窗、患者故事五状态轮播、FAQ 独立展开、咨询弹窗、语言/移动菜单、页脚联系方式均通过键盘、Escape、焦点恢复、触摸和关闭路径检查。
- 动效：Hero/故事淡入、实力左侧连续滚动与右图淡入淡出、合作伙伴无缝滚动；悬停/聚焦暂停，`prefers-reduced-motion` 停止自动切换并保留可读静态状态。
- 截图：桌面13个、手机17个源分区均在1%以内（桌面最高0.8775%，手机最高0.9215%）；专家桌面15状态最高0.4354%、手机15状态最高0.6732%、额外短屏滚动态0.7568%。指标为RGB归一化平均绝对误差nMAE，不等同于变化像素比例。六种视口（1440/768/430/390/375/320）无页面错误、横向溢出或断图。
- 门禁证据：`artifacts/figma-2026-10-19/site/qa.json`、`page/qa.json`、`behavior/qa.json`、`dialogs/qa.json`、`experts/qa.json`；新版源审计：`scripts/audit-home-revision.mjs`。
- Figma reference screenshot: `artifacts/figma-2026-10-19/page/1440-1412-5685-figma.png`
- Local desktop screenshot: `artifacts/figma-2026-10-19/page/1440-1412-5685-local.png`
- Local mobile screenshot: `artifacts/figma-2026-10-19/page/375-1528-127-local.png`
- Verification run: `2026-10-28`（最新官方源复核；桌面验收，移动端按用户要求暂缓）
- Remaining differences: none

以下“暂停交接”和旧版 `143:45` 内容保留为历史记录，不作为当前验收状态。

### 恢复开发：患者故事轮播接线 — 2026-10-20

静态初始状态继续使用桌面 `1412:5853` / 手机 `1528:360` 的完整源树，不重新设计布局。桌面图片 `1466:843`、内容 `1412:5863`、标签 `1412:5866`、正文 `1412:5868`、结果 `1412:5875`、署名 `1412:5891`、入口 `1412:5892`、五个圆点 `1412:5898`–`1412:5902`；手机对应 `1528:365` / `1528:372` / `1528:375` / `1528:376` / `1528:382` / `1528:385` / `1528:386` / `1528:367`–`1528:371`。所有静态值引用现有锁定的 Dev Mode / source-tree，不从截图补样式。

轮播仅替换数据字段，初始为当前新西兰 CAR-T 源内容。其余四条使用已接入页面的 Figma 内容：`cases/content-2026-09-29.json` 的 `190:5366`（Maria S.）、`190:5383`（James T.），及 `why-china` 页面原稿的新加坡肿瘤、马来西亚牙科反馈。对应原始图片沿用其已记录图源，按比例 cover，不关联不相符的患者肖像，不添加疗效/费用承诺。CAR-T 入口打开 `1407:8` / `1543:42`；其他入口去现有病例或来源页面，绝不重复打开 CAR-T 详情。

交互：可见时每6.5秒切换；五个源圆点、左右键、横向手势可选；hover、focus、touch、后台标签暂停；提供键盘可见的暂停控件；reduced-motion 停止自动轮播并取消淡入淡出。切换使用 opacity，不改变静态分区几何。此记录是接线计划，最终截图与行为通过前不改 `verified`。

## 当前改版批次 — 2026-10-19

以下旧版 `143:45` 的参数与截图是历史记录，不是本轮新版验收证据。

### 暂停交接 — 2026-10-20

按用户要求暂停开发，先完成商业计划。本轮改动全部保留，未提交、未部署；首页整体尚未验收完成。

- 已修复源文本的段间距、精确行布局、单边描边与 SF Pro 回退，以及弹窗小屏表格、标题、步骤编号和故事图片布局。
- `artifacts/figma-2026-10-19/dialogs/qa.json`（`2026-10-20T14:37:21.073Z`）：六组 why 弹窗及故事弹窗在1440/375宽的局部截图 nMAE 均低于1%，桌面最高0.790%、手机最高0.581%。320/375/390/430/768/1440宽无脚本错误或弹窗横向溢出，关闭后滚动位置保持。局部结果不代表整页通过。
- 流程02–04局部桌面对比为0.099%/0.777%/0.332%，实力三状态为0.307%/0.259%/0.243%。相关新版源树及实现已接入，下方旧进展中“流程02–04仍为旧DOM”的描述已被本交接更新。
- 恢复时先复看最后一轮320/390/430等自适应弹窗截图，再核验 Hero 各状态、手机导航、合作伙伴滚动、故事轮播及真实交互动效。最后完成整页桌面/手机截图、生产构建和门禁，不能直接沿用局部通过结论。

- 当前桌面完整源帧：`1412:5682`，`1440 × 8921px`；主体 `1412:5684`，`1440 × 8465px`。
- 当前手机完整源帧：`1528:115`，`375 × 7652px`。已存在独立手机设计，不再使用“无手机源帧”的旧结论。
- 官方来源：通过 Figma `File → Save local copy…` 导出的 `/Users/hhm/Downloads/寰宇云医.fig`，导出时间 `2026-10-19T08:48:03.302Z`，SHA-256 `0bfad9ab064870007faeecf686ebf19bb5d5ccecb7bfb8259947d2ca7965917c`。
- 桌面递归目录/参数/图片填充：`docs/figma-source/home/native-{inventory,parameters,image-paints}-2026-10-19.json`，1138 个节点，其中985个可见、153个隐藏，135条图片填充。
- 手机递归目录/参数/图片填充：`docs/figma-source/home/native-{inventory,parameters,image-paints}-mobile-2026-10-19.json`，764 个节点，其中762个可见、2个隐藏，43条图片填充。
- 便于检索的精简目录：`native-node-index-2026-10-19.json`、`native-node-index-mobile-2026-10-19.json`，含父节点、同级顺序、显隐、尺寸、坐标和文字；不是UI Layers交叉核验证明。
- 当前阶段：主帧的UI Layers、逐节点Dev Mode/CSS、HTML/CSS基线及Vue映射已生成。桌面1138个原生节点与UI目录一致；手机764个原生节点与UI目录一致，额外16个UI设备装饰节点不属于网站。独立核验结果见两份 `layers-crosscheck*-2026-10-19.json`。原始导出中的 `layersCrossCheck: false` 保留为提取时状态，不篡改历史字段。
- 例外口径：预约专家面诊统一为 `$300 起`，由 src/data/consultationCopy.ts 提供；手机稿里的系统状态栏、网页容器导航、底部手势条不是网站组件，不复制进网页DOM。
- 首页主分区及首页Header/Footer已经接入 `HomeSourceNode.vue` / `HomeFigmaSection.vue` 的真实节点DOM；图表保留ECharts。未修改后端、管理端及报告生成行为，尚未发布。

### 当前实现及核验状态（续）

- 完整递归映射：`node-to-code-2026-10-19.json`、`node-to-code-mobile-2026-10-19.json`；运行时每个源元素带 `data-figma-node`。985个桌面可见节点、748个手机网站可见节点分别由Vue DOM、精确SVG或ECharts负责。
- 手机01–04已分别使用源帧366/720/742/462px结构；医院、专家、疾病与陪伴卡片为原生横滑。FAQ可独立展开，语言菜单及Escape关闭已经接线，仍需完成最终状态截图与回归。
- 图片由原始Figma图源压缩为WebP（quality 90、最长边2048）；保留Dev Mode裁切、原生镜像矩阵及图片填充自身的30%/50%透明度，不把整块节点一起透明化。
- 正在处理：ECharts手机几何/图例、320px内部文字截断、图源裁切差异，以及流程02–04、实力其他状态的完整Dev Mode补录和接入。
- 桌面流程02–04目前仍保留旧DOM；Hero其他状态、故事轮播、实力滚动与合作伙伴滚动尚未完成新版核验。不能据主帧已映射就声称整个首页已完成。
- 阶段性本地截图在忽略目录 `artifacts/figma-2026-10-19/`；目前不是最终验收证据。最新类型检查通过，但整页<1%、全部交互/动效及生产门禁尚未通过。

### 新版桌面分区目录

| 顺序 | 分区 | Node ID | 尺寸 | 已确认变化 |
| ---: | --- | --- | --- | --- |
| 1 | Hero | `1412:5685` | 1440×754 | 独立新源绑定，仍有真实患者声音状态 |
| 2 | 来华就医流程 | `1412:5718` | 1440×516 | 01–04入口保留用户已确认的站内定位逻辑 |
| 3 | 为什么来中国就医 | `1412:5765` | 1440×1208 | 六卡片与状态继续逐节点核对 |
| 4 | 患者故事 | `1412:5853` | 1440×720 | 首个故事改为新西兰CAR-T病例，图片和详情入口需一起更新 |
| 5 | 就医全程陪伴 | `1412:6019` | 1440×544 | 保留就诊前、中、后三阶段 |
| 6 | 陪你走全程的人 | `1412:6055` | 1440×596 | 医疗管家、陪诊翻译、医学顾问、海外协调 |
| 7 | 中国医疗数据优势 | `1412:6092` | 1440×740 | 继续使用ECharts，不以导出图代替图表 |
| 8 | 权威合作医院 | `1412:6313` | 1440×703 | 四家合作医院 |
| 9 | 权威专家团队 | `1412:6350` | 1440×647 | 徐宇、周莉莉、柳光宇、陈疾忤替换旧专家内容；旧分区高667px |
| 10 | 我们的实力 | `1442:343` | 1440×834 | 整页内分区高834px，旧基线699px；保留另两状态再核对滚动实现 |
| 11 | 合作伙伴 | `1412:6495` | 1440×791 | 新实例下继续核对完整未虚化图源与固定边缘渐隐 |
| 12 | 末尾CTA | `1412:6635` | 1440×412 | 预约专家面诊 300 美元起 |
| 13 | 页脚 | `1412:6672` | 1440×456 | 与手机514px页脚分别绑定 |
| 14 | 页头（覆盖层） | `1412:6749` | 1440×64 | 与手机52px导航分别绑定 |

上述分区索引不是完整Node-to-Vue映射。新版完成前，不能引用下方历史的 `Remaining differences: none`。

## Mobile adaptation correction — 2026-10-10

The source remains the desktop hierarchy and node-linked parameters above; there is no independent mobile source frame. Mobile rules are responsive adaptations, not new Figma measurements. Up to 700px, hospital image node `143:681` and its three siblings retain their source square crop in a two-column grid, with 16px gaps/radii, 16/24px titles and 13/20px descriptions. This responds to the customer's oversized-phone-card feedback; full hospital names remain readable. Patient stories use a proportional 4:3 image capped at 240px, natural text height, 20px padding and a non-wrapping CTA. Up to 900px, ECharts renders the same recorded country/medical data at the available width and a 280px reading height, with 11px labels and wrapping legends instead of shrinking a desktop canvas. Desktop chart coordinates remain unchanged. Resize observation updates charts after viewport/container changes. Mobile partner logos keep their source proportions in 1785 x 236px loop tiles with fixed edge fades, matching the insurance-page adaptation. Verification is generated locally under ignored `artifacts/mobile-responsive-2026-10-10/`.

### Customer-requested case autoplay

The static story (`143:209`, image `143:218`, content `143:219`, controls `143:257`–`143:260`) retains its desktop geometry and M·A copy at the initial state. The other two slides reuse the already implemented Maria S. and James T. patient-case source content and portraits recorded in `docs/figma-source/cases/content-2026-09-29.json`; their descriptions are case backgrounds, not invented patient quotations or treatment outcomes. Image/content/dots change together every 6.5 seconds while the section is visible. Dot selection and horizontal touch swipe work manually. Hover, keyboard focus, touch interaction, background tabs and reduced motion pause automatic changes. Slides share a grid row so different copy lengths cannot move the following section. Between 701px and 1199px, the image/content columns use a 34:66 ratio with the existing 24px gap and natural shared height (at least 400px); the bottom row wraps and the CTA never wraps its label. Up to 900px the content padding is 24px and quote type is 20/30px. These behavior and responsive sizes are explicit customer adaptations, not new desktop Figma parameters.

## Layer Mapping

The strength section uses a natural-flow list of all three authored text/image states up to 900px, avoiding the desktop fixed reading window on tablets. Its section spacing is applied once; all imagery remains proportional.

| Figma Node ID | Figma layer name/type | Parent Node ID | Vue component/element | Dev Mode values copied | Asset/state notes |
| --- | --- | --- | --- | --- | --- |
| `143:45` | `01寰宇云医 - 首页` frame | — | `.home-page` | `1440 x 8806px`, vertical hug | Source frame |
| `143:47` | `Main Content` auto-layout | `143:46` | `.home-page` section flow | `1440 x 8350px`, vertical auto-layout | Header/footer remain shell-owned |
| `143:48` | Hero section | `143:47` | `.home-hero` | `1440 x 754px`, fixed stage | `143:52` image, carousel state |
| `143:54` | Hero eyebrow | `143:53` | `.home-hero__eyebrow` | 14px icon, 10px/16px padding, 10px gap, 9999px radius | Icon asset `Frame.svg` (`143:56`) |
| `143:56` | Hero eyebrow icon | `143:55` | `.home-hero__eyebrow img` | `14 x 14px`, source vector copied | `/public/images/figma/home-icons/Frame.svg` |
| `143:81` | Journey flow section | `143:47` | `.home-flow` | `1440 x 516px`, padding `96px` | Four step links |
| `143:128` | China advantages section | `143:47` | `.why-overview` | `1440 x 1208px`, `#F5F6F7` | Sticky rail + 6 cards |
| `143:151` | Advantage card grid | `143:150` | `.why-overview__grid` | 2 columns x 3 rows, `389 x 280px`, 24px gap | Six card mappings below |
| `143:152` | Medical level icon | `143:151` | `.why-overview article:nth-child(1) img` | `32 x 32px`, #2563EB vector | `/public/images/figma/home-icons/Icon-19.svg` |
| `143:167` | Cost advantage icon | `143:166` | `.why-overview article:nth-child(2) img` | `32 x 32px`, #2563EB vector | `/public/images/figma/home-icons/Icon-17.svg` |
| `143:176` | Language support icon | `143:175` | `.why-overview article:nth-child(3) img` | `32 x 32px`, #2563EB vector | `/public/images/figma/home-icons/Frame-3.svg` |
| `143:184` | Expert access icon | `143:183` | `.why-overview article:nth-child(4) img` | `32 x 32px`, #2563EB vector | `/public/images/figma/home-icons/Frame-4.svg` |
| `143:192` | Integrative care icon | `143:191` | `.why-overview article:nth-child(5) img` | `32 x 32px`, #2563EB vector | `/public/images/figma/home-icons/Frame-1.svg` |
| `143:201` | Visa convenience icon | `143:200` | `.why-overview article:nth-child(6) img` | `32 x 32px`, #2563EB vector | `/public/images/figma/home-icons/Frame-2.svg` |
| `143:209` | Patient story section | `143:47` | `.patient-story` | `1440 x 720px` | Image fill is child `143:218` |
| `143:218` | Patient story image panel | `143:217` | `.patient-story__image` | `389.33 x 400px`, 24px radius, image `154.11% 100%` at `-127.992px 0px` | `/public/images/figma/patient-story.png` |
| `143:377` | Global care section | `143:47` | `.care-section` | `1440 x 544px` | Three route cards |
| `143:413` | Team section | `143:47` | `.team-section` | `1440 x 596px` | Four portrait instances |
| `143:450` | Medical data section | `143:47` | `.data-section` | `1440 x 740px` | Radar and cost chart |
| `143:671` | Hospital section | `143:47` | `.hospital-section` | `1440 x 703px` | Four hospital image cards |
| `143:681` | Shanghai hospital image | `143:680` | `.hospital-grid__image` item 1 | `286 x 286px`, 24px radius, image `126.6% 100%` at `-70.681px 0.172px` | `/public/images/figma/hospital-shanghai-design.png` |
| `143:688` | Beijing hospital image | `143:687` | `.hospital-grid__image` item 2 | `286 x 286px`, 24px radius, image `133.4% 100%` at `-80.805px 0px` | `/public/images/figma/hospital-beijing-design.png` |
| `143:695` | Guangzhou hospital image | `143:694` | `.hospital-grid__image` item 3 | `286 x 286px`, 24px radius, image `168.881% 126.408%` at `-84.373px -0.369px` | `/public/images/figma/hospital-guangzhou-design.jpg` |
| `143:702` | Huaxi hospital image | `143:701` | `.hospital-grid__image` item 4 | `286 x 286px`, 24px radius, image `224.452% 166.86%` at `-178.054px 0px` | `/public/images/figma/hospital-huaxi-design.png` |
| `143:708` | Expert section | `143:47` | `.expert-section` | `1440 x 667px` | Three authored tab states |
| `143:827` | Strength section | `143:47` | `.strength-section` | `1440 x 699px` | `143:827` image instance |
| `143:847` | Partner section | `143:47` | `.partners-section` | `1440 x 791px` | `143:847` matrix marquee |
| `143:987` | Final CTA section | `143:47` | `.home-cta` | `1440 x 412px` | Three CTA actions |
| `143:1024` | Footer | `143:45` | `PatientFooter.vue` | `1440 x 456px` | Shared shell component |
| `484:1377` | Header | `143:46` | `PatientHeader.vue` | `1440 x 64px` overlay | Current source instance, replaces the old `143:1101` |

The complete recursive mapping is `docs/figma-source/home/node-to-code-2026-09-29.json`: 1103 source nodes, including 127 hidden nodes. `dev-mode-2026-09-29.json` contains the node-linked source properties. The table above is a section index, not a substitute for the complete mapping.

### Added state-frame mappings

| Figma Node ID | Figma layer name/type | Parent Node ID | Vue component/element | Dev Mode values copied | Asset/state notes |
| --- | --- | --- | --- | --- | --- |
| `143:4035` | `为什么来中国就医-01` frame | `143:45` | `.why-detail-modal` state 01 | `1440 x 1106`, white source frame copied into Vue DOM/CSS | no shipped bitmap; source frame is retained in Figma records |
| `143:4220` | `为什么来中国就医-02` frame | `143:45` | `.why-detail-modal` state 02 | `1440 x 1068`, white source frame copied into Vue DOM/CSS | no shipped bitmap; source frame is retained in Figma records |
| `143:4316` | `为什么来中国就医-03` frame | `143:45` | `.why-detail-modal` state 03 | `1440 x 1068`, white source frame copied into Vue DOM/CSS | no shipped bitmap; source frame is retained in Figma records |
| `143:4084` | `为什么来中国就医-04` frame | `143:45` | `.why-detail-modal` state 04 | `1440 x 952`, white source frame copied into Vue DOM/CSS | no shipped bitmap; source frame is retained in Figma records |
| `143:4127` | `为什么来中国就医-05` frame | `143:45` | `.why-detail-modal` state 05 | `1440 x 889`, white source frame copied into Vue DOM/CSS | no shipped bitmap; source frame is retained in Figma records |
| `143:4167` | `为什么来中国就医-06` frame | `143:45` | `.why-detail-modal` state 06 | `1440 x 754`, white source frame copied into Vue DOM/CSS | no shipped bitmap; source frame is retained in Figma records |
| `143:1150` | `我们的实力-02` frame | `143:45` | `.strength-layout__image` state 02 | `1440 x 699`, section source frame | `/public/images/figma/home-source/strength-02-art-exact.webp` |
| `143:1170` | `我们的实力-03` frame | `143:45` | `.strength-layout__image` state 03 | `1440 x 699`, section source frame | `/public/images/figma/home-source/strength-03-art-exact.webp` |

### Partner marquee correction (2026-09-30)

- The previous `143:853` viewport bitmap included the side gradients and was not a valid looping asset.
- The replacement baseline is `docs/figma-source/home/partners-baseline.html`; complete group/card/image geometry and image hashes are in `partners-parameters.json` (64 cards, 130 descendants). Native geometry is paired with the existing node-linked Dev Mode CSS, not inferred from screenshots.
- `143:854` is rendered at `3546 x 472px`; a 24px inter-cycle gap continues the authored card spacing. Two 3570px tiles cover the viewport throughout the loop. Desktop origin is `-1002px` at 1440px viewport width.
- `143:985` maps to `.partners-marquee::before`, and `143:986` maps to `::after`: fixed 160px gradient layers, `#F5F6F7`, with 25%/75% opaque stops. Neither layer moves with the logos.
- The old child mappings to `.partners-marquee img:first-child` are retained as flattened-asset ownership; their actual parameters are now rendered in the full group asset instead of a cropped viewport screenshot.
- Narrow screens use a 1440 x 472 crop of the same Figma group (`partners-mobile-track.webp`) at `viewport / 1440`, while desktop uses the complete 3546px group. Both resources are unfaded; repeating the old faded viewport asset is forbidden. GPU transforms and integer-pixel tile widths prevent subpixel loop seams. Hover pauses; reduced motion holds the Figma source position; the animation returns to an identical cycle boundary.
- Release raster compression uses quality-90 WebP and a 2560px photo cap; alpha images and text/logo matrices keep native dimensions. Original Figma assets remain unchanged. Prebuild generates `.optimized.webp` companions and a manifest; Vite uses those actual existing public files before bundle hashing. Production uses independent WebP URLs because some CDN nodes ignore query strings on cached PNG URLs. Nginx also retains `Accept` negotiation and original-file fallback for legacy URLs.

### Homepage interaction corrections (2026-09-30)

- `143:128` advantage cards preserve the six-card Figma order and open a same-page detail dialog on the whole card. Hover/focus reveals `了解更多`, while click, Enter, and Space open the same state. Escape, backdrop click, focus trapping, and focus restoration are implemented.
- `143:81` journey nodes `01` through `04` are rendered as one connected four-node track with the Figma 80px circles, 20px warm outline, and 185px dashed connectors. The restored flow section keeps the source copy and uses same-page smooth scrolling to `#process-stage-01` through `#process-stage-04`; the left rail then updates to the selected stage.
- `143:827` strength content is a scroll-driven authored-state section. The section title remains fixed in the sticky frame; the left copy is a continuous vertical track of the three authored `596 x 380px` blocks, while the right artwork cross-fades at the three scroll ranges. Desktop uses the Octagos-style pinned reading stage; mobile releases the sticky frame and keeps all three text blocks readable; reduced motion removes the image transition while preserving the scroll sequence.
- Evidence after this change: local desktop QA verified the six-card dialog, Escape close, four-node flow, and strength state transition at `http://127.0.0.1:5173/`. Build and `audit:figma` passed on 2026-10-01.
- Flow restoration evidence (2026-10-01): `docs/figma-verification/home/2026-10-01-process/flow-desktop.png` and `flow-geometry.json`; `.home-flow` is `1440 x 516px`, each step is `285 x 176px`, and `scripts/home-interaction-qa.cjs` verifies all four click-to-stage scroll targets at desktop plus mobile overflow.

### Advantage dialog DOM baseline (2026-10-01)

- The six advantage dialogs are implemented as Vue DOM/CSS, not as exported board images. Figma source frames used for node/content verification are `为什么来中国就医-01` (`143:4035`, `1440 x 1106`), `-02` (`143:4220`, `1440 x 1068`), `-03` (`143:4316`, `1440 x 1068`), `-04` (`143:4084`, `1440 x 952`), `-05` (`143:4127`, `1440 x 889`), `-06` (`143:4167`, `1440 x 754`).
- Shared frame parameters: `Container` overlay `rgba(0,0,0,.50)` + `backdrop-filter: blur(4px)`, centered white modal, 24px radius, 32px internal padding at desktop, and responsive scroll on mobile. Dialog states map to structured `whyDetails` records with explicit Figma copy, table rows, card layout and icon components.
- State layouts: 01 `cards-2x2`; 02 `table-cards` with a five-row fee table and two cards; 03 `table-cards` with a five-row accompaniment table and two cards; 04 `wide-cards` with one wide card and two lower cards; 05 `wide-cards` with one wide card and two lower cards; 06 `cards-3` with three independent cards.
- Figma panel measurements recorded from Dev Mode: all states use `896px` outer width, `32px` panel padding and `24px` radius. Inner content heights are 876px (01), 924px (02), 924px (03), 808px (04), 745px (05), and 432px (06); the implementation preserves these state-specific composition proportions while allowing viewport scrolling on small screens.
- DOM screenshot evidence: `docs/figma-verification/home/2026-10-01-why-dom/why-01-desktop.png`, `why-02-desktop.png`, and `why-06-mobile.png`. The evidence checks the rendered DOM against the corresponding Figma source-frame composition; no `.why-detail-modal__source` image is present.
- The strength section now has three authored states: main source `143:827`, state 02 `143:1150`, and state 03 `143:1170`. The source title container is `1216 x 79px`; the content container is `1216 x 380px` with `48px` top padding, two `596 x 380px` columns, and `24px` column gap. The left track is `596 x 1140px` (three consecutive `380px` blocks). State 01 text nodes are `143:836`/`143:837` and `143:838`/`143:840`; state 02 and 03 repeat the same authored hierarchy in their own source frames. The right artwork node is `143:842` (`596 x 409px`, `28px` radius); all three states use compressed Figma image exports in `/public/images/figma/home-source/strength-01-art-exact.webp`, `strength-02-art-exact.webp`, and `strength-03-art-exact.webp`.
- Journey nodes are same-page anchors (`#why-overview`, `#data-section`, `#care-section`, `#home-cta`) and use smooth scrolling with hash updates. They no longer navigate to another route.
- This correction supersedes the previous hand-authored dialog copy and route-link behavior. Verification evidence: `docs/figma-verification/home/2026-10-01-why-01-local.png`, `docs/figma-verification/home/2026-10-01-flow-anchor-local.png`; `scripts/home-interaction-qa.cjs` passed on 2026-10-01.

### Strength scroll verification (2026-10-01)

- Desktop frame evidence: `docs/figma-verification/home/2026-10-01-strength-01-frame.png`, `2026-10-01-strength-02-frame.png`, and `2026-10-01-strength-03-frame.png` at `1440 x 699px`.
- Mobile evidence: `docs/figma-verification/home/2026-10-01-strength-390-final.png`; document width remains `390px` with all three text/image blocks readable.
- Figma source comparisons measured normalized mean pixel error `0.95%` for 01 (the supplied 01 evidence crop), `0.51%` for 02, and `0.53%` for 03; the title and content coordinates remain fixed while the left track translates `0 -> 760px` and the right image cross-fades.
- Remaining differences: none observed in the verified desktop/mobile states.

## Page Structure

- `Body` (`143:46`): `1440px` fill x `8806px` hug.
- `Main Content` (`143:47`): vertical flow, `1440px` fill x `8350px` hug.
- `Footer` (`143:1024`): `1440px` fill x `456px` hug.
- `Header` (`484:1377`): `1440 x 64px` hug; it overlays the page and does not add to the body height.
- Header container (`484:1378`): horizontal flow, `1280 x 64px`, max-width `1280px`, `space-between`, horizontal padding token `item spacing/m`.
- Header logo link (`484:1379`): `111 x 32px` hug.

## Sections

All non-hero sections use vertical Auto Layout and `96px` top/bottom padding unless noted otherwise.

| Order | Section | Node ID | Width | Height | Container/Grid | Background / Notes |
| ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | Hero / patient voice | `143:48` | 1440 | 754 | Fixed-height stage | Hero container `143:50` has 80px left/right padding |
| 2 | 来华就医流程 | `143:81` | 1440 | 516 | `1216px` content | White, 1px bottom border |
| 3 | 为什么来中国就医 | `143:128` | 1440 | 1208 | 220px rail + 802px content | `#F5F6F7`, fixed height |
| 4 | 患者故事 | `143:209` | 1440 | 720 | `1216px` content | `#FFFFFF` |
| 5 | 就医全程陪伴 | `143:377` | 1440 | 544 | `1216px` content, 3-card grid, `24px` gap | `#F5F6F7` |
| 6 | 陪你走全程的人 | `143:413` | 1440 | 596 | `1216px` content, 4-card grid, `24px` gap | `#FFFFFF` |
| 7 | 中国医疗数据优势 | `143:450` | 1440 | 740 | `1216px` content, 2 data cards, `32px` gap | `#F5F6F7` |
| 8 | 权威合作医院 | `143:671` | 1440 | 703 | `1216px` content, 4-card grid, `24px` gap | `#FFFFFF` |
| 9 | 权威专家团队 | `143:708` | 1440 | 667 | `1216px` content, 4-card grid with authored tabs | `#F5F6F7` |
| 10 | 我们的实力 | `143:827` | 1440 | 699 | `1216px` two-column content, `24px` gap | `#FFFFFF` |
| 11 | 合作伙伴 | `143:847` | 1440 | 791 | min-width 1280; max-width 1920 | `#F5F6F7` |
| 12 | Final CTA | `143:987` | 1440 | 412 | `143:988` is 1440 x 220px | Linear gradient `#DD6B20` to `#3B82F6` |

Section heights total exactly `8350px`, matching `Main Content`.

## Hero

### Independent Banner States

| State | Source Frame | Image Node | Source Baseline | Vue State |
| --- | --- | --- | --- | --- |
| 让全球患者安心赴华就医 | `143:1190` | `143:1194` | `banner-01.html` / `banner-01-styles.txt` | `heroSlides[0]` |
| 8000+个家庭已陪伴赴华就医 | `143:1222` | `143:1226` | `banner-02.html` / `banner-02-styles.txt` | `heroSlides[1]` |
| 就医保障，写在前面 | `143:1251` | `143:1255` | `banner-03.html` / `banner-03-styles.txt` | `heroSlides[2]` |
| 真实患者声音 | `143:48` | `143:52` | Main frame baseline | `heroSlides[3]` (initial state) |

- Independent frames: `1440 x 754px`; copy parent `1280px`, max-width `1280px`, horizontal padding `32px`, gap `40px`; outer stage horizontal padding `80px`.
- States 1/2: eyebrow padding `10px 16px`, gap `4px`, icon `14px`; heading/copy gap `24px`; title PingFang SC `52/52px`, 600, `#143162`; subtitle `18/18px`, 400, `#5B606A`.
- State 1 CTA: `56px` height, `18px 24px` padding, `8px` gap, `14px` radius, `#1E3A5F`; source copy is `提交病例·3分钟获取方案`.
- State 2 has no CTA. `XXX` is an editable source placeholder, not an invented business metric.
- State 3: heading/list gap `48px`; list gap `32px`; item gap `12px`; heading icon `20px`, `8px` gap; item heading PingFang SC `20/20px`, 600.
- The three frames do not contain the shared page Header or assistant. Comparison evidence must distinguish those shell-owned overlays from differences in the Banner itself.
- Image-node exports preserve Figma image adjustments/crop. Downloading the original image alone did not preserve the actual Figma rendering.

- Stage wrapper `143:49`: `1440 x 754px`.
- Content/image frame `143:50`: vertical flow, `1440 x 754px`, 80px left/right padding, 10px gap, `#FFFFFF`.
- Image frame `143:51`: `1440 x 754px`; bitmap node `143:52` is `1440.72 x 757px`.
- Copy container `143:53`: vertical flow, `1280 x 362px` hug, max-width `1280px`, 40px gap, horizontal padding token `item spacing/m`.
- Eyebrow `143:54`: `134 x 34px`, horizontal flow, 9999px radius, 1px border, 10px vertical / 16px horizontal padding, 10px gap, `#2563EB` at 10% fill.
- Heading wrapper `143:59`: `730 x 94px`, vertical flow, 24px gap.
- Main heading `143:60`: `732 x 52px`, PingFang SC Semibold 600, 52/52px, `#143162`.
- Supporting copy `143:61`: `475 x 18px`, PingFang SC Regular 400, 18/18px, `#5B606A`.
- Case chip `143:62`: `361 x 46px`, 10px radius, 1px border, 12px padding, 10px gap, `#FFFFFF` at 10%; border `#2563EB` at 20%.
- Case chip text `143:63`: `335 x 20px`, PingFang SC Regular 400, 14/20px, `#3B82F6`.
- CTA spacer/wrapper `143:64`: `168 x 68px`, 16px top padding.
- CTA link `143:65`: `168 x 52px`, horizontal flow, 14px radius, 18px vertical / 24px horizontal padding, token gap `item spacing/xs`, shadow `0 4px 6px -4px rgba(0,0,0,.1)`.
- CTA text `143:66`: `96 x 16px`, PingFang SC Semibold 600, 16/16px, `#FFFFFF`.
- Hero arrows `143:70` and `143:73`: `48 x 48px`.
- Hero pagination `143:76`: `86 x 10px` hug, token gap `item spacing/xs`; dot `143:77` is `10 x 10px`.

## Journey Flow

- Section `143:81`: vertical flow, `1440 x 516px`, 96px top/bottom padding, 1px bottom border, `#FFFFFF`.
- Heading container `143:82`: `1216 x 80px` hug.
- Heading wrapper `143:83`: `1216 x 40px`.
- Heading text `143:84`: `242 x 40px`, SF Pro Bold 700, 40/40px, centered, `#1E3A5F`.
- Supporting wrapper `143:85`: `1216 x 40px`, 16px top padding.
- Supporting text `143:86`: `208 x 24px`, PingFang SC Regular 400, 16/24px, centered, `#6B7280`.
- Steps offset container `143:87`: `1216 x 244px`, 68px top padding.
- Steps grid `143:88`: `1216 x 244px`, 1 row x 4 columns.
- First step `143:89`: `285 x 176px`, vertical flow, 20px horizontal padding, top position 68px.
- Step visual `143:90`: `245 x 80px`; the implementation uses four fixed `285px` columns with `space-between` distribution.
- Step link/line anchor `143:91`: `80 x 19px`, top 34.5px, left 82.5px.
- Number circle `143:92`: `80 x 80px`, radius 40px, 20px outer border `#FCF1E9`, white fill, top -34.5px. This was corrected from the previous 120px implementation.
- Number text `143:93`: PingFang SC Semibold 600, 32/80px, centered, `#1E3A5F`.
- Connector `143:94`: `185 x 4px`, top 38px, left 182px, 2px dashed `#FCF1E9`, dash pattern 4/2.
- Step heading wrapper `143:95`: `245 x 64px`, 40px top padding.
- Step heading `143:96`: SF Pro Bold 700, 24/24px, centered, `#DD6B20`.
- Step paragraph wrapper `143:97`: `245 x 32px`.
- Step paragraph `143:98`: SF Pro Regular 400, 16/16px, centered, `#6B7280`.

## China Advantages

- Section `143:128`: `1440 x 1208px`, 96px top/bottom padding, `#F5F6F7`.
- Old rail `143:129`: `220 x 650px`, hidden.
- Visible rail `143:136`: `220 x 650px`.
- Rail number visual `143:141`: `120 x 120px`.
- Main content `143:143`: `802 x 1016px`, vertical flow, max-width `1280px`.
- Heading container `143:144`: `802 x 80px` hug.
- Cards spacer `143:149`: `802 x 936px`, 48px top padding.
- Card grid `143:150`: `802 x 888px`, 3 rows x 2 columns, 24px row/column gap.
- Card `143:151`: `389 x 280px`, vertical flow, 24px radius, 24px padding, 80px content gap, `#FFFFFF`.

## Patient Story

- Section `143:209`: `1440 x 720px`, 96px top/bottom padding, `#FFFFFF`.
- Outer content `143:210`: `1440 x 528px`.
- Inner container `143:211`: `1216 x 528px`, max-width `1280px`.
- Image panel: `389.33 x 400px`, 24px radius; story content panel: remaining `802.67 x 400px`, 24px radius, `#F5F6F7` fill, `32px` padding.
- Savings badge: `14px / 21px`, regular weight, `4px 12px` padding, `14px` radius, `#3B82F6` fill.
- Quote: `24px / 36px`, weight `500`, `#1E3A5F`; copy is `"天坛医院的张俊廷教授给了我第二次生命。从确诊到手术仅用了5天，术后3年无复发。"`.

## Medical Data Charts (ECharts)

- User requirement (2026-09-28): render data charts with ECharts. Exported chart SVGs remain source evidence, not runtime images. This exception applies only to the two data charts, not ordinary UI icons or other design assets.
- Source: Dev Mode HTML above, chart nodes `143:462` and `143:535`, and exported vector paths `public/images/figma/home-medical-capability.svg` / `home-treatment-cost.svg`.
- Chart wrapper nodes `143:461` / `143:534`: `542 x 316`, including `16px` top padding. Drawing region: `542 x 300`.
- Radar: center `(271,150)`, radius `88.4`, four polygon subdivisions; line width `2`, grid `#E5E7EB` width `1`. Data paths use blue `#2563EB` with alpha `.30`, navy `#1E3A5F` with alpha `.15`, gold `#C9A84C` with alpha `.15`.
- Radar values, clockwise from top (treatment cost, cure rate, waiting time, technology, service, language): China `95,88,95,90,85,92`; USA `30,92,50,95,82,60`; Germany `50,90,65,93,88,55`. These values reproduce the exported source vector vertices; they are editable example constants, not clinical evidence. ECharts takes the corresponding counterclockwise ordering.
- Radar label nodes: `143:481`, `143:484`, `143:487`, `143:490`, `143:493`, `143:496`; exact source coordinates copied to ECharts `graphic` text. Scale text nodes: `143:501`, `143:503`, `143:505`, `143:507`, `143:509`.
- Cost chart: plot `(50,5)` to `(537,253)`, Y-axis `0,30,60,90,120`, bar width `13`, gap `4`, top radius `4`. Colors match radar plus Japan `#94A3B8`. Grid dash `3,3`, axis `#666666`.
- Cost labels: nodes `143:557`, `143:560`, `143:563`, `143:566`, `143:569`, `143:572`; Inter `11px`, `#374151`. Y-axis text nodes: `143:578`, `143:581`, `143:584`, `143:587`, `143:590`; Inter `11px`, `#6B7280`.
- Cost values (China/USA/Germany/Japan), in thousands of USD:
  - heart bypass: `15/120/80/75`
  - tumor surgery: `12/80/55/60`
  - joint replacement: `8/55/35/40`
  - spine surgery: `10/65/45/50`
  - dental implant: `1.2/4.5/3/3.5`
  - orthodontics: `2.2/6.5/4.8/5`
- Radar legend text nodes `143:522`, `143:526`, `143:530`: SF Pro `12/18`. Cost legend nodes `143:654`, `143:658`, `143:662`, `143:666`: SF Pro `11/16.5`. Their colored markers and exact coordinates are implemented in `chartLegend()`.
- Implementation: `HomeView.vue` refs `radarChartEl` / `costChartEl`, `initCharts()`, `radarSeries`, `costs`, `chartLegend()`. Chart instances are disposed on route unmount and recreated on return. No tooltip or selection is added to the authored resting state.
- Mobile: proportional scaling of the complete canonical chart; wrapper constrains chart and canvas without document overflow. No independent mobile source frame exists. Animation is disabled in ECharts; existing section reveal remains the motion layer, with reduced-motion fallback.
- Regression: `node scripts/home-chart-qa.cjs`; screenshots `docs/figma-verification/home/2026-09-28/echarts-*.png`, canvas pixel/overflow/remount results `echarts-qa.json`, difference image `echarts-diff.png`.
- This chart change does not mark the whole homepage verified. Other homepage differences remain under review.

## Final CTA

- Section `143:987`: `1440 x 412px`, `96px` top/bottom padding; inner content `143:988` is `1440 x 220px`.
- Heading: `40px / 40px`, weight `600`, `0.4px` source letter spacing retained as the nearest project token.
- Supporting copy: `16px / 24px`, `rgba(255,255,255,.80)`, top margin `16px`.
- Button row: `48px` top padding, `16px` gap; white primary is `52px` high with `16px 24px` padding; outline and dark actions are `48px` high with `12px 24px` padding; all use `14px` radius and `16px / 24px` semibold text.
- Benefits row: `24px` top margin, `12px / 16px` text, `rgba(255,255,255,.60)`.

## Shared Typography

The 12 section text styles are checked against the node-linked Dev Mode source by `scripts/home-style-audit.cjs` (zero reported differences). The journey heading is SF Pro Bold 700, 40/40px, centered, `#1E3A5F`; individual overrides remain in the node-linked record.

Figma contains positive or negative letter-spacing values on some text nodes. The implementation uses `letter-spacing: 0` to comply with the project UI rule while retaining all other Figma typography values.

## Assets

| Asset | Node ID | Export/Fit | Project Path |
| --- | --- | --- | --- |
| Hero patient image | `143:52` | Figma bitmap, cover | `/public/images/figma/patient-hero.png` |
| Banner images 1/2/3 | `143:1194`, `143:1226`, `143:1255` | Selected image-node exports | `/public/images/figma/home-banner-01-source.png`, `/public/images/figma/home-banner-02-source.png`, `/public/images/figma/home-banner-03-source.png` |
| Banner 1 eyebrow / CTA | `143:1198`, `143:1208` | `14px` / `16px` SVG | `/public/images/figma/home-icons/banner-01-eyebrow.svg`, `/public/images/figma/home-icons/banner-01-action.svg` |
| Banner 2 eyebrow | `143:1230` | `14px` SVG | `/public/images/figma/home-icons/banner-02-eyebrow.svg` |
| Banner 3 assurance check | `143:1283` | `20px` SVG | `/public/images/figma/home-icons/banner-03-check.svg` |
| Global care artwork | `143:842` | `100% 103.918%` at `0px -0.5px` | `/public/images/figma/home-global-care-source.png` |
| Partner logo matrix | `143:854` | Complete Figma group `3546 x 472px`, with 24px loop spacing; no baked-in fade | `/public/images/figma/partners-track.webp` |
| Partner logo mobile viewport | `143:854` | Same group crop, `1440 x 472px`; no baked-in fade | `/public/images/figma/partners-mobile-track.webp` |
| Patient story image | `143:218` | Figma image, `154.11% 100%` at `-127.992px 0px` | `/public/images/figma/patient-story.png` |
| Shanghai hospital image | `143:681` | Figma image, `126.6% 100%` at `-70.681px 0.172px` | `/public/images/figma/hospital-shanghai-design.png` |
| Beijing hospital image | `143:688` | Figma image, `133.4% 100%` at `-80.805px 0px` | `/public/images/figma/hospital-beijing-design.png` |
| Guangzhou hospital image | `143:695` | Figma image, `168.881% 126.408%` at `-84.373px -0.369px` | `/public/images/figma/hospital-guangzhou-design.jpg` |
| Huaxi hospital image | `143:702` | Figma image, `224.452% 166.86%` at `-178.054px 0px` | `/public/images/figma/hospital-huaxi-design.png` |
| Team portraits | `143:423`, `143:430`, `143:437`, `143:444` | Source crop values in `HomeView.vue` | `/public/images/figma/team-medical-steward.png`, `/public/images/figma/team-interpreter.png`, `/public/images/figma/team-advisor.png`, `/public/images/figma/team-coordinator.png` |
| Expert portraits | `143:729`, `143:754`, `143:779`, `143:804` | Source crop/flip values in `HomeView.vue` | `/public/images/figma/expert-wu-yilong-source.png`, `/public/images/figma/expert-shao-zhimin-source.png`, `/public/images/figma/expert-zhang-junting-source.png`, `/public/images/figma/expert-li-jin-source.png` |

## Prototype And Motion

| Interaction | Figma/Octagos Reference | Trigger | Timing/Easing | Mobile Fallback |
| --- | --- | --- | --- | --- |
| Hero carousel | Figma source frames above | arrows, dots, timed advance; hover pauses | `7000ms`, `0.55s` opacity/scale settle | same arrows/dots; balanced heading wrap; readable background wash; no autoplay for reduced motion |
| China advantages story | Octagos left-pinned/right-scrolling language | page scroll | sticky rail remains within `143:128` section; cards reveal `0.62s` | natural card list |
| Partner marquee | Octagos continuous horizontal movement | centered source matrix, continuous loop, hover pause | `55s` linear loop across four `1440px` copies; the source matrix stays centered on the viewport and the track pauses on hover | same centered track at `100vw` on mobile; disabled for reduced motion |
| Section reveal | Octagos restrained section transitions | viewport entry | opacity + `translateY(22px)` + blur, `0.62s` cubic-bezier; no layout drift | static visible content when motion is reduced |

## Verification

- Figma reference screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/docs/figma-verification/home/2026-09-28/figma-1440.png`
- Local desktop screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/docs/figma-verification/home/2026-09-28/local-1440.png`; full-page `1440 x 8806px`, every section height equals the Figma source.
- Local mobile screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/docs/figma-verification/home/2026-09-28/local-390.png`; `390px`, no horizontal overflow or broken image. There is no independent Figma mobile frame.
- Hero state evidence: `docs/figma-verification/home/2026-09-29/figma-banner-{1,2,3}.png`, `local-banner-{1,2,3,4}-{1440,390}.png`, `state-qa.json`. Independent Banner references omit the shared Header and consultation assistant; those are intentionally visible on the complete page.
- Interaction evidence: `scripts/home-interaction-qa.cjs` passed routes, consultation open/Escape close, expert tab data states and fallback, 7-second autoplay, reduced-motion no-autoplay, and mobile overflow. `scripts/home-state-qa.cjs` passed all four slide states at 1440/390.
- Chart evidence: `scripts/home-chart-qa.cjs` passed nonblank ECharts canvas and overflow at 1440/768/390/320 with both motion settings.
- Verification run: `2026-09-29`
- Remaining differences: none

## Latest Audit

### Continuous China-care process (2026-10-01)

- Figma source frame: `来华就医流程`, node `143:3691`.
- The authored process is implemented as one continuous right-hand content stack with one sticky left rail. The existing homepage advantage frame `143:128` is the source baseline for `01 认知`; the current authored process source frames are `143:3692` (`02 评估`), `143:3954` (`03 信任`), and `143:3722` (`04 行动`). The parent flow frame is `143:3691`.
- Desktop source geometry copied from Dev Mode: the parent content width is `1216px`; the rail group `143:3723` is `220 x 650px` at `left:132px` (the rail's 1440px-frame x coordinate); the right content column `143:3707`/`143:3730` is `802px` wide at `right:112px`, placing it at `x=526px` in the `1440px` frame. The stage backgrounds use `#F5F6F7` across the full viewport.
- The rail's vertical dashed child is `143:3726`/`143:3727`, `245 x 8px`, rotated `90deg` (one direction is mirrored), with `4px` dashed border and the source gradient; the active number child `143:3728` is a `1:1` circle with `20px` solid `rgba(30,58,95,.10)` border, `#1E3A5F` fill, and `62px` source radius. The Vue rail preserves the `120px` content diameter plus `20px` border (`160px` rendered outer diameter), including the source stroke's `20px` outward extension (`margin-left:-20px`), and positions the rail group at `x=132px` while keeping the content column at `x=526px`.
- Stage baselines: `01` uses `1440 x 1208px`, `96px` vertical padding, a `389 x 280px` two-column card grid with `24px` gaps; `02` uses the authored `754px` frame with `80px` vertical padding; `03` uses the authored `1148px` frame with `96px` vertical padding; `04` uses the authored disease-card frame with `300px` cards, `24px` padding/radius, `32px` icons, `24px` titles, and `16px / 24px` body text.
- The four process stages are joined directly with no inter-stage margin, so the `#F5F6F7` source background remains continuous. The left rail uses the source repeating dashed pattern with a vertical mask/gradient that fades at both ends; the mobile rail uses the same treatment at its compact scale.
- Stage state is derived from the right stack's top edge crossing the desktop reading pivot. The rail number and label therefore remain fixed while scrolling, changing in order `01 认知` -> `02 评估` -> `03 信任` -> `04 行动`. On mobile the rail is released into a compact top status bar and the stack becomes a normal readable list.
- `02` buttons use the exported Figma icon assets and the authored gradient/outline treatment. The secondary `生成可行性报告` link contains only the document icon and text in the source hierarchy (no arrow). `03` FAQ rows remain independently expandable with the first row open in the source resting state. `04` uses the six exported Figma disease icons from `docs/figma-source/diseases/dev-styles-2026-09-29.css`.
- Evidence: `docs/figma-verification/home/2026-10-01-process/desktop-full.png`, `desktop-stage-{1,2,3,4}.png`, `mobile-stage-{1,2,3,4}.png`, `mobile-full.png`, and `geometry.json`. `scripts/home-process-qa.cjs` checks all four scroll states, the desktop sticky top edge, rail circle/line/label coordinates, four source-frame heights, right-column placement, and mobile overflow.

- 2026-09-29: `audit-home-source.mjs` passed all 1103 main-frame nodes; three alternate Banner HTML/text-style exports and exact image/icon source IDs are recorded. `home-style-audit.cjs` found zero section text-style differences. Final full-page screenshot comparison ratio is `0.0125029178` at pixel threshold `0.15`, excluding antialiasing; this is a diagnostic rasterization measure, not a substitute for visual review. Desktop geometry is `1440 x 8806px`, matching the source exactly; mobile has no overflow or broken assets. `vue-tsc -b`, direct Vite production compilation, and `git diff --check` passed. Full-site `pnpm run build` is still blocked by missing `/tmp` verification screenshot files referenced by other page specs, not by the homepage.
- 2026-09-24: Re-read the complete Dev Mode HTML/CSS source after expanding the code panel; verified all twelve section node IDs, authored desktop heights, source assets, carousel timing, reveal motion, and mobile overflow evidence.

## 2026-10-28 desktop source refresh

- Scope: desktop only, per current user instruction; mobile source is frozen.
- Live source: `1523:31` (1440 × 754), IAB session `01a0bebd-b6f9-7fd3-bf5a-b79501589b80`, browser `3`, tab `1`, verified 2026-10-28T16:10:40Z through `scripts/figma-connect.mjs`.
- The long page and existing separate states are unchanged by the native full-file comparison. The separate first screen has 89 current nodes, all cross-checked through Layers and copied from Dev Mode before integration.
- Parameter files / full mapping / static HTML: `docs/figma-source/home/revision-2026-10-28/hero/`, date `2026-10-28`. Build lock is at its parent. New logo `2326:8518` is the selected Figma 2× crop, compressed to WebP, not a replacement logo.
- Runtime mapping: `1523:33` → `HomeHeroSection`; `1523:75` → `PatientHeader`; `1524:26` → header hover/focus submenu; `1523:119` → body-teleported fixed assistant at right 24 / bottom 24, 158 × 44. Descendants render through `HomeSourceNode`; every ID has a concrete ownership entry.
- Green design annotations: cards/FAQ initially collapsed; blue detail links appear on hover/focus only; non-action cards have no hover treatment. These instructions override the expanded example state in static frames.
- Existing API/report generation remains unchanged. Assistant dispatches the existing consultation event. Specialty menu points to the existing disease service route; categories without designed destinations remain non-navigating.
- Status: verified desktop; source locks and eight current QA groups passed; mobile deferred by user.

## 2026-11-05：专家卡片 hover 与页头 Logo

- Source comparison: `1689:4814` 中国医生、`1412:6350` 权威专家团队及共享依赖在 `寰宇云医 (53).fig` → `寰宇云医 (54).fig` 中均 unchanged；证据 `artifacts/doctor-brand-20261105/final/source-53-54.json`。
- 首页四张专家卡按 Figma resting/hover 层级实现：常态摘要 y232，hover/focus 摘要 y200，真实“了解更多”入口使用 `1412:6447` SVG，固定在卡片 x24/y272；整卡保留原专家详情点击，移除阴影。
- Verification screenshots: `artifacts/doctor-brand-20261105/final/home-experts-rest.png`、`home-experts-hover.png`；1440桌面无横向溢出、无页面错误，中文/英文入口文案已检查。移动版式按用户要求冻结，仅回归。

### 2026-11-01 最终性能回归

- 当前静态源参数、节点层级、图片及文案不变。生产版`20261101024500`重跑首页9组回归与13路由首屏/页脚对照；首页专项Figma门禁通过，整体加载改动的对照最高nMAE 0.0092%。
- 桌面公共页首次关键脚本/样式下载失败可受控恢复一次，用户已开始操作/页面已显示后不自动刷新；报告、后台和移动端排除。9种真实网络故障注入场景通过。证据：`artifacts/home-loading-order/recovery/qa.json`。
- 最终慢网3次中位数：LCP 2896ms，图文等待0ms，CLS 0；仅受控测试，不等同公网各地区结果。证据：`artifacts/home-loading-order/final-recovery-slow/qa.json`。

### 2026-11-01 后续按需加载改动回归

- 构建`20261101041000`重跑9组首页专项及9场景初始加载恢复，均通过；首页专项Figma门禁通过。当前路由预请求增加工具包按文章定位，但首页静止截图与前版差异为0，没有加载牙科详情或工具包文章。
- 本轮同条件慢网前后3次中位数LCP2920→2896ms，CLS0，视为持平，不叠加前轮性能收益。证据：`artifacts/performance-followup-2026-11-01/home-suites.json`、`final-routes/qa.json`、`slow-pages/qa.json`。


### 2026-11-01 第五轮性能回归（80000）

- 说明按项、专家按人及患者故事分组加载，完整原始源树和图片保留。固定高度桌面离屏模块跳过渲染，自适应手风琴排除；流程测量合并至动画帧，公共动效只登记新增节点。
- 首页9组专项、开发专家补充、快速跳转、图片加载继承、慢下载切换及缓存恢复通过。实际41000发布包作为核验后的基线；全13路由最高nMAE0.082003%来自医院派生图片，不是首页。
- 同条件3次中位LCP2928→2828ms；滚动脚本74.8→47.3ms。滚动布局8.0→38.9ms、初始布局98.9→81.5ms，保留离屏渲染的成本转移说明。
- 当前源复核：`artifacts/performance-exhaustive-2026-11-01/final-source-summary.json`。连接于2026-11-01T02:36:21.687Z再次验证，IAB15/tab4，Design/Layers/Properties可读。证据在同目录`final-verification.json`、`home-loading/qa.json`、`runtime/final-interleaved.json`、`slow-final/qa.json`。移动设计继续冻结。

### 2026-11-01 首页进一步优化实验

- 当前官方源导出：`/Users/hhm/Downloads/寰宇云医 (31).fig`，导出时间2026-11-01T03:36:23.606Z，SHA256 `b12a7b02b462486846e75e7a0f0552a30a2e800f1c7452fdb925891c9f98abf4`；原主页面、独立首屏/五张照片与全部详情依旧分别核对，参数与节点映射沿用已核验的锁定提取。
- 开始前主页面及详情源对照通过（`artifacts/figma-source-gate/latest-home.json`）；本轮仅对现有数据传输/运行开销实验，禁止改变设计几何、文案、图片构图和交互。
- 首个实验将重复CSS声明做无损字典编码，构建逐字段校验解码后的完整树与原树相等，使用原有压缩图片映射。保留条件：受控慢网/CPU实测收益、截图及交互无回退。结果待记录，当前不作完成声明。

- 20261101092000 首页9组专项及独立Figma门禁通过，13主分区、9补充状态、6优势+故事弹窗、15专家状态和照片5秒播放保留。图片加载专项通过真实滚动解码、深处模块跳转和弹窗滚动恢复。
- 首屏JS解码量2105400→1187210字节，gzip260620→255078字节；44%指解码量，并非网络流量。6组离屏固定高度模块逐帧创建，全部内容随后保留；原始外框高度、手机和动态高度FAQ不变。
- 1440×1000/DPR2、1.6Mbps/150ms、CPU4倍、每版3次交替：LCP3028→2944ms、FCP2864→2736ms、CLS均0，属于小幅本机受控收益。证据：本轮`home-suites.json`、`slow-staging/qa.json`、`home-loading/qa.json`、`home-gate.log`。未发布本轮改动，最终共享代码变更后仍重跑门禁。

### 2026-11-01 首页性能收敛复核

- 最新官方源导出 `/Users/hhm/Downloads/寰宇云医 (32).fig`，SHA256 `647b79b83961afbbbfb58e1d788f2ab146304da79da7a5ff0fa499d3afeabad6`；`latest-home`、`current-home-hero`、`current-home-photos` 对应源组 unchanged。
- 代码侧最终包 `20261101111000` 对线上 `20261101080000` 的受控慢网中位：LCP `3004→2668ms`、FCP `2828→2428ms`、CLS `0`；JS 解码 `2,105,400→1,017,183B`，gzip `260,620→248,731B`。完整截图、首屏恢复、9组首页专项与 320/390/430/768/1440 静态回归均通过。
- 证据：`artifacts/performance-home-dental-2026-11-01/{slow-final/qa.json,runtime-final/home-interleaved.json,home-loading-final/qa.json,home-final-gate-2.log,visual-final/qa.json}`。本轮只在本地构建验证，尚未部署公网；剩余瓶颈为源树体量和公网链路。


## 2026-11-05 scoped entry, hover and scroll fixes

- Scope: the reported interaction defects, not a new whole-page or whole-site design acceptance. Per the latest user instruction, all unfinished footer links and placeholder contact details are retained; shared and report footers are unchanged. Source Footer subtrees explicitly preserve their existing entries.
- Connection: current-session browser2/tab22 verified through the unique connector at 2026-11-05T07:57:35.089Z; Design/Layers/Properties readable. Evidence: `artifacts/entry-hover-scroll-20261105/connection-final.json`.
- Official final export: exportedAt `2026-11-05T08:03:05.948Z`, SHA256 `0c82c204361fb010701848646b65c42c6bbe51152113e81bc5d46df5e50d2442`. Reports `final-home-original.json` and `final-physicians-original.json` compare with the original implementation exports. The homepage main frame and the physician 306-node frame remain unchanged. `final-dental-original.json` compares the current dental implementation export (52): card/content/tabs unchanged, header navigation changed. `final-current.json` verifies all 16636 pc-page nodes and dependencies unchanged between (54) and final (56). Reports are in `artifacts/entry-hover-scroll-20261105/`; historical locks are untouched.
- Live navigation reread: 853x28, gap2; Home44x28 with24x16 text; services text/arrow #4B5563. Header replacement IDs map to the existing semantic public navigation component by label/route; dental and its detail routes highlight Dental only. Live `1523:59` unbound its variable, retaining the #1E3A5F over #DD6B20 fill,14 radius,52 height already rendered as resolved CSS.
- Final production build: `20261105083000`. `production-final/qa.json`:60 physician cards,4 homepage cards,5 dental tabs,6 supplied doctors,12 translated checks,12 narrow-screen regressions; no browser errors, failed assets or horizontal overflow. `production-behavior-final/qa.json`:14 route entrance checks, frame-by-frame hover,3 desktop widths x5 languages; card/name drift0, scroll style mutations0, synchronized release. No patient data submitted.
- Final screenshot comparison: `visual-final/comparison.json`; physician hover nMAE0.9010%/pixelmatch0.2798%, homepage expert hover0.3984%/0.1090%, dental card0.3636%/0.2681%, profile content0.1632%/0.0028%. Actual source DPR/fractional crop used, without stretching the card to the export's pixel width. Desktop, hover, pinned/released and English captures personally reviewed.
- Type checking, five-language catalog checks, image preparation, production build and diff checks passed. Full `audit:figma` still fails historical whole-site evidence/source locks, including old expert dialogs replaced in current Design. This scoped evidence does not mark those pages complete and no historical gate was weakened.
- Homepage expert cards use the why-China interaction: the summary moves up 32px and the CTA fades in on hover/keyboard focus. Stable translate3d compositing preserves the source glyph baselines; the card itself has no shadow or movement.

## 2026-11-05 首页流程、详情入口与图表修复（实施前参数记录）

- 用户反馈范围：02–04 编号未居中；第五张优势卡的“查看详情”贴底；医疗数据图表首次滚动出现空白。桌面修复，手机仅回归既有功能。
- 唯一连接入口重新验证于 `2026-11-05T09:58:23.174Z`，session `01a0bebd-b6f9-7fd3-bf5a-b79501589b80`，IAB browser2/tab22，Design/Layers/Properties 全部可读。证据 `artifacts/home-layout-charts-20261105/connection-start.json`。
- 本轮从当前 IAB File → Save local copy 导出 `(57).fig`，保存为 `artifacts/home-layout-charts-20261105/current.fig`，SHA256 `81af68ed54ff56e021156447e9b7826af08fc43ba9046ca8ff5d63737696c4d9`。完整源比较 `latest-home.json` 显示首页主帧、流程和六优势详情均 unchanged；四位专家旧根已移除，属于此前已接入新详情的源迁移，不能据此声明全页门禁通过。所有同名候选和新增/删除清单保留于报告，未自动接受。

| 源节点 → 运行 DOM | 精确参数与本轮处理 |
| --- | --- |
| `1412:5780/1401:26/1401:282/1401:50` → `.journey-desktop__rail > HomeSourceNode` | 均220×650；内部圆120×120，y265；说明文字x160、y301、60×48；渐变虚线保留。滚动切换整组对应源节点，沿用各自子节点字体/位置，避免用01的文字框替换所有数字。 |
| `1412:5786`、`1401:32/288/56` → 各组编号文字 | Poppins500，48/120px；01为x38/w45，02为x31/w58，03为x31/w59，04为x30/w61，y均1.5。当前浏览器长数字溢出45px框后从左边开始排，造成偏右。 |
| `1412:5799/5814/5822/5830/5839/5848` → 六优势内容块 | 首卡已包含32px入口，高120；其他内容块高88/88/88/64/88。入口复制`1412:5804`，341×32，padding-top16，文字/箭头16px。其他卡入口放在内容块实际底部（top100%），不用固定88px。hover仍整体上移32px，卡片389×280和24px内边距不变。 |
| `1412:6092 > 6103/6176` → 数据区、两`.revision-chart` | 区域1440×740；图表542×316。保留已锁定chart-spec和现有数据/绘制方式。提前取得图表模块，避免滚进区域才开始网络请求；字体等待设上限，提供加载/失败反馈与重新加载入口，组件卸载/引用替换时取消过期绘制。 |

Live Design 数字字体与Group参数证据：`live-1412-5786.txt`、`live-1412-5780.txt`。其余几何采用当前官方源逐节点unchanged的原始完整Layers/Dev Mode记录。

### 本轮最终验证

- 交付前连接：`2026-11-05T12:39:03.206Z`，当前会话 IAB browser `3` / tab `22`，经唯一入口检查 Design、Layers、Inspect/Properties 均可读。新官方导出 `/Users/hhm/Downloads/寰宇云医 (58).fig`，SHA-256 `6f8effaec77d43fd23d4fafcce47f9b7aec16a89503307ba9d8a1fb19785421d`。`final-home-original.json` 再次与原始实现导出比较：首页主帧、流程与六优势详情 unchanged，旧专家详情根已删除的历史迁移仍单独保留。`final-current.json` 比较本轮实施与交付导出：PC 页 16,636 节点及依赖 unchanged，全文件新增/删除/变更与未解析图片/blob 均为 0；没有自动接受新基线。
- 最终生产包截图：`artifacts/home-layout-charts-20261105/production/qa.json`。01–04 侧栏 nMAE `0.303%/0.272%/0.347%/0.293%`；六卡详情入口 nMAE `0.056%`；数据图表 nMAE `0.573%`，相同尺寸原图对照均低于 1%。已亲自检查侧栏、第五张卡及图表对照图。
- 桌面 `1024/1440/1920px × 五语`，四个流程切换、六卡 hover、图表绘制与无横向溢出通过；手机/平板既有布局 `320/390/430/768px` 回归通过。移动设计继续冻结。`production-loading/qa.json` 覆盖模块下载延迟、下载失败后重试、尺寸切换及离开/返回首页，图表恢复且无脚本错误。
- 类型检查与生产构建已验证。全站 `audit:figma` 仍因历史源迁移及其他页面证据时效失败，原日志保存在本轮目录；未放宽门禁，本轮不声明整页/全站 Figma 验收完成。
## 2026-11-24 首页多语轮播布局（进行中）

- 本会话 `figma-connect.mjs` 连接 IAB 2 / tab 6，2026-11-24T04:52:11Z 核验 Design、Layers、Properties；当前官方源 `(32).fig` 导出时间 2026-11-24T04:55:54Z，SHA-256 `3121c802733774a49a02a377c91cac1508644b2cc73dae1df1656390ad2e68fc`。
- 原始首页实施源到 11 月 5 日中间导出的历史比较及本轮比较 `artifacts/video-jitter-20261124/home-before-comparison.json` 构成来源链：主内容 `1412:5684`、三张轮播 `143:1190/1222/1251` 与独立首屏 `1523:31` 在后段比较均 unchanged；原始源路径现已被覆盖，注册的全量比较无法直接通过，不能作为首页全页设计验收完成的依据。
- 本次只针对多语轮播中文本过长覆盖人物图像、文字换行与轮播高度进行适配，不自动修改中文源稿或其他首页区块。
- 四种外语各四张轮播的渲染高度均为 754px，文案保留完整且未检测到中文残留；葡语桌面截图见 `artifacts/video-jitter-20261124/final-home-pt.jpg`。交付前新源 `(33).fig`（SHA-256 `48b78e1052224b13fbd61615dce822bd99317cc84894b22c958bc4416cf7f36b`）与本轮源的比较 `final-comparison.json` 无新增设计变化。全站 Figma 门禁仍因历史源锁和截图时效未通过。
## 2026-12-05 证书预览、保险入口和科室选择

- 本次只处理聊天截图所指的首页区块。当前 IAB 2 / tab 5 已验证 Design、Layers、Properties。原生导出 `(73).fig` 的 SHA-256 为 `c36f5a2cd60aee0c86f18ffce37e11ef70ebb5ea2fe87dcedaf25d3c8f5025ab`。连接、Inspect 和逐节点比较见 `artifacts/home-feedback-20261205/`。现有实施帧 `修改 / 01寰宇云医 - 首页`（`4930:2932`）中本次两个区块和依赖未出现原生差异；其他差异保留在报告。另查阅了「首页改版」同名候选 `5113:1592` 和移动帧 `5113:216`，其科室卡仍是灰色默认稿。本轮沿用现行首页参数，按聊天反馈新增交互态。
- 协会卡 `4930:3651`（596×140，底色 #F5F6F7）及入口 `4930:3661/3663`（548×16 / 98×14）保留原有图层。由 HomeView 添加覆盖式按钮调用原生照片预览弹窗。弹窗资产由已在项目内的证书 PDF 两页转出，关闭后恢复焦点和滚动位置。
- 保险卡 `4930:3712`（596×226，底色 #F5F6F7）与底部链接 `4930:3722/3724`（548×16 / 98×14）沿用 HomeSourceNode，链接文案改为「查看详情」，指向站内 `/insurance`。
- 科室网格 `4930:4257` 为 1216×576，原卡 `4930:4270/4283/4294/4304/4314/4326` 各 389.33×252，默认底色 #F5F6F7。标题及图标沿用原始源节点。HomeView 为每张卡叠加键盘可用的按钮，以 #2563EB 蓝色描边和浅蓝底给出单选反馈，复用首页 -4px 上浮与阴影。保留独立的「查看全部疾病」及「查看全部案例」入口。系统减弱动态时仍显示选中颜色。
- 交付前在 IAB 重新导出 `(74).fig`，SHA-256 为 `0af2dfbbeddc2668fac92a384ad99fdcd9e26bd66a782bb0fb808c17f0f47bd1`。`source-final.json` 对照实施源，`source-during-task.json` 对照本轮第一份导出。两个目标区块及资源均无进一步变化。
- 对照 `reference-trust.png`、`reference-departments.png` 与本轮 `desktop-*.png`、`mobile-*.png`。内置浏览器以五种宽度和五种语言检查弹窗、键盘打开与关闭、关闭后原位置和焦点、保险入口文案及科室单选。英文手机实跳 `/insurance?lang=en`，两页图均成功加载。记录见 `qa.json`、`insurance-navigation.json`。
- 类型检查、站点 i18n 审计及 Vite 生产构建通过。全站 Figma 审计仍有既有源锁与验收证据未通过，见 `audit-figma.log`。

## 2026-12-07 首页修订

- 刷新后的官方原生导出 SHA-256 `c04f54f82ed828a7bfcd807aa1105987fe9d7b2f838b6e8505eb9d26ab4f4167`。完整节点对比、独立状态与候选检查见 `artifacts/home-about-20261207/source-refreshed.json`。使用「修改」主帧 `4930:2932`。
- 主内容把患者故事 `4930:4350` 移到首屏之后。流程 `4930:2979` 高 672 px，四卡 216 px、内边距 28 px。源稿交换多个区块与卡片的白色、#F5F6F7 底色，更新用到这些颜色的对应节点。来华理由图片 `4930:3164` 使用新版 Figma 导出；可行性报告容器 `4930:3643` 外描边 12 px #2563EB / 10%。
- 信任背书 `4930:3644` 映射 HomeTrustSection。内容宽 1216 px、行列间距 24 px，白卡圆角 24 px、内边距 24 px。协会展开 596×372，白皮书 596×140，同一行从顶部对齐。新入口 `5175:7/8/9` 为 548×16，文字 14/14 px、500、#2563EB；`5175:10/11` 为 16×16 的原稿箭头，随展开切换方向。照片组 `5176:29` 宽 320 px、间隔 16 px；照片 `5176:24/27` 约 152×216，16 px 圆角及 1 px #E5EAEF 边框，原图下载的 SHA-1 分别为 `ce3a75886c071c1740b51fa135d270dc5a49d813` 与 `aa43b2af4489c20a08f704b5b9094966c2ca403e`。已核对设计资产，收起时按既有约定隐藏内容，使用层高过渡。
- 首页媒体 `4930:4224/4245`、四位专家 `4930:4754/4786/4818/4849` 的操作文字常驻。科室 `4930:4271/4284/4295/4305/4315/4327` 的 32×32 图标采用源节点矢量；卡片底色 #FFFFFF，保持点击变蓝、上浮。
- 交付原生导出 SHA-256 `3468e27fa24aa28fcc29b71a74e8dec405ea11c0a33198a9035d49d2b147c296`。`source-during-task.json` 对照实施前原生副本无进一步变化。证书原图由 Inspect 补齐，均按原生资产 SHA-1 验证，最终无未解析资源。五语、五种宽度及公网移动/桌面证据见本轮目录。全站设计门禁仍有既有证据时效问题。

## 2026-12-30 中文版对照与多语排版

首页 4930:2932，复用 4930:3610 的 596px 左列、4337 和 4714 的居中操作行、4403 的 40px 边距、4356 的 400px 照片高度。译文使用整列，卡片按行对齐。手机时间轴保留圆点和竖线，平板清除桌面列号。4930:5180 与手机首页 5599:10814、信任页 1582:2019 共用专家面诊 300 美元起的业务文案。

设计源连接、比对范围及本地截图见 [五语回归记录](site-i18n.md#2026-12-30-中文版对照与多语排版)。

### 2026-12-30 多语言布局复核

4930:3048 与 4930:4484 按行对齐卡片和详情入口，手机稿与桌面共用语言选择。 核对范围与本地证据见[五语布局记录](site-i18n.md#2026-12-30-逐页五语布局核对)。

### 2026-12-30 翻译后的卡片、费用弹窗和遮罩

修改页 4930:2932、手机 5599:9372，既有节点映射和业务入口不变。[本轮连接、导出、参数和复核记录](site-i18n.md#2026-12-30-逐页内容和交互复核)。

### 2027-01-01 报告入口文案核对

- 现行首页实施源为 artifacts/dec26/source-before.fig。连接、下载副本 53 与哈希见 report.md。对照 4930:2932、5599:9372 分别 2427、1538 个节点，均无内容、共享依赖或资产变化。全稿其他页面三处差异保留，未改基线。只撤除没有时效依据的宣传数字，原入口和尺寸保持不变。
- 交付前复核副本 54，连接证据与导出摘要见 report.md 本日记录。17:19:04 UTC 核对现行首页实施源，两个首页候选依然无变化。工作区记录 `tmp/verify-0101/home-post.json`。没有重设全站审核基线。

- 交付时使用 report.md 所记同会话 IAB 原标签的副本 57，对照 `artifacts/dec26/source-before.fig`。首页 `4930:2932`、`5599:9372` 及共享依赖均未变化。文件中的三处内容变化只归属 `5587:6367`，为“为什么选择中国”页面。保留原实施基线。记录见工作区 `tmp/accept-0101/home-finish.json`。

- 2027-01-01 再用 `report.md` 所记原设计标签的副本 59 核对报告入口。相对首页实施副本，`4930:2932`、`5599:9372` 及共享依赖未变化。三处无关正文变更及 23 项元数据差异保持原审核结果，没有重设基线。见工作区 `tmp/accept-0101/home-finish-fresh59.json`。

### 免费报告入口文字核对（2027-01-01）

沿用内置设计页的原始副本 60，与首页实施源逐节点比较。桌面与移动首页及入口的共享依赖均未变化。保留设计尺寸、排版与入口指向，依据免费报告实际提供的服务更新中英文内容。左侧编号为桌面节点，右侧为移动节点。尺寸和字号单位均为 px。

| 文案 | 桌面节点与尺寸 | 移动节点与尺寸 |
| --- | --- | --- |
| 首屏入口 | 4930:3008 · 134×24 · 14 | 5599:9489 · 116×18 · 12 |
| 标题 | 4930:3615 · 328×108 · 36 | 5599:10072 · 343×30 · 20 |
| 提交内容 | 4930:3617 · 368×24 · 16 | 5599:10073 · 276×18 · 12 |
| 费用 | 4930:3623 · 221×24 · 14 | 5599:10078 · 192×12 · 12 |
| 医院 | 4930:3628 · 249×24 · 14 | 5599:10082 · 217×12 · 12 |

### 交付复查 2027-01-01

同会话 IAB 2 的标签 1 在 05:32:03 UTC 经项目脚本确认 Design、Layers、Properties 可读。05:35:41 UTC 导出的官方副本 62（SHA-256 为 `661f26eafe03834b129e83c6d2147726d3ab926dde132f856ae44da338902af8`）已重新对照实施基线。扫描全稿 68,167 个节点、同名候选、隐藏状态和共享依赖，本轮 28,100 个节点数据与实施前一致，图像和向量依赖无缺失。已验证 中英文入口点击 10 次，均进入同语言报告页。详细对照在 `tmp/accept-0101/entry-design/post/`。
