# 为什么选择中国

- Route: `/why-china`
- Figma frame: `03寰宇云医 - 为什么选择中国`
- Node ID: `143:1299`
- Source baseline HTML: `docs/figma-source/why-china/frame.html`
- Source baseline CSS: `docs/figma-source/why-china/native-styles-2026-09-29.css`
- Source asset manifest: `docs/figma-source/why-china/assets.json`
- Source extraction run: `2026-09-29 native Kiwi parse; 778 nodes cross-checked against Dev Mode Layers, with no missing IDs, incorrect parents, or incorrect sibling order`
- Desktop frame: `1440 x 5655.2603px`
- Mobile frame: no dedicated frame found; implemented as a responsive adaptation of the desktop source
- Status: verified

## Mobile correction — 2026-10-10

No mobile source frame exists. The desktop chart retains the recorded 54 bars and their native coordinates. Up to 900px, the same nine treatments/six countries use a full-width horizontal ECharts comparison, 680px high, with wrapping 12px legend and readable 11px category labels. Savings tags wrap into natural-height rows instead of clipping off screen. Resize observation regenerates the correct chart layout. Narrow-screen cost-detail accordion cards and the consultation/report actions remain intact. Evidence is local under ignored `artifacts/mobile-responsive-2026-10-10/`.

Customer follow-up: the three existing patient-feedback cards (`143:1824`, source portraits/copy listed below) become a single visible, automatically advancing carousel up to 700px. Their authored images and text are retained; desktop still shows the three-card source grid. Mobile cards share one grid row and natural maximum height, with 24px portrait-to-copy spacing, working dots and a pause control. Every 6.5 seconds the selected card changes with a 500ms opacity/transform transition; horizontal swipe selects a card, vertical scrolling remains native. Visibility, hover/focus/touch, background-tab and reduced-motion pauses use the same carousel behavior as the homepage. This is the customer's requested mobile behavior, not a new Figma static measurement.

## Layer Mapping

The complete 778-node map is `docs/figma-source/why-china/node-to-code-2026-09-29.json`. Every node has an exact Node ID, parent, sibling order, own/effective visibility, and a concrete Vue/DOM selector or ECharts owner. The 111 hidden nodes identify the exact hidden ancestor that excludes them. Layout-only wrappers are consolidated into their specified semantic elements; SVG descendants map to their exported asset element.

All raw node parameters, including rich text, font metadata, image paint/filter, transforms, constraints, Auto Layout, grid tracks, and effects, are in `docs/figma-source/why-china/native-parameters-2026-09-29.json`. The inventory is `native-inventory-2026-09-29.json`; image parameters are in `native-image-paints-2026-09-29.json`. The CSS file is an extraction record, not a runtime stylesheet; raw native parameters take precedence over limitations of the existing HTML export.

Native source: `/Users/hhm/Downloads/寰宇云医.fig`, exported `2026-09-28T21:02:13.294Z`; SHA-256 `f46e9364d764719ef3534683e7a8ab3289f0d4dda20e10292373fcb7a18d74eb`. The 129MB original remains outside Git. `baseline-lock-2026-09-29.json` locks the extracted source files.

| Figma Node ID | Figma layer name/type | Parent Node ID | Vue component/element | Dev Mode values copied | Asset/state notes |
| --- | --- | --- | --- | --- | --- |
| `143:1299` | `03寰宇云医 - 为什么选择中国` frame | — | `.why-page` | `1440 x 5655px` | Source frame |
| `143:1301` | `Main Content` auto-layout | `143:1300` | page section flow | `1440 x 5199px` | Header/footer shell-owned |
| `143:1302` | Hero section | `143:1301` | `.why-hero` | `1440 x 757px`, padding `180px 112px 96px`, gap `60px` | Hero background asset |
| `143:1353` | Capability container | `143:1301` | `.capability-section` | `1216px` content, 8-card grid | First card expanded at rest; each card keeps its own expanded state |
| `143:1473` | Cost comparison section | `143:1301` | `.cost-section` | `1440 x 957.26px` | Six-country chart and action strip |
| `143:1766` | Wait-time section | `143:1301` | `.wait-section` | `1440 x 552px`, 4 cards | Fourth card highlighted |
| `143:1790` | National strength section | `143:1301` | `.national-section` | `1440 x 512px`, full bleed | Background blend asset |
| `143:1824` | Patient stories section | `143:1301` | `.stories-section` | `1440 x 593px`, 3 cards | Portrait assets |
| `143:1912` | Final CTA section | `143:1301` | `.why-cta` | `1440 x 412px` | Visible CTA branch |
| `143:1958` | Footer | `143:1300` | `PatientFooter.vue` | `1440 x 456px` | Shared shell |

## Page Structure

- `Body` (`143:1300`): `1440 x 5655px`.
- `Main Content` (`143:1301`): `1440 x 5199px`.
- Shared footer: `1440 x 456px`.
- Shared header: overlay, `1440 x 64px`; inner container `1280px` with `32px` horizontal padding.
- Main content width: `1216px`.

## Sections

| Order | Section | Node ID | Width | Height | Container/Grid | Notes |
| ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | Hero | `143:1302` | 1440 | 757 | centered fixed-height stage | exact Figma hero background, HTML copy and CTAs |
| 2 | 中国严肃医疗能力 | `143:1353` container | 1440 | 1416 | outer grid `1216 x 1224`; `389.33px + 24px + 802.67px`; capability grid 4 rows x 2 columns | sticky left copy; right 2-column capability grid; section padding `96px 40px`; default first card expanded, subsequent cards toggle independently |
| 3 | 全球费用对比 | `143:1473` | 1440 | 957.26 collapsed / content-driven expanded | `1216px`; heading `1216 x 80`; chart/content `1216 x 547.26` with 48px top padding; lower action strip `1440 x 138`; detail grid is an in-place accordion state | six-country comparison and editable constants; source 1px stroke paint is hidden and is not rendered; expanded state reveals eight disease-cost cards without leaving this page |
| 4 | 全球等待时长 | `143:1766` | 1440 | 552 | `1216px`, 4 columns; section padding top/bottom `96px` | fourth card highlighted |
| 5 | 国家级医疗实力 | `143:1790` | 1440 | 512 | full-bleed background; `1216px` content; section padding top/bottom `96px` | background image opacity `80%`, multiply blend, fill `#1E3A5F`; four metrics and CTA |
| 6 | 国际患者反馈 | `143:1824` | 1440 | 593 | `1216px`, 3 columns; section padding top/bottom `96px` | Figma patient portraits and copy |
| 7 | Final CTA | `143:1912` | 1440 | 412 | centered content; inner content `1440 x 220`; section padding top/bottom `96px` | visible CTA uses `#F5F6F7`; hidden alternate gradient section `143:1873` is excluded |
| 8 | Shared footer | shared component | 1440 | 456 | `1216px` content | common patient footer |

The native seven-section height is `5199.2603px`; with the `456px` footer the source is `5655.2603px`. Browser layout quantizes the cost section to `957.25px`, so its section boundaries differ by less than `.02px`. The page raster is `5655px` high; the Figma 2x export rounds to `11311px`.

## Typography

| Element | Font | Size/Line Height | Weight | Color |
| --- | --- | --- | ---: | --- |
| Hero heading | PingFang SC / system sans | `64/96px` | 600 | `#143162`, second line `#1E3A5F` |
| Hero supporting copy | PingFang SC / system sans | `20/30px` | 400 | `#5B606A` |
| Hero buttons | PingFang SC / system sans | `20/30px` | 600 | `#FFFFFF` |
| Action/CTA buttons | PingFang SC / system sans | `16/16px` | 600 | `#FFFFFF` |
| Section heading | PingFang SC / system sans | `40/40px` | 600 | `#1E3A5F` |
| Supporting copy | PingFang SC / system sans | `16/24px` | 400 | `#6B7280` |
| Capability title | PingFang SC / system sans | `24/24px` | 600 | `#1E3A5F` |
| National heading | SF Pro / system sans | `40/40px` | 700 | `#FFFFFF` |
| National metrics | SF Pro / system sans | `56/56px` | 700 | `#52E8FF` |
| Chart axes | Inter | `12px`, 100% line-height | 400 | `#666666` |
| Chart legend | SF Pro | `16/24px` | 400 | country color |
| Story quote | PingFang SC | `16/24px` | 500 | `#1E3A5F` |
| Story metadata | DM Sans | `14/21px` | 400 | `#9CA3AF` |

Native letter spacing is retained verbatim in the raw record; browser text uses zero tracking and system font fallbacks. Font shaping/antialiasing can differ by a few pixels, so this verification does not claim mathematically identical raster pixels.

All 122 visible HTML text nodes are checked against native font size, line height, font weight, and effective color/opacity. This page overrides shared footer logo typography to `14/20px 700` for the mark and `18/28px 700` for the name. Source SF Pro weights `590/510` are retained in page-scoped navigation/footer overrides. The highlighted wait value uses a `40px` baseline-aligned mixed-size row, inside the source `72px` content group.

## Components And Spacing

| Element | W x H | Padding/Gap | Radius/Border/Effect |
| --- | --- | --- | --- |
| Hero consultation CTA | `160 x 62px` | `16px 24px`, `8px` gap | `14px`, 90deg orange-blue gradient, `0 4px 6px -4px rgba(0,0,0,.1)` |
| Hero report CTA | `353 x 62px` | `16px 24px`, `8px` gap | `14px`, `#1E3A5F`, same shadow |
| Capability grid | `802.67 x 1224px` | 4 rows x 2 columns; row gap `24px`, column gap `24px` | outer grid `1216 x 1224px`, 3 columns, column gap `24px` |
| Expanded capability card | `389.33 x 390px` | `24px`, internal gap `80px` | `24px`, `#F5F6F7` |
| Collapsed capability card | `389.33 x 254px` | `24px`, internal gap `80px` | `24px`, `#F5F6F7` |
| Wait card | fluid x `232px` | `48px 24px`, 12px content gap | `14px`, `#F5F6F7`; highlighted card `rgba(221,107,32,.10)` |
| Story card | `389.333 x 273px` | `24px`, icon/content gap `80px` | `24px`, `#F5F6F7` |
| Story portrait | `60 x 60px` | - | `16px` radius |
| Story quote | fluid | - | `16/24px`, weight `500`, `#1E3A5F` |
| Final CTA actions | `52px` high | `48px` row top padding, `16px` gap, `16px 24px` horizontal/vertical button padding | `14px` radius, `16/16px` semibold text |
| Saving tags | widths `177/259/268/255/223px`, height `48px` | gap `24px`, padding `12px 24px` | radius `14px`, edge fade `160px` |
| Cost action buttons | `263 x 52px`, `388 x 52px` | gap `16px`, padding `18px 24px` | radius `14px`, source shadow |
| Cost detail accordion | `1216px` wide, 3-column grid | top padding `32px`, 24px row/column gap; 8 cards at `389.33 x 308px` | hidden in resting state; expands in place below the disclaimer |
| National story CTA | `267 x 52px` | gap `8px`, icon `20px` | radius `14px` |
| Final action buttons | `172 x 52px`, `184 x 52px` | icons `20px`/`16px`, gap `8px` | radius `14px` |

## Assets

| Asset | Node ID | Export/Fit | Project Path |
| --- | --- | --- | --- |
| Hero doctor, globe, Shanghai skyline | `143:1302` | Figma original image, 1729 x 910, cover, 40% opacity over white; native vibrance `-.27` converted to browser saturation `.73` | `/public/images/figma/why-china-hero-source.png` |
| National medical network | `143:1790` | Figma original image, 2103 x 748, cover, 80% opacity, multiply over `#1E3A5F` | `/public/images/figma/why-china-national-source.png` |
| Capability icons | `143:1363`, `143:1382`, `143:1395`, `143:1408`, `143:1422`, `143:1435`, `143:1448`, `143:1461` | Figma SVG, 32px | `/public/images/figma/why-china-icons/` |
| Capability detail arrow | `143:1376` | Figma SVG, 14px, rotated for collapsed cards | `/public/images/figma/why-china-icons/node-143-1376.svg` |
| Singapore patient portrait | `143:1835` | Figma image layer, cover, 2x export | `/public/images/figma/why-story-singapore-source-2x.png` |
| Malaysia patient portrait | `143:1848` | Figma image layer, cover, 2x export | `/public/images/figma/why-story-malaysia-source-2x.png` |
| Europe patient portrait | `143:1861` | Figma image layer, cover, 2x export | `/public/images/figma/why-story-europe-source-2x.png` |
| Hero icons | `143:1342`, `143:1346` | Original SVG, 24px | `/public/images/figma/why-china-icons/node-143-<id>.svg` |
| Cost action icons | `143:1757`, `143:1761` | Original SVG, 16px | `/public/images/figma/why-china-icons/node-143-<id>.svg` |
| National story icon | `143:1821` | Original SVG, 20px | `/public/images/figma/why-china-icons/node-143-1821.svg` |
| Final CTA icons | `143:1922`, `143:1927`, `143:1934` | Original SVG, 20px/16px/12px | `/public/images/figma/why-china-icons/node-143-<id>.svg` |

Hero and national original image SHA-256 values match their embedded `.fig` assets. The chart SVG is only retained in `docs` as geometry evidence; the website uses ECharts CustomChart, axes, legend, and graphic grid lines.

Figma's native vibrance and CSS saturation are different rendering operations. The hero uses the recorded `-.27` value through browser saturation `.73`; this is a browser approximation, not a claim of identical Figma shader math. Its final image appearance was checked against the source export, within the requested small-pixel rendering tolerance.

## Prototype And Motion

| Interaction | Reference | Trigger | Timing/Easing | Mobile Fallback |
| --- | --- | --- | --- | --- |
| Left-fixed/right-scrolling capability layout | Octagos sticky split sections | page scroll | native sticky; no scroll interception | natural one-column card flow |
| Capability detail expansion | Figma card affordance, Octagos restrained accordion | click or keyboard | `520ms cubic-bezier(.22,1,.36,1)` | same interaction, auto-height cards; cards are independent and do not collapse siblings |
| Cost bars grow from baseline | Octagos dashboard transitions, adapted to this chart | viewport entry | `800ms cubicOut` | complete bars immediately below `768px`, with reduced motion, or without IntersectionObserver |
| Cost detail accordion | Figma authored expanded/collapsed state, Octagos restrained accordion | click “查看更多病种费用对比详情” | `400ms cubic-bezier(.22,1,.36,1)` content reveal; chevron rotates `300ms` | one-column cards on mobile; same click/keyboard behavior |
| Section entry | shared Huanyu reveal behavior | viewport entry | opacity/translate reveal | static visible content |

All motion preserves the Figma resting layout and is disabled or simplified for `prefers-reduced-motion`.

Octagos was revisited on `2026-09-29`: slow scrolling, a five-page fast scroll, Skip to Content, Device Volume tab switching, and repeated Fast & Free Setup / Proven EHR Expertise accordion switching. The inspected accordion uses `max-height .2s` and heading `color .2s`; the source also has a sticky dashboard at `91.6667px` and FAQ heading at `122.667px`. Huanyu keeps its own Figma composition and uses the timings in the table rather than copying those source dimensions or the immersive hero.

Consultation buttons use the existing shared dialog with focus lock, Escape close, and trigger focus restoration. CTA routes use `/report` and `/cases`; the cost CTA is an in-page accordion and `/cost` is retained only as a compatibility alias to `/why-china#cost-comparison`. Only the first capability has an authored expanded text branch in this source; other expanded descriptions are editable frontend content. No hospital administration or report-generation behavior is changed.

## Verification

### Current-source recheck — 2026-10-29

- Current official export: `/Users/hhm/Downloads/寰宇云医 (10).fig`
- Current-source comparison report: `artifacts/figma-source-gate/current-why-china-2026-10-29.json`
- Compared against the locked extraction for `143:1299`; scope result: `unchanged` (`778` source nodes before/current).
- Full-file additions/removals and shared dependency changes were scanned; unrelated new frames were not adopted as this page's source.
- Rerun source/Dev Mode QA: `artifacts/figma-why-china-2026-10-29-rerun/source-map-results.json` (`778` mappings, `23` geometry, `6` effects, `122` typography checks passed).
- Rerun state QA: `scripts/why-china-state-qa.cjs` at `1440/1024/1920`; output `artifacts/figma-why-china-2026-10-29-rerun/interaction-results.json`. All independent capability toggles, cost expansion/compatibility route, consultation keyboard/focus, case navigation, ECharts entry and reduced-motion checks passed; no broken assets, console errors or overflow.
- Current Figma export vs fresh local screenshot: `artifacts/figma-why-china-2026-10-29-rerun/current-visual.json`; `0.62966%` changed pixels (pixelmatch `.15`, antialiasing excluded), `0.77371%` normalized mean RGB error. Figma `2880×11311`, local `2880×11310`; source fractional frame height accounts for the last raster row. Both images were padded only at the bottom to compare the full canvas.
- Current screenshot pair: `figma-current-2x.png` and `local-1440-2x.png` in the same evidence directory. Full-page comparison reviewed personally; no material static differences. Mobile remains deferred by the user.

The current source did not change this page's registered frame, so no Vue/CSS baseline change was introduced in this pass. The page remains subject to the existing desktop/mobile and interaction evidence below.

- Figma reference screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/docs/figma-verification/why-china/2026-09-29/figma-source-2x.png`
- Local desktop screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/docs/figma-verification/why-china/2026-09-29/local-1440.png`
- Local mobile screenshot: `/Users/hhm/1024Clients/huanyu/Studio-huanyu-Client/docs/figma-verification/why-china/2026-09-29/local-390.png`
- Source-map evidence: `docs/figma-verification/why-china/2026-09-29/source-map-results.json`
- Interaction evidence: `docs/figma-verification/why-china/2026-09-29/interaction-results.json`
- Verification run: `2026-09-29`
- Desktop geometry: all seven content sections and footer match native boundaries within `.02px`; 23 key geometry checks are under `1px`.
- Source map: all `778` node mappings resolve, including all mapped visible text checks.
- Text styles: all `122` HTML text nodes pass font size, line height, weight, and effective color/opacity checks. Six CTA shadow checks pass, including the deliberately hidden shadow on the final report button.
- Four-width checks: `1440/1024/768/390`; no overflow, clipped controls, broken images, console errors, or failed resources.
- State checks: eight cards, Enter/Space activation, consultation Tab containment, Escape, focus restoration, cost/cases routes pass.
- ECharts checks: nonblank canvas, viewport entry animation, reduced-motion and mobile complete bar states pass.
- Final visual review: all eight desktop source/local section pairs and all eight mobile adaptation crops reviewed after the last UI change; highlight baseline and footer typography corrections confirmed.
- Mobile capture: viewport tiles avoid Chromium's 2x long-page texture limit; the actual bottom viewport is additionally recorded in `mobile-footer-viewport.png`.
- Raster comparison: `1.9625%` of pixels exceed pixelmatch's `.15` color threshold with antialiasing excluded. This number is not a fidelity percentage; source/local crops were reviewed directly. Font tracking/fallback, shader and shadow rasterization retain the rendering tolerances described above.
- Type/build checks: `pnpm exec vue-tsc -b`, `pnpm exec vite build`, and `git diff --check` passed after the last UI change.
- Page-specific gate: `pnpm run audit:figma why-china.md` passed after final visual review. Final delivery status remains withheld because the mandatory whole-project gate below failed.
- Whole-project gate: `pnpm run audit:figma` and `pnpm build` passed on 2026-09-29 after all verification evidence was moved into the project and refreshed.
- Remaining visual differences: none outside the documented small-pixel renderer tolerances
- Remaining differences: none
- 手机排版复查：`143:1790` 的四项指标继续用原稿数据、颜色和背景。手机双栏按可用宽度收缩，数值与标签可换行，按钮随文案增高。源对照见 `artifacts/mobile-audit-20261201/source-why-china.json`。

## 2026-12-24 修改 · 02为什么选择中国-01

- Current Figma source: 修改 4542:3528, 5587:6367 > Body 5587:6368, desktop 1440 × 11115.2563. Five adjacent detail frames 5587:7336, 7358, 7378, 7397, 7417. No mobile variant on 修改.
- Verified live IAB 2 tab 1, 2026-12-24T07:50:04.909Z Design / Layers / Inspect. Re-selected 5587:6367 and checked dimensions. Official export (116) SHA256 262c07378c17667b1838166f90c80c928ccb462499a6cf4050dc264d386af04d. Historical native record below the original lock retained. Historical .fig filename was reused in November. Compare the recorded 778 original nodes as well as the November mobile baseline and same-name alternatives. Current design is an added frame.
- Source baseline and node-to-code mapping: docs/figma-source/why-china/1224/{mapping.json,native.css,baseline.html,assets.json}. Includes visibility, parent, order, geometry, fills, text styles and effects. Native overrides, gradients and vector paths in the projected page. Live measurements and full field comparison in artifacts/why1224. Shared PatientLayout owns navigation, contact shortcuts and footer.
- Section order: hero 6369, experience 6411, technologies 6482, options 6665, research 6715, trials 6742, timing 6780, prices 6823, supportive care 7054, summary 7094, assessment 7124, next steps 7145.
- No native interaction bindings in these frames. Keep /report, #cost-comparison and consultation; match technology cards in title order to native dialogs. Use the existing WhatsApp router. Keyboard dismiss and return focus. Preserve reduced motion.
- Delivery comparison: official export (117), SHA256 43996558f45b00c2b5d2ce43775930a2e81bbfa908c3221dba4501399bf05cce. At 08:16:32 UTC the source gate checked 64,559 nodes across the file. The six revision scopes and dependencies were unchanged from (116). See artifacts/why1224/{pre,end}.json.
- Revision checks: scripts/why-china-revision.test.cjs checks 787 unique layers, 13 images, three tables, SVG radar, card/dialog correspondence and currency ranges. With the local mapping present, all 787 layers matched native parent and local geometry. The older 778-node audit is archival and does not verify this revision.
- Browser evidence under artifacts/why1224: isolated.log, zh1440.png, zh390.png, locale/width screenshots and dialog samples, measurement.json and measure.cjs. At 1440px the 706 visible body layers (excluding shared shell and dialogs) matched source bounds within 1 CSS pixel after composing ancestor transforms. This measures geometry only. The IAB frame overview was zoomed out, so no full-resolution pixel similarity score is claimed.
- Chinese checks at 320, 390, 430, 768, 1024, 1280 and 1440. English, Indonesian, Malay and Portuguese at 390 and 1440. Confirmed no document horizontal overflow, five dialog open/close paths, consultation panel, comparison anchor, report and WhatsApp destination attributes. Rechecked anchor scroll and chart legend after mobile fixes. No outbound messages submitted.
- Copy adjustments: corrected 7074 and 7431, omitted the unrelated license-out attribution on 6818 and unverified drug counts / internal editorial instructions on 6642, 7407 and 7408. Other clinical and service claims reflect the client copy. No independent clinical review performed.
- Wide viewport correction: fixed duplicate centering above 1440px. scripts/why-china-centering-qa.cjs checks all 12 section containers and the clinical grid at nine widths from 390 to 2560. At 1643px the grid margins changed from 315/112px to 213.5/213.5px. See artifacts/why1224/center.log and wide-before.png / wide-after.png.
- Technology dialogs: apply insets to the painted child of Frame 672. Desktop body width 614, inner copy width 580, insets 18 left and 16 top/right/bottom. The surgery dialog retains its source below this block. Heading receives initial focus. Tab selects the close control. Desktop Chinese heights 390/278/230/278/288, measured across all five cards. See artifacts/why1224/modal3.log and modal1643-*.png / modal390-*.png for the five-language tests and Chinese examples.
- Hover: 49 card surfaces, 2px rise for informational cards and 4px for the five interactive cards, 180ms. Child hover suppresses simultaneous parent lift. Touch avoids hover, reduced motion removes movement. See artifacts/why1224/hover2.log. Same page source comparison wide-dialogs.json.

## 2026-12-30 中文版对照与多语排版

WhyChinaView.vue 沿用修改页 5587:6367 及 1224/mapping.json。研究区 6715–6741 双栏各 596，间距 24，6737 原图 596 × 364。临床试验区 6747、6751、6752、6762、6757 由原生 grid 渲染，子行 6753–6766 以文字居中处理，不将原始居中偏移计作左右内边距。

设计源连接、比对范围及本地截图见 [五语回归记录](site-i18n.md#2026-12-30-中文版对照与多语排版)。


### 2026-12-30 技术卡操作

修改页 5587:6367，另查同名 143:1299。Dev Mode 核实 5587:6629、5587:6645 现为“查看详情”，按节点替换，原有独立弹窗入口 5587:6617、5587:6633 不变。5587:7074 的术后说明与本地 whyChina1224.json 一致，沿用原文。四语、1440 和 390 下分别打开五个技术弹窗。[源文件和回归记录](site-i18n.md#2026-12-30-逐页内容和交互复核)。

## 2026-12-30 同排内容复核

本轮通过 figma-connect.mjs 读取“修改”的 Design、Layers、Properties（14:29:17 UTC，IAB 2/23，5587:7074）。官方导出 42（14:32:49 UTC，SHA-256 d251781a4ebca83ebbb783a37d5ced468ffaf42b10a778d6958168be486a26a1）与 41 对比 68,167 节点无变化。对照 12 月 26 日的全量基线，5587:6367 的三个历史差异仍限于 6629、6645 和 7074，已在既有修正中记录。未替换历史锁。

对照 whyChina1224.json 的同号图层，5587:6670 内的 6671、6685、6697 为三张卡片。标签、标题、段落、出处和提示框的原始纵坐标依次为 28、72、108、298、326，内容间隙 16。第二张没有出处，6692 的原始尾部留白包含该行。翻译版多列状态共用行高，6682、6694、6708 同行，移动单列按内容自然排列。技术列表 6488 的文章以 244 高的图层起始，文本边距 28，详情与正文间距 25。沿用原生中文桌面排版。

## 2027-01-01 免费报告入口

同会话的 IAB 2、标签 1 通过项目脚本连接，2027-01-01 05:13:19 UTC 确认 Design、Layers 和 Properties 可读。官方副本 61 导出于 05:16:27 UTC，SHA-256 为 `1d11b2a183efa5865e802175bc7d76a053bd13e9c7d5a4bb1311c9e5e1f8fe22`。扫描全稿 68,167 个节点、同名候选和依赖，与副本 60 对照的 28,100 个节点数据一致。

对照本页实现基线 `artifacts/dec26/source-before.fig`。当前 5587:6367 的 5587:6629、5587:6645、5587:7074 仅涉及本次评估说明之外的内容，保持上轮已复核实现。本次不改组件、版式或控件。原节点 5587:7134 为 336 × 72，14 px。5587:7137 为 120 × 20，20 px。5587:7139、5587:7144 为 336 × 48，14 px。5587:7148 为 818 × 112，42 px。5587:7163 为 205 × 24，14 px。5587:7188 为 515 × 16，12 px。中英文均说明初步评估能帮助了解的就诊选择、费用和可选咨询，不承诺医疗专家已经签署、固定时长或固定国别数。

科室匹配标题 5587:7132 沿用 119 × 20、20 px。

核对 1440、768、430、390、320 px 共十次中英文点击，均进入同语言的初步报告表单，未提交就诊问题。

### 交付复查 2027-01-01

同会话 IAB 2 的标签 1 在 05:32:03 UTC 经项目脚本确认 Design、Layers、Properties 可读。05:35:41 UTC 导出的官方副本 62（SHA-256 为 `661f26eafe03834b129e83c6d2147726d3ab926dde132f856ae44da338902af8`）已重新对照实施基线。扫描全稿 68,167 个节点、同名候选、隐藏状态和共享依赖，本轮 28,100 个节点数据与实施前一致，图像和向量依赖无缺失。已验证 中英文入口点击 10 次，均进入同语言报告页。详细对照在 `tmp/accept-0101/entry-design/post/`。
