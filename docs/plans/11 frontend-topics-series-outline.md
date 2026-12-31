# 前端专题系列公众号文章大纲

> 目标读者：5-10 年前端或全栈经验，系统补齐「市面高频、面试常问、但单靠主线系列讲不全」的专题，备战高级 / 专家岗面试
> 写作原则：使用与实践 → 设计与原理 → 工程落地参考 → 实践演示与验证 → 参考（五段式）
> 背景：有 1 药网 10 年医疗电商前端经验，示例贴近医疗 / 处方 / 药品 / 药师工作台 / HIS 业务场景
> 定位：**跨系列专题合集**，不占用 00~14 主线系列编号；本系列只讲专题本身，已由主线系列讲透的基础概念只做引用不重复
> 与其他系列的分工：性能优化 / 监控 / 缓存见《04 性能与前端监控》，构建与工程化见《03 工程化与构建工具》，框架源码见《05 Vue 2》《06 Vue 3》《07 React 18》，Node 后端见《08 Node.js 全栈》，协议原理见《09 网络原理》，小程序见《10 泛客户端：微信小程序》，部署运维见《13 前端运维》

---

## 系列定位

**「前端专题」系列**

- 篇数：首批 **28 篇**，分 8 组；另有第二批候选 4 篇（29~32，见总览表与文末）
- 核心主线：**围绕企业真实场景与面试高频考点**——样式与主题 → 文件与网络 → 认证与安全 → 混合与架构 → 内容与协同 / 可视化与多媒体 → 工程与质量 → 桌面端
- 篇章编排原则：按「面试 / 业务场景的提问频率」排序，越靠前越高频；同组内按依赖关系排列（如富文本编辑器 → 协同编辑，可视化技术 → 大屏适配的图表侧）
- 内容结构：五段式（使用与实践 → 设计与原理 → 工程落地参考 → 实践演示与验证 → 参考）
- 特色：每篇 3~5 个「面试核心问」；每篇开头写「与已有系列的分工」；示例统一用医疗场景命名（处方助手、药师工作台、药品说明书、处方审核、HIS 等）；代码示例统一 TypeScript（与框架无关的专题）或按主题选型（如 Electron 用 TS、WASM 用 Rust/C）

---

## 文章规划总览

| 组 | 编号 | 标题 | 核心主题 | 来源 | 状态 |
|---|------|------|----------|------|------|
| 样式与主题 | 01 | CSS-in-JS 深度：运行时 vs 零运行时 | 样式方案原理与选型 | 点名 | ✅ 已完成 |
| 样式与主题 | 02 | 前端换肤与主题系统：CSS 变量、Design Token 与多品牌 | 主题体系落地 | 点名 | ⬜ 待写 |
| 样式与主题 | 03 | 大屏适配与等比缩放：vw/vh/rem/scale 与超宽屏布局 | 大屏布局方案 | 点名 | ⬜ 待写 |
| 样式与主题 | 04 | 移动端适配与响应式布局：viewport、rem/vw、1px、安全区、DPR、软键盘 | 移动端适配 | 补漏 | ⬜ 待写 |
| 文件与网络 | 05 | 大文件上传全链路：分片、秒传、断点续传与对象存储直传 | 上传全链路 | 点名 | ⬜ 待写 |
| 文件与网络 | 06 | 前端文件导入导出：Excel/CSV/PDF、打印、水印与下载 | 文件处理 | 补漏 | ⬜ 待写 |
| 文件与网络 | 07 | PWA 与离线应用：Service Worker、缓存策略、安装与推送 | 离线能力 | 补漏 | ⬜ 待写 |
| 文件与网络 | 08 | 浏览器存储与 IndexedDB：localStorage / IndexedDB / Cache / OPFS | 客户端存储 | 补漏 | ⬜ 待写 |
| 认证与安全 | 09 | 单点登录 SSO 全链路：OAuth2 / OIDC / CAS / SAML 与多系统落地 | SSO 接入 | 点名 | ⬜ 待写 |
| 认证与安全 | 10 | 前端权限体系设计：RBAC / ABAC、路由菜单按钮与数据权限 | 权限体系 | 点名 | ⬜ 待写 |
| 认证与安全 | 11 | 前端安全攻防进阶：CSP、Trusted Types、点击劫持与供应链 | 安全防护 | 点名 | ⬜ 待写 |
| 混合与架构 | 12 | JSBridge 与 Hybrid 容器：通信协议、回调、安全与离线包 | Hybrid 通信 | 点名 | ⬜ 待写 |
| 混合与架构 | 13 | 微前端架构：沙箱、样式隔离、通信与独立部署 | 微前端 | 点名 | ⬜ 待写 |
| 混合与架构 | 14 | 低代码平台架构：Schema 驱动、设计器与渲染引擎 | 低代码 | 点名 | ⬜ 待写 |
| 混合与架构 | 15 | 跨端方案全景：React Native / Flutter / Hybrid / 小程序容器选型 | 跨端选型 | 补漏 | ⬜ 待写 |
| 混合与架构 | 16 | 灰度发布与 A/B 实验：特性开关、分流、埋点与回滚 | 发布与实验 | 补漏 | ⬜ 待写 |
| 内容与协同 | 17 | 富文本编辑器原理：contenteditable、文档模型与 ProseMirror / Slate | 编辑器内核 | 点名 | ⬜ 待写 |
| 内容与协同 | 18 | 协同编辑：OT vs CRDT、Yjs 与冲突处理 | 协同算法 | 点名 | ⬜ 待写 |
| 可视化与多媒体 | 19 | 数据可视化：Canvas / SVG / WebGL 与大数据量渲染 | 渲染技术选型 | 点名 | ⬜ 待写 |
| 可视化与多媒体 | 20 | Web 动画实战：CSS / WAAPI / GSAP 与高性能动画 | 动画体系 | 点名 | ⬜ 待写 |
| 可视化与多媒体 | 21 | WebRTC 与前端音视频：P2P、信令、播放器与直播 | 音视频 | 补漏 | ⬜ 待写 |
| 可视化与多媒体 | 22 | WebAssembly 前端实战：编译、内存与 JS 互操作 | WASM | 补漏 | ⬜ 待写 |
| 工程与质量 | 23 | Web Worker 与浏览器多线程实战 | 多线程 | 原清单 | ⬜ 待写 |
| 工程与质量 | 24 | 国际化 i18n 与多语言架构：文案、日期、货币与 RTL | 国际化 | 原清单 | ⬜ 待写 |
| 工程与质量 | 25 | 动态表单引擎：Schema、校验、联动与渲染器 | 表单引擎 | 原清单 | ⬜ 待写 |
| 工程与质量 | 26 | 前端测试体系：单元 / 组件 / E2E（Vitest、Playwright） | 测试体系 | 补漏 | ⬜ 待写 |
| 工程与质量 | 27 | 线上问题排查与调试：SourceMap、抓包代理、内存泄漏、性能剖析 | 排查调试 | 补漏 | ⬜ 待写 |
| 桌面与其他 | 28 | Electron 桌面端开发：主进程、渲染进程、IPC 与打包更新 | 桌面端 | 原清单 | ⬜ 待写 |
| *第二批候选* | | *以下为第二批候选篇目，不计入首批 28 篇* | | | |
| 工程与质量 | 29 | 无障碍（a11y）与合规：WCAG 2.2 AA、ARIA、键盘导航与屏幕阅读器 | 无障碍 | 第二批候选 | ⬜ 待写 |
| 工程与质量 | 30 | 数据请求层与客户端缓存：TanStack Query / SWR、乐观更新与请求去重 | 请求层 | 第二批候选 | ⬜ 待写 |
| 混合与架构 | 31 | 前端架构设计：分层、模块边界、插件化与状态机 | 架构设计 | 第二批候选 | ⬜ 待写 |
| 工程与质量 | 32 | SEO 与前端渲染策略：SPA SEO、SSR/SSG 的 SEO 价值、结构化数据与 hreflang | SEO | 第二批候选 | ⬜ 待写 |

> 可选后续（不纳入首批）：浏览器兼容性策略（browserslist / polyfill / 国产浏览器与老 WebView）、大数据量表格（Canvas 表格 / 虚拟滚动 / Univer 架构）、前端 CLI 工具与脚手架开发、Web Components、浏览器端全文检索（FlexSearch / MiniSearch）、组件库与 Design System 架构、地图可视化、浏览器插件开发、微前端迁移实战、AI 对话前端专题（流式渲染 / 生成式 UI）。
> 其中「AI 对话前端专题」与 AI 工程系列阶段十 10.2「前端 AI 工程化」的分工：若写只讲流式渲染 / 生成式 UI 的前端渲染与交互框架，不重复 AI 系列的系统调用侧内容。

---

## 各篇详细大纲

### 第 01 篇：CSS-in-JS 深度：运行时 vs 零运行时

**副标题**：样式写进 JS 是进步还是倒退？关键看运行时成本落在哪

> 与已有系列的分工：《03 工程化与构建工具》的 CSS 工程化篇讲 Modules / Tailwind / Design Token 基础，本篇不重复入门用法，只讲**为什么零运行时、动态性怎么解决、成本落在哪**；React commit 阶段的位置见《07 React 18》commit 阶段篇，本篇只讲 `useInsertionEffect` 是给谁开的。

> ✅ 已按「样式方案全景矩阵」重写（约 1200 行 / 53 个代码块）：不再按「使用 / 原理 / 实践」五段式，而是**按方案分章**——每章一类方案：原理 → 代码示例 → 成本 → 面试追问 → 医疗案例；开头是全景分类表，结尾是选型 / 迁移 / 速记表。新增覆盖：emotion SSR（`extractCritical`）、Linaria / Panda CSS / StyleX / Compiled / next-yak（`@yak/react`）示例、CSS Modules hash 生成机制、Tailwind 动态性解法（`cva` + CSS 变量桥接）、Vue `<style scoped>` 编译产物与 `v-bind()` in CSS、RSC + `useServerInsertedHTML`、老项目去运行时迁移。

#### 样式方案全景（按方案分章）

- 开篇：药师工作台药品状态标签 → 传统 class 拼接痛点 → CSS-in-JS 的价值点 → 全景表（运行时开销 × 动态能力）
- 主线：同一个「药品状态标签」用六种方案各写一遍

#### 运行时 CSS-in-JS

- 一次 `styled.span` 的完整链路：模板字面量 → 插值求值 → CSS 文本 → hash → `StyleSheet` `insertRule` → className；`StyleSheetManager`
- emotion：`serializeStyles` → `@emotion/hash` → `insertStyles`；`createCache` 的 `inserted` / `registered`；stylis 预处理
- 动态 props 插值的真实代价：静态 vs 动态、props 组合膨胀
- SSR 提取与注水：`ServerStyleSheet`、`CacheProvider` + `extractCritical`（`{ html, css, ids }`）、`hydrate(ids)`、FOUC
- `useInsertionEffect`：三个 effect 顺序、官方限制（仅客户端、ref 未挂载、不能 `setState`、cleanup/setup 逐组件穿插）、官方定位「给 CSS-in-JS 库作者」

#### 零运行时 CSS-in-JS 全景

- `vanilla-extract`：`style` / `styleVariants` / `recipe`（`@vanilla-extract/recipes`）/ `createTheme` / `createThemeContract`、构建产物与机制
- `Linaria`：`styled`（`@linaria/react`）+ `css`（`@linaria/core`）、WyW-in-JS 编译、动态值转 CSS 变量、`__wywPreval`
- `Panda CSS`：`css({...})` 原子类 + `cva`、`defineConfig` tokens、`styled-system` codegen
- `StyleX`：`stylex.create` / `stylex.props` / `defineVars` / `createTheme`
- `Compiled`：`css` prop、`@compiled/babel-plugin`、`extractStylesToDirectory`
- `next-yak`（现名 `@yak/react`）：`@yak/swc`、RSC
- 零运行时动态性边界：变体枚举 + CSS 变量桥接

#### CSS Modules 与 Tailwind

- CSS Modules：hash 输入是「文件路径 + 类名」、`generateScopedName` / `localIdentName`、`composes` / `:global` / typed、`data-status` + CSS 变量动态性
- Tailwind：`cva` utility-first 最小示例、JIT / content 扫描、`bg-${color}` 丢样式、v4 `@theme` / 自动 content 检测 / `@source` / `@tailwindcss/vite`
- Tailwind 动态性解法：`cva` + `clsx` 完整组件、CSS 变量桥接（`bg-[var(--tag-bg)]` + `style`）、主题切换、边界
- 与 CSS-in-JS 的融合：Panda / StyleX / Compiled / twind

#### Vue scoped 与 SFC

- `data-v-<hash>` 编译前后产物；`:deep()` / `:slotted()` / `:global()` / `<style module>`
- `v-bind()` in CSS：编译成带 hash 的 CSS 自定义属性 + 根元素 inline style
- 为什么 Vue 不需要 CSS-in-JS、React 生态分裂原因

#### 实践演示、生态与选型

- 同一个标签六种写法 + 产物对比表 + 测量方法（`vite build` / `source-map-explorer` / DevTools / `document.styleSheets`）
- 组件库与框架生态：AntD 5 `@ant-design/cssinjs`、MUI / Mantine / Chakra 基于 emotion、Radix / shadcn；Next.js App Router `useServerInsertedHTML` + Registry、styled-components v6 RSC 支持
- 选型：横向对比表、新项目决策路径、老项目去运行时迁移（Linaria / Compiled 语法兼容替换、分批、codemod、视觉回归、迁移 vs 重构边界、什么时候不该迁）

#### 参考

- styled-components / emotion / vanilla-extract / @vanilla-extract/recipes / Linaria / WyW-in-JS / Panda CSS / StyleX / Compiled / @yak/react / Tailwind v4 / cva / Vue SFC CSS / React `useInsertionEffect` / Next.js `useServerInsertedHTML`（均以「搜索关键词」形式给出）

**面试核心问**：

- 运行时 CSS-in-JS 是怎么生成类名并注入样式的？hash 类名如何保证不冲突？
- `useInsertionEffect` 解决了什么问题？放在 `useLayoutEffect` 里会怎样？它有哪些官方限制？
- 零运行时 CSS-in-JS 是怎么在构建期抽离样式的？动态性边界在哪？
- Tailwind 为什么 `bg-${color}` 会丢样式？动态颜色怎么解决？
- Vue 的 `<style scoped>` 和 `v-bind()` in CSS 分别是怎么实现的？
- 为什么说零运行时天然兼容 RSC？运行时方案在 App Router 下要做什么？
- CSS-in-JS、CSS Modules、Tailwind 三种方案怎么选？（新项目 vs 老项目迁移分开答）

---

### 第 02 篇：前端换肤与主题系统：CSS 变量、Design Token 与多品牌

**副标题**：换肤不是加一堆 `.dark` 选择器，而是一套可注入、可持久化、可同步的主题系统

> 与已有系列的分工：《03 工程化与构建工具》只讲 Design Token 概念，本篇讲多品牌换肤的完整落地。

#### 一、使用与实践

- 医疗集团有面向医生、药师、患者的三个子站，主色与密度不同；同一套组件库要支持品牌切换
- 夜间模式 / 高对比度模式（无障碍）切换，刷新后不闪烁、跨标签页同步
- 面试高频：「暗黑模式怎么做到首屏不闪烁的？」「CSS 变量和 Sass 变量有什么区别？」

#### 二、设计与原理

- CSS 自定义属性的继承与级联、`var()` 回退、`@layer` 与优先级控制
- Design Token 三层结构：基础 token → 语义 token → 组件 token；主题 = 语义 token 的集合
- CSS 变量 vs 预处理器变量（编译期替换 vs 运行时动态）
- 主题切换实现：`data-theme` 属性 + CSS 变量集、Provider / Context、`color-scheme` 与 `prefers-color-scheme`
- 防闪烁：内联脚本在 HTML 头部读取存储并设置 `data-theme`；SSR 下如何保持服务端与客户端一致
- 跨标签页同步：`storage` 事件、BroadcastChannel；主题持久化策略（localStorage / Cookie）

#### 三、工程落地参考

- Ant Design 5 的 CSS-in-JS 主题变量机制、Element Plus 的 CSS 变量方案
- 第三方组件库主题适配：覆盖组件 token 而不是 `!important`

#### 四、实践演示与验证

实现一个「药师工作台」主题系统：三套品牌 token + 暗黑模式 + 高对比度，首屏内联脚本防闪烁，验证切换后无闪屏、刷新保留、跨标签页同步；用对比度工具检查 WCAG AA 达标。

#### 五、参考

- MDN CSS Custom Properties、`color-scheme`、`prefers-color-scheme`
- W3C Design Tokens 社区组规范

**面试核心问**：

- CSS 变量和 Sass 变量的本质区别是什么？为什么换肤要用 CSS 变量？
- 暗黑模式首屏闪烁的原因是什么？怎么解决（含 SSR 场景）？
- 三套主题如何组织 Token？如何让第三方组件库跟随主题切换？
- 主题切换如何跨标签页同步？

---

### 第 03 篇：大屏适配与等比缩放：vw/vh/rem/scale 与超宽屏布局

**副标题**：数据大屏不是普通页面的放大版——比例、像素与渲染性能都要重新算

> 与已有系列的分工：图表渲染技术见本系列第 19 篇，本篇只讲大屏布局与缩放适配。

#### 一、使用与实践

- 医院「处方审核监控大屏」：设计稿 1920×1080，要适配 2K / 4K / 超宽拼接屏，且比例可能不是 16:9
- 开发时用 `px` 写死，换到 4K 屏后字小得像蚂蚁——引出等比缩放方案
- 面试高频：「大屏适配有哪几种方案？各自优缺点？」

#### 二、设计与原理

- 方案一：`scale` 整体缩放（`transform: scale`）——固定设计稿尺寸 + 计算缩放比 + `transform-origin` + 居中/留白处理
- 方案二：`vw/vh` 单位与 `postcss-px-to-viewport`——按视口宽高换算；宽高比不一致时的取舍
- 方案三：`rem` + 动态根字号（flexible 方案）——按宽度或 `min(w, h)` 调整；JavaScript 监听 `resize`
- 方案四：CSS Grid + `clamp()` / `minmax()` 弹性布局——适合多屏布局但成本高
- 超宽屏与拼接屏：`aspect-ratio`、`object-fit`、安全边距；DPR 与字体渲染
- 大屏性能：ECharts `resize` 防抖、大量 DOM 的 GPU 合成层、`contain`、`content-visibility`

#### 三、工程落地参考

- `postcss-px-to-viewport` / `postcss-pxtorem` 配置要点
- ECharts 的 `resize` 与 `devicePixelRatio`
- 常见大屏组件库（DataV、v-scale-screen）的缩放实现

#### 四、实践演示与验证

用 Vite + ECharts 搭一个最小「处方审核监控大屏」，分别用 `scale`、`vw`、`rem` 三种方案适配 1280×720 / 1920×1080 / 3840×2160 三种分辨率，对比视觉效果与 DevTools 中的渲染帧率。

#### 五、参考

- MDN `transform`、`aspect-ratio`、CSS 值与单位
- ECharts 官方文档《响应式 resize》

**面试核心问**：

- 大屏等比缩放有哪几种主流方案？`scale` 方案怎么处理留白与事件坐标？
- 设计稿 1920×1080 换到超宽屏（如 3840×1080）怎么处理？
- 大屏为什么容易卡？ECharts 重绘和 DOM 渲染怎么优化？
- `transform: scale` 会影响事件坐标吗？怎么换算？

---

### 第 04 篇：移动端适配与响应式布局：viewport、rem/vw、1px、安全区、DPR、软键盘

**副标题**：一次设计稿适配所有手机——viewport 到 1px 线，每个细节都是面试题

> 与已有系列的分工：小程序 `rpx` 原理见《10 泛客户端：微信小程序》第 05 篇，本篇讲 Web 移动端适配。

#### 一、使用与实践

- 患者端 H5 购药页面要在 320~430px 宽、iOS / Android 各品牌手机上还原设计稿
- 设计师要求「1px 边框」，真机上看起来比设计粗；iPhone 刘海屏底部按钮被 home indicator 挡住
- 面试高频：「移动端适配有哪几种方案？」「怎么实现真正的 1px？」

#### 二、设计与原理

- viewport 三要素（`width=device-width`、`initial-scale=1`）与 `meta viewport` 演变
- 适配方案演进：`px` 固定 → `rem`/`flexible` → `vw` 方案 → 现代 `clamp()`；`postcss-px-to-viewport` 原理
- DPR 与物理像素：`window.devicePixelRatio`、位图清晰度、`image-set`
- 1px 问题的本质与方案：`transform: scale(0.5)` + 伪元素、`0.5px`（部分设备不支持）、`box-shadow`、`border-image`；现代方案（`1px` + DPR 媒体查询）
- 安全区：`env(safe-area-inset-*)`、`viewport-fit=cover`、底部固定栏适配
- 软键盘：`resizeToAvoidBottomInset` 等价问题、`visualViewport`、`scrollIntoView`、键盘弹起导致的布局错位
- 触摸与手势：`touch-action`、`-webkit-tap-highlight-color`、300ms 点击延迟的由来与消除
- 响应式布局：媒体查询 vs 容器查询（`@container`）

#### 三、工程落地参考

- `postcss-px-to-viewport` / `amfe-flexible` 配置
- `env()` 在 iOS Safari 的支持与回退
- 常见 H5 框架（Vant、antd-mobile）的适配基准（375 设计稿）

#### 四、实践演示与验证

做一个「患者端药品列表页」：375 设计稿 + `vw` 方案，验证 320 / 375 / 414 / 430 宽度及横屏表现；用微信开发者工具 / 真机模拟验证安全区与 1px 边框；用 Chrome Device Mode 验证软键盘弹起时输入框不被遮挡。

#### 五、参考

- MDN Viewport meta tag、`env()`、`visualViewport`
- Web.dev《Responsive web design basics》

**面试核心问**：

- 移动端适配有哪几种方案？`vw` 方案和 `rem` 方案的差异是什么？
- 1px 边框为什么在 Retina 屏上变粗？有哪些实现方案？
- 安全区适配要写哪些 CSS？`viewport-fit=cover` 做什么？
- 软键盘弹起导致页面错位怎么解决？
- 移动端点击事件为什么有 300ms 延迟？怎么消除？

---

### 第 05 篇：大文件上传全链路：分片、秒传、断点续传与对象存储直传

**副标题**：1GB 的处方影像文件，怎么在弱网下稳定传完、断网后接着传

> 与已有系列的分工：《08 Node.js 全栈》的 Stream / Range 基础不重复，本篇聚焦前端全链路与对象存储配合（OSS / COS 直传）。

#### 一、使用与实践

- 患者上传体检报告 PDF（几十 MB）或影像资料（GB 级），弱网断线后重传成本极高
- 需要「秒传」：相同文件（如同一个药品说明书 PDF）第二次上传无需重传
- 面试高频：「大文件上传怎么实现？」「秒传的原理是什么？」「断点续传怎么做？」

#### 二、设计与原理

- 整体流程：选择文件 → 计算 hash → 询问服务端（已上传分片 / 是否秒传）→ 并发上传分片 → 合并 → 校验
- 分片：`File.slice(start, end)`、分片大小选择（2~5MB 折中）、并发数控制（信号量 / 队列）；图片类文件的上传前置压缩（`createImageBitmap` + Canvas 缩放，可放 Worker）
- 文件指纹：`crypto.subtle.digest`（小文件）→ 抽样 hash / 增量 hash（大文件）→ Web Worker 后台计算避免卡 UI
- 秒传：服务端按 hash 查文件是否存在（引用计数）；hash 冲突与安全性
- 断点续传：分片级状态持久化（localStorage / IndexedDB）、刷新/重连后查询已传分片、只补传缺失分片
- 暂停 / 继续 / 重试：`AbortController`、分片级重试与退避、失败分片记录
- 服务端配合：分片合并（流式合并）、校验（MD5 / ETag）、`Range` 请求；对象存储直传（OSS / COS 的 Multipart Upload + STS 临时凭证）
- 注意：预签名 URL 的过期与最小权限

#### 三、工程落地参考

- 阿里云 OSS / 腾讯云 COS 的 Multipart Upload 与 STS 临时凭证流程
- 常见上传组件（uppy、WebUploader）的思路
- 服务端（Node / 任意语言）的分片接收与合并接口约定

#### 四、实践演示与验证

写一个可运行的最小 demo：前端分片 + hash（Worker）+ 并发上传 + 暂停继续 + 刷新后断点续传；用 Chrome DevTools 的 Network 节流（Slow 3G / Offline）模拟断网验证续传；准备两个相同文件验证秒传。

#### 五、参考

- OSS / COS 官方《分片上传》文档
- MDN `File.slice()`、`crypto.subtle`

**面试核心问**：

- 大文件上传的完整流程是什么？分片大小与并发数如何取舍？
- 秒传的实现原理是什么？hash 怎么算才能不卡主线程？大文件 hash 冲突怎么办？
- 断点续传的「断点」状态存在哪？刷新页面后如何恢复？
- 为什么推荐对象存储直传而不是经过业务服务器？
- 分片上传失败里如何避免「部分分片成功后重试导致重复」？

---

### 第 06 篇：前端文件导入导出：Excel/CSV/PDF、打印、水印与下载

**副标题**：「导出 Excel」「打印处方单」这些后台高频需求，坑比想象中多

> 与已有系列的分工：本篇聚焦浏览器端文件生成 / 解析 / 打印 / 下载；服务端生成 Excel / PDF 不在本仓库任何系列范围内（《08 Node.js 全栈》也不讲），本篇只在末尾给出前后端导出职责的划分建议。

#### 一、使用与实践

- 药师工作台批量导入药品目录（Excel 模板下载 → 填写 → 上传解析 → 错误行提示）
- 处方单导出 PDF、批量打印、页面加水印（患者姓名 / 工号 / 时间）防泄露
- 面试高频：「前端怎么导出 Excel？大文件导出为什么卡死？」

#### 二、设计与原理

- Excel / CSV：`xlsx`（SheetJS）、`exceljs` 的读写；CSV 的编码（UTF-8 BOM）与分隔符陷阱；大文件解析用流式解析（`exceljs` 流式 / 分片）
- PDF：`pdf.js` 预览、`jsPDF` / `html2canvas` 生成、`pdf-lib` 合并/加密；`html2canvas` 的图片跨域与字体问题
- 打印：`@media print`、`window.print()`、打印样式隔离（隐藏导航、分页 `break-inside`、A4 尺寸）、打印二维码/条码
- 水印：Canvas 生成重复背景图 / SVG 背景 / DOM 覆盖层，防删改的取舍
- 下载：`a[download]`、`Blob` + `URL.createObjectURL`、`Content-Disposition`；大文件流式下载与进度（`ReadableStream` + `showSaveFilePicker`）；`revokeObjectURL` 释放内存
- 剪贴板与拖拽：`Clipboard API`、`DataTransfer` 文件拖入上传

#### 三、工程落地参考

- SheetJS / ExcelJS 官方文档
- `pdf.js` / `html2canvas` 常见配置
- 打印样式常用 CSS（`@page`、`break-*`）

#### 四、实践演示与验证

实现一个「药品目录导入 + 处方单导出」页面：模板下载 → 上传解析（含错误行提示、流式解析大文件）→ 导出 Excel / PDF → 打印样式验证 → 水印叠加。用 10 万行 Excel 对比一次性解析与流式解析的内存占用。

#### 五、参考

- MDN `Blob`、`URL.createObjectURL`、`@media print`
- SheetJS / PDF.js / jsPDF 官方文档

**面试核心问**：

- 前端导出 Excel 怎么做？10 万行数据导出卡顿怎么优化？
- CSV 文件在 Excel 里打开中文乱码怎么解决？
- `html2canvas` 生成图片的常见问题（跨域、字体、清晰度）？
- 打印时如何控制分页与隐藏无关元素？
- 前端加水印能不能防止截图 / 删除？

---

### 第 07 篇：PWA 与离线应用：Service Worker、缓存策略、安装与推送

**副标题**：让 Web 应用在断网时还能用——Service Worker 是浏览器给前端的「代理层」

> 与已有系列的分工：HTTP 缓存（强缓存 / 协商缓存）见《09 网络原理》第 08 篇，该篇第四节也简述了 Service Worker 作为「可编程缓存层」与三种缓存策略模式；本篇不重复策略定义，聚焦 Service Worker 的生命周期、Workbox 工程化、离线数据（IndexedDB + Background Sync）、Manifest 安装与 Web Push。

#### 一、使用与实践

- 社区药房门店的平板终端网络不稳定，需要已加载的药品目录在断网时仍可查询
- 面试高频：「Service Worker 的生命周期？」「如何做到离线可访问？」

#### 二、设计与原理

- Service Worker 定位：独立线程、网络拦截代理、事件驱动、可无页面运行
- 生命周期：`install` → `waiting` → `activate` → `fetch`；`skipWaiting` / `clients.claim` 与更新策略
- Cache Storage：`cache.addAll`、`match`、版本化缓存与清理
- 缓存策略：Cache First、Network First、Stale-While-Revalidate、Network Only（概念与适用场景见《09 网络原理》第 08 篇，本篇只讲 Workbox 里怎么配）；Workbox 的预缓存与路由
- 离线数据：IndexedDB 存数据 + Background Sync；离线时的界面提示
- Web App Manifest：安装到桌面、图标、`display`、`theme_color`、安装条件
- 推送通知：Web Push、VAPID、通知权限的时机与拒绝处理
- 调试：Application 面板、`chrome://serviceworker-internals`

#### 三、工程落地参考

- Workbox 官方指南与 `vite-plugin-pwa`
- Service Worker 规范（W3C）与 `sw.js` 生命周期源码概念
- 常见坑：SW 缓存了旧 HTML 导致用户看不到新版本；`clients.claim` 时机

#### 四、实践演示与验证

为一个「药品目录查询」页面接入 `vite-plugin-pwa`：预缓存静态资源 + 运行时缓存接口（Stale-While-Revalidate）；用 DevTools 切 Offline 验证可访问；构造新版本部署验证更新提示（`waiting` → 用户确认刷新）。

#### 五、参考

- MDN Service Worker API、Cache Storage
- Workbox 官方文档、vite-plugin-pwa

**面试核心问**：

- Service Worker 和 Web Worker 有什么区别？生命周期是怎样的？
- 常见的离线缓存策略有哪几种？各自适用场景？
- 新版本发布后用户为什么还看到旧页面？怎么处理更新？
- PWA 能替代原生 App 吗？局限在哪？

---

### 第 08 篇：浏览器存储与 IndexedDB：localStorage / IndexedDB / Cache / OPFS

**副标题**：前端能存的东西远不止 localStorage——选错存储，容量和性能都会坑你

> 与已有系列的分工：《09 网络原理》第 08 篇扩展章节只简述本地存储，本篇系统讲容量、事务、并发与选型。

#### 一、使用与实践

- 药师工作台需要缓存大量药品目录（几万条）供离线筛选——localStorage 超限且同步阻塞主线程
- 离线队列（上报、草稿、待提交处方）需要事务与持久化
- 面试高频：「localStorage 和 Cookie 区别？」「IndexedDB 怎么用？为什么是异步的？」

#### 二、设计与原理

- Cookie：4KB 限制、随请求自动携带、`HttpOnly` / `SameSite`（协议细节见《09 网络原理》第 07 篇）
- localStorage / sessionStorage：同步 API、约 5MB、字符串存储、同源隔离、阻塞主线程的风险
- IndexedDB：异步事务型 NoSQL 数据库、对象仓库与索引、游标、版本升级、`IDBTransaction` 的三种模式；封装的代价（`idb` 库）
- Cache Storage：HTTP 响应缓存，Service Worker 配套
- OPFS（Origin Private File System）：文件系统式存储、同步访问 Handles、适合大文件
- storage 配额与淘汰：`navigator.storage.estimate()`、`persist()`、隐私模式下不可用
- 多标签页并发与状态协调：锁（`navigator.locks`）、`BroadcastChannel` 广播、`SharedWorker` 共享状态、transaction 冲突

#### 三、工程落地参考

- `idb`、`localforage`（统一封装）的取舍
- Chrome DevTools Application 面板的存储检查
- 持久化上报队列的常见实现（IndexedDB 队列 + 重试）

#### 四、实践演示与验证

分别用 localStorage 与 IndexedDB 存储 5 万条药品数据，对比写入耗时、首屏阻塞（主线程长任务）与查询耗时；用 IndexedDB 实现一个带指数退避重试的上报队列；测试 `navigator.storage.estimate()` 的配额输出。

#### 五、参考

- MDN IndexedDB API、Storage API、OPFS
- `idb` 官方文档

**面试核心问**：

- Cookie、localStorage、sessionStorage、IndexedDB 有什么区别？各自容量上限？
- IndexedDB 为什么是异步的？事务有哪些模式？
- localStorage 存大对象有什么问题？为什么可能阻塞页面？
- 多标签页同时写 IndexedDB 怎么避免冲突？
- OPFS 适合什么场景？

---

### 第 09 篇：单点登录 SSO 全链路：OAuth2 / OIDC / CAS / SAML 与多系统落地

**副标题**：一次登录，医生能进 HIS、药师工作台、处方审核三个系统——SSO 的前端侧到底做了什么

> 与已有系列的分工：《08 Node.js 全栈》第 06 篇讲 Cookie / Session / JWT / OAuth2 的协议原理，本篇讲多系统接入、前端落地与单点登出。

#### 一、使用与实践

- 医疗集团有 HIS、药师工作台、患者管理三个独立部署的 Web 系统，医生登录 HIS 后点开另两个系统希望免登录
- 跨域场景：三个系统在不同子域（`his.hospital.com`、`pharmacist.hospital.com`）或不同端口
- 面试高频：「SSO 的实现原理？」「OAuth2 和 SSO 是什么关系？」「Cookie 跨域怎么带？」

#### 二、设计与原理

- SSO 本质：一个统一的认证中心（IdP）+ 各方信赖它签发的凭证
- 同域 / 跨子域方案：共享 Cookie（`Domain=.hospital.com`）、Cookie 属性 `SameSite` / `Secure` 的影响
- 跨域方案：认证中心跳转 + 回调带上票据（CAS 的 `ticket`）；跨域 iframe + `postMessage` 静默检测；`redirect` 携带 `state`
- OAuth2 vs OIDC：OAuth2 是授权协议不是认证协议；OIDC 在 OAuth2 之上的 `id_token`（JWT）与 `userinfo`；授权码 + PKCE 是前端/SPA 推荐流程
- CAS / SAML：CAS 的 TGT/ST 与票据校验；SAML 的 XML 断言（了解）
- 登录态维护：access token + refresh token、无感刷新、token 存储（内存 / HttpOnly Cookie 的取舍）
- 单点登出：认证中心广播登出（`postMessage` / 后端 `back-channel logout`）
- 多标签页同步：storage 事件 / BroadcastChannel 同步登出
- 安全：`state` / `nonce` 防 CSRF 与重放、重定向 URL 白名单、token 泄露风险

#### 三、工程落地参考

- Keycloak（开源 IdP）的登录流程与 OIDC 配置
- CAS / OIDC 回调页面的前端处理（解析 code、换 token 放服务端还是前端）
- 主流前端库（`oidc-client-ts`）的职责边界（刷新、回调、存储）

#### 四、实践演示与验证

本地起两个子域测试站点 + 一个模拟认证中心：实现「A 站登录 → 打开 B 站免登录 → 任一站点登出 → 另一站点同步登出」；用 DevTools Application 面板观察 Cookie 的 Domain / SameSite / HttpOnly 与登录态变化；模拟 token 过期验证无感刷新。

#### 五、参考

- OAuth 2.0 / OpenID Connect 规范、RFC 6749 / RFC 7636（PKCE）
- CAS 协议文档、Keycloak 文档

**面试核心问**：

- SSO 的核心原理是什么？常见实现方案有哪些？
- OAuth2 和 OIDC 是什么关系？授权码 + PKCE 解决了什么问题？
- 跨子域的单点登录 Cookie 怎么设置？跨域名呢？
- 单点登出怎么做？
- token 存 localStorage 和 HttpOnly Cookie 各有什么风险？

---

### 第 10 篇：前端权限体系设计：RBAC / ABAC、路由菜单按钮与数据权限

**副标题**：不是 `v-if="hasPermission"` 就完了——权限是前端展示、后端校验、数据隔离三层配合

> 与已有系列的分工：权限动态路由的工程实现见《06 Vue 3》第 09 篇（Vue Router 4）与《07 React 18》第 10 篇（React Router 权限路由），本篇讲权限模型与体系设计，不重复路由库用法。

#### 一、使用与实践

- 药师工作台区分药师、审核药师、管理员：不同角色看到不同菜单、按钮；审核药师只能看自己科室的处方
- 新建一个角色时不用改前端代码——权限由后端配置下发
- 面试高频：「前端权限怎么设计？」「动态路由怎么做？」「权限校验能不能只放前端？」

#### 二、设计与原理

- 权限模型：ACL、RBAC、RBAC3（角色继承 / 互斥）、ABAC / ReBAC 适用场景
- 权限粒度：页面（路由）→ 菜单 → 按钮 / 操作 → 字段 / 数据行
- 前端实现：登录后获取权限码 / 角色 → 动态路由 `addRoute` + 路由守卫 → 菜单树渲染 → 按钮级指令 / 组件 → 字段脱敏
- 数据权限：`where` 条件在后端注入（科室 / 本人 / 下属），前端不参与安全边界
- 权限缓存与更新：权限变更后的刷新（重新登录 / 推送权限版本）；权限码命名规范
- 安全边界：前端权限只是体验优化，所有接口必须后端二次校验；越权测试与常见漏洞（IDOR）
- 多租户：租户隔离、租户内角色

#### 三、工程落地参考

- Vue Router / React Router 动态路由注册与 404 兜底
- 权限指令 / 权限组件的设计（声明式 `Auth` 组件 vs 函数 `hasPerm`）
- 后端（Node 全栈系列）RBAC 表设计对照

#### 四、实践演示与验证

用 Vue 3 / React 任选其一实现一个最小「药师工作台」权限体系：三个角色、动态路由、菜单树、按钮级权限、科室数据过滤；用不同角色账号登录，验证越权接口返回 403，验证切换角色后权限即时更新。

#### 五、参考

- NIST RBAC 标准（模型定义）
- Ant Design Pro 权限设计文档（作为工程参考）

**面试核心问**：

- RBAC 和 ABAC 的区别？分别适合什么场景？
- 前端动态路由是怎么实现的？刷新页面后权限还在吗？
- 按钮级权限怎么设计才好维护？
- 如果前端隐藏了按钮但接口没校验，会发生什么？怎么排查？
- 多租户场景权限怎么隔离？

---

### 第 11 篇：前端安全攻防进阶：CSP、Trusted Types、点击劫持与供应链

**副标题**：安全不是「过滤引号和尖括号」——浏览器的安全能力要配上工程化落地清单

> 与已有系列的分工：《09 网络原理》第 07 篇讲 XSS / CSRF / 点击劫持 / CSP 的协议原理与 `helmet`，本篇开头只做回顾，篇幅聚焦 09 系列没展开的工程化防护：Trusted Types、CSP Report-Only 渐进上线、供应链风险、`postMessage` 源校验、前端密码学与国密。

#### 一、使用与实践

- 处方打印页被注入恶意脚本，窃取医生会话——排查发现是把 URL 参数直接拼进 `innerHTML`
- 安全扫描报告要求启用 CSP、`X-Frame-Options`，但上线后大量内联脚本报错导致页面白屏
- 面试高频：「XSS 有哪几种？怎么防御？」「CSP 怎么配？有哪些绕过方式？」

#### 二、设计与原理

- 回顾（详见《09 网络原理》第 07 篇，本篇不重复原理）：XSS 三类、CSRF 防护、点击劫持与 `frame-ancestors`；本篇只补工程侧要点：`innerHTML` / `eval` / `document.write` 的危险点与 `DOMPurify` 的使用边界、CORS 误配置（`Access-Control-Allow-Origin: *` + 凭证、Origin 白名单）
- CSP 工程化落地：`report-uri` / `report-to` 渐进上线（Report-Only 先观察）与 nonce / hash 的构建期注入；CSP 指令族与 `strict-dynamic` 的权衡见 09 系列第 07 篇
- Trusted Types：把危险 DOM sink 变成安全 API 的强制检查
- 第三方资源与供应链：SRI、CDN 劫持、npm 依赖投毒、lockfile 与依赖审计、Source Map 泄露
- 其它：`postMessage` 源校验、`target="_blank"` 的 `noopener`、`javascript:` URL、敏感信息（token / 身份证 / 手机号）在 URL 与日志中的泄露
- 前端密码学与国密：Web Crypto API（哈希、对称 / 非对称加密、签名）、SM2 / SM3 / SM4 在医疗 / 政企场景的使用边界（前端只做传输加密与验签，密钥不落前端）

#### 三、工程落地参考

- Helmet（Node）与 Nginx 安全响应头配置（`09 网络安全篇` / `13 运维` 有部署配置基础）
- CSP 渐进上线策略：Report-Only → 收集报告 → 白名单收敛
- 前端安全清单（OWASP Cheat Sheet 对应条目）

#### 四、实践演示与验证

在一个含 `innerHTML` 注入点的示例页面上：构造 XSS payload → 接入 `DOMPurify` 修复 → 配置 CSP（先 Report-Only 再强制）→ 用 CSP Evaluator 检查；开启 Trusted Types 验证非法赋值被拦截；检查 `npm audit` 与 Source Map 是否泄露。

#### 五、参考

- OWASP XSS / CSRF / CSP Cheat Sheet
- MDN CSP、Trusted Types、SRI

**面试核心问**：

- XSS、CSRF、点击劫持分别怎么防御？什么情况下 CSP 会被绕过？
- `DOMPurify` 是怎么工作的？为什么不能简单正则过滤？
- CSP 上线怎么做到不影响现有业务？
- 前端如何应对第三方依赖（供应链）风险？
- `postMessage` 有什么安全问题？怎么校验来源？

---

### 第 12 篇：JSBridge 与 Hybrid 容器：通信协议、回调、安全与离线包

**副标题**：App 里跑的 H5 页面怎么调用原生相机、支付、扫码？JSBridge 就是那座桥

> 与已有系列的分工：小程序双线程模型见《10 泛客户端：微信小程序》第 01 篇，本篇聚焦 App WebView（Hybrid）容器的通信与工程化。

#### 一、使用与实践

- 医疗 App 内的 H5 处方页需要调起原生扫码、调起微信支付、获取设备信息、关闭 WebView
- iOS 和 Android 表现不一致、回调偶尔丢失——需要理解 JSBridge 的底层通信方式
- 面试高频：「JSBridge 的原理？」「页面怎么和 App 通信？」「怎么保证回调顺序？」

#### 二、设计与原理

- Hybrid 架构：WebView 容器（WKWebView / Android WebView）、H5 页面与 Native 双向通信
- JS 调 Native 的方案：URL Scheme 拦截（iframe / location.href）、`prompt` / `alert` 拦截、`addJavascriptInterface`（Android）、`WKScriptMessageHandler`（iOS）、注入 API 对象（`window.bridge`）
- Native 调 JS：`evaluateJavaScript` / `stringByEvaluatingJavaScriptFromString`
- 统一协议设计：方法名 + 参数 JSON + 回调 id；回调注册表与超时清理；事件订阅（Native 主动通知）
- 异步与顺序：回调 id 映射、超时处理、并发调用
- 安全：桥接方法白名单、参数校验、域名白名单、禁止任意 URL 跳转；`WKWebView` 的 `javaScriptEnabled` / `allowsInlineMediaPlayback`
- 就绪时机：`WebViewJavascriptBridge` 的 `ready` 队列、注入时机与页面生命周期（`DOMContentLoaded`）
- 离线包与预加载：资源包下发、版本校验、热更新；缓存与更新策略
- 调试：vConsole、Safari / Chrome Inspect、远程调试

#### 三、工程落地参考

- `WebViewJavascriptBridge`（iOS / Android）实现思路
- 常见容器框架（如 cordova / Capacitor 插件机制对比）
- 离线包方案（资源包差分更新、灰度）

#### 四、实践演示与验证

手写一个最小 JSBridge 协议层（TS）：封装 `call(method, params)` 返回 Promise、超时、回调表清理；用一个本地 HTML 页面模拟 Bridge 注入，实现「调起模拟扫码 → 返回结果」与「Native 主动推送事件 → 页面监听」两条链路；对比 URL Scheme 与注入 API 两种方式。

#### 五、参考

- Apple `WKWebView` 文档、Android `WebView` 文档
- `WebViewJavascriptBridge` 开源实现

**面试核心问**：

- JS 和 Native 有哪几种通信方式？各自的优劣？
- JSBridge 的回调是怎么保证一 一对应的？超时怎么办？
- JS 调用 Native 为什么建议等 `ready`？
- Hybrid 有什么安全问题？怎么防？
- 离线包是怎么做到更新和回滚的？

---

### 第 13 篇：微前端架构：沙箱、样式隔离、通信与独立部署

**副标题**：多个团队、多个技术栈共存一个后台——微前端解决的是「组织问题」，不只是技术问题

> 与已有系列的分工：《03 工程化与构建工具》只讲 Module Federation 基础，本篇讲微前端整体架构、沙箱与落地取舍。

#### 一、使用与实践

- 医院 HIS 系统由 5 个团队维护：老系统 Vue 2、新系统 React 18、报表系统 Vue 3，希望统一入口、独立发布
- 需要子应用互不污染（样式、全局变量、事件监听），主应用统一登录与导航
- 面试高频：「微前端有哪几种方案？」「JS 沙箱怎么实现？」「qiankun 的原理？」

#### 二、设计与原理

- 方案全景：iframe（天然隔离但体验差、通信难）、single-spa / qiankun（JS 沙箱 + HTML Entry）、Module Federation（构建期共享模块）、Web Components（Shadow DOM 隔离）、Webpack 5 联邦的运行时共享
- 子应用生命周期：`bootstrap / mount / unmount / update`，独立运行与嵌入运行兼容
- JS 沙箱：snapshot 沙箱（快照 window 并恢复）与 Proxy 沙箱（`Proxy` 拦截 `window` 读写）；`eval` 与 `with` 的作用域隔离；`qiankun` 的沙箱演进
- 样式隔离：`shadow DOM`、`scoped` 前缀、`experimentalStyleIsolation`、卸载节点
- 通信：主应用与子应用通信（事件总线 / props / `window` 挂载 / 共享 store），约定优于实现
- 公共依赖与预加载：共享依赖版本冲突、`import-map`、预加载子应用
- 独立部署与灰度：子应用资源路径（publicPath）、路由同步、跨域 CORS
- 落地代价：调试复杂度、依赖重复、首屏性能、团队协作规范

#### 三、工程落地参考

- `qiankun` 的 `loadMicroApp` / `registerMicroApps` 与沙箱实现路径
- Webpack 5 Module Federation 的 `remotes` / `shared`
- 单 SPA 与微前端的选型判断

#### 四、实践演示与验证

搭建一个最小微前端 demo（主应用 React + 两个子应用 Vue 2 / Vue 3，或使用 Module Federation）：验证独立运行与嵌入运行、验证子应用全局变量不污染主应用、验证样式不互串、实现登录态共享；对比 iframe 与 qiankun 的体验差异。

#### 五、参考

- qiankun / single-spa 官方文档
- Webpack 5 Module Federation 文档

**面试核心问**：

- 微前端有哪些实现方案？各自优缺点？
- JS 沙箱怎么实现？snapshot 和 Proxy 沙箱有什么区别？
- 样式隔离怎么做？Shadow DOM 有什么坑？
- 子应用之间怎么通信？公共依赖冲突怎么解决？
- 什么情况下不应该用微前端？

---

### 第 14 篇：低代码平台架构：Schema 驱动、设计器与渲染引擎

**副标题**：拖拖拽拽就能出页面的背后——一套协议、两个引擎和无数边界处理

> 与已有系列的分工：与第 25 篇动态表单引擎互补——本篇讲平台整体架构（Schema、设计器、渲染器、出码），第 25 篇聚焦表单域。

#### 一、使用与实践

- 医院内部营销活动页 / 问卷页面需求量大，研发排期排不上——低代码平台能否让运营自己拖出来
- 面试高频：「低代码平台怎么设计的？」「拖拽编辑器怎么做？」「Schema 怎么设计？」

#### 二、设计与原理

- 三层模型：**协议层**（Schema / 物料协议）、**设计器**（拖拽画布、物料面板、属性面板、大纲树）、**渲染引擎**（运行时渲染 / 出码）
- 物料体系：物料注册、`schema` 描述、`component` 实现、属性配置面板（`setter`）、事件与动作
- Schema 设计：节点类型、props、children、状态绑定、事件绑定；JSON Schema 与自定义协议
- 设计器实现：HTML5 Drag & Drop、画布坐标、选中框、拖拽辅助线、撤销重做（命令模式，见设计模式系列第 13 篇）、快捷键
- 渲染引擎：通过 `schema` 递归渲染组件；动态表达式/变量求值；数据源与生命周期
- 出码 vs 运行时渲染：出码（生成源码）与运行时（动态渲染）的取舍
- 发布与版本：Schema 存储、版本管理、灰度、回滚
- 低代码的边界：复杂交互 / 自定义组件 / 调试能力

#### 三、工程落地参考

- `form-create` / `amis`（前端低代码渲染引擎）的 Schema 结构
- `dnd-kit` / `SortableJS` 拖拽库
- 常见开源低代码（lowcode-engine、H5-Dooring）的架构参考

#### 四、实践演示与验证

实现一个最小低代码设计器：3 个物料（标题、按钮、药品卡片）+ Schema JSON + 画布拖拽 + 属性面板编辑 + 实时预览；导出 Schema JSON 并另起一个渲染器渲染；实现一步撤销/重做。

#### 五、参考

- amis / FormCreate 文档
- 阿里低代码引擎（lowcode-engine）架构文档

**面试核心问**：

- 低代码平台的核心架构是什么？Schema 怎么设计？
- 设计器的拖拽与选中框怎么实现？怎么支持撤销重做？
- 运行时渲染和出码各有什么优缺点？
- 低代码平台怎么扩展自定义组件？
- 低代码能解决什么问题、解决不了什么问题？

---

### 第 15 篇：跨端方案全景：React Native / Flutter / Hybrid / 小程序容器选型

**副标题**：一套代码多端跑——不是选「最好的」，而是选「代价可接受的」

> 与已有系列的分工：《10 泛客户端：微信小程序》第 11 篇讲 Taro / uni-app 编译时 vs 运行时，本篇做更全的跨端方案横向对比与选型。

#### 一、使用与实践

- 医疗 App 内既有 H5 又有原生页面，新需求（问诊、处方详情）应该用哪种方案
- 团队是 React / Vue 背景，需要评估 RN / Flutter / Hybrid / 小程序容器的成本
- 面试高频：「跨端方案有哪些？」「RN 的原理？」「Flutter 为什么性能好？」

#### 二、设计与原理

- 技术路线分类：Web 容器（Hybrid / WebView）、原生渲染（React Native、Weex）、自绘引擎（Flutter）、编译到多端（Taro / uni-app）、小程序容器（FinClip / 商业容器）
- RN：JS 线程 + Native 线程 + Shadow 线程（旧架构）与 Fabric / TurboModules / JSI（新架构）；Bridge 通信与批处理
- Flutter：Dart、Skia / Impeller 自绘、Widget / Element / RenderObject 三层、AOT 编译
- Hybrid：WebView + JSBridge（见本系列第 12 篇）
- 小程序容器：把小程序运行时嵌入 App
- 选型维度：性能、开发效率、包体积、动态化能力、生态、团队技术栈、排查成本
- 动态化与审核：热更新合规风险（尤其 iOS）

#### 三、工程落地参考

- RN 新架构（Fabric / TurboModules / JSI）官方文档
- Flutter 渲染管线文档
- Taro / uni-app 架构（对照小程序系列第 11 篇）

#### 四、实践演示与验证

选一个相同页面（药品列表 + 详情跳转）分别用 Hybrid（H5 + JSBridge 模拟）、RN 或 Flutter 做最小 demo，对比首屏耗时、包体积、滚动帧率等指标；整理一份「团队选型决策矩阵」。

#### 五、参考

- React Native 官网架构篇、Flutter 官网架构篇
- 各跨端方案官方文档

**面试核心问**：

- 主流跨端方案有哪几类？各自的核心原理是什么？
- RN 旧架构的 Bridge 有什么性能瓶颈？新架构怎么改进？
- Flutter 为什么能接近原生性能？
- 跨端方案怎么选？考虑哪些维度？
- 热更新为什么有合规风险？

---

### 第 16 篇：灰度发布与 A/B 实验：特性开关、分流、埋点与回滚

**副标题**：上线不再是「全量发布」——用开关控制每一个新功能对谁生效

> 与已有系列的分工：CI/CD 流水线见《13 前端运维》的 Jenkins 篇，K8s 的 Pod 级滚动更新与 `rollout undo` 见《13 前端运维》第 18 篇；本篇的灰度是**用户级 / 功能级分流**（谁看到新功能），不是部署级滚动，两者配合使用。

#### 一、使用与实践

- 新版处方审核流程上线，想先在 5% 医生中验证再全量——需要灰度开关和快速回滚
- 一个「药品推荐」算法效果未知，需要 A/B 实验分流并比较指标
- 面试高频：「怎么实现灰度发布？」「A/B 实验怎么分流？」

#### 二、设计与原理

- 灰度维度：用户 ID / 医院 / 设备 / 地域 / 百分比；一致性 hash 分流与稳定性
- 特性开关（Feature Flag）：开关类型（发布开关、实验开关、运维开关）、开关评估（本地规则 / 远端拉取 / 缓存）、默认值兜底、降级
- 配置下发：拉取时机（启动时 / 轮询 / 推送）、缓存与本地存储、版本回滚
- A/B 实验基础：分流算法、分层（正交实验）、样本量、指标定义（转化率）、埋点上报与效果评估
- 前端实现：Flag Provider / Context、组件级开关、路由级开关；与 SSR 的兼容
- 回滚：开关快速关闭、旧版本资源兜底、静态资源版本管理
- 风险：开关泄露业务判断、开关数量膨胀的治理

#### 三、工程落地参考

- 开源/商业方案思路（Unleash、LaunchDarkly、自研配置中心）
- 常见埋点模型（事件 / 页面 / 曝光）与前端的配合

#### 四、实践演示与验证

实现一个最小特性开关 SDK（规则评估 + 本地缓存 + 默认值兜底 + 一致性 hash 分流）；用同一个用户 ID 验证多次命中同一分组；模拟配置中心故障验证本地缓存兜底；实现「一键关闭开关」回滚。

#### 五、参考

- Unleash / GrowthBook 文档（分流与开关设计参考）
- MDN `localStorage` / `fetch` 缓存相关

**面试核心问**：

- 灰度发布的常见维度有哪些？如何保证同一用户命中同一分组？
- 特性开关获取失败时前端怎么兜底？
- A/B 实验如何分层？指标怎么定义？
- 灰度发现问题的回滚流程是什么？
- 开关太多了怎么治理？

---

### 第 17 篇：富文本编辑器原理：contenteditable、文档模型与 ProseMirror / Slate

**副标题**：病历、处方说明、医嘱输入都离不开富文本——contenteditable 只是起点，不是解决方案

> 与已有系列的分工：本篇讲编辑器内核；第 18 篇在其文档模型之上讲协同编辑。

#### 一、使用与实践

- 医生写「医嘱 / 病历」需要富文本（加粗、列表、结构化模板），粘贴进来的 Word 样式混乱
- 简单用 `contenteditable` 加正则处理，结果光标乱跳、撤销失效、不同浏览器行为不一致
- 面试高频：「富文本编辑器怎么实现？」「contenteditable 有什么坑？」

#### 二、设计与原理

- `contenteditable` 的能力与坑：光标（Selection / Range）、`execCommand` 废弃、浏览器差异、HTML 脏数据、IME 输入法组合事件
- 核心架构：**视图层（DOM）与文档模型解耦**——DOM 只是渲染结果，编辑操作改文档模型，再同步回 DOM
- 文档模型：ProseMirror 的 `Node` / `Mark` / `Schema` / `Transaction` / `Step` / `Plugin`；Slate 的 `Editor` / `Node` / `Operation`
- 选区映射：DOM Selection ↔ 文档位置（position / path）的双向映射
- 输入处理：beforeinput / compositionstart / compositionend、粘贴清洗（`clipboardData` → `parseHTML` → `slice`）
- 撤销重做：历史插件与事务合并
- 协同的基础：可序列化的操作（与第 18 篇衔接）
- 选型：ProseMirror / Slate / TipTap / Quill / wangEditor 的生态与取舍

#### 三、工程落地参考

- ProseMirror 官方文档（Schema、Transform、Plugins）
- Slate 官方文档与架构
- 粘贴清洗的常见实现

#### 四、实践演示与验证

用 ProseMirror（或 Slate）实现一个最小「医嘱模板编辑器」：支持加粗 / 列表 / 自定义「药品引用」节点、粘贴纯文本清洗、自定义命令插入模板；对比直接用 `contenteditable` 实现同样功能的代码量与稳定性。

#### 五、参考

- ProseMirror 官方文档 pro-semirror.net
- Slate 官方文档 docs.slatejs.org

**面试核心问**：

- 直接操作 `contenteditable` 会遇到哪些问题？
- 为什么富文本编辑器要把 DOM 和文档模型解耦？
- ProseMirror 的 Transaction 和 Step 是什么？
- 粘贴 Word 内容怎么清洗？
- 输入法（中文）输入在编辑器里要注意什么？

---

### 第 18 篇：协同编辑：OT vs CRDT、Yjs 与冲突处理

**副标题**：多人同时改一份病历——不是「加个 WebSocket 就行」，而是冲突怎么消解

> 与已有系列的分工：第 17 篇讲编辑器文档模型，本篇讲多端同步算法与工程实现；WebSocket 协议原理见《09 网络原理》第 06 篇。

#### 一、使用与实践

- 多学科会诊时多位医生同时编辑同一份会诊记录，需要实时看到对方输入与光标
- 网络时断时续，离线编辑后重连要能把改动合并
- 面试高频：「协同编辑怎么实现？」「OT 和 CRDT 有什么区别？」「怎么处理冲突？」

#### 二、设计与原理

- 问题本质：多副本一致性、操作顺序、并发冲突；FLP / CAP 不需要展开，重点在「顺序」与「合并」
- OT（Operational Transformation）：操作变换、`retain / insert / delete`、中心服务器定序、客户端 rebase、`ot.js` / ShareDB
- CRDT（Conflict-free Replicated Data Type）：无需中心定序即可合并；序列 CRDT（RGA / YATA / Fugue）、状态型与操作型、Yjs 的 `Y.Doc` / `Y.Text` / `Y.Array` / `Y.Map`
- OT vs CRDT 对比：中心化、实现复杂度、性能、离线支持
- 工程落地：Yjs + WebSocket（y-websocket / Hocuspocus）、Awareness（光标 / 在线状态）、文档持久化（y-indexeddb 离线）、权限与加密
- 在线状态与光标：Awareness 协议、节流
- 离线重连：本地增量、重连同步（state vector / 编码差量）
- 性能：大文档的编码、增量更新、与 ProseMirror / Slate 的绑定（y-prosemirror / y-slate）

#### 三、工程落地参考

- Yjs 文档与 `y-prosemirror` 绑定
- `ot.js` 操作变换示例
- Hocuspocus / y-websocket 服务端部署

#### 四、实践演示与验证

用 Yjs + y-websocket 搭一个最小协同文本 / 富文本 demo，开两个浏览器窗口同时编辑，观察实时同步与光标；断网后继续编辑再恢复，验证离线合并；对比「朴素 Ping-Pong 覆盖」在同样场景下的冲突结果。

#### 五、参考

- Yjs 官方文档
- 《Operational Transformation in Real-Time Group Editors》论文导读

**面试核心问**：

- 协同编辑要解决的核心问题是什么？
- OT 和 CRDT 的区别是什么？各自优缺点？
- Yjs 的文档模型是怎么做到多端合并的？
- 离线编辑后重连怎么同步？
- 多人同时改同一个字会发生什么？

---

### 第 19 篇：数据可视化：Canvas / SVG / WebGL 与大数据量渲染

**副标题**：图表库会用不难，难的是知道什么时候该换渲染技术

> 与已有系列的分工：大屏布局适配见本系列第 03 篇，Python 侧可视化见 Python 路线 05-03，本篇聚焦浏览器端渲染技术选型。

#### 一、使用与实践

- 药品销售趋势图、处方审核流转漏斗、10 万点位的监测曲线——不同场景浏览器要撑得住
- ECharts 能做的事很多，但数据量一大就卡；需要知道底层渲染方式
- 面试高频：「Canvas 和 SVG 有什么区别？」「大数据量图表怎么优化？」

#### 二、设计与原理

- Canvas 2D：位图、即时模式、重绘成本、`requestAnimationFrame`、离屏 Canvas、DPR 适配
- SVG：矢量、保留模式、DOM 节点成本、事件绑定、`viewBox`、`<use>` 复用
- WebGL：GPU 渲染管线、着色器、`BufferGeometry`、Three.js / regl / deck.gl、像素比与性能
- WebGPU 与现状：WebGL 之后的 GPU 计算与渲染管线（WGSL、compute shader）、浏览器支持现状与和 WebGL 的取舍
- 选型决策：节点数量、交互复杂度、缩放清晰度、动画频率、导出需求
- 图表库原理：ECharts 的渲染器（canvas / svg）、虚拟化/渐进渲染（progressive）、大数据量降采样（LTTB）、分片渲染、数据量阈值
- 交互与性能：事件委托、`getImageData` 拾取与 `hitTest`、tooltip 更新优化、`OffscreenCanvas` + Worker
- 坐标系与比例尺：线性 / 对数 / 时间比例尺（D3 的比例尺思想）
- 无障碍与颜色：色盲友好、对比度

#### 三、工程落地参考

- ECharts 的 canvas / svg 渲染器与 `large` 模式
- D3 拖拽、比例尺、数据 join
- Three.js / deck.gl 的场景与性能要点

#### 四、实践演示与验证

分别用 Canvas 2D、SVG、WebGL（或 ECharts 的 canvas/svg）渲染 1 万 / 10 万点折线图，记录 FPS、内存与交互响应；实现一个 LTTB 降采样前后对比；给图表加一个读取内存与 FPS 的简单面板。

#### 五、参考

- MDN Canvas / SVG / WebGL 基础
- ECharts 官方文档《大数据量优化》、Web.dev Canvas 性能相关

**面试核心问**：

- Canvas 和 SVG 的本质区别？各自适用场景？
- 10 万条数据的折线图怎么保证不卡？
- ECharts 有哪些大数据量优化手段？
- WebGL 相比 Canvas 2D 多了什么？
- 图表库怎么实现点击某个数据点触发事件？

---

### 第 20 篇：Web 动画实战：CSS / WAAPI / GSAP 与高性能动画

**副标题**：动画卡不卡，看的是你动了哪些属性——三种方案解决的是不同复杂度的问题

> 与已有系列的分工：《04 性能与前端监控》的《感知性能优化》讲了合成层基础、View Transitions 与「CSS vs JS 动画」的选型结论，本篇不重复决策结论，讲三类方案的实现原理：FLIP、WAAPI timeline 与 scroll-driven、GSAP timeline 与弹簧物理。

#### 一、使用与实践

- 药师工作台药品卡片展开、列表项删除时的位移动画；移动端页面转场
- 用 `left/top` 做动画在低端机上掉帧——为什么会掉帧要讲清楚
- 面试高频：「CSS 动画和 JS 动画哪个性能好？」「为什么用 transform 而不是 left？」

#### 二、设计与原理

- 浏览器渲染管线：Style → Layout → Paint → Composite；哪些属性触发哪一步
- `transform` / `opacity` 走合成线程；`will-change` 的收益与滥用
- 三种方案：CSS transition / animation、Web Animations API（`element.animate()`、timeline、scroll-driven animations）、JS 动画库（GSAP、framer-motion）
- 帧时间与 60/120fps：`requestAnimationFrame`、掉帧与 jank
- FLIP 动画原理：First → Last → Invert → Play
- 手势与物理动画：惯性、弹簧（spring）、拖拽
- 过渡与路由动画：View Transitions API（基础见 04 系列《感知性能优化》）
- 无障碍：`prefers-reduced-motion`
- 调试：Chrome DevTools Animations 面板、Layers、Performance 录制

#### 三、工程落地参考

- GSAP 的核心 API（timeline、stagger、ScrollTrigger）
- Web Animations API 浏览器支持与 polyfill
- React / Vue 生态的动画方案（framer-motion、Vue Transition）

#### 四、实践演示与验证

实现三个动效：列表项删除的 FLIP 动画、滚动驱动的元素出现动画（WAAPI scroll-driven 或 IntersectionObserver + CSS）、拖拽卡片的弹簧回弹；用 Performance 面板对比用 `left/top` 与 `transform` 的帧率。

#### 五、参考

- MDN Web Animations API、CSS Transitions
- GSAP 官方文档、Web.dev《Animations guide》

**面试核心问**：

- 为什么推荐动画用 `transform` / `opacity`？
- CSS 动画、WAAPI、JS 动画各自适合什么场景？
- FLIP 动画的原理是什么？
- `will-change` 怎么用？滥用有什么问题？
- 动画掉帧怎么排查和优化？

---

### 第 21 篇：WebRTC 与前端音视频：P2P、信令、播放器与直播

**副标题**：在线问诊的音视频通话背后——WebRTC 负责媒体，信令服务器负责牵线

> 与已有系列的分工：本篇聚焦 WebRTC 与浏览器音视频；WebSocket 协议原理见《09 网络原理》第 06 篇；流媒体协议（HLS/FLV）作为对比介绍。

#### 一、使用与实践

- 在线问诊前端要做「医生—患者」1 对 1 视频通话与屏幕共享
- 移动端 H5 播放直播课，需要低延迟与自适应清晰度
- 面试高频：「WebRTC 的建立流程？」「信令服务器是干什么的？」「直播为什么延迟高？」

#### 二、设计与原理

- WebRTC 三个 API：`getUserMedia`（采集）、`RTCPeerConnection`（连接）、`RTCDataChannel`（数据）
- 连接建立：SDP Offer / Answer、ICE Candidate、STUN / TURN 穿透——信令通道（可由 WebSocket 承载）负责交换这些
- 媒体流：轨道（Track）、编码（VP8 / H.264 / Opus）、Simulcast、带宽自适应
- 屏幕共享：`getDisplayMedia`
- 播放器：`<video>`、MediaSource Extensions（MSE）、HLS / FLV.js / hls.js、DASH
- 直播架构：推流 → 转码 → 分发（CDN）→ 播放；低延迟方案（WebRTC 直播、LL-HLS）
- 业务落地：房间与信令设计、权限申请时机、静音 / 摄像头切换、弱网处理、录制与合规（医疗问诊录像）

#### 三、工程落地参考

- WebRTC 官方示例与 `simple-peer` / mediasoup 思路
- hls.js / Video.js 的使用与常见配置
- 信令服务（Node + WebSocket）最小实现

#### 四、实践演示与验证

实现最小 1 对 1 WebRTC 通话 demo（两个标签页 + 一个最小 WebSocket 信令服务）：展示 SDP / ICE 交换过程；补充屏幕共享与静音；用 `chrome://webrtc-internals` 查看连接状态与码率。

#### 五、参考

- MDN WebRTC API 文档
- WebRTC 官方 Sample、hls.js 文档

**面试核心问**：

- WebRTC 建立连接的完整流程是什么？
- STUN 和 TURN 分别解决什么问题？
- 信令服务器是必须的吗？用什么协议？
- 直播有哪些协议？延迟分别是什么量级？
- 弱网下 WebRTC 怎么做带宽自适应？

---

### 第 22 篇：WebAssembly 前端实战：编译、内存与 JS 互操作

**副标题**：把 C/C++/Rust 代码搬进浏览器跑——WASM 是给前端补 CPU 密集型能力的

> 与已有系列的分工：WASM 与 JS 的边界、内存模型、实战接入；性能优化通用方法见 04 系列。

#### 一、使用与实践

- 浏览器端要做医疗影像（DICOM）解码、PDF 渲染、大文件 hash——纯 JS 太慢
- 前端已有 Rust / C++ 库想复用，例如图像处理、加密算法、ffmpeg 编解码
- 面试高频：「WebAssembly 是什么？」「WASM 为什么快？」「WASM 能取代 JS 吗？」

#### 二、设计与原理

- WASM 是什么：可移植的二进制指令格式、栈式虚拟机、线性内存
- 为什么快：静态类型、编译期优化、接近原生执行；但跨边界调用与内存拷贝有成本
- 编译工具链：Emscripten（C/C++）、`wasm-pack`（Rust）、AssemblyScript（类 TS 语法）
- 线性内存与数据传递：`WebAssembly.Memory`、数组拷贝、字符串编码（`TextEncoder` / `TextDecoder`）
- JS ↔ WASM 互操作：导入函数、导出函数、异步实例化（`instantiateStreaming`）
- SIMD、多线程（SharedArrayBuffer + `pthread` 需要 COOP/COEP）、WASI 简介
- 包体与加载：`.wasm` 体积、压缩、按需加载、流式编译
- 适用边界：不适合做什么（DOM 操作、频繁跨边界的小调用）

#### 三、工程落地参考

- Emscripten / wasm-pack / AssemblyScript 官方文档
- 真实案例：ffmpeg.wasm、Squoosh、Dicom 渲染库

#### 四、实践演示与验证

选一个计算任务（如 SHA-256 大文件 hash 或图像灰度处理），分别用 JS 和 Rust→WASM（或 AssemblyScript）实现，对比执行耗时与加载体积；用 `WebAssembly.instantiateStreaming` 加载并正确处理内存拷贝。

#### 五、参考

- MDN WebAssembly 文档
- `wasm-bindgen` / wasm-pack 文档

**面试核心问**：

- WebAssembly 是什么？为什么它比 JS 快？
- WASM 和 JS 之间怎么传数据？成本在哪？
- 什么场景适合用 WASM？什么场景不适合？
- WASM 能直接操作 DOM 吗？
- WASM 多线程需要什么条件？

---

### 第 23 篇：Web Worker 与浏览器多线程实战

**副标题**：主线程只有一个——把计算挪走，页面才不卡

> 与已有系列的分工：事件循环概念见《01 JavaScript 深度》；Comlink 基础通信封装的手写实现见《04 性能与前端监控》的《渲染与运行时优化》，本篇不重复 Comlink 入门，聚焦 Transferable / SharedArrayBuffer 与 Atomics / OffscreenCanvas / Worker 池与模块 Worker。

#### 一、使用与实践

- 前端要做大文件 hash（配合第 05 篇上传）、大型 Excel 解析（配合第 06 篇导出）、复杂表格计算——主线程被占满，页面假死
- 面试高频：「Web Worker 是什么？」「为什么 Worker 慢？」「SharedArrayBuffer 是什么？」

#### 二、设计与原理

- 浏览器线程模型与主线程职责；Worker 的独立全局对象（无 DOM / `window`）
- 通信：`postMessage`、结构化克隆、Transferable Objects（零拷贝转移 `ArrayBuffer`）
- 专用 Worker / Shared Worker / Service Worker 的区别（Service Worker 见第 07 篇）
- 多 Worker 与 Worker 池：`Comlink` 让 RPC 像调函数
- SharedArrayBuffer 与 Atomics：多线程共享内存与同步原语（需要 COOP/COEP 跨源隔离）
- OffscreenCanvas：把 Canvas 渲染放进 Worker
- 实战：大文件 hash 增量计算（`crypto.subtle` 的分块计算）、Excel 解析放 Worker、可视化渲染放 Worker
- 调试与限制：Worker 中的 DevTools、错误处理、模块 Worker（`type: 'module'`）

#### 三、工程落地参考

- MDN Worker / SharedArrayBuffer / OffscreenCanvas 文档
- `Comlink`、`greenlet` 等库
- 大文件 hash 的分块计算方案

#### 四、实践演示与验证

把第 05 篇的 hash 计算挪进 Worker：对比主线程卡顿（Long Task 数）与耗时；演示 Transferable 零拷贝转移大 `ArrayBuffer` 前后的耗时差异；用 OffscreenCanvas 在 Worker 里做一个简单动画。

#### 五、参考

- MDN Web Workers API
- Web.dev《Using Web Workers》

**面试核心问**：

- Web Worker 能做什么、不能做什么？
- 主线程和 Worker 怎么通信？数据是怎么复制的？
- Transferable Objects 是什么？为什么能减少拷贝？
- SharedArrayBuffer 为什么需要特殊响应头？
- 多个 Worker 怎么复用？

---

### 第 24 篇：国际化 i18n 与多语言架构：文案、日期、货币与 RTL

**副标题**：出海不是把文案表格翻译一遍——日期、货币、复数、排版方向全都要跟着走

> 与已有系列的分工：主线系列不从多语言架构角度讲 i18n（《06 Vue 3》第 12 篇后台脚手架只讲路由权限 / 请求封装 / 主题定制），本篇是 i18n 在本仓库的唯一落点；多语言 SEO（`hreflang`、多语言 URL）在第 32 篇。

#### 一、使用与实践

- 医疗平台要上线英文版与阿拉伯语版（RTL），文案、日期、货币、数字格式全部要本地化
- 文案量上万条，如何按语言包拆包、按需加载、缺失兜底
- 面试高频：「国际化怎么实现？」「怎么做到不刷新切换语言？」「RTL 怎么适配？」

#### 二、设计与原理

- 文案管理：key 设计、命名空间、JSON / ICU MessageFormat、复数与插值、缺失文案兜底
- 框架方案：`react-i18next` / `vue-i18n` 的核心机制（响应式切换、懒加载语言包）
- 运行时 vs 构建时：按路由 / 组件拆语言包、CDN 加载、SSR 水合与语言检测（`Accept-Language`、URL 前缀）
- 格式化：`Intl.DateTimeFormat`、`Intl.NumberFormat`、`Intl.RelativeTimeFormat`；时区处理（用户时区 vs 服务器 UTC）
- 货币与单位：`Intl.NumberFormat` 货币、单位格式化
- 布局：RTL（`dir="rtl"`、逻辑属性 `margin-inline` / `padding-inline`、镜像图标）、文本长度变化导致的布局溢出
- 工程化：文案提取（i18n-extract）、翻译平台协作、CI 检测未翻译 key、伪本地化测试
- SEO：多语言 URL、`hreflang`（SEO 全貌见第 32 篇）

#### 三、工程落地参考

- `react-i18next` / `vue-i18n` 文档
- `Intl` API：MDN
- ICU MessageFormat 规范

#### 四、实践演示与验证

搭建一个多语言示例（中文 / 英文 / 阿拉伯语）：实现运行时切换、日期与货币本地化、复数处理、RTL 布局检查；用脚本扫描代码中的文案 key 与语言包对比，找出缺失翻译。

#### 五、参考

- MDN `Intl` API
- `react-i18next` / `vue-i18n` 官方文档

**面试核心问**：

- 前端国际化怎么实现？语言包怎么组织与按需加载？
- 日期时间国际化要注意什么时区问题？
- RTL 布局怎么适配？CSS 怎么写才不用维护两套？
- 语言切换后不刷新页面怎么实现？
- 怎么保证没有漏翻译的文案？

---

### 第 25 篇：动态表单引擎：Schema、校验、联动与渲染器

**副标题**：处方录入、慢病随访、在线问诊问卷——表单会变，表单代码不该每次重写

> 与已有系列的分工：与第 14 篇低代码平台分工——本篇聚焦表单域（Schema、校验、联动、渲染器），低代码讲平台整体架构。

#### 一、使用与实践

- 医院各科室随访表单字段各异（科室字段联动、必填规则不同），每个表单手写一遍成本高
- 处方录入表单需要「选药品 → 带出规格与用法 → 剂型不同字段不同」联动
- 面试高频：「动态表单怎么设计？」「表单校验联动怎么做？」

#### 二、设计与原理

- Schema 设计：字段类型（input / select / date / upload / group / array）、`props`、`rules`、`visible` / `disabled` 表达式、`dependencies`
- 渲染器：递归渲染、组件注册表（`componentMap`）、字段容器与布局
- 校验：同步 / 异步校验、跨字段校验、校验时机（blur / change / submit）、错误信息展示与定位
- 联动：`useWatch` / 依赖字段、计算属性、级联更新；性能问题（大表单全量重渲染）
- 表单状态：`react-hook-form` 的非受控思路、`formily` 的字段模型
- 嵌套与数组：`Form.List` / ArrayField、增删行、动态默认值
- 提交与转换：表单值 → 业务数据的转换、草稿保存
- 开源方案对比：Formily、`react-hook-form`、antd Form、VeeValidate

#### 三、工程落地参考

- Formily（阿里）的 Schema 与 `Field` 模型
- `react-hook-form` 的 uncontrolled + `register` 机制
- JSON Schema 与表单 Schema 的关系

#### 四、实践演示与验证

实现一个最小动态表单渲染器：支持文本 / 选择 / 日期 / 数组字段、必填与自定义校验、字段联动显隐，渲染「慢病随访」表单；对比直接手写表单与 Schema 渲染的代码量与性能（渲染 100 字段的耗时）。

#### 五、参考

- Formily 官方文档
- `react-hook-form` 文档

**面试核心问**：

- 动态表单的 Schema 怎么设计？
- 表单联动怎么实现？字段很多时怎么避免性能问题？
- 异步校验怎么处理竞态？
- 受控和非受控表单有什么区别？怎么选？
- 动态表单和低代码平台是什么关系？

---

### 第 26 篇：前端测试体系：单元 / 组件 / E2E（Vitest、Playwright）

**副标题**：测试不是覆盖率数字，而是「改动时敢不敢发布」的底气

> 与已有系列的分工：《05 Vue 2》有单元测试基础篇（Jest / Vue Test Utils），《08 Node.js 全栈》第 17 篇讲后端测试（supertest），本篇从工程体系角度讲前端分层、工具链与 CI 集成；原规划的独立《测试体系》系列已并入本篇，不再单列。

#### 一、使用与实践

- 处方审核计费逻辑复杂，每次改规则都怕回归；用测试替代手工点页面
- 组件库发布前要保证行为稳定，需要组件测试；核心流程（登录 → 开方 → 支付）需要 E2E 兜底
- 面试高频：「前端测试怎么分层？」「单元测试和 E2E 怎么取舍？」「怎么测异步和定时器？」

#### 二、设计与原理

- 测试金字塔：单元 → 集成 / 组件 → E2E；投入产出比判断
- Vitest / Jest：断言、mock、spy、fake timers、快照测试
- 组件测试：Testing Library 的「测用户可见行为」原则、Vue Test Utils
- E2E：Playwright / Cypress 的架构、选择器、自动等待、网络 mock（`route`，组件测试层可配合 MSW）、多浏览器、trace / 录屏
- 测试数据与 fixture、测试隔离与恢复
- 覆盖率的意义与盲区；Mutation Testing 简介
- 在 CI 中运行、失败重试、flaky 测试治理
- 视觉回归测试（可选）

#### 三、工程落地参考

- Vitest、Playwright 官方文档
- Testing Library 的查询优先级
- 项目内的测试目录组织与命名约定

#### 四、实践演示与验证

给一个「处方金额计算」纯函数写单元测试（含边界与 fake timers）；给一个药品卡片组件写组件测试（点击展开、权限禁用）；用 Playwright 写一条核心 E2E「登录 → 新建处方 → 提交」；配置 `test` 与 `e2e` 两个脚本并接入 CI 思路。

#### 五、参考

- Vitest 官方文档
- Playwright 官方文档
- Testing Library 官方文档

**面试核心问**：

- 前端测试分哪几层？各层比例怎么定？
- 组件测试应该测什么、不应该测什么？
- E2E 测试慢、不稳定怎么解决？
- 异步和定时器代码怎么测？
- 覆盖率 100% 是否代表质量高？

---

### 第 27 篇：线上问题排查与调试：SourceMap、抓包代理、内存泄漏、性能剖析

**副标题**：线上问题不靠猜——会还原 SourceMap、会抓包、会看内存快照，才算能兜底

> 与已有系列的分工：性能指标与监控 SDK 见《04 性能与前端监控》，本篇讲「拿到线上报错 / 卡顿之后怎么定位」。

#### 一、使用与实践

- 线上用户反馈「处方页面白屏」：错误堆栈是一堆压缩后的代码，怎么对应到源码？
- 移动端接口问题本地复现不了，需要抓包看真实请求；页面越用越卡，怀疑内存泄漏
- 面试高频：「线上错误怎么定位？」「SourceMap 怎么用？」「内存泄漏怎么查？」

#### 二、设计与原理

- SourceMap：`sourcesContent`、`mappings`、`sourceMappingURL`；生产环境 SourceMap 上传平台（不公开部署）
- 错误还原：`Error.stack` 与 async stack、`window.onerror` / `unhandledrejection` 捕获（监控 SDK 篇已讲采集），本篇讲还原与聚合（按指纹归并）
- 抓包与代理：Chrome DevTools Network 过滤 / 重放 / 覆盖响应；Charles / Fiddler / Whistle / mitmproxy 的 HTTPS 代理原理（证书信任）；`--host-resolver-rules`、本地 hosts
- 内存泄漏：常见成因（全局变量、未清理的定时器/监听器、闭包引用、游离 DOM、无界缓存）；DevTools Memory 快照对比（heap snapshot、分配时间线）、`performance.memory`、`detached DOM`
- 性能剖析：Performance 面板火焰图、Long Task、React Profiler / Vue Devtools、`performance.mark/measure`
- 移动端真机调试：vConsole、Safari / Chrome Remote Debugging、WebView 调试
- 线上排查流程：复现 → 缩小范围 → 对照基线 → 验证修复

#### 三、工程落地参考

- SourceMap 规范与 `source-map` 库
- Chrome DevTools Memory / Performance 面板操作
- Whistle / mitmproxy 抓包配置要点

#### 四、实践演示与验证

构造一个生产构建（压缩 + SourceMap）并触发错误，用 `source-map` 库还原到源码行号；用 DevTools 构造一个定时器泄漏与一个游离 DOM 泄漏，用内存快照定位；用 Whistle 代理本地页面并修改响应验证接口问题。

#### 五、参考

- Chrome DevTools 文档（Memory、Performance、Network）
- Source Map 规范（TC39 Source Map）

**面试核心问**：

- 生产环境 SourceMap 应该怎么管理？为什么不能直接公开？
- 线上错误堆栈怎么还原到源码？错误怎么聚合？
- 前端内存泄漏常见原因有哪些？怎么用 DevTools 定位？
- 线上接口问题本地无法复现，怎么排查？
- 页面卡顿怎么定位到具体代码？

---

### 第 28 篇：Electron 桌面端开发：主进程、渲染进程、IPC 与打包更新

**副标题**：用 Web 技术写桌面应用——Electron 把 Chromium 和 Node.js 打包进一个进程

> 与已有系列的分工：独立桌面端专题，与 Web 前端系列能力互补；Python 路线 06-04 讲 PyQt / Tkinter，是「Python 做桌面端」的另一条路——需要本地读卡器 / 串口等系统能力且团队是 Web 栈时选 Electron，需要复用 Python 数据 / AI 生态时选 PyQt。

#### 一、使用与实践

- 医院内网电脑需要装一个「处方审核客户端」，能访问本地读卡器 / 打印机 / 本地文件
- Web 页面做不到的本地能力（文件系统、串口、系统托盘、全局快捷键），Electron 来做
- 面试高频：「Electron 的架构？」「主进程和渲染进程怎么通信？」「Electron 有什么安全问题？」

#### 二、设计与原理

- 架构：主进程（Node.js，窗口管理、系统 API）+ 渲染进程（Chromium，页面）+ 预加载脚本（preload）
- 进程模型：一个主进程 + 多个渲染进程；`contextIsolation`、`nodeIntegration`、`sandbox`
- IPC：`ipcMain` / `ipcRenderer`、`contextBridge.exposeInMainWorld` 暴露安全 API、`invoke/handle` 异步 RPC
- 本地能力：文件读写（`dialog`）、托盘、菜单、快捷键、通知、自动更新（`autoUpdater`）
- 打包：electron-builder / electron-forge；代码签名（Windows / macOS）与公证
- 性能与体积：Chromium 体积、渲染进程内存、启动优化
- 安全：CSP、禁止导航到外部 URL、白名单、远程代码风险

#### 三、工程落地参考

- Electron 官方文档《流程模型》《IPC》《安全》
- electron-vite / electron-builder 配置
- Tauri 对比：Rust 后端 + 系统 WebView（WKWebView / WebView2），体积与内存优势、跨平台一致性代价
- 常见项目（VS Code、Obsidian）的架构参考

#### 四、实践演示与验证

搭一个最小 Electron 应用（TS + Vite）：主进程创建窗口、preload 用 `contextBridge` 暴露「读取本地处方文件」的 IPC API、渲染进程调用并展示内容；打包成 Windows 安装包并验证启动。

#### 五、参考

- Electron 官方文档
- electron-builder 文档

**面试核心问**：

- Electron 的进程模型是怎样的？主进程和渲染进程各负责什么？
- IPC 通信有哪几种方式？`contextBridge` 为什么重要？
- Electron 有哪些安全风险？怎么配置才安全？
- Electron 应用体积大、内存高怎么优化？
- Electron 和 Tauri 有什么区别？

---

### 第 29 篇（第二批候选）：无障碍（a11y）与合规：WCAG 2.2 AA、ARIA、键盘导航与屏幕阅读器

**副标题**：无障碍不是「加个 alt」——它是医疗 / 政务系统的合规底线，也是面试区分度很高的考点

> 与已有系列的分工：第 02 篇只提了一句对比度检查 WCAG AA，第 19 篇提了色盲友好，本篇系统讲无障碍标准、语义化、键盘与读屏。

#### 一、使用与实践

- 患者端 H5 与医院信息系统的无障碍验收要求（WCAG 2.2 AA）；视障用户使用读屏软件无法完成预约挂号
- 键盘用户 Tab 不到弹窗里的按钮，焦点被困在背景页
- 面试高频：「无障碍有哪些标准？」「ARIA 什么时候用？什么时候不该用？」「弹窗的焦点管理怎么做？」

#### 二、设计与原理

- WCAG 2.2 AA 四条原则（可感知 / 可操作 / 可理解 / 健壮）与常见成功准则（对比度 4.5:1、焦点可见、目标尺寸、非文本替代）
- 语义化 HTML 优先；ARIA 角色 / 属性 / 状态（`aria-label`、`aria-expanded`、`aria-live`）与「第一规则：能不用 ARIA 就不用」
- 键盘导航与焦点管理：Tab 顺序、`tabindex`、焦点陷阱（dialog / drawer）、`inert`、路由切换后的焦点恢复
- 屏幕阅读器与可访问性树：`role` / 可访问名称、NVDA / VoiceOver 基本操作
- 动效与感知：`prefers-reduced-motion`、闪烁内容、`prefers-contrast`
- 表单与校验：`label` 关联、错误提示与 `aria-describedby`、错误汇总
- 无障碍测试：axe-core、Lighthouse 无障碍分、读屏软件人工验证

#### 三、工程落地参考

- 组件库的无障碍基线（Radix UI / Headless UI 的焦点管理实现）
- 医疗 / 政务信息系统的无障碍合规要求与验收清单
- CI 集成 axe 自动化检查

#### 四、实践演示与验证

用 axe-core 扫描一个表单 + 弹窗页面，修复发现的问题；实现一个带焦点陷阱与 `aria-live` 提示的处方确认弹窗，用键盘走通全流程，再用读屏软件验证朗读顺序。

#### 五、参考

- WCAG 2.2 官方文档、WAI-ARIA Authoring Practices
- MDN Accessibility、axe-core 文档

**面试核心问**：

- WCAG 2.2 AA 有哪些关键要求？
- ARIA 的「第一规则」是什么？滥用 ARIA 会有什么问题？
- 弹窗的焦点管理怎么做？`inert` 解决什么问题？
- 读屏软件是如何读取页面内容的？
- 无障碍怎么做自动化测试？能完全依赖自动化吗？

---

### 第 30 篇（第二批候选）：数据请求层与客户端缓存：TanStack Query / SWR、乐观更新与请求去重

**副标题**：服务端状态不是客户端状态——请求缓存、失效与乐观更新要交给专门的数据层

> 与已有系列的分工：主线系列不从 SEO 角度讲渲染策略——《04 性能与前端监控》的《架构级性能》讲 SSR / SSG / ISR 的性能取舍，《07 React 18》第 12 篇讲流式 SSR 与 RSC 原理；本篇只讲「搜索引擎怎么看待这些方案」与爬虫可访问性。多语言的 `hreflang` 见第 24 篇。乐观更新的「感知性能」视角与回滚思路见《04 性能与前端监控》的《感知性能优化》；RTK Query 的缓存去重见《07 React 18》第 11 篇，ahooks `useRequest` 的插件化与 SWR 缓存见《07 React 18》第 14 篇——本篇不重复这些库的实现细节，讲服务端状态 vs 客户端状态的架构边界与 TanStack Query / SWR 的通用模型。

#### 一、使用与实践

- 药师工作台多个面板共享同一份药品详情请求，重复请求与数据不同步
- 处方提交后列表不刷新、失败后要回滚乐观更新
- 面试高频：「TanStack Query 的缓存机制？」「staleTime 和 gcTime 区别？」「乐观更新怎么做回滚？」

#### 二、设计与原理

- 服务端状态 vs 客户端状态：缓存归属、过期与失效
- TanStack Query 核心：`queryKey`、缓存生命周期（`staleTime` / `gcTime`）、`refetchOnWindowFocus`、失效（`invalidateQueries`）
- 请求去重与并发控制：相同 key 共享请求、`enabled`、依赖查询、取消请求（AbortSignal）
- 变更与乐观更新：`useMutation`、`onMutate` 快照与回滚、`onSettled` 失效
- SWR 的 `stale-while-revalidate` 模型与对比
- 无限加载与分页：`useInfiniteQuery`、游标分页
- SSR / Hydration 配合：预取（prefetch）与脱水 / 注水

#### 三、工程落地参考

- 统一请求层封装：axios / fetch + 拦截器 + 错误分类 + 鉴权刷新
- Query Key 规范与目录组织
- DevTools（React Query Devtools）调试与缓存观测

#### 四、实践演示与验证

实现一个药品详情 + 处方提交示例：同一药品在多个组件请求只发一次；提交处方做乐观更新，失败回滚；用 Devtools 观察缓存状态与失效行为。

#### 五、参考

- TanStack Query 官方文档、SWR 官方文档
- Web.dev《Keeping things fresh with stale-while-revalidate》

**面试核心问**：

- 为什么服务端状态需要专门的数据层？
- `staleTime` 与 `gcTime` 的区别？缓存什么时候会被回收？
- 乐观更新怎么实现？失败如何回滚？
- 如何避免重复请求与竞态？
- TanStack Query 与 SWR 怎么选？

---

### 第 31 篇（第二批候选）：前端架构设计：分层、模块边界、插件化与状态机

**副标题**：大型项目不是「文件多」——面试高级岗问的是你怎么划边界、怎么让系统可演进

> 与已有系列的分工：《12 设计模式》讲具体模式（第 13 篇命令模式、第 14 篇状态模式与 FSM / XState 辨析），本篇讲大型前端项目的整体架构与治理；《07 React 18》第 14 篇讲自定义 Hook 插件化，本篇的插件化指模块级扩展点，不重复 Hook 设计。

#### 一、使用与实践

- 一个 5 年历史的 HIS 前端：页面越来越大、跨模块依赖盘根错节、新人改一处坏三处
- 需要支持多个医院定制（插件化 / 配置化），而不是复制一套代码
- 面试高频：「大型前端项目怎么分层？」「怎么设计可扩展的模块架构？」「状态机适合什么场景？」

#### 二、设计与原理

- 分层与模块边界：Feature-Sliced Design、领域拆分、依赖方向与「禁止反向依赖」
- 公共层设计：公共组件 / 工具 / 类型 / API 层的边界与演进
- 插件化与扩展点：插件注册、生命周期钩子、配置驱动
- 依赖注入与容器：TS 下的简单 DI 与测试可替换性
- 状态机：XState 的 state / transition / guard / actor，替代复杂 if-else 状态流转
- 技术债治理：依赖升级策略、废弃 API、架构约束的自动化（lint 规则 / 边界检查）

#### 三、工程落地参考

- Monorepo 下的包边界与依赖约束（见《03 工程化》Monorepo 篇）
- Feature-Sliced / 分层目录模板
- ESLint 的 `no-restricted-imports`、dependency-cruiser 做架构约束

#### 四、实践演示与验证

把一个「药品管理 + 处方审核」的多页面应用按 feature 分层重构，画出依赖图并用 dependency-cruiser 校验无反向依赖；用 XState 实现处方审核状态流转。

#### 五、参考

- Feature-Sliced Design 官方文档
- XState 官方文档、dependency-cruiser 文档

**面试核心问**：

- 大型前端项目怎么分层？模块边界怎么定？
- 如何防止模块间的循环依赖与反向依赖？
- 插件化架构的扩展点怎么设计？
- 什么场景适合用状态机？和普通状态管理有什么区别？
- 怎么量化并治理前端技术债？

---

### 第 32 篇（第二批候选）：SEO 与前端渲染策略：SPA SEO、SSR/SSG 的 SEO 价值、结构化数据与 hreflang

**副标题**：搜索引擎的爬虫不是用户——它不看你的动画，只看首屏 HTML 里有没有内容

> 与已有系列的分工：主线系列不从 SEO 角度讲渲染策略——《04 性能与前端监控》的《架构级性能》讲 SSR / SSG / ISR 的性能取舍，《07 React 18》第 12 篇讲流式 SSR 与 RSC 原理；本篇只讲「搜索引擎怎么看待这些方案」与爬虫可访问性。多语言的 `hreflang` 见第 24 篇。

#### 一、使用与实践

- 患者端药品详情页 / 用药科普页是 C 端自然流量的主要入口，但当前是纯 SPA，搜索引擎只抓到一个空 `<div id="root">`
- 运营要求「药品名 + 适应症」关键词能搜到，并把「用法用量 / 禁忌」显示为搜索结果里的富摘要
- 面试高频：「SPA 怎么做 SEO？」「SSR 对 SEO 到底有多大帮助？」「meta keywords 还有用吗？」

#### 二、设计与原理

- 搜索引擎工作方式：抓取（crawl）→ 渲染（render）→ 索引（index）→ 排名；爬虫不是浏览器用户——JS 渲染有延迟、预算有限、不执行部分交互
- 三种渲染方案的 SEO 差异：CSR（首屏 HTML 无内容，依赖爬虫二次渲染）、SSR（首屏即有内容，推荐）、SSG（构建期生成，最快最稳）；ISR / 混合方案按页面类型选择
- 技术 SEO 基线：语义化 HTML 与标题层级（`h1` 唯一）、`<title>` / meta description、canonical、`robots.txt` 与 `meta robots`、sitemap.xml、结构化数据（JSON-LD：`Product` / `MedicalWebPage` / `FAQPage` / `BreadcrumbList`）
- 抓取预算与站点结构：内链、URL 层级、分页 / 筛选页的 `canonical` 与 `noindex` 处理
- 性能即是 SEO：Core Web Vitals 是排名信号（指标定义与优化见《04 性能与前端监控》的 Core Web Vitals 篇，本篇只讲 SEO 侧意义）
- 多语言 SEO：`hreflang`、多语言 URL 结构（详见第 24 篇）
- 客户端路由与 SEO：History 模式 vs Hash 模式、路由切换后的 `title` / description 更新、软 404
- 结构化数据测试：Rich Results Test、Schema.org 校验；Search Console 的 URL 检查与覆盖率报告

#### 三、工程落地参考

- Next.js / Nuxt 的 SSG / ISR 路由配置与 `generateMetadata` / `useHead` 的元数据管理
- JSON-LD 在页面中的注入方式（服务端注入 vs 客户端注入的可抓取性差异）
- robots.txt 与 sitemap 的自动生成（`sitemap.xml` 按药品目录动态产出）
- 常见 SPA SEO 方案对比：预渲染（prerender / puppeteer 预渲染）、动态渲染（对爬虫 UA 返回预渲染页）、改造为 SSR

#### 四、实践演示与验证

- 选一个「药品详情」纯 SPA 页面，用「禁用 JS」模式与 Rich Results Test 分别检查可抓取内容；再给出 SSR / SSG 版本对比首屏 HTML 与 URL 检查结果；为详情页加 JSON-LD（`Product` + `FAQPage`）并通过 Rich Results Test 验证富摘要；生成 sitemap 并提交到 Search Console（或本地验证格式）

#### 五、参考

- Google Search Central《SEO Starter Guide》、Core Web Vitals 与 SEO 文档
- Schema.org、Rich Results Test 文档
- web.dev《JavaScript SEO》系列

**面试核心问**：

- SPA 为什么对 SEO 不友好？有哪些补救方案？
- SSR / SSG / CSR 对 SEO 分别意味着什么？
- 结构化数据（JSON-LD）是什么？对排名有直接帮助吗？
- `canonical` 和 `noindex` 分别解决什么问题？
- Core Web Vitals 为什么是排名信号？

---

## 企业常见场景 / 面试高频 → 专题覆盖矩阵

| 类别 | 企业常见问题 / 面试高频题 | 对应专题 | 备注 |
|------|--------------------------|---------|------|
| 布局适配 | 移动端适配 / 1px / 安全区 / 软键盘 | 04 | 小程序 rpx 见系列 10 第 05 篇 |
| 布局适配 | 大屏等比缩放 / 超宽屏 | 03 | 图表渲染见 19 |
| 主题样式 | 换肤 / 暗黑模式 / 多品牌 | 02 | |
| 主题样式 | CSS-in-JS / CSS Modules / Tailwind 选型 | 01 | 基础见系列 03 CSS 工程化 |
| 文件存储 | 大文件上传 / 分片 / 秒传 / 断点续传 | 05 | Node Stream 见系列 08 |
| 文件存储 | Excel 导入导出 / PDF / 打印 / 水印 | 06 | |
| 文件存储 | PWA / 离线应用 / Service Worker | 07 | |
| 文件存储 | localStorage / IndexedDB / OPFS 选型 | 08 | |
| 登录权限 | 单点登录 / OAuth2 / OIDC / CAS | 09 | 协议原理见系列 08 第 06 篇、系列 09 |
| 登录权限 | 动态路由 / 按钮权限 / 数据权限 | 10 | 工程实现见系列 06 / 07 |
| 登录权限 | XSS / CSP / CSRF / 供应链安全 | 11 | 协议原理见系列 09 第 07 篇 |
| 混合架构 | JSBridge / Hybrid 容器 / 离线包 | 12 | 小程序双线程见系列 10 第 01 篇 |
| 混合架构 | 微前端 / qiankun / Module Federation | 13 | Module Federation 基础见系列 03 |
| 混合架构 | 低代码 / 拖拽设计器 / Schema | 14 | 表单域见 25 |
| 混合架构 | RN / Flutter / Hybrid / 跨端选型 | 15 | Taro/uni-app 见系列 10 第 11 篇 |
| 混合架构 | 灰度发布 / 特性开关 / A/B 实验 | 16 | CI/CD 见系列 13 |
| 内容协同 | 富文本编辑器 / contenteditable / ProseMirror | 17 | |
| 内容协同 | 协同编辑 / OT / CRDT / Yjs | 18 | |
| 可视化多媒体 | Canvas / SVG / WebGL / 大数据量图表 | 19 | Python 可视化见 Python 路线 05-03 |
| 可视化多媒体 | CSS / WAAPI / GSAP / FLIP 动画 | 20 | 感知性能见系列 04《感知性能优化》 |
| 可视化多媒体 | WebRTC / 音视频通话 / 直播播放 | 21 | WebSocket 原理见系列 09 第 06 篇 |
| 可视化多媒体 | WebAssembly / Rust 编译到浏览器 | 22 | |
| 工程质量 | Web Worker / 浏览器多线程 | 23 | |
| 工程质量 | 国际化 / i18n / RTL / 时区 | 24 | |
| 工程质量 | 动态表单 / Schema 校验 / 联动 | 25 | |
| 工程质量 | 单元测试 / 组件测试 / E2E | 26 | Vue 单元测试基础见系列 05 |
| 工程质量 | 线上排错 / SourceMap / 内存泄漏 / 抓包 | 27 | 监控采集见系列 04 |
| 桌面端 | Electron / 主进程 / 渲染进程 / IPC | 28 | |
| 工程质量 | 无障碍 / WCAG / ARIA / 键盘导航 / 屏幕阅读器 | 29 | 第二批候选 |
| 工程质量 | 请求缓存 / TanStack Query / SWR / 乐观更新 | 30 | 第二批候选 |
| 混合架构 | 分层架构 / 插件化 / 依赖注入 / 状态机 | 31 | 第二批候选；状态模式辨析见系列 12 第 14 篇 |
| 工程质量 | SPA SEO / SSR 对 SEO 的价值 / 结构化数据 / hreflang | 32 | 第二批候选；渲染策略性能取舍见系列 04《架构级性能》 |

**已由现有系列覆盖、本系列不重复的内容**：性能优化与监控（系列 04）、HTTP 缓存与协议（系列 04 / 09）、构建工具与 Monorepo（系列 03）、Vue / React 源码（系列 05 / 06 / 07）、Node.js 后端（系列 08）、网络协议（系列 09）、小程序原生（系列 10）、Linux / Docker / K8s（系列 13）。

---

## 写作约定

- 每篇按五段式展开：**使用与实践 → 设计与原理 → 工程落地参考 → 实践演示与验证 → 参考**；文末附 **3~5 个「面试核心问」**。
- 每篇开头写「与已有系列的分工」，明确只讲本专题、不重复主线系列已讲内容。
- 案例统一用医疗场景：处方助手、药师工作台、患者端 H5、HIS、处方审核、药品说明书、慢病随访等。
- 代码示例统一 TypeScript（框架无关的专题），需要框架示例时以 React / Vue 3 为主；WASM 篇可用 Rust / AssemblyScript。
- 图片使用外链真实图片（不使用 mermaid / ASCII 图，公众号不渲染）。
- 文章归档 `docs/articles/15 frontend-topics/YYYY-MM-DD-{slug}.md`；写完一篇更新本文件总览表状态与 `docs/plans/00 frontend-engineering-outline.md`。

---

*创建时间：2026-12-21｜首批 28 篇 + 第二批候选 4 篇（29~32）；专题编号为系列内编号，不占用 00~14 主线系列编号*

*更新：2026-12-21 审阅修正（与现有大纲对齐：第 06 / 07 / 10 / 11 / 16 / 20 / 23 / 26 / 28 / 30 / 31 篇的「与已有系列的分工」改为精确篇号并补齐重叠声明；新增第 32 篇 SEO 与前端渲染策略；可选后续补浏览器兼容性 / 大数据量表格 / CLI 工具 / Web Components / 端内全文检索；第 05 篇补图片压缩前置；总览表加第二批候选分隔）*
