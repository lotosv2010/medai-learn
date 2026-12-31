# prompt

```text
/publish 下面我们规划 前端专题 系列 的第1篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：CSS-in-JS 深度：运行时 vs 零运行时

**副标题**：样式写进 JS 是进步还是倒退？关键看运行时成本落在哪

> 与已有系列的分工：《03 工程化与构建工具》的 CSS 工程化篇讲 Modules / Tailwind / Design Token 基础，本篇不重复入门用法，只讲**为什么零运行时、动态性怎么解决、成本落在哪**；React commit 阶段见《07 React 18》commit 篇。

#### 一、样式方案全景（按方案分章）

- 开篇：药师工作台药品状态标签 → 传统 class 拼接痛点 → CSS-in-JS 的价值点 → 全景表（运行时开销 × 动态能力）
- 主线：同一个「药品状态标签」用六种方案各写一遍

#### 二、运行时 CSS-in-JS

- 一次 `styled.span` 的完整链路：模板字面量 → 插值求值 → CSS 文本 → hash → `StyleSheet` `insertRule` → className；`StyleSheetManager`
- emotion：`serializeStyles` → `@emotion/hash` → `insertStyles`；`createCache` 的 `inserted` / `registered`；stylis 预处理
- 动态 props 插值的真实代价：静态 vs 动态、props 组合膨胀
- SSR 提取与注水：`ServerStyleSheet`、`CacheProvider` + `extractCritical`（`{ html, css, ids }`）、`hydrate(ids)`、FOUC
- `useInsertionEffect`：三个 effect 顺序、官方限制、官方定位「给 CSS-in-JS 库作者」

#### 三、零运行时 CSS-in-JS 全景

- `vanilla-extract`：`style` / `styleVariants` / `recipe`（`@vanilla-extract/recipes`）/ `createTheme` / `createThemeContract`、构建产物与机制
- `Linaria`：`styled` + `css`、WyW-in-JS 编译、动态值转 CSS 变量、`__wywPreval`
- `Panda CSS`：`css({...})` 原子类 + `cva`、`defineConfig` tokens、`styled-system` codegen
- `StyleX`：`stylex.create` / `stylex.props` / `defineVars` / `createTheme`
- `Compiled`：`css` prop、`@compiled/babel-plugin`、`extractStylesToDirectory`
- `next-yak`（现名 `@yak/react`）：`@yak/swc`、RSC
- 零运行时动态性边界：变体枚举 + CSS 变量桥接

#### 四、CSS Modules 与 Tailwind

- CSS Modules：hash 输入是「文件路径 + 类名」、`generateScopedName` / `localIdentName`、`composes` / `:global` / typed、`data-status` + CSS 变量动态性
- Tailwind：`cva` utility-first 最小示例、JIT / content 扫描、`bg-${color}` 丢样式、v4 `@theme` / 自动 content 检测 / `@source` / `@tailwindcss/vite`
- Tailwind 动态性解法：`cva` + `clsx` 完整组件、CSS 变量桥接、主题切换、边界
- 与 CSS-in-JS 的融合：Panda / StyleX / Compiled / twind

#### 五、Vue scoped 与 SFC

- `data-v-<hash>` 编译前后产物；`:deep()` / `:slotted()` / `:global()` / `<style module>`
- `v-bind()` in CSS：编译成带 hash 的 CSS 自定义属性 + 根元素 inline style
- 为什么 Vue 不需要 CSS-in-JS、React 生态分裂原因

#### 六、实践演示、生态与选型

- 同一个标签六种写法 + 产物对比表 + 测量方法
- 组件库与框架生态：AntD 5 `@ant-design/cssinjs`、MUI / Mantine / Chakra、Radix / shadcn；Next.js App Router `useServerInsertedHTML` + Registry、styled-components v6 RSC 支持
- 选型：横向对比表、新项目决策路径、老项目去运行时迁移（Linaria / Compiled、分批、codemod、视觉回归、迁移 vs 重构边界、什么时候不该迁）

#### 七、参考

- styled-components / emotion / vanilla-extract / @vanilla-extract/recipes / Linaria / WyW-in-JS / Panda CSS / StyleX / Compiled / @yak/react / Tailwind v4 / cva / Vue SFC CSS / React `useInsertionEffect` / Next.js `useServerInsertedHTML`（均以「搜索关键词」形式给出）

**面试核心问**：

- 运行时 CSS-in-JS 是怎么生成类名并注入样式的？hash 类名如何保证不冲突？
- `useInsertionEffect` 解决了什么问题？放在 `useLayoutEffect` 里会怎样？它有哪些官方限制？
- 零运行时 CSS-in-JS 是怎么在构建期抽离样式的？动态性边界在哪？
- Tailwind 为什么 `bg-${color}` 会丢样式？动态颜色怎么解决？
- Vue 的 `<style scoped>` 和 `v-bind()` in CSS 分别是怎么实现的？
- 为什么说零运行时天然兼容 RSC？运行时方案在 App Router 下要做什么？
- CSS-in-JS、CSS Modules、Tailwind 三种方案怎么选？（新项目 vs 老项目迁移分开答）

}}

## 已有笔记

- @

## plans 地址

- @docs\plans\11 frontend-topics-series-outline.md

## 规则

- 补全内容（保留原有内容，只增不删），保留图片，一些知识点的说明图片可以从网络上获取，尽量使用图片加以说明，这样跟容易学习和理解
- 将整理后的内容生成公众号文章，输出到 @docs\articles\15 topics
- 文章结构：先出大纲等我确认，再逐节写作

## 注意⚠️
- 本系列 适用于 5-10年的开发者，想要系统性的学习，并且想要完全掌握 前端专题 系列 相关 的开发者。
- 保留笔记完整代码和图片，一些笔记中没有的配图从网络上搜索。
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点都要由浅入深的彻底讲透，讲明白。


```


```text
 /publish 根据大纲@docs\roadmap\ai-phase-03-context-engineering-outline.md 和学习路线@docs\roadmap\ai-agent-learning-roadmap.md，规划第三阶段第4篇文章(第 04 篇：记忆系统：跨会话长期记忆)，公众号不支持 mermaid，直接从网络上搜索图片，案例代码不需要太复杂，只要简短讲解清楚就行，参考@labs\phase2-api\02-sse-server, 先讲概念-再讲应用-再讲原理-再写案例代码-再讲扩展-再总结-再面试-再参考 按照这条主线规划文章
```
