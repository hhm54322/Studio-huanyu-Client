# /dental-implant · 2026-12-16 Muse 改版

本次由用户指定 Muse 共享作品 “Univadoc 种植牙落地页新版” 作为新设计源，不套用旧 Figma 5393:732 / 5393:73 排版。历史记录保留在 dental-implant-landing.md。其他路由仍沿用原设计。源链接和抓取文件在 artifacts/muse/ 下，frame1 为实际 HTML 和 CSS，en.json、zh.json 为两个语言状态，media/ 为原图。仅采用展示结构和素材，不执行共享作品脚本或引入第三方托管依赖。

- 基线 full1440.png (1440×6383)、full390.png (390×6709)，首屏 source1440.png、source390.png。结构与选择器一一对应 ImplantLandingView.vue。
- header.hbar 顶部固定、logo、WhatsApp、语言。hero 内 badge、h1、sub、pricecard、ticks、cta、trust 和 strip。四个 pain。docsec 内 doccard、docVideo。cases 内 case1Img、case2Img、caseVideo。why 下 ptable、warranty。steps 四步。final、footer、floatBtn。
- 系统字体，navy #0a2a4a、teal #0e9b8a、mint #e7f5f2。wrap 1080px，边距18px，520px 及以下16px。标题 clamp(38px,9vw,64px)，850，行高1.06。820px 起医生及病例双列、痛点四列。视频 9:16，380/340px。具体参数按 frame1 的 style 逐项保留。
- 浮动链接 hover/focus 展开，触屏首击展开4.5秒，第二次跳转，减弱动态时取消过渡。保留站内语言偏好、Ask Aning、来源追踪和 Meta 事件。

- Status: Muse 设计源本地实现与生产预览通过，未发布，不作为历史 Figma 稿的验收。
- 2026-12-16 二次读取共享作品，verify/ 下 frame1、en.json、zh.json 和 11 张图片与首次抓取逐字节一致。原有 8 张静态资源复用，新增 logo-univadoc.png、clinic-treatment.jpg 和 case1-zh.webp。继续使用 /videos/implant-landing/{doctor,cases}.mp4。
- 本地证据在 artifacts/muse/。原稿与生产预览分别为 source390.png、source1440.png 和 local390.png、local1440.png；整页为 full390.png、full1440.png、local-full390.png 和 local-full1440.png。首屏 940px 中从 y=90 起各 RGB 通道最大差值大于 10 的像素数均为 0。英文全高 6709 / 6383。保留原稿 1W+，建议甲方确认对外计量写法。
- 初版曾增加五语下拉，现已移除，页脚电话可点击，旁边为 Ask Aning 入口。初版 production.log、touch.log 覆盖 5 语言 × 11 宽度、6+5 WhatsApp 入口、Meta 队列、触屏首击展开和二次跳转、回顶和两视频播放进度，第三方请求拦截。types2.log、build.log、regression.log 分别对应类型、构建和 23 项测试。全站历史 Figma 审计另见 figma.log。

## 双语修订

按用户要求，落地页仅保留 EN 和中文。主站另外三种语言、旧链接和已保存的其他语言在此页回退英文，保留来源参数与主站偏好。SEO 旧地址映射到英文 HTML，站点地图只发布中英文。artifacts/muse/bilingual.cjs 已通过五语首页进入及返回、显式语言参数、偏好保护、按钮和两种语言下各六种宽度的检查，截图 bilingual.png。类型检查、构建和 23 项回归通过。
