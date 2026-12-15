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
