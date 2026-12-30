# 移动端首页

- Route: /?lang=zh
- Figma frame: 移动端 / 01 首页，5599:9371 / 5599:9372
- Node ID: 5599:9372
- Mobile frame: 375 × 10017。网站内容 5599:9373，顶部 84 为设备区域。未实现设备状态、微信栏及系统手势条。
- Desktop frame: 4930:2932，沿用 home.md。
- Status: motion — 已完成中文移动首页的本地静态、交互及响应式测试。现网入口和示例值有差异，未标记为零差异。
- Source extraction run: IAB 2 tab 1, session 01a278b5-247f-74d1-b439-3cf4fc81d4f6, 2026-12-25T02:35:51.715Z，Design/Layers/Inspect 均可读。选择修改页之后按用户要求进入移动端。Inspect width 375px, height 10017px。展开图层并核对根、Frame 630、Frame 74 等。完整参数从官方 Design 原生导出递归读取，未逐个点击所有子层。
- 比对 artifacts/figma-source-gate/home-mobile25.json。实施基准 (47).fig 到 (118).fig 2026-12-25T02:45:48.466Z SHA-256 e6afda2470c0ea4056ceebfcd014db79de3b79826faca634e70478b889817d79。1598:98、5113:216 及旧长帧 1528:115 不在指定页面。新根共 1532 节点，含隐藏 9624，同名候选不覆盖当前根。
- Source baseline HTML: `docs/figma-source/home/mobile-1225/baseline.html`
- Source baseline CSS: `docs/figma-source/home/mobile-1225/sections.json` 内 css / layoutCss，按根子项顺序记录段落、位置、尺寸、字体、颜色和裁切。
- Source asset manifest: `docs/figma-source/home/mobile-1225/assets.json` 按 nodeId 记录图像及矢量，baseline.sha256 校验以上文件。
- Layer Mapping: mapping.json 每行依次为 ID、父 ID、顺序、组件、名称、Design 参数、文本。MobileHome.vue 由 HomeSourceNode 按 data-figma-node 渲染。头尾复用 PatientHeader 与 PatientFooter 业务入口。
- Prototype: 原生层未读到独立跳转目的地。沿用首页业务入口。官方参考图 ~/Downloads/01 首页.png（3x）。

## Layer Mapping

逐层参数和关联关系见 [mapping.json](../figma-source/home/mobile-1225/mapping.json)，展示树见 [sections.json](../figma-source/home/mobile-1225/sections.json)。MobileHome 使用页面独立的数据和控件表，按原图层顺序渲染。5599:9374 / 5599:10834 由公共导航和页脚负责。

## Sections

| Section | Node ID | Width | Height | Container/Grid | Notes |
| --- | --- | ---: | ---: | --- | --- |
| 公共导航 | 5599:9374 | 375 | 52.000 | 375 | 按源图层 |
| 首屏 | 5599:9388 | 375 | 400.000 | 375 | 按源图层 |
| 患者故事 | 5599:9421 | 375 | 575.118 | 375 | 轮播 |
| 就医流程 | 5599:9457 | 375 | 476.000 | 375 | 按源图层 |
| 选择中国 | 5599:9522 | 375 | 363.000 | 375 | 横滑 |
| 匹配医院 | 5599:9822 | 375 | 697.000 | 375 | 按源图层 |
| 费用安排 | 5599:9919 | 375 | 593.137 | 375 | 按源图层 |
| 返程跟进 | 5599:9995 | 375 | 593.327 | 375 | 按源图层 |
| 报告预览 | 5599:10070 | 375 | 736.000 | 375 | 按源图层 |
| 信任背书 | 5599:10101 | 375 | 416.000 | 375 | 按源图层 |
| 媒体 | 5599:10170 | 375 | 386.581 | 375 | 按源图层 |
| 疾病分类 | 5599:10213 | 375 | 478.000 | 375 | 按源图层 |
| 品牌历程 | 5599:10280 | 375 | 618.000 | 375 | 按源图层 |
| 团队 | 5599:10326 | 375 | 360.000 | 375 | 按源图层 |
| 全程陪伴 | 5599:10366 | 375 | 356.292 | 375 | 横滑 |
| 协调员 | 5599:10515 | 375 | 416.000 | 375 | 横滑 |
| 合作医院 | 5599:10582 | 375 | 448.000 | 375 | 横滑 |
| 专家团 | 5599:10621 | 375 | 374.000 | 375 | 横滑 |
| 实力 | 5599:10755 | 375 | 363.162 | 375 | 轮播 |
| 合作伙伴 | 5599:10790 | 375 | 384.000 | 375 | 轮播 |
| 咨询入口 | 5599:10799 | 375 | 372.000 | 375 | 按源图层 |
| 公共页脚 | 5599:10834 | 375 | 476.000 | 375 | 按源图层 |

## Typography

| Element | Node ID | Font | Size/Line Height | Weight | Color |
| --- | --- | --- | --- | ---: | --- |
| 主标题 | 5599:9392 | "PingFang SC",sans-serif | 22px/34px | 600 | #13202a |
| 段标题 | 5599:9423 | "PingFang SC",sans-serif | 20px/30px | 600 | #13202a |
| 说明 | 5599:9424 | "PingFang SC",sans-serif | 12px/18px | 400 | #9ca3af |

## Components And Spacing

| Element | Node ID | W x H | Padding/Gap | Radius/Border/Effect |
| --- | --- | --- | --- | --- |
| 首屏按钮 | 5599:9395 / 9400 | 124 x 34 | 12 | 10px |
| 患者图片 | 5599:9426 | 343 x 222 | 左右16 | 原图裁切 |
| 报告 | 5599:10097 | 343 x 450 | 左右16 | 24px 内滚动 |

## Assets

| Asset | Node ID | Export/Fit | Project Path |
| --- | --- | --- | --- |
| 首屏 | 5599:9388 | 原图变换 | public/images/figma/mobile-home-1225/image-001ff674b65de9da293047deb3d6bb26121b7456-1.webp |
| 患者故事 | 5599:9426 | 原图裁切 | public/images/figma/mobile-home-1225/image-a5d07ae577097df13bd0a278829f2fb60460e98e-1.webp |

[assets.json](../figma-source/home/mobile-1225/assets.json) 按节点关联 public/images/figma/mobile-home-1225/。每个背景的尺寸、定位和裁剪见 sections.json。轮播后续图片来自已有患者案例库和实力模块。

## Prototype And Motion

| Interaction | Reference | Trigger | Timing/Easing | Mobile Fallback |
| --- | --- | --- | --- | --- |
| 合作方循环 | Univadoc-mobile.zip | 触摸、悬停、切后台暂停 | 45s linear | 减少动态效果时手动横滑 |
| 患者、实力切换 | 网站轮播与 AI 参考 | 进入视口、左右滑动、点选 | 5s | 保留手动切换 |
| 按压反馈 | AI 参考 | 按住 | 180ms ease 0.98 | 减少动态效果时禁用 |
| 卡片与预览 | 设计裁切范围 | 横滑、报告纵滑、点击详情 | 原生滚动 | 支持键盘焦点和原生缩放 |

## Verification

- Verification run: `2026-12-25`
- Figma reference screenshot: ~/Downloads/01 首页.png，artifacts/mobile25/ref.png
- Local desktop screenshot: artifacts/mobile25/1440.png，768.png
- Local mobile screenshot: artifacts/mobile25/375.png，320.png，390.png，430.png，700.png。中文 375 下总高 9934，页面未横溢。分栏对照 final.png，尺寸对照 widths.png。
- Chrome 触控模拟记录见 artifacts/mobile25/act2、motion2、check4.log 及 screens2.log。验证公共菜单、咨询、证书、流程锚点、五组横滑、报告滚动、弹窗、六个病例和 25 项摘要详情。外部媒体仅核对链接目的地。
- 交付前比对 artifacts/figma-source-gate/home-mobile25-final.json。2026-12-25T03:01:55.673Z，(118).fig 到 (119).fig，66092 个节点，移动端页 1533 个节点，根帧 1532 个节点，变化和未解析资源均为 0。
- Remaining differences: 未复制浏览器外壳。沿用网站浮动咨询与实际联系方式。患者故事按设计同时展示五个指示点，滑动窗口允许查看全部六个真实案例。9869 与 9945 摘要尾句按对应正文交换。无独立设计状态的详情复用现有业务文案和弹窗。中文宽度不超过 700 使用新页面，画板缩放上限 460，其他语言沿用可换行的原版。全站旧版审计独立记录，不在本页改动范围内。

## 2026-12-25 移动首页卡片循环

用户指定四组卡片在空闲时连续向左循环，手动横滑优先。移动端 5599:9371，首页 5599:9372，IAB 2 / tab 1，2026-12-25T03:11:31.632Z，原会话 01a278b5-247f-74d1-b439-3cf4fc81d4f6，Design、Layers 和 Properties 可读。实施前将 (118).fig 与 (120).fig（2026-12-25T03:14:03.816Z，SHA-256 bf7f751311bd41433bbd3a9a1f9969acf2f22bf5a8f48edcb4588c0a22196c71）对比，无变化。见 artifacts/figma-source-gate/home-loop-before.json。

| 组 | 可视区域 | 内容 | 周期宽度 |
| --- | --- | --- | ---: |
| 为什么来中国就医 | 5599:9526 | 5599:9527 | 1032 |
| 陪你走全程的人 | 5599:10519 | 5599:10521 | 688 |
| 权威合作医院 | 5599:10586 | 5599:10586 | 688 |
| 权威专家团队 | 5599:10625 | 5599:10627 | 688 |

- 每张宽 160，间隔 12，周期取原图层前两张的横坐标差乘卡片数。MobileHome 复用原卡片和动作表，重复卡片不重复登记设计编号，不增加键盘停靠点。标题和更多医院入口不随卡片移动。
- useLoopingCards 按经过时间每秒前进 34 个设计像素。触摸时暂停，原生惯性结束后空闲 1200ms 再从当前位置继续。滚出可视区域、切换至后台、键盘聚焦、详情打开时暂停。减少动态效果时只展示原始卡片并保留手动滑动。
- 本地 Chrome 触控模拟证据在 artifacts/mobile25/。loop2.log 记录按住暂停、手动滑动、首尾接续与弹窗，swipe.log 记录快速甩动、反向滑动、长按及松手恢复，seam.log 和 cross*.png 记录跨周期卡片间距与点击。loop-widths 记录响应式宽度。未更改其他横滑区域。
- 交付复核见 artifacts/figma-source-gate/home-loop-final.json。(118).fig 对比 (121).fig（2026-12-25T03:18:04.408Z，SHA-256 fe472b53cc8876298e230660282d6ce9045f23c914f4d67c49e821f65e3c3d72），全文件 66092 个节点未变。

### 补充就医全程陪伴

- 2026-12-25T03:32:12.945Z 复核 IAB 2 / tab 1，session 01a278b5-247f-74d1-b439-3cf4fc81d4f6，Design、Layers、Properties 可读，移动端首页 5599:9372。实施前基准 (118).fig 对比 (122).fig，导出时间 2026-12-25T03:30:15.291Z，SHA-256 9154432d2ac3f7fc70762cd3ec504b9a6d37b7795213c35502dfb555c135a341。详见 artifacts/figma-source-gate/home-loop-care-before.json。
- 新增第五组 5599:10366，滚动窗口与轨道均为 5599:10370，343 × 210.29。三张卡片 5599:10467、10483、10499 横坐标分别为 0、172、344，周期宽 516。保留标题、说明和下拉详情操作。五组窗口通过同一份配置绑定 data-loop-row，普通模式连续滚动，减少动态效果模式只允许手动滚动。
- 本地触控验证记录在 artifacts/mobile25/。care-before.log 和 care-after.log 在相同的 1.3 秒内位移分别为 0 和 44。跨周期截图 cross10370.png。三张详情与下一轮第一张均已逐项打开。五组复测记录为 loop5.log、seam5.log、swipe5.log、care-widths。生产构建见 carebuild。
- 交付复核见 artifacts/figma-source-gate/home-loop-care-final.json。(118).fig 对比 (123).fig（2026-12-25T03:34:45.535Z，SHA-256 384e71e508e67bb47431b54267d63b244a0ff695de10bc1552b835fcf8d48dfd），全文件 66092 个节点未变。

## 2026-12-30 中文版对照与多语排版

5599:10813 保留 240 × 46 按钮。5599:10814 与箭头 5599:10815 按 4px 间距整体居中，使用站点统一的预约专家面诊 $300 起文案。设计源连接、比对范围及本地截图见 [五语回归记录](site-i18n.md#2026-12-30-中文版对照与多语排版)。

### 2026-12-30 多语言布局复核

5599:9373 的五语首页共同使用手机稿，卡片短句、定位、详情交互以及 5599:10813 价格按钮均按手机稿复核。 核对范围与本地证据见[五语布局记录](site-i18n.md#2026-12-30-逐页五语布局核对)。

## 2026-12-30 四语首页首次加载

- 访问 /en/、/id/、/ms/、/zh/，依旧按 701 px 分隔手机版与桌面版。只调整首屏组件准备时机。手机首页 5599:9372、桌面 4930:2932、共享页脚 4930:5242 的结构和尺寸沿用既有实施记录。
- 两次均通过 figma-connect.mjs 在会话 01a278b5-247f-74d1-b439-3cf4fc81d4f6 的 IAB 5、标签 1 读取 Design、Layers、Properties。文件 s6gMozOqPBJFujindYruwb，入口选区 5522:2888，时间为 10:11:09 和 10:19:21 UTC。
- 证据目录为 artifacts/deployment/20261230181037。33-start 与 34-start 依次核对上一版、修改前、交付前的官方导出。68,167 个节点没有新增、删除、内容变化、同名候选变化或资源引用错误。157 个已登记根节点中，127 个在两份导出中存在且一致，另 30 个旧 ID 在两份导出中均已不存在。交付前导出 SHA256 为 7dd7b736c67033de9fbb63dd4d98fb37bc458eee59bd72b43e90a82d78e53163。
- 34-union 对照 12 月 26 日来源的三处文案变化属于 5587:6367。八份仍可用的旧实施源另外比对，差异保留。12 月 25 日移动版原始 .fig 已不可用，保留 mapping.json、baseline.html 和已有锁定记录。全站历史审计仍有过期及缺失来源，未更新基线。
- compare.log 记录发布前后 375、844 和 1440 px 的同屏对照。四语慢加载、本地和公网证据见[首屏复测](../implementation/seo-batch-a-20261230.md#首屏复测)。
