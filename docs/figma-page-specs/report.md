# 海外就医可行性评估报告

## 2026-12-08 免费报告结果稿

- IAB 2 / Figma tab 17 已读取 Design、Layers 与 Inspect。当前源为「修改 / 免费报告」`5249:54`，1440×9582.90625。实施源 SHA-256 为 `e0694c7e95d79813cae0efe4a2642b2a52a9c432fde2a52f52759efc013f79f1`，交付前正式导出为 `30e2c8270bf2f1cddd417a68c975ccdb50d4334cb20d83f29ea6a3d77120ef83`。比较覆盖 1,022 个节点和同名候选，结构、属性和已解析依赖一致。录入 `2:1905` 及旧结果 `45:8457`、`47:12118` 的比较通过。源比较、节点参数和代码映射位于 `artifacts/report-home-20261208/report-before-implementation.json`、`report-before-delivery.json`、`report-native-properties.json` 和 `report-node-mapping.json`。
- 结果主体 `5249:100` 使用 #F8FAFC、1120px 居中内容、24px 纵向间隔。顶部摘要 `5249:151` 使用 32px 内边距、20px 间隔、24px 圆角、白至 #FDF9F7 渐变；其余面板使用白、#E6ECF2 / #FFEDD5 边线、24px 圆角和 32px 内边距。字号层级为 24、20、16、14、12px。两列费用卡间隔 16px，三列医院卡间隔 13.5px，套餐卡间隔 24px。
- 结果状态由 `FreeReportResult.vue` 负责。顶部与摘要对应 101、151；费用为 195、200、245、396，治疗为 485、490、538，审核和就诊准备为 574、578、591、623，升级及服务为 664、669、729、763、942，家属和声明为 964、983。设计稿中的肺癌案例、示范医院、评分、价格和审核者由实际报告内容、已有服务档位及真实审核状态接替，数据不足时展示相应状态。
- `5249:942` 的 1120×332 合成填充从该图层下载，使用 `public/images/figma/free-report-2026-12-08/mdt-5249-942.webp`。图稿含不可下载的隐藏填充和示例专家头像，后者只出现在样例，未用来标记真实审核人。宽度随设备变化，文案和数据行自然增高。FAQ 及医院项采用默认收起的独立手风琴组。
- `generatedAt`、`plan.timeline` 和 `plan.preparation` 由新版结果提供，旧报告通过既有 `date`、`layoutSections` 等字段兼容。预算三类分项按区间加总，缺项标为待核实并保留已知小计。暂缺同口径数据的雷达图、节省率、预后数据和专家审核信息以说明状态呈现。服务价格及权益取现行配置。五语公共文案走 i18n，表单提交保留实际语种，已有报告正文保留生成时的文案。
- 在 IAB 比对 `free-report-figma-full.png` 和 `free-report-final-zh-1440.png`、`free-report-final-pt-390.png`。五语在 1440、390、320px 均检查 20 个板块、默认折叠和页面横向溢出。另覆盖 FAQ 切换、医院及来源展开、返回、旧报告、未生成提示、升级编号和专业报告示例。PDF 按钮复用浏览器打印，IAB 未验证另存文件。牙科和非牙科模拟与实配模型的合成牙科病例均通过，实配模型返回三项时间线、四项准备资料，耗时约 30 秒。上述文件与布局结果均位于 `artifacts/report-home-20261208/`。
- 全站 Figma 审计仍报告历史页面证据过期及来源锁差异。新版三条原始图片填充哈希无法从官方副本独立复核，其中可见的 MDT 区采用上述官方图层导出，示例审核者头像仅供设计比对。基于目前可用数据核对布局，报告长度按实际分项、内容和展开状态变化。

- Route: `/report`
- Figma frames: `免费报告-输入信息`, `免费报告`, `免费报告-展开`, `付费报告`
- Node IDs: `2:1905`, `45:8457`, `47:12118`, `43:6175`
- Source baseline HTML: `docs/figma-source/report/input.clipboard.html`
- Additional state HTML: `docs/figma-source/report/free-report.clipboard.html`, `docs/figma-source/report/free-expanded.clipboard.html`, `docs/figma-source/report/paid-report.clipboard.html`
- Source baseline CSS: `docs/figma-source/report/report.parameters.css`
- Source asset manifest: `docs/figma-source/report/asset-manifest.json`
- Complete source inventories: `docs/figma-source/report/*.tree.json`, `*.layers.csv`, `*.texts.csv`, `*.assets.json`
- Source extraction run: 2026-09-24, Dev Mode through `browser-client` and the `iab` Figma design tab
- Desktop frames: `1440 x 2925`, `1440 x 8351.584`, `1440 x 4488.563`, `1440 x 2426`
- Mobile frame: no separate authored frame; responsive implementation verified at a real `390px` CSS viewport
- Status: implementation — 2026-12-08 新版已在本地接入并通过布局及生成回归，原始填充完整性和全站 Figma 审计仍有待验证项。

## Layer Mapping

The four ordered, recursive source inventories contain 3,076 Figma nodes. The locked HTML, tree, layer, text, and asset files preserve every source node, parent ID, sibling order, visibility, transform, size, Auto Layout property, text value, paint, stroke, radius, effect, constraint, and export setting. The table below records the implemented state roots and layout-bearing branches. Composite vector assets are mapped from their complete parent Frame and rendered from project-owned static SVGs.

| Figma Node ID | Figma layer name/type | Parent Node ID | Vue component/element | Dev Mode values copied | Asset/state notes |
| --- | --- | --- | --- | --- | --- |
| `2:1905` | 免费报告-输入信息 / Frame | root | `.collection-page` | `1440 x 2925`, vertical frame, white fill | Input state root |
| `2:1915` | Container / Frame | `2:1911` | `.collection-shell` | `896 x 2860`, padding `32px 16px`, gap `32px` | Main input column |
| `2:1918` | Container / Frame | `2:1915` | `.report-form-intro` | `864 x 122`, vertical gap `8px`, center aligned | Input heading |
| `2:1957` | Overlay+Border+OverlayBlur / Frame | `2:1915` | `.report-form-card` | `864 x 1712`, padding `32px`, gap `24px`, radius `16px` | Full report form |
| `2:2152` | Overlay+Border / Frame | `2:1915` | `.report-preview-card` | `864 x 898`, padding `32px`, gap `24px`, radius `16px` | Preview list |
| `45:8457` | 免费报告 / Frame | root | `.free-report-page` | `1440 x 8351.584`, vertical frame, `#F8FAFC` | Generated free report root |
| `45:8505` | toolbar / Frame | `45:8504` | `.report-toolbar` | `1120 x 66`, horizontal layout, center aligned | Back/download actions |
| `45:8530` | report metadata / Frame | `45:8504` | `.report-meta-card` | `1120 x 68`, padding `24px 32px`, radius `16px` | ID and generated time |
| `45:8560` | cost overview / Frame | `45:8504` | `.report-cost-card` | `1120 x 649`, padding `32px`, gap `20px`, radius `16px` | Cost chart and details |
| `45:8632` | hospital matching / Frame | `45:8504` | `.report-hospital-card` | `1120 x 538`, padding `32px`, gap `16px`, radius `16px` | Hospital state cards |
| `46:10809` | insurance section / Frame | `45:8504` | `.report-insurance-card` | `1120 x 398`, padding `33px`, gap `24px`, radius `16px` | Insurance selector/result |
| `47:12118` | 免费报告-展开 / Frame | root | `.free-report-page` with expanded state | `1440 x 4488.563`, vertical frame, `#F8FAFC` | Authored expanded state root |
| `47:12220` | expanded cost / Frame | `47:12165` | `.report-cost-card.is-expanded` | `1120 x 1341`, padding `32px`, gap `20px`, radius `16px` | Expanded cost detail |
| `47:12478` | expanded comparison / Frame | `47:12165` | `.report-country-comparison` | `1120 x 2323`, padding `32px`, gap `20px`, radius `16px` | Full comparison branch |
| `43:6175` | 付费报告 / Frame | root | `.pro-report-page` | `1440 x 2426`, vertical frame, `#0F172B` | Professional demo root |
| `43:6177` | main content / Frame | `43:6175` | `.pro-report-shell` | `992 x 2008`, padding-block `24px`, gap `40px`, centered | Main professional column |
| `43:6178` | heading / Frame | `43:6177` | `.pro-report-header` | `992 x 190`, vertical gap `10px` | Breadcrumb, badge, title, patient label |
| `43:6190` | metadata / Frame | `43:6189` | `.pro-report-meta-grid` | `992 x 68.5`, padding `16px`, radius `14px` | Four metadata values |
| `43:6204` | tabs / Frame | `43:6189` | `.pro-report-tabs` | `992 x 44`, horizontal gap `8px`, bottom padding `4px` | 13 authored tabs |
| `43:6297` | pathology / Frame | `43:6189` | `.pro-pathology-panel` | `992 x 573.5`, padding `32px`, gap `20px`, radius `14px` | Pathology and indicator cards |
| `43:6335` | packages / Frame | `43:6177` | `.pro-package-section` | `992 x 847.5`, vertical gap `32.25px` | Package heading, cards and CTA |
| `45:10663` | package cards / Frame | `43:6335` | `.pro-package-grid` | `992 x 506`, padding-block `16px`, gap `24px` | Two `336px` package cards |
| `43:6475` | upgrade CTA / Frame | `43:6335` | `.pro-upgrade-cta` | `992 x 224.5`, padding `32px`, gap `16px`, radius `14px` | Contact and email actions |
| `43:6504` | 返回重新上传 / Text | `43:6177` | `.pro-report-back` | `191 x 20`, Helvetica `14/20`, `#64748B` | Restores input state |
| `43:6688` | Footer / Frame | `43:6175` | `.pro-report-footer` | `1440 x 353`, horizontal padding `80px`; top `2073px` | Authored orange gradient footer |

## Sections

| Section | Node ID | Width | Height | Container/Grid | Notes |
| --- | --- | ---: | ---: | --- | --- |
| Input frame | `2:1905` | 1440 | 2925 | centered `896px` column | Intro, form, preview |
| Free report toolbar | `45:8505` | 1120 | 66 | horizontal actions | Top `24px` |
| Free report metadata | `45:8530` | 1120 | 68 | source vertical frame | Top `114px` |
| Free report cost | `45:8560` | 1120 | 649 | 32px inset | Top `206px` |
| Free report hospitals | `45:8632` | 1120 | 538 | 32px inset | Top `879px` |
| Free report insurance | `46:10809` | 1120 | 398 | 33px inset | Top `1441px` |
| Expanded cost | `47:12220` | 1120 | 1341 | 32px inset | Authored expanded state |
| Expanded comparison | `47:12478` | 1120 | 2323 | 32px inset | Top `1571px` |
| Paid main | `43:6177` | 992 | 2008 | centered column | Top `65px` |
| Paid footer | `43:6688` | 1440 | 353 | four columns | Top `2073px`; page ends at `2426px` |

## Typography

| Element | Node ID | Font | Size/Line Height | Weight | Color |
| --- | --- | --- | --- | ---: | --- |
| Professional title | `43:6187` | Helvetica | `30px / 36px` | 700 | `#FFFFFF` |
| Demo badge | `43:6186` | Helvetica | `12px / 16px` | 400 | `#5EEAD4` |
| Professional metadata | `43:6191`-`43:6203` | Helvetica | `12px / 16px` | 400 / 500 | `#94A3B8` / `#CBD5E1` |
| Tab labels | `43:6213`, `43:6217`, `43:6225`, `43:6230`, `43:6236`, `43:6242`, `43:6249`, `43:6256`, `43:6264`, `43:6269`, `43:6275`, `43:6283`, `43:6290` | Helvetica | `12px / 16px` | 600 | source teal/slate states |
| Package heading | `43:6337` | Helvetica | `20px / 28px` | 700 | `#FFFFFF` |
| Package price | `43:6365`, `43:6419` | Helvetica | `32px / 36px` | 700 | `#FFFFFF` |
| Upgrade title | `43:6483` | Helvetica | `18px / 28px` | 700 | `#FFFFFF` |
| Back action | `43:6504` | Helvetica | `14px / 20px` | 400 | `#64748B` |

## Components And Spacing

| Element | Node ID | W x H | Padding/Gap | Radius/Border/Effect |
| --- | --- | --- | --- | --- |
| Input form surface | `2:1957` | `864 x 1712` | `32px`; `24px` gap | `16px`, white overlay/border/blur |
| Input preview surface | `2:2152` | `864 x 898` | `32px`; `24px` gap | `16px`, white border |
| Free cost surface | `45:8560` | `1120 x 649` | `32px`; `20px` gap | `16px`, source gradient |
| Free hospital surface | `45:8632` | `1120 x 538` | `32px`; `16px` gap | `16px`, white |
| Paid pathology surface | `43:6297` | `992 x 573.5` | `32px`; `20px` gap | `14px`, translucent slate fill |
| Package card row | `45:10663` | `992 x 506` | `16px` vertical; `24px` gap | two centered `336px` cards |
| Upgrade CTA | `43:6475` | `992 x 224.5` | `32px`; `16px` gap | `14px`, teal gradient/border |

## Assets

The report states have no photographic image fill. Composite icons are mapped by their parent Frame node; vector descendants are recorded as children in the asset manifest and are not misidentified as separate icons.

| Asset | Node ID | Export/Fit | Project Path |
| --- | --- | --- | --- |
| Input preview sparkles | `2:1925` (`2:1926`-`2:1929` vector descendants) | exact SVG, `16 x 16` | `public/images/figma/report/input-preview-sparkles.svg` |
| Professional demo document | `43:6180` (`43:6181`-`43:6185` vector descendants) | exact SVG, `24 x 24` | `public/images/figma/report/pro-demo-file.svg` |
| Pathology tab microscope | `43:6206` (`43:6207`-`43:6212` vector descendants) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-pathology.svg` |
| Assessment tab activity | `43:6215` (`43:6216`) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-assessment.svg` |
| Treatment tab stethoscope | `43:6219` (`43:6220`-`43:6224`) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-treatment.svg` |
| Cost tab dollar | `43:6227` (`43:6228`-`43:6229`) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-cost.svg` |
| Technology tab atom | `43:6232` (`43:6233`-`43:6235`) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-technology.svg` |
| Countries tab globe | `43:6238` (`43:6239`-`43:6241`) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-countries.svg` |
| Journey tab calendar | `43:6244` (`43:6245`-`43:6248`) | Dev Mode vector reconstruction, `14 x 14` | `public/images/figma/report/pro-tab-journey.svg` |
| Cases tab users | `43:6251` (`43:6252`-`43:6255`) | Dev Mode vector reconstruction, `14 x 14` | `public/images/figma/report/pro-tab-cases.svg` |
| Experts tab stethoscope | `43:6258` (`43:6259`-`43:6263`) | Dev Mode vector reconstruction, `14 x 14` | `public/images/figma/report/pro-tab-experts.svg` |
| Service tab headset | `43:6266` (`43:6267`-`43:6268`) | Dev Mode vector reconstruction, `14 x 14` | `public/images/figma/report/pro-tab-service.svg` |
| Risk tab triangle alert | `43:6271` (`43:6272`-`43:6274`) | Dev Mode vector reconstruction, `14 x 14` | `public/images/figma/report/pro-tab-risk.svg` |
| Hospitals tab building | `43:6277` (`43:6278`-`43:6282`) | exact SVG, `14 x 14` | `public/images/figma/report/pro-tab-hospitals.svg` |
| Process tab footprints | `43:6285` (`43:6286`-`43:6289`) | Dev Mode vector reconstruction, `14 x 14` | `public/images/figma/report/pro-tab-process.svg` |
| Professional section chevron | `43:6292` (`43:6293`) | exact SVG, `24 x 24` | `public/images/figma/report/pro-section-chevron.svg` |
| Pathology heading microscope | `43:6299` (`43:6300`-`43:6305`) | exact SVG, `24 x 24` | `public/images/figma/report/pro-pathology-heading.svg` |

Direct exports are byte-preserved. Figma returned `Failed to export` for six parent Frames; their ordered vector geometry, transforms, stroke values and Dev Mode thumbnails are locked in `paid-report.tree.json` and `tab-icon-node-map.json`. The application does not render Lucide components for any professional-report tab.

## Prototype And Motion

| Interaction | Figma/Octagos Reference | Trigger | Timing/Easing | Mobile Fallback |
| --- | --- | --- | --- | --- |
| Form validation | Existing report API and authored field states | blur/submit | immediate field feedback; no layout shift | same 48px+ controls |
| Report generation | Existing medical-report workflow | valid submit or route query | loading state then generated report | single-column report |
| Hospital details | Authored free-report state | card action | in-place state expansion | stacked cards |
| Free expanded state | node `47:12118` | details activation | content reveal without changing settled geometry | vertical flow |
| Professional demo | node `43:6175` | demo action | state replacement; exact paid resting frame | responsive dark report |
| Back action | node `43:6504` | click/keyboard | returns to collection state | same action |
| Section reveal/hover | Octagos restrained response | viewport/pointer | shared eased opacity/transform; no resting-layout drift | simplified; disabled for reduced motion |
| Reduced motion | accessibility contract | `prefers-reduced-motion: reduce` | transforms and animated scrolling disabled | complete static content |

## Verification

### Mobile correction (2026-10-10)

- Keep the authored desktop form and report states; up to 900px inputs/selects/textarea use 16px text to avoid iOS focus zoom. Professional report headers/body retain 20px side gutters; metadata wraps in natural-height rows, pathology cards grow with their content, packages use fluid columns and upgrade actions wrap. No report-generation behavior or API contract changes.
- Phone/tablet form and authored report states are checked by `scripts/mobile-responsive-qa.cjs`; screenshots and measured results are stored in ignored `artifacts/mobile-responsive-2026-10-10/`.

- Figma reference screenshots: `/Users/hhm/Desktop/1024Clients/huanyu/Studio-huanyu-Client/artifacts/figma-report/input-reference.png`, `free-report-reference.png`, `free-expanded-reference.png`, `paid-report-reference-canvas.png`
- Local desktop screenshot: `/Users/hhm/Desktop/1024Clients/huanyu/Studio-huanyu-Client/artifacts/report/input-desktop-1440.png`
- Additional desktop states: `free-desktop-1440.png`, `free-expanded-desktop-1440.png`, `paid-desktop-1440.png`
- Local mobile screenshot: `/Users/hhm/Desktop/1024Clients/huanyu/Studio-huanyu-Client/artifacts/report/input-mobile-390.png`
- Post-interaction-fix mobile evidence: `/Users/hhm/Desktop/1024Clients/huanyu/Studio-huanyu-Client/artifacts/interaction-audit/report-mobile-517.jpg`
- Additional mobile states: `free-mobile-390.png`, `free-expanded-mobile-390.png`, `paid-mobile-390.png`
- Professional Tab asset regression: `/Users/hhm/Desktop/1024Clients/huanyu/Studio-huanyu-Client/artifacts/report-fixes/pro-tabs-desktop-1440.png`, `/Users/hhm/Desktop/1024Clients/huanyu/Studio-huanyu-Client/artifacts/report-fixes/pro-tabs-mobile-390.png`
- Desktop geometry: professional state rendered `1440 x 2425px` against the `1440 x 2426px` Figma frame; pathology, package row, CTA, back action, and footer start are within `0-2px` source raster rounding.
- Mobile geometry: all four states use a true `390px` CSS viewport; `scrollWidth === clientWidth`; no horizontal overflow.
- Interaction evidence: real API/report query path, professional demo open/close, professional-demo consultation entry, back-to-upload, form controls, and generated states exercised; page error list was empty.
- Verification run: 2026-09-24
- Figma reference: all four authored states reviewed against their corresponding source frame; no screenshot was used as a parameter source.
- Local desktop screenshot: final state captures generated after the last CSS change.
- Remaining differences: none

## 2026-12-01 手机布局复测

- 使用本地模拟的报告响应，检查录入页、生成结果与专业版示例的 13 个标签。五语 390px 及宽度专项记录见 `artifacts/mobile-audit-20261201/report-i18n/states.json`、`artifacts/mobile-audit-20261201/report/results.json`。

### 2026-12-15 费用对比功能修复（实时设计核验待完成）

连接停在 tab-discovery。当前 IAB 无源标签，open_in_codex 不提供隐藏打开选项。未打开可见页。用已有导出 (87) 做辅助比对，不能替代本次实时导出。artifacts/figma-source-gate/report-cost-check.json 对报告 5249:54 记录了页脚 5249:1012 及新增 5394:1603、5394:1604 的变化，不更新原锁。比较区域和所引依赖没有发生变化。

复用原 report-native-properties.json、report-node-mapping.json 的 5249:245、250、341–384。344 为 1054×521，345 为 574×491，346 网格居中，349–352 正方形边长 316/238/160/82 旋转 45 度，边线 #e5eaef。353–367 使用 2px 线、8px 点，曲线 #2563eb/#dd6b20/#f4a261，368–371 轴字 14px #6b7280，372–381 图例可切换。沿用表格和折叠块。临床数据不足时仅显示各字段的信息覆盖情况，不从文字推算疗效或国家排名。未做页面改版。

### 2026-12-15 免费评估结果模板更新

甲方《来华就医可行性评估报告_阿宁（新））》取代上文免费结果页的旧章节和四轴信息覆盖图。表单和付费专业报告不在本次变更范围。FreeReportResult.vue 按 PDF 内容顺序排版，ReportCoverage.vue 改为五轴方案比较，未知数据保留缺口。打印随内容长度分页。医疗费用按明细加总，生活费单列，禁止将样稿价格、评分或患者预后当默认值。旧报告由 src/utils/aning.ts 适配，不覆盖存档。隐藏页用两份脱敏测试结果验证 320 / 390 / 1440 像素宽度、图例开关、FAQ 展开。未验收打印分页。

### 阿宁 PDF 结果页再校对

沿用 12 月 15 日确定的唯一结果稿。27 页，594.96 × 841.92 pt，SHA-256 31d5b4b26ec2ddf41d38152e99060c962c09086a6fe8e39fc4cbc4811bdc76d4。原表单 Figma 检查停在 tab-discovery，不以旧结果帧代替当前 PDF。

- P1–2 → FreeReportResult .cover / .intro / .metrics。页眉文字白色 9.75、18、11.25、9.375 pt，评分 45 pt #d5660a，正文 11.625 pt #1f2b39，指标 9.375 / 14.25 pt。色条按原稿装饰，不表示医疗概率。
- P3–5 → #budget。章节 16.5 pt #0f3d6e，图标 13.5 pt，方案金额 20.25 pt，说明 10.125 pt，轮廓 #e9eef4，强调 #f07c1a。费用图仅基于完整基准明细。
- P6–11 → 国家表、等待条、ReportCoverage 五维图及对照表。缺少证据的疗效维度断开。
- P12–17 → .hospital、.roles、.doctor。首家橙色，岗位说明 9.75 pt，理由 10.875 pt。按真实候选数量渲染。
- P18–21 → .timeline、#materials、.cover。P22–27 → 比较表、服务包、问答、家属、页脚。打印按实际正文流动，不复刻空页。原稿为 Type3 字形，替代字体和 SVG 图标按语义重建。

本地验证证据位于工作区 tmp/aning-review。按 320/390/430/768/1440 检查模拟鼻咽癌及单院牙科结果，十章节渲染，无页面水平溢出，FAQ 可切换。result.pdf 和 dental-result.pdf 分别为 18 和 12 页，按内容分页，无空白页。heads.png 为两份模拟数据首页。复核原始 PDF 文件 SHA-256 一致。全站 audit:figma 仍有历史证据问题，未通过。未以模拟数据验证临床内容、真实模型和上线状态。

### 免费报告 PDF 下载与逐页验收

甲方确认继续以同一份 27 页 PDF 为依据，未提供原始 JSON。上文 18 页与 12 页为旧浏览器打印结果。本次免费报告下载统一经过 `src/reportPdf/report.ts` 绑定字段和 `compose.mjs` 排版，各科室共用，未调用浏览器打印。网页仍为响应式阅读视图。表单和专业版不在本次校对范围。

- `scripts/compile-report-master.py` 锁定上述 SHA-256，读取原稿字号、字形、字距、基线和颜色。删除文字、注释、链接、可变图表以及文档标识。输出 `stationery.pdf` 的静态框线、卡片、图形和字体资源，以及 `typography.json` 的样式与字宽。提取的分行校样文字放在站点外。没有将页面栅格化或切片用作正文。补充字库取自 @fontsource/noto-sans-sc 5.3.2 的简体 400 WOFF，FontTools 解压为 TTF，非等宽字由 hmtx 生成 widths.json，附 OFL。字库未覆盖的生僻字符仍可能导致下载失败。
- `flow.mjs` 按列宽、金额、单词和标点排版，超长文字转续页。机构不足时裁去未用区域。图表根据数据生成，未知维度不补分。FAQ 首项展开，其余答案使用可点击的三角形 PDF 批注，需阅读器支持。浅色文字以原生透明组绘制。
- 实测在本地生产构建用测试接口返回报告，页面操作下载。重建字段先校验结构，另对相同数据执行服务端 `reconcile` 后下载比对。核对币种、常规费用合计、疗效资料缺口。不代表完整线上模型生成、医学审核或真实报价。原稿的疗效、承诺、金额仅用于离线测试。其他测试在 320、390、430、768、1440 px 检查网页横向溢出、FAQ 和下载，不据此判定网页与纸面像素相同。
- 复核证据在工作区 `deliverables/reports/report-review/index.html`。PyMuPDF 按 144 DPI 以 RGB 渲染双方，整页任一通道不同即计入，严格小于 1% 才通过。逐页 CSV、差异图和原始文件一并保留。不忽略文字或变动区域，不平移、缩放或调容差。校样直接输入分行及图表尺寸，只用于定位字体和基线问题，不替代下载验收。

从客户端仓库复核现有下载件（Python 需 PyMuPDF、Pillow、fonttools）。比对脚本在任何一页失败时返回 1。

```sh
D=../deliverables/reports/report-review
python3 scripts/check-report-content.py "$D/blank.pdf" "$D/npc.pdf" "$D/variant.pdf"
python3 scripts/audit-report-pixels.py "$D/source.pdf" "$D/recovered.pdf" "$D/recovered-diff"
python3 scripts/audit-report-pixels.py "$D/source.pdf" "$D/checked.pdf" "$D/checked-diff"
```

本轮未通过。后端校验后 24/27，P4 为 4.478233%，P7 为 1.247979%，P10 为 11.557267%。原稿字段下载 26/27，P4 为 4.393201%。排版校样 27/27，最大 0.612637%。原稿的图表高度与金额比例不符，P7 中国常规费用与 P5 合计不同，生成端没有已验证疗效评分来源。保留等比绘制、明细合计和缺值断开。实际模型输出和其他病例的页数与文字会随输入而变。模拟牙科 26 页、模拟鼻咽癌 28 页。六份下载各有七条问答批注，均有可提取文字，未增加位图对象。

### 2026-12-21 免费报告复验

本轮校验依据仍为甲方提供的 27 页 PDF。只改下载排版和数据绑定，未修改网页设计。原稿字段校验件走实际下载入口。按甲方允许忽略数据差异的口径，保留价格柱的真实等比高度，先检查柱宽、横向位置、底线和渐变编号，扣除两次绘图之间的柱高差面积。第 4 页原始差异 3.154554%，版式差异 0.870310%。其余 26 页按整页 RGB 差异计。27 页均低于 1%，最高第 27 页 0.974121%。该结果只针对同输入校验件。模型生成的两例另验实际套版页序、边界、计费、分项评分、资料链接和可检索正文，不混入同内容校验数据。

从工作区根目录执行以下命令，需 PyMuPDF、Pillow、NumPy 及 fontTools。校验用数据只保存在本地。差异图仅用于验收，不嵌入生成报告。

```sh
C=Studio-huanyu-Client
D=deliverables/reports/automatic
python3 "$C/scripts/audit-report-layout.py" deliverables/reports/report-review/source.pdf "$D/recovered.pdf" "$D/layout"
python3 "$C/scripts/check-report-content.py" "$C/src/reportPdf/stationery.pdf" "$D/npc.pdf" "$D/dental.pdf"
for k in npc dental; do
  python3 "$C/scripts/check-report-generation.py" "$C/src/reportPdf/stationery.pdf" "tmp/auto/$k.json" "$D/$k.pdf"
done
```

鼻咽癌实测为 27 页正文及 3 页附注，牙科为 25 页正文及 2 页附注。单院版不生成两页空医院卡片。附注列出来源、估价口径与分项评分。相同的公开资料可能出现于多处，链接按独立网址统计。校验件和模拟病例仅供内部版式核验，不能用作临床依据。

### 2026-12-22 报告升级和信息分层

本次按用户明确授权，采用甲方 27 页 PDF、三张批注图和现有网站样式。图 3 在摘要指标之后、第一节之前增加十项页内导航，图 1 在五项评分之后以独立行展示带研究时间的样本量，图 2 在资料清单下保留升级、WhatsApp 与阿宁三个操作。专家预览由服务端提供匿名数据。右下阿宁沿用原咨询面板，在患者布局内统一挂载。原 PDF 母版不替换成整页图片，新增研究样本另附出处。

## 2027-01-01 简易报告业务校验

- 修改页输入节点 2:1905，沿用表单就医目的、病史、保险和提交状态区域。原组件层级及输入样式保留。病种、病史细分、费用依据和错误状态来自本次业务要求。没有上传文件或新增专业版入口。
- 通过 scripts/figma-connect.mjs 于 2026-12-31 16:27:47 UTC 验证当前 IAB 2、tab 1 的 Design、Layers、Properties。设计源选中免费报告 5522:2888。官方副本 53 导出于 16:36:17 UTC，SHA256 f45d4eb31c8816aedc55c116d17ccc09d938e969ed82c598ca80f140d518d98a。以实施副本 5 比对 68167 节点和六个报告候选，未发现变更、缺图或依赖错误。实际节点数据见工作区 tmp/verify-0101/design-pre-design。
- 交付前于 2026-12-31 17:13:41 UTC 通过同一脚本复核，运行时 26.1218.102019，IAB 2 的原始 Design 标签 1，选中 5522:2888。官方副本 54 于 17:16:13 UTC 导出，SHA-256 `ba5d9b903759c4f811125be07088c4d040cb63c0695fb73faa462a82eec1dae3`。17:17:42 UTC 相对实施副本 5 检查 68,167 个节点，六个候选无变化，图像或依赖完整性错误为 0。证据见工作区 `tmp/verify-0101/design-post.json` 与 `design-post-design/`。这项比对只核实设计源，不能代替生成质量验收。

### 2027-01-01 简易报告填表与进度

- 项目连接脚本于 2026-12-31 18:45:42 UTC 验证本会话 IAB 2、tab 1 的 Design、Layers、Properties，运行时 26.1218.102019。原标签位于 5522:2888。18:48:14 UTC 取得同文件副本 56，SHA-256 为 `931952a774148a260489acc5aa6d7dbfc01b30f49642885d79ff0bc16c593053`。相对实施副本 5 的 68,167 个节点和六个候选图层均无差异，未解析资源为零。
- 使用修改页 2:1905 的 478 个图层。邮箱标签 2:2048 宽 389 高 20。就医目的 2:2077、症状及病史 2:2083 宽 798 高 20。提交文字 2:2142 宽 96 高 24。原有状态区域显示实际进度，保留查看编号和咨询入口。选项覆盖甲方重点范围，选择就医方向不代表确诊。

### 2027-01-01 原始提问和报告入口复核

- 通过 `scripts/figma-connect.mjs` 于 2026-12-31 21:57:00 UTC 核实原会话 `01a2bbcf-db68-7f12-9f94-b0ea39008428` 的 IAB 2、标签 1，运行时 26.1218.102019。文件 `s6gMozOqPBJFujindYruwb`，修改页 `5522:2888`。Design、Layers 与属性均可读取。保留原始标签。
- 从该标签取得副本 57。SHA-256 为 `d200c0e36d8c2ff9ccc89ad10b2d32dfc26030132870dff99fb6d8fdfe1c959f`。与实施副本 5（`f50acbf74fe030fb6328136a6bcfdd8bc6e5dd9dc2698a1c801026d1143003be`）逐项比较，68,167 个节点均一致，无遗漏的图像、向量或依赖。复查输入 2:1905 以及报告 5522:2888、5520:1837、45:8457、47:12118、47:14925。核对记录在工作区 `tmp/accept-0101/finish.json`。
- 页面在既有表单内接收选填信息，识别专科和诊断的区别。按真实任务进度显示处理阶段。双标签、刷新、切换任务及退出后的清理记录见 `tmp/accept-0101/ready/jobs35.log`。本次验收覆盖简易报告，不更新历史付费样例的验收状态。

### 2027-01-01 简易报告导出复核

- 02:36:27.630 UTC 用项目入口 `scripts/figma-connect.mjs` 验证当前会话的 IAB 2、原始标签 1、运行时 26.1218.102019。设计文件 `s6gMozOqPBJFujindYruwb` 的“修改”页选中免费报告 `5522:2888`。Design、Layers、Properties 均可读。通过文件菜单取得官方副本 59，导出时间 02:48:30.167 UTC，SHA-256 为 `fdb9515700f0a036bfa6f8112e99b1f78d641e09f03a80f8123bb2eae6ee5b93`。
- 与实施副本 5 逐项比较，68,167 个节点均无增删和属性变动。主稿、同名稿、展开和输入状态共六个候选均未变化。无未解析图片、资源或完整性错误。保留原有实施基线。完整对照在工作区 `tmp/accept-0101/finish-fresh59.json`。
- 导出使用已经排版的文章副本。短提示框整块分页，标题与随后实际排版的第一行放在一起。长内容继续按行分页。站点正文、设计尺寸和交互不受影响。复现用例见 `scripts/report-pdf-export.test.mjs`。

### 交付复查 2027-01-01

同会话 IAB 2 的标签 1 在 05:32:03 UTC 经项目脚本确认 Design、Layers、Properties 可读。05:35:41 UTC 导出的官方副本 62（SHA-256 为 `661f26eafe03834b129e83c6d2147726d3ab926dde132f856ae44da338902af8`）已重新对照实施基线。扫描全稿 68,167 个节点、同名候选、隐藏状态和共享依赖，本轮 28,100 个节点数据与实施前一致，图像和向量依赖无缺失。六个报告相关主帧与实施基线副本 5 的对照均无变化。详细对照在 `tmp/accept-0101/entry-design/post/`。
