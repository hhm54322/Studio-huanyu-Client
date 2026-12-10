# 国际患者网站 SEO

## 本轮范围

2026-12-02 根据甲方提供的诊断报告，核对 Google 官方文档及现有站点。公开页面共 28 个，覆盖中文、英语、印尼语、马来语、葡语，共 140 组元数据。首页英文标题为 `Medical Treatment in China & Patient Support | Univadoc`。

| 项目 | 原有情况 | 本轮实现 |
| --- | --- | --- |
| Title | 原始 HTML 只有品牌，客户端主要为导航名 | 每页独立标题，服务主题与品牌结合，五语分别撰写 |
| Description | 全站共用一句中文 | 五语页面分别描述服务、页面内容与就医准备 |
| 抓取到的 HTML | 各路由共用首页入口 | 构建生成页面及语言专属 head，Nginx 按路径和语言返回 |
| Canonical | 部分文章有标签，其他页面缺失 | 每个公开页面自引用，过滤归因及界面状态参数 |
| 多语言 | 依赖客户端切换 | 沿用 `?lang=zh/en/id/ms/pt`，补齐互相返回的 hreflang 及英文 x-default |
| 直达路由 | 新闻与种植牙页面的 Nginx 直达规则缺失 | 补齐 `/news` 与 `/dental/implants`，避免刷新和爬虫访问返回 404 |
| Sitemap | 21 个无语言地址 | 自动生成 140 个实际公开页面语言地址及 alternate |
| 结构化数据 | 缺失 | Organization、WebSite、WebPage、适用页面的 MedicalWebPage、BreadcrumbList，牙科医生页面使用 Person |
| 分享标签 | 缺失 | 页面专属 Open Graph、Twitter 标题和描述 |
| 浏览器缓存 | 多个页面共用一个 HTML 壳 | 按页面和语言区分匿名构建壳，复用哈希资源 |
| 报告详情 | URL 可能带报告编号 | 含报告/身份参数时返回 noindex、nofollow、nosnippet，移除公开 canonical 与结构化数据 |

中文页面保留中文标题及描述，其他语言使用对应语言。Google 建议标题与正文语言相符。标题和描述写成自然的业务介绍，长度由信息需求决定，搜索展示可能截断或改写。

本轮沿用已有语言参数 URL，避免改变用户分享和导航路径。Google 对新建国际站更推荐子目录或子域名，后续可单独规划 `/en/` 等迁移及 301，本轮不迁移语言路由。

## 后续内容与收录工作

- 完善牙科、肿瘤等已确认业务的独立内容页。费用、适应证、风险、周期、医生及医院关系由业务与医疗人员提供或复核。
- 现有患者指南为医疗及出行信息，后续补充真实作者、医疗审核人、发布日期与修订日期，再依据页面实际内容完善 Article 等标记。
- FAQ 标记应取自真实页面的问答，Google 对 FAQ 富结果有网站资格要求。评价星级的显示同样取决于 Google 规则和审核。
- 当前正文仍由 Vue 渲染，Google 可处理 JavaScript，其他爬虫的正文读取能力有差异。完整正文预渲染或 SSR 属于后续渲染架构工作。
- 诊断报告里的流量、权重、外链数和性能分数按其报告时点理解。实际索引、搜索词与点击使用 Search Console 核查，不能从标签插件推断已经收录或排名。
- 沿用当前内部转化埋点。会议已确认的外部统计工具接入按后续授权执行。

## 维护入口

- `src/seo/catalog.json` 为页面的五语标题和描述，内容更新时同步修改。
- `src/seo/metadata.ts` 统一生成 canonical、hreflang、分享标签及 JSON-LD，牙科医生索引保持与公开医生资料一致。
- `src/seo/apply.ts` 处理 SPA 页面及语言切换。
- `scripts/patient-seo-plugin.ts` 生成服务器 HTML 壳、sitemap 与 Nginx map。
- 构建产物 `seo-nginx-map.conf` 必须与同版 HTML 一起发布到 Nginx http 上下文。`sites-enabled/huanyu-web` 当前为实际文件，发布必须同时核对实际启用文件。
- `/index.html` 按 `$huanyu_seo_entry` 选择构建壳，保留响应的缓存策略。CDN 需要保留语言参数回源，参数页面遵循源站 private/no-store，禁止混用语言缓存。
- `pnpm run audit:seo` 检查元数据覆盖、重复、语言、私密页面隔离及页面语言缓存，新增公开路由后缺少元数据将失败。
- `scripts/seo-qa.cjs` 检查 140 组原始 HTML、40 次桌面/手机渲染、SPA/历史导航和报告 noindex。

## 官方依据

- Google 标题指南要求准确、简洁、页面独立并匹配正文语言，提醒避免关键词堆砌。[标题链接](https://developers.google.com/search/docs/appearance/title-link)
- Google 描述指南要求页面相关、可读的摘要，搜索结果可能采用正文生成摘要。[摘要与 description](https://developers.google.com/search/docs/appearance/snippet)
- 各语言 URL 应相互标记，并包含自身版本。[hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- 国际站建议不同语言提供不同地址，对新站 URL 规划倾向于目录或子域名。[多语言站点](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- Google 可渲染 JavaScript，服务端渲染与预渲染可以帮助用户和爬虫读取内容。[JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- JSON-LD 内容应与真实页面一致，搜索结果的增强展示由 Google 决定。[结构化数据](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)

## 本轮验证记录

- 正式版本 `20261202041508`。源站和公网均验证了 140 组页面语言 HTML，源站另检查 4 个报告/身份参数地址的 noindex。
- 公网 40 次桌面及手机渲染检查通过，SPA 导航、后退、语言 URL、canonical、描述及 JSON-LD 正确，运行错误为 0。
- 两个域名额外抽查 10 个 URL，响应与构建壳一致。已提交 284 条 CDN 刷新，控制台首末页抽查均为完成。
- Codex 内置网页实际核对首页、牙科的英语 title/description、6 个 hreflang、语言属性及结构化数据，并验证牙科刷新后标签正确。
- 用户截图确认 META SEO inspector 已安装到 Codex。网页自动化接口未暴露扩展按钮，桌面控制 Codex 被工具安全策略拒绝。因此插件检查面板尚未读取，不能将上述程序检查称作插件检查结果。
- 本轮不涉及可见布局改版，完整 Figma 视觉审核结果沿用各页面既有记录。
