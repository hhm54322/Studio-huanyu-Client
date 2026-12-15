# 种植牙落地页

- Route: `/dental-implant` (`patient-dental-implant-landing`); `/dental/implants` remains separate.
- Figma frame: `修改` — `落地页-中` `5393:73` (375 × 8211), `落地页-英` `5393:732` (375 × 8837), `落地页` `5393:1345` (375 × 812, interaction reference).
- Additional cases: `5402:1606` (Chinese) and `5403:1632` (English). Shared footer addition: `5394:1603` / `5394:1604`, after About in `5249:1012`, 14px / 20px, SF Pro 400, −0.15px, #9CA3AF.
- Live Design/Layers/Inspect confirmed in session `01a0bebd-b6f9-7fd3-bf5a-b79501589b80`, IAB `2`, tab `1`, at `2026-12-14T03:20:25.559Z`. Source export `(78).fig` SHA-256 `042c5d1e0761277a320fd3115b2ff09b06424723c46d53800729ff4c565b14ab`; second export `(79).fig` captures the updated second cases as separate frames.
- Source baseline HTML: `artifacts/dental-landing-20261214/revision-82/baseline-zh.html` (English: `baseline-en.html`).
- Source baseline CSS: `artifacts/dental-landing-20261214/revision-82/baseline.css`.
- Source asset manifest: `artifacts/dental-landing-20261214/revision-82/assets.json`.
- Source mapping: `artifacts/dental-landing-20261214/revision-82/node-map.json`; runtime projection under `src/data/implant-landing/`.
- Desktop frame: none authored. Adapt the content to the existing patient shell and a desktop grid.
- Status: implementation; five-language and shared navigation browser QA passed; full live-node fidelity gate outstanding.

## Layer Mapping

The generated per-node list records the exact native hierarchy, visibility, native geometry, visual parameters, runtime `data-figma-node`, and exceptions. Browser/status chrome represents the source presentation environment and is not recreated inside the web page.

## Sections

| Section | Chinese | English |
| --- | --- | --- |
| Landing navigation | `5393:89` | `5393:734` |
| Hero | `5393:109` | `5393:754` |
| Expert profile | `5393:194` | `5393:806` |
| Expert video | `5393:230` | `5393:842` |
| Missing teeth | `5393:231` | `5393:843` |
| Cases | `5393:268` | `5393:890` |
| Technology | `5393:303` | `5393:925` |
| Cost | `5393:372` | `5393:983` |
| Coordination | `5393:435` | `5393:1044` |
| Timeline | `5393:500` | `5393:1109` |
| Aftercare | `5393:578` | `5393:1187` |
| FAQ | `5393:615` | `5393:1224` |
| Final WhatsApp CTA | `5393:666` | `5393:1275` |
| Landing disclosure/footer | `5393:679` | `5393:1292` |

## Typography

Chinese headings use PingFang SC (hero 36/50px; section headings typically 32/42px), with source-specific rich runs. The English has separate authored geometry and uses PingFang SC and Roboto, with headings generally 32/38px. Exact text/run properties are recorded in the source parameters.

## Components And Spacing

Mobile content width and offsets are preserved from the 375px vectors/frames. The primary CTA and floating WhatsApp controls retain source shapes. The cases own separate authored card states. FAQ opens one entry at a time and starts collapsed following the site-wide accordion requirement; the expanded first answer is recorded in the design.

## Assets

| Asset | Node ID | Export/Fit | Project path |
| --- | --- | --- | --- |
| Expert video | `5393:230`, `5393:842` | Uploaded MP4; H.264 web rendition, on demand | `/videos/implant-landing/doctor.mp4` |
| Case video | `5393:281`, `5393:903` | Uploaded MP4; H.264 web rendition, on demand | `/videos/implant-landing/cases.mp4` |
| Hero, illustrations, photos, exact vector paths and video posters | `5393:109`, `5393:754`, `5393:286`, `5402:1607`, `5403:1633` | Native artwork, rendered as WebP or source vector path; paint mapping in the manifest | `/images/figma/implant-landing/` |

## Prototype And Motion

Figma interaction frame `5393:1345` shows WhatsApp and Facebook. The mobile shortcut appears once the visitor scrolls. Video playback, case arrows/dots/swipe, language selector and navigation are wired locally; no new report or hospital business logic. The case and FAQ transitions honor reduced motion. Unconfigured social destinations remain non-interactive.

## Verification

### 悬浮联系方式勘误（2026-12-14）

- 官方 `(86).fig` 相对实施导出 `(82).fig` 的落地页及浮栏源不变（仅之前已匹配的英语 FAQ `5433:1837` 文案变化）。比较报告 `artifacts/mobile-nav-fixes-20261214/source-start.json`，连接证据见公共 [导航参数](patient-navigation.md)。
- `5393:1482` → 181×40px 悬浮联系方式；`5393:1487` → 40×40px Facebook 链接，实时 Inspect 确认 140px 圆角。`5393:1488–1491` 为内部绘制层，应裁在父链接圆角内；保留原阴影、键盘焦点和链接。
- 页脚六图标容器：中文 `5393:691`、英文/其他外语 `5393:1304`，高 32px，Dev Mode 间距 12px；首个图标与整行顶部对齐。移动端保留首屏 120px 内不显示悬浮栏；下滚到这一排进入视口时隐藏整条，向上滚出视口恢复。桌面不套用这套悬浮逻辑。
- 交付前 `(87).fig` 源对比 `artifacts/mobile-nav-fixes-20261214/source-final.json` 无新的落地页差异。440×956 中文截图验证圆角、中段显示、页脚隐藏、滚回恢复；320×680 英文页脚和切回中文后的触发位置通过。证据见同目录 `implant-440-floating.png`、`implant-440-footer.png`、`qa.json`。

### Shared mobile navigation and five-language extension

- Current official export `(84).fig` `2026-12-14T05:44:46.969Z`, SHA-256 `0276d254be80d68f1a567a3262456a2cf8c630eabcd57bf156ec2db46d625192`; live Design/Layers/Inspect verified `2026-12-14T05:44:38.010Z`, IAB `2`, source tab `1`. Compared all landing frames/states, footer, old main-site mobile header `1528:117` and both main-site menu states. The only substantive diff from the implementation export is the already-matched English question `5433:1837`; no new dropdown candidates.
- `PatientHeader` owns the shared mobile navigation: left language, centered logo, right full main-site menu. Landing header adopts source `5393:89/734`: `#04162E`, 375px baseline, x16 inset, first row 50px including 10px top padding; 67×28px language chip (`5393:91/736`), 123×40px exact logo paint (`5393:99/744`), 24px hamburger (`5393:101/746`). Its booking row `5393:105/750` is kept immediately below the shared sticky row and scrolls with landing content. Main-site pages use the same controls on a white background and the existing dark-logo asset. Main menu keeps the common Design states `1555:422` (375×497) / `1555:500`; no landing-only shortcut list.
- Landing footer `5393:679/1292` has fill `#021D2E`. Bottom safe space for fixed contact buttons must be inside this background, not an external collapsing margin.
- Later requirement supersedes the earlier two-language limit: header, landing content, case captions, FAQ and SEO support zh/en/id/ms/pt. Chinese and English retain authored type and source nodes; the new locales use the English geometry with localized copy, allowing wrapping where space is available and concise labels in small badges.
- Final export `(85).fig` `2026-12-14T06:03:04.268Z`, SHA-256 `223f8edc5a7e5710dc6c732374eaca77886d1c9db4b3f0212d46881aa7e5f7c9`; only the previously recorded `5433:1837` difference from `(82).fig`. Live navigation source node `5393:89` reverified at `2026-12-14T06:13:00.399Z`.
- Browser evidence: `artifacts/dental-landing-20261214/shared-nav/`. Landing tested at 320/375/440/768/1440 across all five locales, including both case states and all 21 new-language FAQ entries. At 440×956 the scroll position reached 8496/8496 with the shared header at y=0 and the bottom pixel area inside the #021D2E landing background. Main and landing use the same 10 menu entries with the existing specialties expansion; checked 21 public routes for the single white header and six representative routes for scroll behavior. Locale switching retains acquisition query parameters and does not jump to the top.

### Mobile nav and case/feature correction (2026-12-14)

- Current official export `(81).fig`, `2026-12-14T04:00:50.625Z`, SHA-256 `83a3f05467ea9f4f8179b499246d31379e298cae39efd2d98a4123bcd89de3ec`. Live Dev Mode verified at `2026-12-14T04:00:28.167Z`, session `01a0bebd-b6f9-7fd3-bf5a-b79501589b80`, IAB `2`, tab `1`. Full-file comparison to the implemented `(79).fig` found no changes in the three landing frames and no new same-name frames. New layers belong to the separate second-case cards `5402:1606` and `5403:1632`; their imagery is outside this correction.
- `5393:89` / `5393:734` → landing navigation section, 375 × 106, #04162E. Top row at x16/y10, 343 × 40. `5393:91` / `5393:736` → language toggle at x16/y16, 67 × 28, 8px radius, white 10% fill and #C9A227 30% inset stroke. `5393:100` / `5393:745` → navigation toggle at x292/y18, 67 × 24, 43px left padding to the 24 × 24 white icon.
- Historical note: there was no distinct landing menu state in the long-page Figma sources. The later requirement explicitly substitutes the shared main-site menu and language picker, as described above.
- `5393:299` / `5393:921` → current case dot, 10 × 10 #D19F00 fill, no stroke. `5393:300` / `5393:922` → inactive dot, 10 × 10, 2px inset #003C7B ring. Transfer the authored active/inactive styles when the selected case changes.
- `5393:346` / `5393:967` → technology card 04 title, Chinese 「全对4」 37 × 14 and English “All-on-4” 50 × 14, 14px/14px, weight 500, #FECA33. Keep both titles on a single line without altering the surrounding cards.
- `5393:315` → technology introduction paragraph, 328 × 48, PingFang SC Regular 14px/24px, #13202A. Use the two lines in Dev Mode verbatim: 「VIIV 技术适用于部分复杂病例。」and「您是否适合接受 CBCT 检查和临床医生评估将决定。」 `5393:318` / `5393:939` → illustrated All-on-4 card, authored rich text runs at 16px/26px including the gold #FFD340 closing line. `5393:382` → cost comparison subtitle, PingFang SC Regular 12px/12px, reads 「种植牙 · 牙冠 · 诊断 · 术后护理」. Remove all hand-edited page-body text and automatic font shrink rules.
- Export `(82).fig`, `2026-12-14T04:09:36.430Z`, SHA-256 `d11cdb98a008a576b00c98078a214191849095ee307ba0c1b24ddd1223342abf`: separate expanded FAQ answer frames `5433:1671` (Chinese) and `5433:1735` (English), plus second-case photo captions under `5422:1659` / `5422:1660`. Questions map to the long frame, captions to the second-case frames, answers in order to `5433:1691/1698/1705/1712/1719/1726/1733` and `5433:1792/1800/1808/1816/1824/1833/1841`. The Chinese supplemental answer 2 repeats answer 1 in the source; do not write a new answer on behalf of the designer. FAQ remains collapsed initially and one-at-a-time.
- Pre-delivery export `(83).fig`, `2026-12-14T04:18:53.240Z`, SHA-256 `c8059f7b4b837bd260c91bf6acb9a68886fbb783fbcf088c756fbd5a6a3937bf`. The one changed layer, `5433:1837`, now reads “Will someone speak English?” (Roboto 14px SemiBold), matching the existing long-frame entry `5393:1272` and the rendered question. No other substantive changes or asset gaps. Live inspection/handoff was reverified at `2026-12-14T04:22:54.538Z` on that node in the same IAB tab.
- Landing page locale choices are Chinese and English only; all other site routes retain the existing locale set.
- Evidence: `artifacts/dental-landing-20261214/revision-82/` contains the updated source projection, comparison JSON, full mobile/desktop captures, 320px expanded menus, the paired design/mobile overview, and browser audits. The browser compared 156 rendered text nodes per language in case 1 and 161 per language in case 2, including authored text, CSS font size, line-height and weight; verified 14 FAQ interactions, 320/375/390/430/768/1440 widths, and preserved campaign query/fragment when recovering unsupported language URLs. The two English header labels reflect the actual selected language rather than the Chinese placeholder in the English Figma frame.

- Historical verification: `2026-12-14T03:47:03Z`, before the revisions above; kept top-level in `artifacts/dental-landing-20261214/`.
- Figma reference screenshot: `/Users/hhm/Downloads/落地页-中.png` (also `落地页-英.png`).
- Local mobile screenshots: `artifacts/dental-landing-20261214/revision-82/zh-full-375.jpg` and `en-full-375.jpg`.
- Local desktop screenshots: `artifacts/dental-landing-20261214/revision-82/zh-full-1440.jpg` and `en-full-1440.jpg`.
- Type-check, production bundling, SEO and i18n tests passed. `audit:figma` still cannot mark the landing page verified because full live per-node inspection remains outstanding; the full-site audit also has historical evidence issues outside this page.
- Remaining differences: desktop is an adaptation, not a Figma-authored PC frame; mobile omits iOS/WeChat presentation chrome and defaults FAQ closed. Native hierarchy/properties were read from the full export and sampled in live Inspect, but not every node individually in live Dev Mode. Rendered fonts use project/system fallbacks where the exact Figma face is unavailable; no pixel-identical claim.
