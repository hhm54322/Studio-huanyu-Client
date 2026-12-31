> 2026-11-03：用户授权更新公开邮箱/WhatsApp，公共入口参数、源比较及专项截图回归见 [public-contacts.md](../public-contacts.md)。本次不重新声明全页 Figma 验收通过。

# 信任与常见问题

- Route: `/trust`
- Figma frame: `04寰宇云医 - 信任与常见问题`
- Node ID: `143:2528`
- Source baseline HTML: `docs/figma-source/trust/revision-2026-10-29/baseline-2026-10-29.html`
- Source baseline CSS: `docs/figma-source/trust/revision-2026-10-29/dev-styles-2026-10-29.css`
- Source asset manifest: `docs/figma-source/trust/revision-2026-10-29/assets-2026-10-29.json`
- Source extraction run: 2026-10-29, Figma Design Layers/Dev Mode through `scripts/figma-connect.mjs` and the current-session `iab`; 527 main-frame nodes + 200 travel nodes + 177 aftercare nodes copied and cross-checked
- Desktop frame: `1440 x 4165.04px`
- Mobile frame: `1592:2608` and related authored mobile states exist; mobile implementation and verification remain deferred by user
- Status: verified (desktop scope; current evidence below supersedes historical sections)

## Current Desktop Revision — 2026-10-29

- Current official export: `docs/figma-source/huanyu-current-2026-10-29.fig`, exported `2026-10-29T02:13:36.800Z`, SHA-256 `faadce81916f46b9649409adf07a61c18ce718cab17c2035bd8a04acc1458546`. The implementation extraction used `(11).fig`; `artifacts/figma-source-gate/trust-steps-current-latest.json` checks all four implemented roots against the current export, with zero source changes, missing asset bytes and dependency changes.
- Live connection: verified `2026-10-29T02:46:38.367Z`, current-session IAB browser `15`, tab `1`, Design/Layers/Properties readable. The verified source tab remains marked for handoff.
- Complete current mapping: `docs/figma-source/trust/revision-2026-10-29/node-to-code-2026-10-29.json` and its `travel/` / `aftercare/` equivalents. Every source node maps to `HomeSourceNode.vue` or its precise asset/visibility owner. `layers-crosscheck-2026-10-29.json` confirms 527/527, 200/200 and 177/177 IDs, hierarchy and sibling order. The tables below describe source sections; legacy class names belong to the historical implementation.
- Runtime: `TrustView.vue` → `TrustDesktopPage.vue` → `trustFigmaSource.ts`; the copied current tree includes the current CTA node `1582:2002` and the shared `$300起` in-person visit label. Source frame `143:2528` is 1440 × 4165.04; adding the authored 1275px travel and 754px aftercare states gives the product a 6194.04px natural page. This composition is documented rather than presented as a separate Figma frame.
- Sticky composition: one source title `204:5638`, three right-column stages. The repeated title from travel/aftercare source states is intentionally suppressed; the left title and subtitle stay vertically centered in the viewport between their initial position and the source 96px bottom padding. Three widths (1024/1440/1920) pass without duplicate title, horizontal overflow or broken images.
- Independent full-card assurance and FAQ expansion use height transitions with stable inner text. Eight article cards open their corresponding full-text dialogs, with Escape/backdrop/close, focus trap and focus/scroll restoration. Toolkit links use the real article routes; unavailable destinations remain inactive.
- Figma reference screenshot: `artifacts/figma-trust-2026-10-29/figma-reference-current.png`; source states: `artifacts/figma-steps-2026-10-29/travel-current.png`, `aftercare-current.png`.
- Local desktop screenshot: `artifacts/figma-trust-2026-10-29/desktop-full-current.png`; live widths and interaction/motion evidence: `desktop-1024-live.png`, `desktop-1440-live.png`, `desktop-1920-live.png`, `desktop-behavior-qa.json`.
- Visual report: `artifacts/figma-trust-2026-10-29/desktop-current-qa.json`. Complete main frame through stage 01: pixelmatch 0.109164% / nMAE 0.377349%; appended right stages 02/03: 0.041475% / 0.266730% and 0.033265% / 0.284373%; CTA: 0.327543% / 0.505828%; footer: 0.364888% / 0.360421%. All use DPR2, threshold 0.15, includeAA false and no source-content masking.
- Eight long-text dialogs: development and production evidence refreshed on 2026-10-29 under `artifacts/figma-content-2026-10-22/`. JCI is compared to the authored desktop dialog; the other seven combine the authored article copy with the copied desktop template. These composition references are not independent Figma desktop frames. All dialogs pass the <1% pixelmatch and nMAE thresholds, keyboard/short-screen and entry/exit/reduced-motion checks.
- Remaining differences: none in the verified desktop scope. Historical mobile records below are not this revision's acceptance evidence.

### Assurance expansion source — 2026-10-29

- Independent Figma state frame: `Section`, Node ID `143:3624`, `1440 x 757px`. It is the authored expanded-card state for the four assurance cards inside the trust hero, not a separate route.
- Complete 68-node Layers/Dev Mode extraction and node cross-check are stored under `docs/figma-source/trust/revision-2026-10-29/assurances/` (`native-inventory`, `native-parameters`, `native-image-paints`, `ui-layers`, `dev-mode`).
- The product keeps one hero and four independent cards. Clicking, Enter, or Space toggles only the selected card; the source card remains at `262px` collapsed. Expanded heights copied from the source state are: enterprise `374px`, hospital `350px`, direct connection `374px`, rights `374px`.
- Exact expanded copy is wired in `TrustDesktopPage.vue`: enterprise registration and global network; authorised hospitals; direct hospital/expert connection without intermediaries; visa, cooling-off, refund and breach protection.
- The source frame was checked in the live IAB Design/Inspect tab at `2026-10-29T03:56:05.854Z`; the current full-file source comparison reports no node, dependency, asset, or text changes. The candidate is represented in the existing `/trust` assurance interaction and does not add a new navigation entry.
- Runtime mapping: `assurances/runtime-mapping-2026-10-29.json` maps all 68 state nodes to their exact live DOM/SVG owners. The three newly inserted detail subtrees are `143:3644`, `143:3658`, and `143:3672`; existing enterprise detail `143:2552` is reused. Every owner is checked in the rendered expanded state.
- Final live connection verified at `2026-10-29T04:17:32.333Z`, current-session IAB browser `6`, tab `1`, selected node `143:3624`. Official export `(15).fig`, exported `2026-10-29T04:13:37.943Z`, SHA-256 `eeea92097b4af6cde607e4b99947e17b0878384a49775042bc4edbfe0fe44fc2`, is compared against each extraction's original export by `final-trust-source-2026-10-29.json` and `final-trust-assurances-source-2026-10-29.json`. All 32,630 file nodes are unchanged; no missing image/vector bytes or dependency changes.
- Development and production evidence: `artifacts/figma-trust-2026-10-29/{development,production}-assurances-qa.json`. Complete four-card crop versus the official DPR2 PNG: pixelmatch `0.163484%`, nMAE `0.595532%`, no masks. Exact copy, 374/350/374/374px heights, independent click/Enter/Space, stable inner-text geometry, reduced motion, and scroll stability pass in both builds.
- Card and FAQ state belongs to `TrustView.vue` and is passed through models to the desktop renderer. A responsive branch remount, including Chromium's temporary 1px viewport during full-page capture, preserves the visitor's expanded items. The regression explicitly crosses the branch boundary and checks all four cards plus FAQ state after returning to desktop.
- Full page/state and behavior evidence has also been refreshed after this change: `desktop-current-qa.json`, `desktop-behavior-qa.json`, and their `production-` counterparts. `scripts/audit-trust-revision.mjs`, included in `audit:figma`, now validates 972 source nodes, locks, live owners, <1% source comparisons, three desktop widths and state retention.

## Layer Mapping

| Figma Node ID | Figma layer name/type | Parent Node ID | Vue component/element | Dev Mode values copied | Asset/state notes |
| --- | --- | --- | --- | --- | --- |
| `143:2528` | 04寰宇云医 - 信任与常见问题 / Frame | file page | `TrustView.vue` plus patient layout | `1440 x 4165.04`; vertical page composition | root source frame |
| `143:2529` | Body / Frame | `143:2528` | `.trust-page` plus shared header/footer | `1440 x 4165.04`; relative root | contains main content and overlay header |
| `143:2530` | Main Content / Frame | `143:2529` | `.trust-page` main sections | `1440 x 3709.04`; vertical Auto Layout | five ordered page sections |
| `143:2531` | 就医保障 · 信任中心 / Section | `143:2530` | `.trust-hero` | `1440 x 757`; padding `180 112 96`; gap `48`; image fill at 40% | source image and assurance state |
| `143:2540` | 正规企业资质 / Icon | `143:2531` | first `.assurance-icon` | `32 x 32` | `Icon-22.svg` |
| `480:1338` | 医疗机构 / shared Icon | `143:2531` | second `.assurance-icon` | `32 x 32` | `Icon-15.svg` |
| `143:2568` | 全程直连 / Frame icon | `143:2531` | third `.assurance-icon` | `32 x 32` | `Frame-3.svg` |
| `143:2579` | 权益保障 / Frame icon | `143:2531` | fourth `.assurance-icon` | `32 x 32` | `Frame-4.svg` |
| `143:2565` | 查看详情 / Icon | `143:2531` | `.assurance-chevron` | `14 x 14` | rotated for expanded state |
| `143:2589` | 20个高频就医疑问 / Section | `143:2530` | `.faq-section` | `1440 x 650.04`; padding `96 0`; inner `389 + 25 + 802` | first answer expanded at rest |
| `143:2603` | FAQ expanded / Icon | `143:2589` | active `.faq-chevron` | `24 x 24` | `Icon-18.svg` |
| `143:2616` | FAQ collapsed / Icon | `143:2589` | inactive `.faq-chevron` | `24 x 24` | `Icon-11.svg` |
| `143:2638` | 8篇信任深度长文 / Section | `143:2530` | `.articles-section` | `1440 x 1136`; padding `96 40`; `3 x 3`, gap `24` | eight authored cards |
| `143:2708` | JCI认证 / Icon | `143:2638` | JCI `.article-icon` | `32 x 32` | `Icon-6.svg` |
| `143:2646` | 费用结构 / Icon | `143:2638` | cost `.article-icon` | `32 x 32` | `Icon-9.svg` |
| `143:2655` | 医生资质 / Frame icon | `143:2638` | doctor `.article-icon` | `32 x 32` | `Frame-2.svg` |
| `143:2663` | 药品安全 / Icon | `143:2638` | medicine `.article-icon` | `32 x 32` | `Icon-8.svg` |
| `143:2671` | 感染控制 / Icon | `143:2638` | infection `.article-icon` | `32 x 32` | `Icon-7.svg` |
| `143:2682` | 权益保障 / Icon | `143:2638` | rights `.article-icon` | `32 x 32` | `Icon-12.svg` |
| `143:2690` | 数据隐私 / Icon | `143:2638` | privacy `.article-icon` | `32 x 32` | `Icon-3.svg` |
| `143:2699` | 穆斯林保障 / Frame icon | `143:2638` | Muslim-care `.article-icon` | `32 x 32` | `Frame-1.svg` |
| `143:2719` | 阅读全文 / Icon | `143:2638` | `.arrow-icon` | `16 x 16` | `Icon-2.svg` |
| `204:5636` | 来华就医全流程工具包 / Section (01) | `143:2530` | `.toolkit-section--stage-0` | `1440 x 754`; padding `96 40`; inner `389 + 25 + 802` | initial state; 01 detail link |
| `204:5813` | 06来华就医全流程-出行中 / Section (02) | `143:2530` | `.toolkit-section--stage-1` | `1440 x 1275`; padding `96 40`; inner `389 + 24.67 + 802` | scroll stage, authored travel source |
| `204:6013` | 07来华就医全流程-在华&回国 / Section (03) | `143:2530` | `.toolkit-section--stage-2` | `1440 x 754`; padding `96 40`; inner `389 + 24.67 + 802` | scroll stage, authored aftercare source |
| `204:5652` | 病历翻译 / Frame icon | `204:5636` | first `.tool-icon` | `32 x 32` | `Frame.svg` |
| `204:5666` | 可行性评估 / Icon | `204:5636` | second `.tool-icon` | `32 x 32` | `Icon-21.svg` |
| `143:2900` | Final CTA / Section | `143:2530` | `.trust-cta` | `1440 x 412`; padding `96 0`; orange-to-blue 90deg gradient | three business entries |
| `143:2909` | 免费问阿宁 / Icon | `143:2900` | first `.cta-icon` | `20 x 20` | `Icon-1.svg` |
| `143:2913` | 生成可行性报告 / Icon | `143:2900` | second `.cta-icon` | `20 x 20` | `Icon-17.svg` |
| `143:2918` | 预约专家 / Icon | `143:2900` | third `.cta-icon` | `20 x 20` | `Icon-10.svg` |
| `143:2923` | CTA assurance / Icon | `143:2900` | `.trust-cta small img` | `12 x 12` | `Icon-19.svg` |
| `484:1473` | 问阿宁 / shared Icon | shared header | `PatientHeader.vue .ask-aning img` | `14 x 14` | `Icon-5.svg` |
| `484:1497` | 语言 / shared Icon | shared header | `PatientHeader.vue .language-button img` | `14 x 14` | `Icon-4.svg` |
| `143:2981` | 邮箱 / Icon | shared footer | `PatientFooter.vue` email image | `16 x 16` | `Icon.svg` |
| `143:2987` | 电话 / Icon | shared footer | `PatientFooter.vue` phone image | `16 x 16` | `Icon-20.svg` |
| `143:2992` | WhatsApp / Icon | shared footer | `PatientFooter.vue` WhatsApp image | `16 x 16` | `Icon-13.svg` |

## Sections

| Section | Node ID | Width | Height | Container/Grid | Notes |
| --- | --- | ---: | ---: | --- | --- |
| Hero and assurances | `143:2531` | 1440 | 757 | `1216`, four `286px` columns, `24px` gap | first card `373px`, others `263px` |
| FAQ | `143:2589` | 1440 | 650.04 | `389px + 25px + 802px` | first row expanded |
| Articles | `143:2638` | 1440 | 1136 | three `389px` columns and `24px` gaps | card `389 x 256`, radius `24px` |
| Toolkit stage 01 | `204:5636` | 1440 | 754 | `389px + 25px + 802px` | cards `389 x 305`, radius `24px` |
| Toolkit stage 02 | `204:5813` | 1440 | 1275 | `389.33px + 24.67px + 802px` | five cards, three rows, source travel frame |
| Toolkit stage 03 | `204:6013` | 1440 | 754 | `389.33px + 24.67px + 802px` | two cards, source aftercare frame |
| CTA | `143:2900` | 1440 | 412 | centered `1216px` | button gap `16px`, height `48px` |
| Shared footer | `143:2529` | 1440 | 456 | `1216px` | `#021D2E`, `64px` vertical padding |

## Typography

| Element | Node ID | Font | Size/Line Height | Weight | Color |
| --- | --- | --- | --- | ---: | --- |
| Hero title | `143:2531` | PingFang SC | `64 / 96px` | 600 | `#143162` |
| Hero subtitle | `143:2531` | PingFang SC | `20 / 30px` | 400 | `#5B606A` |
| Assurance title | `143:2531` | PingFang SC | `24 / 36px` | 600 | `#1E3A5F` |
| FAQ section title | `143:2589` | SF Pro | `40 / 40px` | 700 | `#1E3A5F` |
| FAQ question | `143:2589` | PingFang SC | `24 / 28.8px` | 600 | `#1E3A5F` |
| Article/tool title | `143:2638` / `204:5636` | PingFang SC | `24 / 24px` | 600 | section foreground |
| CTA title | `143:2900` | PingFang SC | `40 / 40px` | 600 | white |
| CTA button | `143:2900` | PingFang SC / SF Pro | `16 / 16-24px` | 600 | authored button foreground |

## Components And Spacing

| Element | Node ID | W x H | Padding/Gap | Radius/Border/Effect |
| --- | --- | --- | --- | --- |
| Assurance card | `143:2531` | `286 x 263/373` | `24px`; internal gap `80px` | `24px`; `0 1px 20px rgba(237,247,254,.7)` |
| FAQ row | `143:2589` | `802 x auto` | `24px 0` | bottom border `#DBDEE6` |
| Article card | `143:2638` | `389 x 256` | `24px` | `24px`; white |
| Toolkit card | `204:5636` | `389 x 305` | `24px`; internal gap `80px` | `24px`; `#0F213E` |
| CTA buttons | `143:2900` | auto `x 48` | `12/16px 24px`; gap `8px` | `14px`; authored fill/outline |

## Assets

| Asset | Node ID | Export/Fit | Project Path |
| --- | --- | --- | --- |
| Hero hospital and clinician image | `143:2531` | original `1742 x 903`, cover, 40% layer opacity | `public/images/figma/trust/hero-source.png` |
| Four assurance icons | `143:2540`, `480:1338`, `143:2568`, `143:2579` | SVG, authored `32 x 32` | `public/images/figma/trust/` |
| Assurance and FAQ arrows | `143:2565`, `143:2603`, `143:2616` | SVG, authored sizes | `public/images/figma/trust/` |
| Eight article icons | `143:2708`, `143:2646`, `143:2655`, `143:2663`, `143:2671`, `143:2682`, `143:2690`, `143:2699` | SVG, `32 x 32` | `public/images/figma/trust/` |
| Toolkit icons | `204:5652`, `204:5666` | SVG, `32 x 32` | `public/images/figma/trust/Frame.svg`, `public/images/figma/trust/Icon-21.svg` |
| CTA icons | `143:2909`, `143:2913`, `143:2918`, `143:2923` | SVG, authored sizes | `public/images/figma/trust/` |
| Shared header icons | `484:1473`, `484:1497` | SVG, `14 x 14` | `public/images/figma/trust/Icon-5.svg`, `public/images/figma/trust/Icon-4.svg` |
| Shared footer contact icons | `143:2981`, `143:2987`, `143:2992` | SVG, `16 x 16` | `public/images/figma/trust/` |

The complete one-to-one filename, order, size, and Node ID mapping for all 29 exports is locked in `docs/figma-source/trust/assets.json`.

## Prototype And Motion

| Interaction | Figma/Octagos reference | Trigger | Timing/Easing | Mobile fallback |
| --- | --- | --- | --- | --- |
| Assurance cards | Figma expanded/collapsed state | click, Enter, Space | `520ms cubic-bezier(.22,1,.36,1)` height; no page-height shift | independent cards; one card does not collapse another |
| FAQ rows | Figma first-row expanded state | click | `250ms` opacity/translate transition | same keyboard and touch behavior |
| JCI认证真相阅读全文 | Figma JCI article detail dialog | click 阅读全文; close button, backdrop, or Escape | backdrop fade `240ms`; dialog `340ms cubic-bezier(.22,1,.36,1)` | centered dialog becomes full-width scrollable sheet |
| Article/tool cards | Octagos restrained depth response | hover/focus | `350ms cubic-bezier(.22,1,.36,1)`, `-5px` only | no required hover |
| Toolkit copy | Octagos split-section motion | scroll | sticky at desktop section boundary | normal document flow |
| Toolkit stage switch | Octagos pinned split-section transition | page scroll through toolkit wrapper | `420ms cubic-bezier(.22,1,.36,1)` opacity/translate; boundaries `754px / 2029px` | natural stage flow and no scroll lock |
| Section entry | Octagos reveal vocabulary | first viewport entry | `620-720ms`; observer unhooks after first reveal | reveal disabled below `768px` |
| Reduced motion | accessibility fallback | OS preference | transitions reduced and every node visible | same |

### 2026-09-30 Toolkit Scroll Correction

- Source frames `204:5636`, `204:5813`, and `204:6013` remain the three right-hand content stages at authored heights `754 / 1275 / 754px`. Their inner widths remain `389px + 25px + 802px`, and tool cards retain the source `389 x 305px` geometry.
- The repeated left title/copy in those static frames represents one pinned scroll element in the product. Map it to a single `.toolkit-sticky` child of the full `.toolkit-scroll` wrapper; map each stage heading and card grid to one right-column `.toolkit-section`. This preserves the Figma resting layout without rendering three duplicate left copies.
- Desktop behavior: the left title/copy stays sticky while all three right stages scroll, then releases at the toolkit wrapper boundary. The document is never scroll-locked. Narrow/mobile viewports use one static left heading followed by the three stages in natural order; reduced motion does not change visibility or scroll behavior.
- Local post-change check at `1440 x 900`: one `.toolkit-sticky`, three stages at `754 / 1275 / 754px`, left top `340px` while scrolling through all stages, then released at the wrapper end; horizontal overflow `0`; first tool link remains `/steps/toolkit-detail`. At `390 x 844`: one static left heading, three natural-flow stages, horizontal overflow `0`. Focused screenshots: `docs/figma-verification/trust/2026-09-30/stage-01-1440.png`, `stage-02-1440.png`, `stage-03-1440.png`, and `mobile-01-390.png`.
- `vue-tsc -b`, Vite production build, and `git diff --check` pass. Global `audit:figma` remains blocked by unrelated cases/diseases stale evidence, about full-size source asset, and toolkit-detail source extraction; this targeted scroll correction is not reported as a full-site gate pass.
- Toolkit boundary spacing correction, 2026-09-30: the single desktop `.toolkit-sticky` now carries `margin-block: 96px`, matching the authored toolkit section padding. At `1440 x 900`, the measured entry gap between the blue section top and the left copy is `96px`, the copy remains pinned through all three stages, and the measured exit gap between the copy bottom and blue section bottom is `96px`. Mobile resets the margin and sticky positioning to static flow; `390px` viewport has zero horizontal overflow.
- FAQ text-jump correction, 2026-09-30: animate only the answer wrapper's measured height for `380ms`; inner text retains its natural line height and is clipped during the transition. The outgoing answer fades within `120ms` rather than remaining as a compressed gray line. Desktop/mobile switches keep `scrollY` fixed, avoid horizontal overflow, and remain readable with reduced motion. Focused screenshots: `docs/figma-verification/trust/2026-09-30/faq-mid-1440.png`, `faq-final-1440.png`, `faq-mid-390.png`, and `faq-final-390.png`.

## Verification

- Figma reference screenshot: `docs/figma-verification/trust/figma-reference-2x.png`
- Local desktop screenshot: `artifacts/trust/local-desktop-1440.png`
- Local mobile screenshot: `artifacts/trust/local-mobile-390.png`
- Desktop geometry: document `1440 x 4165`; sections `757 / 650.04 / 1136 / 754 / 412`; shared footer `456`; horizontal overflow `0`.
- Pixel comparison: 2x Figma export normalized to `1440 x 4165`; overall mean absolute RGB difference `4.60 / 255`; section values `6.64 / 6.99 / 2.74 / 5.27 / 3.15 / 2.61` including footer.
- Mobile geometry: real `390 x 844` viewport; `clientWidth === scrollWidth === 390`; no hidden reveal nodes or broken images.
- Interaction evidence: assurance cards independently changed `263 -> 373px` without changing document height; FAQ answer changed one-at-a-time; JCI article opened the authored dialog, trapped focus, closed with button/backdrop/Escape, and restored focus to 阅读全文; consultation opened, focused `#consult-name`, and closed with Escape; `/report` and `/steps` links resolved.
- Consultation submission now posts to `/api/consultations` with request-id deduplication, explicit submitting/error states, and focus restoration after closing the panel.
- Latest program regression screenshot: `artifacts/program-regression/consultation-success.png`; successful submission moves focus to the completion action, loops focus within the dialog, and restores focus to the opener on close.
- Shared footer re-check: Figma node `143:1024` contains the authored `80 x 80px` translucent “扫码加微信” placeholder, not a QR bitmap/vector asset. The implementation preserves that authored placeholder and makes email, telephone, and WhatsApp actionable links.
- Motion evidence: card hover settled at about `translateY(-5px)`; all `19/19` reveal nodes remained visible after scrolling; toolkit copy computed `position: sticky`; reduced-motion state left every reveal node visible with no transform.
- Verification run: 2026-09-30
- Remaining differences: none


## 2026-11-01 第五轮性能回归（80000）

- 8篇长文按篇加载、并发去重并缓存；FAQ源树结构共享，只复制修改的节点及祖先。JCI异步打开后关闭恢复的3px焦点滚动偏差已修复。原始源、文案与接口未改。
- 当前桌面主页面、独立FAQ、保障卡、JCI及7篇长文均在开发/生产回归；慢下载切换、关闭重开与焦点/滚动恢复通过。源及截图专项门禁通过，移动设计冻结。
- 同条件LCP中位2348→2280ms；滚动脚本32.7→16.9ms。长文原本随首屏准备，拆分后首次JCI/费用长文点击约增加0.2秒，缓存重开不重复请求；不宣称所有首次点击提速。
- 证据：`artifacts/performance-exhaustive-2026-11-01/{final-verification.json,final-source-summary.json,detail-open/qa.json,runtime/final-interleaved.json}`及对应的`artifacts/figma-content-2026-10-22/`静态/交互证据。

### 2026-11-17 手机长文入口复核（进行中）
- 当前会话 Figma 连接已验证：2026-11-17T03:50:11Z，IAB 3 / tab 2。最新官方导出 `(23).fig`；`artifacts/figma-source-gate/mobile-trust-current-20261117.json` 对比同次检查源 `(22).fig`，主节点 `143:2528` 及文章 `1595:3491/3519/3547/3477/3505/3533/3561` 未变化。历史原始导出曾比对至 2026-11-01 存档的证据在 `performance-trust-articles-final.json`；原始 .fig 同名文件已被覆盖，不能把本次两份近期导出视作原始基线复核。
- 检查发现桌面已接入的七篇长文及两个工具条目在手机模板被条件隐藏。移动端将沿用每篇已归档的设计正文及原 JCI 流式弹窗，恢复入口；不将未接入内容伪装为已开放。修改后仍须实际核验各篇、五语及屏幕尺寸；本页状态保持进行中。
- 实际手机复核：8篇文章分别打开、关闭并检查正文及滚动；英语、印尼语、马来语、葡语各8篇正文无中文残留。已在生产预览和公网确认入口。具体结果是移动可用性验证，不替代桌面 Figma 全节点验收。

## 2026-12-30 中文版对照与多语排版

143:2528，1582:2019 面诊入口和移动端按钮均使用 300 美元起的站点面诊文案。桌面宽度超过 900px 时，在 204:5636 内按 204:5638 实测高度和画布缩放换算视口中心，起点保留源位置，终点保留 96px 底距。三个阶段共用同一份左侧标题与说明。保留 143:2937 的占位测量，隐藏其背景和点击层，由公共页脚显示导航和联系信息。

设计源连接、比对范围及本地截图见 [五语回归记录](site-i18n.md#2026-12-30-中文版对照与多语排版)。

### 2026-12-30 多语言布局复核

204:5638 在工具包范围内保持视口居中。204:5827 卡片按行等高。 核对范围与本地证据见[五语布局记录](site-i18n.md#2026-12-30-逐页五语布局核对)。


### 2026-12-30 保障卡和常见问题

143:2528、143:3624。桌面首屏收起高度 757px，四张保障卡收起 262px。收起时详情高度清零，第一条 FAQ 的 143:2605 仅在打开后参与测量和无障碍阅读。复测四张卡、问答和文章弹窗。[源文件和回归记录](site-i18n.md#2026-12-30-逐页内容和交互复核)。

## 2026-12-30 窄屏就医工具

本轮连接与逐节点比较见 site-i18n.md 最终本地复测。143:2528 桌面及 204:5650 等阶段的设计未随本批修改改变。900 及以下使用自适应版本。原 304/305 高和三行 963 高在长译文下越界，现移除固定行高，保持图标 32、内距 24、列间距 24 和最小卡片高度 300。701 到 767 将侧栏置顶，两列共享图标、标题、正文和操作行。700 及以下单列。见 artifacts/contact-b02-b04/trust-probe.jpg 和 trust-after.jpg 的 768 马来语对比，以及 breaks/summary.json。此处只验证响应式修正。
