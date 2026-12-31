## 2026-11-17 保险初步评估纠错（验证进行中）

- 仅凭保险公司名、时间和是否垫付不能判断具体保单保障或直赔资格；修正原逻辑在空表单也展示“覆盖可能性高、建议直赔”的问题，结果改为待核实。实际保障以保单及保险公司核准为准。当前源比对及最终验收仍待完成。

# 保险指南

## 2026-10-29 主帧与展开态文案核对

- 主帧标题 `419:259` 为“三条报销路径”；路径展开帧 `419:946` 为“保险报销三条路径”。两者沿用各自源参数（40px/40px、600、`#1E3A5F`），分别映射到 `.insurance-paths h2` 的收起/展开状态。
- 依据已留存的主帧 `native-parameters-2026-09-29.json` 与展开帧逐节点 `dev-mode-2026-10-29.json`，先记录状态差异再调整 Vue；不得用整页平均像素差掩盖文案缺失。

- Route: `/insurance`
- Figma frame: `保险指南`
- Node ID: `419:31`
- Source baseline HTML: `docs/figma-source/insurance/frame.html`
- Source baseline CSS: `docs/figma-source/insurance/styles.txt`
- Source asset manifest: `docs/figma-source/insurance/assets.json`
- Source extraction run: `2026-09-24`, Dev Mode root HTML plus recursively expanded 798-row Layers inventory
- Desktop frame: `1440 x 6211px`
- Mobile frame: responsive implementation verified at `390 x 844px`; Figma has no separate mobile source frame
- Status: verified

## Desktop revision source — 2026-10-29

- Current live Design connection verified through the bundled browser-client and IAB, file `s6gMozOqPBJFujindYruwb`; current source downloaded as `/Users/hhm/Downloads/寰宇云医 (11).fig` at 2026-10-28T23:44:46.838Z. Full current-scope comparison is `artifacts/figma-source-gate/insurance-current-2026-10-29.json` and reports unchanged `419:31`, `419:832`, `419:943`, and `419:1118`.
- Assessment `419:832`, scenario expansion `419:1118`, and path expansion `419:943` have complete parent-first Layers and Dev Mode records in `docs/figma-source/insurance/revision-2026-10-29/`. The native discovery files remain marked provisional; the separate Layers cross-check records contain the actual UI cross-check.
- Hidden paragraphs `419:947/948` and `419:1124/1125` stay hidden. Presence in a source export is not visibility.
- Assessment: 1440×1150, image fill 132.937%×128.299% at −237.171/−92.103; form 1008px with 24px columns; result `419:899` 1008×388 with 32px padding and 1px border; columns 459×208.
- Scenarios: 1440×1093; cards `419:1128/1153/1179` are 389.333px wide and 813/741/789px high, 24px padding, 80px icon/body gap. Detail blocks use 16px padding and 16px/24px text; notes use DM Sans 14px/21px.
- Paths: 1440×1026; cards `419:950/1006/1062` are 389.333×746, 24px padding/gap; action includes 16px top padding and 14px text; body starts at y586, fact grid at y742. Fact cells are 162.667×74 with 16px padding, 8px inner gap, 20px/20px weight 600 value and 14px/14px label.
- Desktop verification passed in development and production. Mobile source and implementation remain deferred by user.

## Mobile correction — 2026-10-10

The comparison's 680px minimum-width ancestor was clipped by the patient shell, despite document scrollWidth equaling the viewport. Up to 700px it is now a fluid four-column table with wrapping 14px cells; the heading and note stay inside the same page gutters. Up to 900px scenario/path cards stack and sections grow with their copy/expanded content, avoiding tablet fixed-height clipping. Mobile partner imagery keeps the full source track at 50% scale (1785 x 236px tiles), with fixed edge fades; it is no longer reduced to a whole desktop matrix inside one phone width. Source node IDs, source content and desktop geometry remain unchanged. Phone/tablet evidence and expanded states are captured under ignored `artifacts/mobile-responsive-2026-10-10/`.

## Expanded Figma States (2026-09-30)

| Figma node | State | Implemented UI | Source frame height |
| --- | --- | --- | ---: |
| `419:832` | Assessment result beneath the hero form | `.insurance-assessment-result` | 1150px |
| `419:1118` | Three medical scenarios expanded | `.insurance-scenario-detail` in each card | 1093px |
| `419:943` | Three reimbursement paths expanded | `.insurance-path-detail` in each card | 1026px |

- `立即评估` now opens or closes the result within `/insurance`; it does not navigate to `/report`.
- All three scenario cards and all three reimbursement cards expand independently, including their action labels and chevrons. The selected scenario keeps the Figma blue outline.
- The insurer partner matrix from source node `419:451` uses the same unfaded insurer-card source and fixed edge fade as the homepage partner marquee. Only the cards move; the edge overlays remain fixed. It pauses on hover and remains static under reduced motion.
- Expanded desktop section heights were checked at 1440px: scenarios 1093px and reimbursement paths 1026px. Assessment expansion keeps the hero at 1150px. Mobile at 390px has no horizontal page overflow.

## Layer Mapping

The complete, ordered source inventory is stored in `docs/figma-source/insurance/layers.csv`. The complete 798-node mapping to concrete Vue targets is stored in `docs/figma-source/insurance/node-map.csv`; no source row is omitted.

| Figma Node ID | Figma layer name/type | Parent Node ID | Vue component/element | Dev Mode values copied | Asset/state notes |
| --- | --- | --- | --- | --- | --- |
| `419:31` | 保险指南 / frame | root | `.insurance-page` | 1440x6211, vertical page frame | Route root |
| `419:32` | Body / frame | `419:31` | `.insurance-page`, `PatientHeader`, `PatientFooter` | relative body, `#F9FAFB` | Shell composition |
| `419:33` | Main Content / frame | `419:32` | `.insurance-page > section` | vertical Auto Layout | Eight ordered sections |
| `419:34` | Section / frame | `419:33` | `.insurance-hero` | 1440x757; padding 180/112/96; 60 gap | Image fill and assessment form |
| `419:101` | Section / frame | `419:33` | `.insurance-scenarios` | content 1440x390 plus 96px top/bottom padding; outer 582 | Three 302px cards |
| `419:153` | Section / frame | `419:33` | `.insurance-steps` | content 1440x595 plus 96px top/bottom padding; outer 787/788 | Four state controls and detail panel |
| `419:256` | Container / frame | `419:33` | `.insurance-paths` | content 1360x498; 40px sides, 96px top/bottom; outer 1440x690 | Three reimbursement cards |
| `419:380` | Section / frame | `419:33` | `.insurance-compare` | content 1440x475 plus 96px top/bottom; outer 667 | Comparison table |
| `419:445` | Section / frame | `419:33` | `.insurance-partners` | content 1440x599 plus 96px top/bottom; outer 791 | Exact 1440x472 partner matrix |
| `419:585` | Container / frame | `419:33` | `.insurance-faq` | content 1440x875 plus 96px top/bottom; outer 1067 | Two-column accordion |
| `419:678` | Section / frame | `419:33` | `.insurance-cta` | content 1440x220 plus 96px top/bottom; outer 412 | Three consultation entries |
| `419:711` | Footer / frame | `419:32` | `PatientFooter.vue` | shared 458px footer | Shared patient shell |
| `484:1651` | Header / frame | `419:32` | `PatientHeader.vue` | absolute 64px header | Shared patient shell |

## Sections

| Section | Node ID | Width | Height | Container/Grid | Notes |
| --- | --- | ---: | ---: | --- | --- |
| Hero | `419:34` | 1440 | 757 | 1136 heading, 1120 three-column form | Exact Figma fill from node `419:34` |
| Scenarios | `419:101` | 1440 | 582 | 1216, 3 columns, 24 gap | 302px cards, 24 radius |
| Reimbursement steps | `419:153` | 1440 | 788 | 1216, four equal steps | Dark `#1E3A5F` stage |
| Reimbursement paths | `419:256` | 1440 | 690 | 1216, 3 columns, 24 gap | Blue/orange/navy rate panels |
| Comparison | `419:380` | 1440 | 667 | 1216 table | 56px rows, 10px row gap |
| Insurance partners | `419:445` | 1440 | 791 | 1216 heading; 1440 matrix | Full-bleed matrix retained |
| FAQ | `419:585` | 1440 | 1067 | 389.33 + 1fr, 80 gap | First item open by default |
| CTA | `419:678` | 1440 | 412 | 1216 centered | Three exact button variants |

## Typography

| Element | Node ID | Font | Size/Line Height | Weight | Color |
| --- | --- | --- | --- | ---: | --- |
| Hero heading | `419:37` | PingFang SC | 64/96 | 600 | `#143162` |
| Hero subtitle | `419:39` | PingFang SC | 20/29 | 400 | `#5B606A` |
| Form label | `419:75` | PingFang SC | 16/16 | 500 | `#1E3A5F` |
| Form value | `419:77` | PingFang SC | 16/16 | 400 | `#9CA3AF` |
| Section heading | `419:106` | PingFang SC | 40/40 | 600 | `#1E3A5F` |
| Card title | `419:116` | PingFang SC | 24/24 | 600 | `#1E3A5F` |
| Card body | `419:121` | PingFang SC | 16/24 | 400 | `#4B5563` |
| FAQ heading | `419:589` | SF Pro | 40/40 | 700 | `#1E3A5F` |
| FAQ question | `419:596` | PingFang SC | 24/28.8 | 600 | `#1E3A5F` |

## Components And Spacing

| Element | Node ID | W x H | Padding/Gap | Radius/Border/Effect |
| --- | --- | --- | --- | --- |
| Select field | `419:76` | fill x 56 | 16 horizontal | 16 radius, 1px `#DBEAFE` |
| Primary CTA | `419:97` | hug x 52 | 24 horizontal, 16 vertical, 8 gap | 14 radius, `#1E3A5F` |
| Scenario card | `419:111` | 389.33 x 302 | 24 padding, 80 major gap | 24 radius, `#F5F6F7` |
| Step marker | `419:162` | 80 x 80 | 20px outer ring | circular, active cyan ring |
| Reimbursement card | `419:263` | 389.33 x 410 | 24 padding/gap | 24 radius, white |
| Rate panel | `419:273` | fill x 72 | 12 padding | 16 radius |
| FAQ row | `419:591` | fill | 24 vertical | 1px divider |
| CTA button | `419:686` | hug x 52 | 24 horizontal, 16 vertical, 8 gap | 14 radius, -4px shadow |

## Assets

| Asset | Node ID | Export/Fit | Project Path |
| --- | --- | --- | --- |
| Hero image fill | `419:34` | PNG, cover/center | `public/images/figma/insurance/hero.png` |
| Planned treatment icon | `419:112` | SVG 32x32 | `public/images/figma/insurance/Icon-17.svg` |
| Emergency icon | `482:1351` | SVG 32x32 | `public/images/figma/insurance/Icon-15.svg` |
| Complication icon | `419:139` | SVG 32x32 | `public/images/figma/insurance/Icon-11.svg` |
| Condition check | `419:280` | SVG 20x20, repeated from exact exported source | `public/images/figma/insurance/Icon-10.svg` |
| FAQ chevrons | `419:599`, `419:612` | SVG 24x24, expanded/collapsed | `public/images/figma/insurance/Icon-7.svg`, `public/images/figma/insurance/Icon-6.svg` |
| Online service | `419:687` | SVG 20x20 | `public/images/figma/insurance/Frame.svg` |
| Email consultation | `419:691` | SVG 20x20 | `public/images/figma/insurance/Icon-8.svg` |
| Video consultation | `419:696` | SVG 20x20 | `public/images/figma/insurance/Icon-5.svg` |
| Partner matrix | `419:451` (same insurer-card source as home `143:854`) | Unfaded 3570x472 desktop loop; 1440x472 mobile crop | `public/images/figma/partners-track.webp`, `public/images/figma/partners-mobile-track.webp` |

## Prototype And Motion

| Interaction | Figma/Octagos Reference | Trigger | Timing/Easing | Mobile Fallback |
| --- | --- | --- | --- | --- |
| Scenario selection | Card state | click, Enter, Space | 280ms `cubic-bezier(.22,1,.36,1)` lift/fill | stacked card state |
| Reimbursement step | Authored detail state | click marker | immediate data swap; stable 788px stage | compact markers, detail follows |
| Assessment result | Figma state `419:832` | click `立即评估` | 420ms accordion; static under reduced motion | result stacks into one column |
| Scenario details | Figma state `419:1118` | click a scenario card or its action | independent 420ms accordion | stacked cards |
| Reimbursement path details | Figma state `419:943` | click a path card or its action | independent 420ms accordion | stacked cards |
| Partner matrix | Figma asset `419:451`, homepage loop pattern | continuous horizontal track, pause on hover; fixed 160px edge gradients | 120s linear; static under reduced motion | viewport-width track with fixed 40px gradients |
| FAQ accordion | Expanded/collapsed chevrons | click question | shared reveal plus exact state icon | one-column accordion |
| Card entrance | Octagos reveal vocabulary | viewport entry | shared 620-720ms eased reveal with 70ms stagger | reveal disabled below 768px |
| Buttons/cards | Octagos hover vocabulary | pointer hover | 240-280ms lift and shadow | no transform on coarse/reduced motion |
| Reduced motion | accessibility fallback | media query | all added transitions disabled | complete static layout |

## Verification

### Current desktop source and behavior re-check — 2026-10-29

- Current Figma reference export: `artifacts/figma-insurance-2026-10-29/figma-reference-current.png`; local desktop evidence: `artifacts/figma-insurance-2026-10-29/development-full.png` and `production-full.png`. Native 2x development comparison is `0.791162%` changed pixels / `0.853607%` nMAE; production is `0.783759%` / `0.855038%`, after the permitted one-pixel fractional page-bottom normalization. Reports: `development-qa.json`, `production-qa.json`.
- The current expanded-state references remain the authored Figma frames `419:832`, `419:1118`, and `419:943`. Local captures are `development-assessment.png`, `development-scenarios.png`, and `development-paths.png`; changed-pixel ratios are `0.581%`, `0.622%`, and `0.446%`, with nMAE `0.921%`, `0.929%`, and `0.786%` respectively.
- Desktop behavior passed at 1440px: assessment expands and closes in place; all three scenario cards and all three reimbursement cards independently expand from the card surface; FAQ rows use the authored accordion state; the partner track continuously loops, keeps fixed edge fades, pauses on hover and stops under reduced motion. No broken images or horizontal overflow; runtime errors `0`.

- Figma reference screenshot: `docs/figma-verification/insurance/figma-desktop-419-31.png`
- Local desktop screenshot: `docs/figma-verification/insurance/desktop-section-01.png`
- Additional desktop crops: `desktop-section-02.png` through `desktop-section-07.png`, reviewed section by section at a 1440x900 viewport.
- Local mobile screenshot: `docs/figma-verification/insurance/local-mobile-390.png`
- Post-interaction-fix mobile evidence: `artifacts/interaction-audit/insurance-mobile-517.jpg`
- Mobile geometry: 390px viewport, 384px body content width, no body overflow, no broken assets; comparison table scroll is intentionally contained inside `.insurance-compare`.
- Interaction evidence: scenario index 1 activated; step 02 detail rendered; the assessment result, three scenario details, and three reimbursement path details open in place and can remain open independently; FAQ item 2 expanded.
- Desktop geometry: section sequence `757 + 582 + 788 + 690 + 667 + 791 + 1067 + 412 = 5754px`; page plus shared 456px footer is 6210px versus 6211px source raster rounding.
- Verification run: `2026-09-29`
- Latest desktop diff: `docs/figma-verification/insurance/2026-09-29/geometry.json` (`0.72%` changed pixels using native 2x comparison; source height `6212px`, local height `6211px`)
- Partner marquee correction verified 2026-09-30: `docs/figma-verification/insurance/2026-09-30/partners-{1440,768,390}-{start,mid,seam}.png`. The 1440px resting crop differs from the Figma `419:451` matrix by 0.790% mean pixel value; loop seam difference is 0 at all three widths. No page-level horizontal overflow. Fixed edge fades remain stationary; hover pauses and reduced-motion disables the animation.
- Remaining differences: none

## 2026-12-01 手机布局复测

- 报销条件展开后允许较长单词在容器内折行。对比了展开分支 `419:943`，来源见 `artifacts/mobile-audit-20261201/source-insurance.json`；五语路径、条件、常见问题和评估界面见 `artifacts/mobile-audit-20261201/verify-states-final/`。

### 2026-12-30 多语言布局复核

方案与路径卡按行等高，窄屏对照表按完整词宽排版。 核对范围与本地证据见[五语布局记录](site-i18n.md#2026-12-30-逐页五语布局核对)。


### 2026-12-30 三列卡片展开

419:31 就医场景和报销路径，标题 419:259、419:946。桌面场景卡的图标 32px，标题上间隔 80px，路径卡各段间隔 24px。四条共享网格行对齐摘要和操作，展开的卡片独占第五行。中文场景卡最小高度 302px，路径卡沿用 410px 的最小高度设定，长译文按内容增加高度。900px 及以下保持单列。[源文件和回归记录](site-i18n.md#2026-12-30-逐页内容和交互复核)。

## 2026-12-30 保险筛选栏

本轮连接和全量源对照见 site-i18n.md 最终本地复测。419:31 内 419:72 选择框保持高度 56、行间距 16。701 至 1199 宽度下左右留白 24，允许标签换行，选择框限制在所属列。展开详情时保留共享操作行的 24 底部内距。见 artifacts/contact-b02-b04/ok-insurance768.jpg 和 breaks/summary.json，含 901 的三项展开与收回。
