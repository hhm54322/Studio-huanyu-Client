# 牙科公共页脚专项

- Status: verified — 仅公共页脚显示、占位、滚动及导航命中范围。
- Figma frame: 修改 / 01寰宇云医 - 首页 / Body / Footer
- Node ID: `4930:5242`
- Source baseline HTML: `docs/figma-source/dental-pages-2026-11-03/profile/baseline-2026-11-03.html`
- Source baseline CSS: `docs/figma-source/dental-pages-2026-11-03/profile/dev-styles-2026-11-03.css`
- Source asset manifest: `docs/figma-source/dental-pages-2026-11-03/assets-2026-11-03.json`

上述历史牙科画布保留占位坐标。共享组件以首页 revision-2026-11-30/source-lock.json 对应的导出 47 为准。2026-12-22 09:58:44 UTC 通过 figma-connect.mjs 在 IAB 2 标签 1 验证 Design、Layers、Properties，从 5508:1112 切至 4930:5242，Inspect 确认 Footer 和 #021D2E。证据目录 artifacts/footer1222，导出 90 与 91 的 start、final 各组比较覆盖公共组件、项目详情、流程、医生及案例。公共组件相对原锁只改变首页纵向位置，从 16335 到 16565。保留历史页面差异，未重设基线。

## Assets

| 节点 | 资产 |
| --- | --- |
| 4930:5247 | 共用页脚 129 × 48 标识 |
| 4930:5283 | footer-2026-11-30/email.svg |
| 4930:5289 | footer-2026-11-30/phone.svg |

## Behavior

桌面 1440 × 385，4930:5244 宽 1216，高 176，距顶 64。4930:5252、4930:5266、4930:5278 各宽 268，间距 48。4930:5322 从 Y 240 开始。按浮动咨询控件占用空间为底栏文字留白，小屏沿用公共组件换行。旧画布仅保留下一步定位，公共组件独占页脚显示和交互。落地页保留咨询和免责声明。无新增动画。

## Verification

- Verification run: 2026-12-22 生产构建 20261222095733，artifacts/footer1222/release/result.json 共 66 组，含 320、390、430、768、1280、1440、1643。每页一个页脚，十项站内导航与其余链接及按钮中心无遮挡，关于我们实际跳转。未测试外部消息发送。
- Figma reference: artifacts/footer1222/tree.txt、tree.json 记录公共页脚 91 个节点。compare.log 对照种植牙详情公共页脚的同屏截图，排除独立悬浮控件。
- Local desktop screenshot: `artifacts/footer1222/release/1643-zh-dental-step-1.png`
- Local mobile screenshot: `artifacts/footer1222/release/390-en-dental-implant.png`
- Remaining differences: none

## 2026-12-30 牙科首屏与页脚时序

桌面项目选择 4542:5518、医生匹配 2294:6971 和上传 2294:8037 沿用原界面。首屏进入时等待所选步骤正文可用，宽度不超过 900 px 时不预加载桌面医生和上传组件。页脚没有增减占位、隐藏时间或样式变化。设计源连接、开始及结束比较见[同批首页记录](home-mobile-1225.md#2026-12-30-四语首页首次加载)。比对只用于界定本次变化，先前版本与旧牙科源的差异仍按原页面记录处理。

artifacts/deployment/20261230181037/compare.log 记录三种宽度、三个步骤的旧版与修复版截图对照和滚动到底部的链接可见性。脚本 scripts/verify-patient-first-frame.cjs 对四语各步骤逐帧检查，结果见[首屏复测](../implementation/seo-batch-a-20261230.md#首屏复测)。
