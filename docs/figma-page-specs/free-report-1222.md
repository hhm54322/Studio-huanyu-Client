# 免费报告结果页 2026-12-22
- Route: /report?submissionNo=…
- Figma frame: 修改 / 免费报告（含 01–09 的长稿）
- Node ID: 5522:2888
- Source baseline HTML: `artifacts/report1222/baseline.html`
- Source baseline CSS: `artifacts/report1222/baseline.css`
- Source asset manifest: `artifacts/report1222/assets.json`
- Source extraction run: 10:17 UTC，figma-connect.mjs IAB 2、tab 1，Design、Layers、Properties 通过，正式导出 92，10:20:09 UTC，SHA256 54b934f20767ebcc1fd785f09da304514de96138293e71bfb4302305648a4903
- Desktop frame: 1440 × 13093.9296875
- Mobile frame: 沿用首页响应式逻辑
- Status: verified — 两份中文测试报告，动态数据自适应，按约定的布局测量误差小于 1% 验收。

## Layer Mapping
artifacts/report1222/ 下的 start.json 和 start-read.log 对照 12 月 8 日原稿，旧 5249:54 已移除，5520:1837 无九段导航。tree.json 为原生父子、次序、显隐、属性记录，nodes.json 包含布局和样式，mapping.json 按节点映射至 FreeReportResult.vue、导航和既有公共组件，tree.txt 列出逐项尺寸位置。设计示例值由现有报告数据驱动，保持真实匿名专家预览、报价和支付流程。

## Sections
5522:2934 背景 #F8FAFC，内容宽 1120，间隔 24。5522:2985 摘要的内边距 32，间隔 20，圆角 24。标题起点按 3069、3358、3533、3623、3871、4040、4176、4254、4470。家属提示 4529 和声明 4546 不单列编号。报告内容自适应增高。

## Typography
正文苹方 14/24，标题 16/24 600，主标题 24/36 600，评分 60/60 600。逐项样式见 baseline.css。

## Assets
| 图层 | Node | 位置 |
| --- | --- | --- |
| 升级背景 | 5522:4116 | public/images/figma/report-1222/upgrade.webp |
| 基本信息 | 5522:2995 / 3000 / 3004 / 3010 | public/images/figma/report-1222/ |
| 服务项 | 5522:4278 / 4327 | public/images/figma/report-1222/ |
| 专家区勾选 | 5522:3947 | public/images/figma/report-1222/3947.svg |
| 解锁标题 | 5522:3991 | public/images/figma/report-1222/3991.svg |
| 解锁内容 | 5522:4003 | public/images/figma/report-1222/4003.svg |
| 解锁按钮 | 5522:4027 | public/images/figma/report-1222/4027.svg |

## Behavior
5522:4664 九段导航按首页 HomeProcessRail 的阅读线与滚动更新方式。桌面位置 x=12，36 圆点，60 行高。窄屏横向吸顶。保留 PDF 下载、返回、咨询、升级、图例和常见问题。

## Verification
- Figma reference: artifacts/report1222/source/full.png

- Verification run: 2026-12-22 10:31 UTC，正式导出 93（148a405bc37dcc1445f83836a671ed893b59b9def3b20718cf3dd0103271fda5）。IAB Inspect 实读 5522:2888 高 13094、5522:4664 宽 36 高 540，背景线 #E3EBF4，圆点文字 #5F7488，选中 #16324F。artifacts/report1222/final.json 复查旧实施基线，delta.json 覆盖全文件 62671 节点及报告 1805 节点，两次导出无变更。
- Local desktop screenshot: `artifacts/report1222/releaseqa/npc-1440-zh.png`
- Local mobile screenshot: `artifacts/report1222/releaseqa/dental-390-zh.png`
- figma-connect.mjs 会话 01a278b5-247f-74d1-b439-3cf4fc81d4f6，IAB 2 tab 1，2026-12-22 13:04:57、13:14:00、13:22:00、13:27:01 UTC 读取 Design、Layers、Inspect。修改 / 免费报告 5522:2888，导航 5522:4664。以下正式导出相对实施基线 93 均经全量扫描。
- gate98.json · 2026-12-22T13:07:30.146Z · SHA256 453f0f38e6a8d58cfd035c83b78428204d0fa197001b94992e5c18da3e2c72f4
- gate99.json · 2026-12-22T13:16:32.768Z · SHA256 85516375b576c3089a36304885ed7ec6a12f5b39fbb814167e5165104f6c04de
- gate100.json · 2026-12-22T13:24:33.532Z · SHA256 e8077bdd7c89bf941ae0a7f0f7e41307e36cfbfb6f1f575a9911a326cf448c0a
- gate101.json · 2026-12-22T13:29:33.686Z · SHA256 e8770da265c8f291efb22289804ef81b87b62543df2ca925b002dee1ee256bd6
- 本次验收范围为 1440 px 的 28 个区块和选定内部布局，脚本 scripts/check-free-report-geometry.cjs。每份 356 项区块、标题属性和 70 项内部测量，最大偏差 0.1894%。零坐标按 1 px 分母，颜色和字体属性按字符串核对。容器高度采用实际子项高度结合源稿布局计算，不验证每个子项的固有高度。图表条数、医院数量、研究证据、专家匿名预览及未报价内容随数据变化。原生图像逐像素相同、所有嵌套元素一致及医学有效性均不在上述测量结论内。
- artifacts/report1222/ 下 releaseqa.log 记录多语言和多宽度回归，scoreqa.log 记录评分展开与研究分组，reportpages.log 记录下载 PDF 正文与网页截图逐页比对。网页工具栏与网站导航不计入 PDF 正文。source/full.png 为源节点 HTML 参数重建图。releaseqa 下 diff.json 记录含动态数据差异的逐区块视觉对照。
- Remaining differences: none
