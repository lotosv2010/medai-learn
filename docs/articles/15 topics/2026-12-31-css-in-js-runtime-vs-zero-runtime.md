# CSS-in-JS 深度：运行时 vs 零运行时，样式方案原理与选型（面试收藏级）

> **副标题**：样式写进 JS 是进步还是倒退？关键看运行时成本落在哪

> 面试官问「styled-components 是怎么实现样式隔离的」，你答「hash 类名 + style 标签注入」，他点点头。紧接着追问一句：「那它和零运行时方案差在哪？成本分别落在哪？」——这一句，卡住了大部分人。
> 
> 大多数人只知道「运行时 CSS-in-JS 会在浏览器里动态生成样式」，却说不清这套机制具体在哪几步花掉了性能，更说不清 vanilla-extract、Panda CSS 这些「零运行时」方案是怎么在构建期就把样式抽走的。
> 
> 这一篇，把 CSS-in-JS 从「会用」讲到「看得懂源码、答得上追问」：运行时注入的完整链路、零运行时的构建期抽离、CSS Modules 与 Tailwind 的零运行时机制、Vue `<style scoped>` 的编译原理、React 18 专门为样式注入开的 `useInsertionEffect`「后门」，以及——新项目怎么选、老项目怎么迁。

> 与已有系列的分工：CSS Modules、Tailwind、Design Token 的基础在《03 工程化与构建工具》的 CSS 工程化篇已讲，本篇不重复入门用法，只讲**为什么零运行时、动态性怎么解决、成本落在哪**。React commit 阶段的位置见《07 React 18》的 commit 阶段篇，本篇只讲 `useInsertionEffect` 是给谁开的。

---

## 🔍 样式方案全景：先看地图

先看一个药师工作台的典型需求：药品审核状态标签，要根据「审核中 / 已通过 / 已驳回」三种状态显示不同颜色。

用传统 class 拼接，代码会长成这样：

```jsx
const statusClass: Record<string, string> = {
  reviewing: 'tag tag--reviewing',
  approved: 'tag tag--approved',
  rejected: 'tag tag--rejected',
}

<span className={statusClass[status]}>{label}</span>
```

问题很快出现：每个状态都要维护一份「基础样式 + 状态样式」的 class 组合，状态一多、页面一多，`tag--xxx` 这层命名和 `.css` 文件的对应关系就乱。**「样式依赖运行时 props」这件事，class 拼接天生不擅长表达。**

CSS-in-JS 的价值点，正在于把「一个组件的样式」和「这个组件的 props」绑在一起，让样式能像组件一样传参：

```jsx
import styled from 'styled-components'

const statusColor = {
  reviewing: '#faad14',
  approved: '#52c41a',
  rejected: '#ff4d4f',
} as const

const Tag = styled.span<{ status: keyof typeof statusColor }>`
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
  background: ${({ status }) => statusColor[status]};
`

// 使用：<Tag status="approved">已通过</Tag>
```

同时，做组件库的团队要的是「组件即样式」的封装体验——样式、逻辑、类型都在一个文件里，导出即用。但另一头，业务方又担心：**这套运行时的样式注入，会不会拖慢首屏？**

这组「要动态 vs 怕运行时开销」的矛盾，就是「运行时 CSS-in-JS」和「零运行时 CSS-in-JS」两条路线的分水岭。

先看一张全景表，把今天要讲的所有方案按「运行时开销 × 动态能力」落位：

| 方案 | 样式在哪生成 | 运行时开销 | 动态性上限 |
|------|-------------|-----------|-----------|
| 运行时 CSS-in-JS | 浏览器运行时 | 有（求值 + 注入） | 任意 props |
| 零运行时 CSS-in-JS | 构建期 | 无 | 枚举 + CSS 变量 |
| CSS Modules | 构建期 | 无 | 枚举 + CSS 变量 |
| Tailwind / 原子化 | 构建期 | 无 | 枚举 + 变量 + 任意值 |
| Vue `<style scoped>` | 构建期 | 无 | `v-bind()` + CSS 变量 |
| 内联 `style` | 运行时（直接写属性） | 无规则生成 | 强但不可复用 |

这张表的横轴是「运行时开销」，纵轴是「动态能力」——两者基本成反比：**越靠运行时，越能表达任意 props；越靠构建期，越需要把动态性收敛成「枚举 + CSS 变量」。**

本篇的主线就一条：**同一个「药品审核状态标签」，用六种方案各写一遍**，把机制、产物和成本放在一起对比。

---

## ⚙️ 运行时 CSS-in-JS：样式在浏览器里生成

运行时方案的代表是 `styled-components` 和 `emotion`。它们的共同点：**真正生成 CSS 文本、插入 `<style>` 标签这件事，发生在浏览器运行时。**

![styled-components 与 emotion 是运行时 CSS-in-JS 的两个代表库，样式在浏览器运行时求值并注入](https://styled-components.com/logo.png)

### 一次 styled.span 到底发生了什么

先看 `styled.span` 返回的组件，内部要做的四件事：解析模板、算 hash、查缓存、注入 style。

模板字面量被 `css` 标签函数接收时，参数是一个 `TemplateStringsArray`：

```ts
// 静态片段：['padding: 2px 8px; border-radius: 4px; color: #fff; background: ', ';']
// 插值函数：[({ status }) => statusColor[status]]
```

- **静态片段**只解析一次，对应组件级的固定 `componentId`。
- **插值函数**每次渲染都要用当前 props 重新调用。

渲染时，插值求值 → 拼成完整 CSS 文本 → 算 hash → 生成类名。最终生成的 CSS 文本长这样：

```css
/* 运行时生成的 CSS 文本（示意） */
.sc-bdVaJa {
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
  background: #52c41a;
}
```

类名有两段：`sc-bdVaJa` 是组件级的固定 id（`componentId`，由样式模板算出来，同一个 styled 组件不变）；动态插值会再拼一段 hash，保证「同样的模板 + 同样的 props」得到同一个类名，不同 props 得到不同类名。

真正把规则写进浏览器的，是一个叫 `StyleSheet` 的对象。它的核心逻辑可以简化成这样：

```ts
// 极简版 StyleSheet：管理 <style> 标签与已插入的规则
class StyleSheet {
  private tags = new Map<string, HTMLStyleElement>()
  private inserted = new Set<string>()

  insert(rule: string, componentId: string) {
    if (this.inserted.has(rule)) return        // 已插入过，跳过（去重）
    this.inserted.add(rule)
    let tag = this.tags.get(componentId)
    if (!tag) {
      tag = document.createElement('style')
      tag.setAttribute('data-styled', componentId)
      document.head.appendChild(tag)
      this.tags.set(componentId, tag)
    }
    tag.sheet?.insertRule(rule, tag.sheet.cssRules.length)  // 直接写进 CSSOM
  }
}
```

注意 `insertRule`：运行时方案不是拼字符串塞 `textContent`，而是直接往 `CSSStyleSheet` 里插规则——这样浏览器不需要重新解析整段 `<style>` 文本，但每次插入仍要走一遍 CSS 解析和样式重算。

`StyleSheetManager` 的作用是把一个 StyleSheet 实例通过 React Context 往下传，所以可以在外层统一换 sheet（比如 SSR 时换成 `ServerStyleSheet`）、统一加 `nonce`、统一配置 stylis 插件。

把整条链路按步骤列出来：

| 步骤 | 做什么 | 产物 |
|------|--------|------|
| 求值 | 插值函数用当前 props 求值 | 完整 CSS 文本 |
| 算 hash | 对 CSS 文本做确定性 hash | 类名 `sc-xxx` |
| 查缓存 | 查 StyleSheet 已插入规则 | 命中则复用 |
| 注入 | 未命中则 `insertRule` 写 CSSOM | `<style>` 标签 |

关键点：**求值、算 hash、查缓存这三步在每次渲染都会执行**（缓存只保证「同样的样式」不重复插入）。所以运行时成本 = 每次渲染的序列化 + hash + 查表，加上首次插入时的 CSS 解析。

### emotion：serializeStyles → hash → insertStyles

emotion 的链路几乎一样，但对象结构更清楚：`serializeStyles` 把样式序列化成 `{ name, styles, next }`，`name` 是内容 hash，`styles` 是 CSS 文本，`next` 指向下一条规则（方便一次处理多个样式）。

```ts
// 运行时调用
import { css } from '@emotion/react'

const tag = css({
  padding: '2px 8px',
  borderRadius: 4,
  color: '#fff',
  background: '#52c41a',
})
// tag → "css-1a2b3c"
```

这几个入口在源码里各管一段：

- `@emotion/serialize` 的 `serializeStyles`：把对象 / 模板 / 数组统一成 `{ name, styles, next }`。
- `@emotion/hash`：确定性的字符串 hash，产出 `name`。
- `@emotion/utils` 的 `insertStyles`：去重后插入。

`createCache` 返回的 cache 里有两个关键 Map，面试爱问：

| 缓存 | 存什么 | 作用 |
|------|--------|------|
| `inserted` | 已插入的样式规则 | 避免重复 `insertRule` |
| `registered` | 已注册的样式（name → styles） | 避免重复序列化 |

`CacheProvider` 把这个 cache 通过 Context 传下去，SSR 时换成服务端 cache。

stylis 是 emotion / styled-components 共用的 CSS 预处理器：它把嵌套、`&`、`@media` 这类写法在序列化时展开成浏览器能直接吃的扁平规则。所以「运行时」不只是拼字符串，还包括一次轻量的 CSS 预处理。

### 动态 props 插值的真实代价

静态样式和动态样式的成本差别，用两段代码对比最清楚：

```jsx
// ✅ 静态：组件级类名固定，只算一次
const Tag = styled.span`
  padding: 2px 8px;
  border-radius: 4px;
`
```

```jsx
// ⚠️ 动态：每次渲染都要重新求值、重新算 hash
const Tag = styled.span<{ color: string }>`
  padding: 2px 8px;
  background: ${({ color }) => color};
`
```

动态插值带来的不只是「每次都插入一条新规则」这么简单，而是**类名空间随 props 组合膨胀**：3 种状态 × 2 种尺寸 = 6 个类名，6 种组合都会被注入。props 是任意字符串（比如用户上传图片取色）时，组合数就不可控了。

可以自己验证：在 React DevTools 里看组件渲染次数，在 Elements 面板里看 `<style>` 标签数量，在控制台跑 `document.styleSheets[0].cssRules.length`。一个列表页渲染 500 个不同颜色的标签，规则数会明显上涨。

### SSR 提取与注水

运行时方案要做 SSR，多一道「提取」工序。styled-components 的写法：

```jsx
import { renderToString } from 'react-dom/server'
import { ServerStyleSheet } from 'styled-components'

const sheet = new ServerStyleSheet()
try {
  const html = renderToString(sheet.collectStyles(<App />))
  const styleTags = sheet.getStyleTags() // 把收集到的样式内联进 HTML
} finally {
  sheet.seal()
}
```

emotion 的写法多一步 `extractCritical`：

```jsx
import { renderToString } from 'react-dom/server'
import { CacheProvider } from '@emotion/react'
import createCache from '@emotion/cache'
import createEmotionServer from '@emotion/server/create-instance'

const cache = createCache({ key: 'css' })
const { extractCritical } = createEmotionServer(cache)

const { html, css, ids } = extractCritical(
  renderToString(
    <CacheProvider value={cache}>
      <App />
    </CacheProvider>
  )
)
// html 里带 data-emotion 属性，css 内联进 <style>，ids 用于客户端 hydrate(ids)
```

注意 `extractCritical` 返回三样东西：`html`、`css`、`ids`。`ids` 要传给客户端的 `hydrate(ids)`，让客户端知道「这些规则服务端已经插过了」，避免重复注入。

注水能对齐的前提是 **hash 确定性**：同一段 CSS 在服务端和客户端算出同一个类名。如果 hash 里混了随机数或自增 id，客户端会算出另一套类名，结果就是「样式重复注入 + 首屏闪一下」。

不提取会怎样：服务端 HTML 里只有 `class="sc-bdVaJa"`，没有对应的 CSS，浏览器先渲染一帧无样式内容，然后客户端脚本跑起来才注入样式——这就是 FOUC。

> 💬 **面试官会问**：运行时 CSS-in-JS 做 SSR 为什么要「提取样式」？不做会怎样？
>
> ✅ **标准答案**：CSS 是运行时才生成的，服务端渲染出来的 HTML 里如果只有 class 名、没有对应的 CSS，浏览器首屏就是「无样式的一闪」（FOUC）。所以要收集渲染过程中产生的样式，内联进 HTML。

> 🎁 **加分答案**：提取的关键前提还是确定性 hash——服务端和客户端的类名必须一致。这也是为什么这些库要自己做一套 `ServerStyleSheet` / `extractCritical`，而不是简单地把 class 名发下去。

### useInsertionEffect：为样式注入专门开的「后门」

讲运行时方案，绕不开 React 18 新增的 `useInsertionEffect`。它是 React 官方**专门为 CSS-in-JS 库**开的一个执行时机。

`useEffect`、`useLayoutEffect`、`useInsertionEffect` 三者的执行顺序，是面试里的高频对比：

- `useInsertionEffect`：DOM 变更之后、布局读取之前，同步执行。
- `useLayoutEffect`：紧接着执行，可以读布局、改 DOM。
- `useEffect`：绘制之后，异步执行。

关键在 `useInsertionEffect` 和 `useLayoutEffect` 的先后：**`useInsertionEffect` 先跑**。

```ts
// CSS-in-JS 库内部注入样式的简化版
import { useInsertionEffect } from 'react'

function useInsertRule(rule: string) {
  useInsertionEffect(() => {
    const tag = document.createElement('style')
    tag.textContent = rule
    document.head.appendChild(tag)
    return () => tag.remove()
  })
}
```

为什么这个先后如此重要？CSS-in-JS 库在渲染时知道了要注入的 CSS，但如果把「插入 style 标签」放在 `useLayoutEffect` 里，问题就来了：`useLayoutEffect` 里如果有读布局的代码（比如 `getBoundingClientRect`），它读到的是还没注入样式时的布局——测量结果错了；而且浏览器可能已经在「样式未就绪」时先画了一帧，用户看到一次闪烁。

`useInsertionEffect` 把注入时机提前到「DOM 变了、但谁都还没读布局」的窗口，样式先就位，后面的布局测量和绘制看到的都是带样式的结果。

按 React 官方文档，这个 Hook 有几条硬限制，面试常考：

- 只在客户端运行，服务端渲染时不执行
- 执行时 ref 还没挂载，读不到 DOM 节点
- 不保证 DOM 已经更新完
- 不能在里面调用 `setState` 触发更新
- cleanup 和 setup 会**逐组件穿插执行**，不像 `useLayoutEffect` 那样先全部 cleanup 再全部 setup

官方对它的定位写得很直白：**这个 Hook 是给 CSS-in-JS 库作者用的**，普通业务代码不要用它来注入样式。也就是说，React 自己也不推荐「运行时注入 style」这条路——它只是给已经在这条路上的库提供了一个更安全的插入时机。

源码层面：React 的 commit 阶段里，插入效果在 `commitMutationEffects` 处理，随后才进入 `commitLayoutEffects` 执行布局效果。这个顺序是刻意的。更完整的 commit 三阶段拆解见《07 React 18》的 commit 阶段篇，本篇只讲「它为什么是为 CSS-in-JS 开的」。

> 💬 **面试官会问**：`useInsertionEffect` 解决了什么问题？放进 `useLayoutEffect` 里会怎样？
>
> ✅ **标准答案**：它让 CSS-in-JS 库能在「DOM 变更之后、布局读取之前」插入样式，保证后续的布局测量和绘制看到的都是最终样式。放进 `useLayoutEffect` 里，样式注入发生在布局测量之后，读到的布局是「无样式」的，会产生错误测量和首屏闪烁。

> 🎁 **加分答案**：按官方文档，它只在客户端运行、ref 未挂载、不能 `setState`、cleanup/setup 逐组件穿插；官方定位是「给 CSS-in-JS 库作者」，并不推荐业务代码用它注入样式。更深一层是并发渲染：可中断的并发模式下组件可能渲染多次，插入效果要保证「样式就位」在布局读取前原子完成，否则会出现样式顺序与渲染顺序不一致、层叠结果不稳定。

---

## ⚙️ 零运行时 CSS-in-JS：样式在构建期写完

零运行时方案的代表是 `vanilla-extract`、`Linaria`、`Panda CSS`、`StyleX`、`Compiled`、`next-yak`（现名 `@yak/react`）。

**它们和运行时方案的本质区别只有一句话：把「生成 CSS」这一步，从浏览器挪到了构建期。** 构建完成后，产物里只剩静态 `.css` 文件，JS 里只留下一个静态类名字符串，运行时一行样式注入的代码都没有。

![vanilla-extract 是零运行时方案的代表，.css.ts 文件在构建期被编译成静态 CSS](https://raw.githubusercontent.com/vanilla-extract-css/vanilla-extract/master/site/logo.png)

### vanilla-extract：TypeScript 优先的 .css.ts

先看最典型的 `vanilla-extract`：

```ts
// tag.css.ts —— 注意这是构建期求值的，不是运行时
import { style, styleVariants } from '@vanilla-extract/css'

export const base = style({
  padding: '2px 8px',
  borderRadius: '4px',
  color: '#fff',
})

export const tag = styleVariants({
  reviewing: { background: '#faad14' },
  approved: { background: '#52c41a' },
  rejected: { background: '#ff4d4f' },
})
```

组件里 import 到的 `tag.approved` 就是一个纯字符串：

```jsx
// Tag.tsx —— 运行时只拿到一个字符串类名
import { base, tag } from './tag.css'

export function Tag({ status }: { status: 'reviewing' | 'approved' | 'rejected' }) {
  return <span className={`${base} ${tag[status]}`}>{status}</span>
}
```

需要「基础样式 + 多组变体 + 默认值」时，用 `recipe`——注意它在单独的包里：

```ts
// recipe 在 @vanilla-extract/recipes 包里
import { recipe } from '@vanilla-extract/recipes'

export const tagRecipe = recipe({
  base: { padding: '2px 8px', borderRadius: '4px', color: '#fff' },
  variants: {
    status: {
      reviewing: { background: '#faad14' },
      approved: { background: '#52c41a' },
      rejected: { background: '#ff4d4f' },
    },
    size: {
      sm: { fontSize: '12px' },
      md: { fontSize: '14px' },
    },
  },
  defaultVariants: { size: 'md' },
})

// 使用：tagRecipe({ status: 'approved' })
```

主题用 `createThemeContract` + `createTheme`，本质是生成两组 CSS 变量：

```ts
import { createTheme, createThemeContract } from '@vanilla-extract/css'

export const vars = createThemeContract({
  color: { brand: null, text: null },
})

export const lightTheme = createTheme(vars, {
  color: { brand: '#0070f3', text: '#111' },
})

export const darkTheme = createTheme(vars, {
  color: { brand: '#58a6ff', text: '#e6edf3' },
})
```

`createThemeContract` 只声明变量形状（值写 `null`），`createTheme` 按这个形状填值——生成两个主题类，类里是一组 CSS 变量。

构建产物长这样（类名带 hash，局部唯一）：

```css
/* 构建产物：tag.css（示意） */
.tag_base__1a2b3c { padding: 2px 8px; border-radius: 4px; color: #fff; }
.tag_reviewing__4d5e6f { background: #faad14; }
.tag_approved__7a8b9c { background: #52c41a; }
.tag_rejected__0d1e2f { background: #ff4d4f; }
```

机制：Vite / webpack 的 `@vanilla-extract` 插件在构建时执行 `.css.ts`。`style()` 返回一个带 hash 的局部类名，同时把对应的 CSS 规则收集起来，最终作为一个独立的 CSS 文件进入打包。组件里 import 到的 `tag.approved` 就是 `"tag_approved__7a8b9c"` 这样的纯字符串，直接拼进 `className`。

注意：**`tag.css.ts` 在运行时不会执行**——它只存在于构建期。所以它里面不能读浏览器 API，也不能依赖 props。

### Linaria：保留 styled 语法，构建期由 WyW-in-JS 编译

Linaria 走的是另一条语法路线：它保留了 `styled` 的标签模板写法，但构建期由 **WyW-in-JS**（Write Once Write）编译。

```jsx
import { styled } from '@linaria/react'
import { css } from '@linaria/core'

const tagBase = css`
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
`

const statusColor = {
  reviewing: '#faad14',
  approved: '#52c41a',
  rejected: '#ff4d4f',
} as const

export const Tag = styled.span<{ status: keyof typeof statusColor }>`
  ${tagBase}
  background: ${({ status }) => statusColor[status]};
`
```

构建期，WyW-in-JS 把这段编译成：一个独立的 `.css` 文件（样式规则），加上一段把 `Tag` 的 className 换成静态字符串的 JS。动态插值 `${({ status }) => ...}` 会被转成 CSS 变量引用，插值结果收进 `__wywPreval`，由组件在运行时把变量值写进 style。

```jsx
// 编译后的样子（示意）
// 1) 样式进 .css 文件：.tag_a1b2c3 { background: var(--wyw-tag-status); }
// 2) 组件里：className="tag_a1b2c3"，同时 style={{ '--wyw-tag-status': statusColor[status] }}
```

「迁移成本最低」指的就是这个：老的 styled-components 组件，基本改一下 import 路径就能被 Linaria 编译——`styled.span` 和 `${({ status }) => ...}` 的写法都还在，只是「求值」从运行时挪到了构建期。

### Panda CSS：对象 API 的原子化方案

Panda CSS 是「原子化 + 构建期」的代表，它的写法是把样式写成 JS 对象：

```jsx
// 原子化写法：css({...}) 直接产出原子类
import { css, cva } from '../styled-system/css'

export const tag = cva({
  base: { padding: '2px 8px', borderRadius: '4px', color: 'white' },
  variants: {
    status: {
      reviewing: { background: '#faad14' },
      approved: { background: '#52c41a' },
      rejected: { background: '#ff4d4f' },
    },
  },
})

// 使用：<span className={tag({ status })}>已通过</span>
```

![Panda CSS 在构建期把 css({...}) 与 recipe 编译成原子化静态 CSS，天然兼容 RSC](https://raw.githubusercontent.com/chakra-ui/panda/main/.github/assets/banner.png)

配置走 `defineConfig`，token 在构建期变成 CSS 变量：

```ts
// panda.config.ts
import { defineConfig } from '@pandacss/dev'

export default defineConfig({
  preflight: true,
  include: ['./src/**/*.{ts,tsx}'],
  theme: {
    tokens: {
      colors: {
        brand: { 500: { value: '#3b82f6' } },
      },
    },
  },
  outdir: 'styled-system', // 生成的代码与类型目录
})
```

`panda codegen` 会在 `styled-system` 目录生成 `css` / `cva` / `styled` 这些函数的类型声明。构建期，`css({...})` 被编译成原子类组合：`padding: '2px 8px'` 对应一个原子类，最终类名是若干个原子类的拼接。

和 Tailwind 的异同：同样是原子化、零运行时，Panda 的区别是**用 JS 对象写样式、类型安全**（token 名有自动补全、写错会报错），而 Tailwind 是用字符串类名写。Panda 的 token 在构建期生成 CSS 变量。

### StyleX：Meta 开源的原子化 CSS-in-JS

StyleX 是 Meta 开源的原子化方案，构建期编译成原子 CSS：

```jsx
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  base: { padding: '2px 8px', borderRadius: 4, color: '#fff' },
  reviewing: { backgroundColor: '#faad14' },
  approved: { backgroundColor: '#52c41a' },
  rejected: { backgroundColor: '#ff4d4f' },
})

// 条件样式用数组组合，stylex.props 返回 className
const props = stylex.props(styles.base, styles[status])
// 使用：<span {...props}>已通过</span>
```

主题变量用 `defineVars` + `createTheme`：

```ts
import * as stylex from '@stylexjs/stylex'

export const colors = stylex.defineVars({
  brand: '#0070f3',
  text: '#111',
})

export const darkTheme = stylex.createTheme(colors, {
  brand: '#58a6ff',
  text: '#e6edf3',
})
```

`stylex.create` 的样式对象在构建期被拆成原子规则；`stylex.props` 在运行时只做「查表 + 拼类名」，不做样式求值。`defineVars` 定义 CSS 变量，`createTheme` 生成主题类。

### Compiled：css prop 的构建期方案

Compiled 是 Atlassian 开源的构建期方案，它最大的特点是**语法上尽量贴近「内联」**：直接写 `css` prop。

```jsx
/** @jsxImportSource @compiled/react */
import { css } from '@compiled/react'

export function Tag({ status }: { status: 'reviewing' | 'approved' | 'rejected' }) {
  const color = { reviewing: '#faad14', approved: '#52c41a', rejected: '#ff4d4f' }[status]
  return (
    <span css={{ padding: '2px 8px', borderRadius: 4, color: '#fff', backgroundColor: color }}>
      {status}
    </span>
  )
}
```

构建期由 `@compiled/babel-plugin` 把 `css` prop 编译成原子类；要彻底去掉运行时，再配 `@compiled/babel-plugin-strip-runtime`，它的 `extractStylesToDirectory` 选项会把样式抽到独立 CSS 文件。

Compiled 也有 `styled` API（需要配 JSX pragma），所以它同样能作为「语法兼容」的迁移目标。

### next-yak（现名 @yak/react）：为 RSC 设计

next-yak 现在叫 `@yak/react`，是专为 Next.js App Router / RSC 设计的零运行时方案，构建期由 SWC 插件 `@yak/swc` 抽 CSS。

```jsx
import { styled } from '@yak/react'

const statusColor = {
  reviewing: '#faad14',
  approved: '#52c41a',
  rejected: '#ff4d4f',
} as const

export const Tag = styled.span<{ status: keyof typeof statusColor }>`
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
  background: ${({ status }) => statusColor[status]};
`
```

写法是 styled-components 的，编译产物是静态 CSS + 类名字符串，所以服务端组件里可以直接用。Next.js 用 `withYak` 包一层 next.config，Vite 用对应的插件。

### 零运行时的动态性边界

零运行时把运行时求值去掉了，那「按状态变颜色」这类动态需求怎么办？答案是**把「运行时分支」提前成「构建期枚举」+「CSS 变量桥接」**。

枚举：`styleVariants` / `recipe` 把所有可能的状态提前列出来，构建期每个状态都生成一份静态 CSS。

任意运行时值用 CSS 变量桥接：

```ts
// tag.css.ts —— 样式里写死 var()，不生成新规则
import { style } from '@vanilla-extract/css'

export const tag = style({
  padding: '2px 8px',
  borderRadius: '4px',
  color: '#fff',
  background: 'var(--tag-bg)',
})
```

```jsx
// 运行时把变量值写进 style 属性
<span className={tag} style={{ '--tag-bg': color }}>已通过</span>
```

`style` 里的 `var(--tag-bg)` 是构建期写死的；运行时只改 `--tag-bg` 的值，不生成任何新规则。这就是零运行时方案处理「主题色 / 用户自定义色」的标准姿势。

边界也在这里：**动态性被收敛为「有限的枚举 + CSS 变量」**。如果某个样式真的依赖任意运行时计算（比如「根据用户上传图片的尺寸算出一个布局参数」），零运行时表达不了——这时要么退回运行时方案，要么用内联 `style` 兜底。

> 💬 **面试官会问**：零运行时 CSS-in-JS 是怎么在构建期抽离样式的？
>
> ✅ **标准答案**：构建插件（Babel / SWC / Vite / webpack loader）在编译期**执行样式定义代码**，把样式对象编译成静态 CSS 文件，再把组件里的样式引用**改写成编译期确定的类名字符串**；运行时只做字符串拼接，不生成、不注入任何 CSS。

> 🎁 **加分答案**：零运行时因此**天然兼容 React Server Components**——运行时方案依赖浏览器 DOM 和 React 运行时状态来注入样式，而服务端组件里没有这些；零运行时没有运行时代码，服务端组件里直接就是类名字符串，毫无障碍。这也是 Next.js 生态近年向 Panda、vanilla-extract、@yak/react 倾斜的原因。另外要能说出动态性的边界：枚举 + CSS 变量，任意运行时值表达不了。

---

## ⚙️ CSS Modules：最朴素的零运行时

CSS Modules 是最朴素的零运行时方案：构建工具在编译期把 class 名替换成唯一 hash，JS 侧 import 到一个映射对象。

```css
/* Tag.module.css */
.base { padding: 2px 8px; border-radius: 4px; color: #fff; }
.reviewing { background: #faad14; }
.approved { background: #52c41a; }
.rejected { background: #ff4d4f; }
```

```jsx
import styles from './Tag.module.css'
// styles.approved → "Tag_approved__xK3p2"

export function Tag({ status }: { status: 'reviewing' | 'approved' | 'rejected' }) {
  return <span className={`${styles.base} ${styles[status]}`}>{status}</span>
}
```

### hash 类名生成机制

hash 的输入是**「文件路径 + 类名」**，不是 CSS 内容——这是高频考点。所以两个文件里都有 `.base`，生成的 hash 也不同，作用域天然隔离。默认格式是 `[local]_[hash:base64:5]`。

Vite 里改 hash 格式：

```ts
// vite.config.ts
export default defineConfig({
  css: {
    modules: {
      generateScopedName: '[name]__[local]__[hash:base64:5]',
    },
  },
})
```

webpack 里对应 `css-loader` 的 `localIdentName`：

```ts
// webpack：css-loader
{
  loader: 'css-loader',
  options: {
    modules: {
      localIdentName: '[local]__[hash:base64:5]',
    },
  },
}
```

### composes、:global 与 typed CSS Modules

```css
.base { padding: 8px 16px; border-radius: 4px; }

.primary {
  composes: base;      /* 复用 base 的样式，最终 className 里会有两个类 */
  background: #3b82f6;
  color: #fff;
}

:global(.ant-btn) { border-radius: 8px; }  /* 逃逸到全局，覆盖第三方组件 */
```

`composes` 是把两个类名一起挂到元素上，不是复制 CSS；`:global` 用于覆盖第三方组件样式。

className 默认没有类型，用类型声明文件补上：

```ts
// Tag.module.css.d.ts —— 让 styles.approved 有类型
declare const styles: {
  readonly base: string
  readonly reviewing: string
  readonly approved: string
  readonly rejected: string
}
export default styles
```

Vite 生态里可以用 `typed-css-modules` 之类的插件自动生成，也可以手写。

### 动态性解法：CSS 变量 + 属性选择器

CSS Modules 本身没有 props 能力，动态性靠两招：

```css
/* 用 data-status 属性选择器做状态分支 */
.tag[data-status='reviewing'] { background: #faad14; }
.tag[data-status='approved'] { background: #52c41a; }
.tag[data-status='rejected'] { background: #ff4d4f; }

/* 任意运行时值走 CSS 变量 */
.tag { background: var(--tag-bg, #e5e7eb); }
```

```jsx
<span className={styles.tag} data-status={status} style={{ '--tag-bg': color }} />
```

### 成本

零运行时、零注入；约定弱、className 无类型（除非 typed）；动态性上限就是「枚举 + CSS 变量 + 属性选择器」。

> 💬 **面试官会问**：CSS Modules 的 hash 是怎么生成的？为什么两个文件的同名 class 不会冲突？
>
> ✅ **标准答案**：hash 输入是「文件路径 + 类名」，所以不同文件的同名 class 生成不同 hash；JS 侧 import 到的是 `{ 原类名: hash 后类名 }` 的映射对象，用 `styles.xxx` 取值。

> 🎁 **加分答案**：默认格式 `[local]_[hash:base64:5]`，可用 `generateScopedName`（Vite）/ `localIdentName`（css-loader）自定义；生产环境用更短的 hash 减少体积。`composes` 是类名组合不是样式复制；`:global` 用于覆盖第三方组件。

---

## ⚙️ Tailwind CSS 与原子化：零运行时的另一条路

Tailwind 的零运行时原理和 CSS Modules 不同：它不 hash 类名，而是**构建期扫描模板里出现的完整 class 名，按需生成对应的原子 CSS**。运行时没有任何样式求值。

### utility-first 最小示例

用 `cva` 定义状态变体，所有类名都是完整字符串，构建期能被扫描到：

```jsx
import { cva } from 'class-variance-authority'

const tag = cva('inline-flex items-center rounded px-2 py-0.5 text-xs text-white', {
  variants: {
    status: {
      reviewing: 'bg-amber-500',
      approved: 'bg-green-600',
      rejected: 'bg-red-500',
    },
  },
})

// 使用：<span className={tag({ status })}>已通过</span>
```

`cva` 是 class-variance-authority，它把「变体 → 类名」的映射写成对象，返回一个函数。运行时它只做「查表 + 拼字符串」，不生成 CSS。

### JIT / content 扫描机制

Tailwind 的 JIT 流程：启动时扫描模板文件（tsx / vue / html）→ 用正则提取完整的 class token → 按需生成对应 CSS → 文件变化时增量更新。

关键限制：**扫描的是「完整 class token」，所以动态拼接会丢样式**。

```jsx
// ❌ 动态拼接：构建期扫描不到 'bg-' + color 的结果，样式丢失
const cls = 'bg-' + color

// ✅ 完整类名：写死在源码里，扫描得到
const map = { reviewing: 'bg-amber-500', approved: 'bg-green-600', rejected: 'bg-red-500' }
const cls = map[status]
```

Tailwind v4 的配置方式变了：从 `tailwind.config.js` 的 JS 配置改成 CSS-first 的 `@theme`。

```css
/* app.css —— Tailwind v4 */
@import "tailwindcss";

@theme {
  --color-brand-500: #3b82f6;
  --color-brand-900: #1e3a5f;
}
```

`@theme` 里定义的 token 会变成 `:root` 上的 CSS 变量，同时生成对应的工具类（`bg-brand-500`）。v4 还默认自动检测 content（不再需要手写 `content` 数组），需要追加路径时用 `@source`。Vite 下装 `@tailwindcss/vite` 插件即可。v3 的 `content` 数组配置口径见《03 工程化与构建工具》的 CSS 工程化篇。

### 动态性怎么解决

**枚举变体：cva + clsx**

```jsx
import { cva, type VariantProps } from 'class-variance-authority'
import { clsx } from 'clsx'

const tag = cva('inline-flex items-center rounded px-2 py-0.5 text-xs text-white', {
  variants: {
    status: {
      reviewing: 'bg-amber-500',
      approved: 'bg-green-600',
      rejected: 'bg-red-500',
    },
    size: {
      sm: 'text-xs',
      md: 'text-sm',
    },
  },
  defaultVariants: { size: 'sm' },
})

type TagProps = VariantProps<typeof tag> & { children: React.ReactNode }

export function Tag({ status, size, children }: TagProps) {
  return <span className={clsx(tag({ status, size }))}>{children}</span>
}
```

**任意运行时值：CSS 变量桥接**

```jsx
// 任意色值：用 style 写 CSS 变量，类名用任意值语法引用变量
export function ColorTag({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      className="rounded px-2 py-0.5 text-xs text-white bg-[var(--tag-bg)] text-[color:var(--tag-fg)]"
      style={{ "--tag-bg": color }}
    >
      {children}
    </span>
  )
}
```

其中 `bg-[var(--tag-bg)]` 是 Tailwind 的任意值语法，类名在源码里是完整的、能被扫描到；运行时只改 `--tag-bg` 的值，不生成新规则。`text-[color:var(--tag-fg)]` 里的 `color:` 是类型提示——`var()` 这类运行时才确定类型的值，需要告诉 Tailwind 它是什么类型。

**主题切换**：`data-theme` + CSS 变量 / `dark:` 变体，细节见本系列第 02 篇。

**边界**：Tailwind 不表达运行时任意计算（比如「按图片宽高比算 padding」），这类需求要么用 CSS 变量 + 内联 style，要么写一小段普通 CSS。`@apply` 的取舍见《03 工程化》CSS 工程化篇。

### 与 CSS-in-JS 的融合

原子化 + 构建期方案不止 Tailwind 一家：Panda CSS 是「JS 对象 + 类型安全」的原子化，StyleX 是「对象 + 原子类」的原子化，Compiled 是把 `css` prop 编译成原子类。`twind` 则是把 Tailwind 的类名在运行时转成 CSS——它是少见的带运行时的原子化方案，适合「无法加构建插件」的场景。

### 成本

JIT 扫描（构建期一次性）、CSS 体积（只生成用到的，通常比手写 CSS 小）、无运行时。对比方式不是拍脑袋：`vite build` 后看 `dist/assets/*.css` 的 gzip 大小；用 `rollup-plugin-visualizer` 或 `source-map-explorer` 看 JS 里有没有样式运行时；用 DevTools Performance 看首屏脚本执行时间。

> 💬 **面试官会问**：Tailwind 怎么解决「按状态动态变颜色」？为什么 `bg-${color}` 会丢样式？
>
> ✅ **标准答案**：Tailwind 在构建期扫描源码里的完整 class token 生成 CSS。`'bg-' + color` 拼出来的字符串在源码里不存在，扫描不到，生产环境就没有对应规则。解决办法是枚举完整类名（`cva` + 映射对象），或者用任意值语法 + CSS 变量桥接（`bg-[var(--tag-bg)]` + `style={{ '--tag-bg': color }}`）。

> 🎁 **加分答案**：能说出「枚举」和「变量桥接」的分工——枚举解决有限状态，变量桥接解决任意运行时值；两者都不需要运行时 CSS 生成。再补一句 Tailwind v4 的 `@theme` token 本质是 CSS 变量，所以主题切换天然走变量。

---

## ⚙️ Vue scoped 与 SFC：框架内置的编译期样式

Vue 的答案是官方就不推荐运行时 CSS-in-JS：单文件组件自带 `<style scoped>`，加上 CSS Modules、UnoCSS、Tailwind，已经覆盖绝大多数「组件样式 + 局部作用域」的需求，且零运行时。

### data-v hash 机制

编译前：

```vue
<template>
  <div class="example">hi</div>
</template>

<style scoped>
.example { color: red; }
</style>
```

编译后：选择器被加上属性选择器，模板里的元素被加上 `data-v` 属性。

```css
/* 编译后：选择器被加上属性选择器 */
.example[data-v-f3f3eg9] { color: red; }
```

```html
<!-- 编译后的 DOM：元素上多了 data-v-f3f3eg9 -->
<div class="example" data-v-f3f3eg9>hi</div>
```

hash 是根据组件文件内容 / 路径算出来的，同一个 SFC 的所有元素带同一个 `data-v-xxxx` 属性，选择器用 `[data-v-xxxx]` 限定作用域——不需要运行时，也不需要改类名。

### :deep / :slotted / :global / style module

```vue
<style scoped>
/* 子组件根元素：用 :deep 穿透 */
.parent :deep(.child) { color: blue; }

/* 插槽内容 */
:slotted(.slot-item) { margin: 4px; }

/* 全局 */
:global(.ant-btn) { border-radius: 8px; }
</style>

<!-- CSS Modules 写法 -->
<style module>
.tag { padding: 2px 8px; }
</style>
```

`:deep(.b)` 编译成 `.a[data-v-f3f3eg9] .b`——只给父级加作用域属性，子级不加；`:slotted()` 和 `:global()` 同理。

### v-bind() in CSS：Vue 对动态样式的原生答案

Vue 对「动态样式」的原生答案是 `v-bind()` in CSS：在 `<style>` 里直接写 JS 表达式，编译期转成 CSS 变量，运行时由 Vue 把变量值写到根元素的内联样式上。

```vue
<script setup lang="ts">
import { ref } from 'vue'
const color = ref('#52c41a')
</script>

<template>
  <span class="tag">已通过</span>
</template>

<style scoped>
.tag {
  padding: 2px 8px;
  background: v-bind(color);  /* 编译成 var(--xxxx-color) */
}
</style>
```

编译后：`.tag { background: var(--f3f3eg9-color); }`，组件根元素上会有 `style="--f3f3eg9-color: #52c41a"`。变量名带 hash，避免不同组件的 `v-bind` 撞名。

### 为什么 Vue 不需要 CSS-in-JS

Vue 的单文件组件天然把「模板 + 逻辑 + 样式」收在一个文件里，`<style scoped>` 已经解决了组件级样式隔离，`v-bind()` 解决了动态值，无需再引入运行时 CSS-in-JS。React 只负责渲染，样式隔离没有官方方案，于是社区用「JS 写样式」来补「组件即样式」这块。

> 💬 **面试官会问**：Vue 的 `<style scoped>` 是怎么实现样式隔离的？`v-bind()` in CSS 的原理是什么？
>
> ✅ **标准答案**：编译期给 SFC 里的元素加 `data-v-xxxx` 属性，同时把选择器改写成 `.example[data-v-xxxx]`，用属性选择器限定作用域；`v-bind()` 编译成带 hash 的 CSS 自定义属性（`var(--xxxx-color)`），运行时 Vue 把表达式值写到组件根元素的内联样式上。

> 🎁 **加分答案**：`:deep()` 编译成 `.a[data-v-xxxx] .b`，只给父级加作用域属性；`:slotted()` 针对插槽内容；`:global()` 逃逸作用域。这也解释了为什么 Vue 生态不需要 CSS-in-JS——框架内置了编译期样式方案，而 React 没有。

---

## ⚙️ 同一个标签，六种写法与产物对比

把「药品状态标签」用六种方案各写一遍，放在一起看最直观。

运行时（styled-components）：

```jsx
import styled from 'styled-components'

const Tag = styled.span<{ status: 'reviewing' | 'approved' | 'rejected' }>`
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
  background: ${({ status }) =>
    status === 'reviewing' ? '#faad14' : status === 'approved' ? '#52c41a' : '#ff4d4f'};
`
```

运行时（emotion）：

```jsx
import { css } from '@emotion/react'

const tag = css`
  padding: 2px 8px;
  border-radius: 4px;
  color: #fff;
  background: #52c41a;
`

// 使用：<span css={tag}>已通过</span>
```

零运行时（vanilla-extract）：

```ts
// tag.css.ts
import { styleVariants } from '@vanilla-extract/css'

export const tag = styleVariants({
  reviewing: { background: '#faad14' },
  approved: { background: '#52c41a' },
  rejected: { background: '#ff4d4f' },
})
```

原子化（Panda CSS recipe）：

```jsx
import { cva } from '../styled-system/css'

const tag = cva({
  base: { padding: '2px 8px', borderRadius: '4px', color: 'white' },
  variants: {
    status: {
      reviewing: { background: '#faad14' },
      approved: { background: '#52c41a' },
      rejected: { background: '#ff4d4f' },
    },
  },
})

// 使用：<span className={tag({ status })}>已通过</span>
```

CSS Modules：

```jsx
import styles from './Tag.module.css'

// 使用：<span className={`${styles.base} ${styles[status]}`}>已通过</span>
```

Tailwind + cva：

```jsx
import { cva } from 'class-variance-authority'

const tag = cva('rounded px-2 py-0.5 text-xs text-white', {
  variants: {
    status: { reviewing: 'bg-amber-500', approved: 'bg-green-600', rejected: 'bg-red-500' },
  },
})

// 使用：<span className={tag({ status })}>已通过</span>
```

产物对比表（不写具体数字——不同项目体积不同，写了就是编的）：

| 方案 | 运行时代码 | 首屏注入时机 | 动态性上限 |
|------|-----------|-------------|-----------|
| styled-components | 有（序列化 + 注入） | 运行时插 style（SSR 需提取） | 任意 props |
| emotion | 有（序列化 + 注入） | 运行时插 style（SSR 需提取） | 任意 props |
| vanilla-extract | 无 | `<link>` 静态 CSS | 枚举 + CSS 变量 |
| Panda CSS | 无 | `<link>` 静态 CSS | 枚举 + CSS 变量 |
| CSS Modules | 无 | `<link>` 静态 CSS | 枚举 + CSS 变量 |
| Tailwind + cva | 无（仅 cva 查表） | `<link>` 静态 CSS | 枚举 + 变量 + 任意值 |

数字要自己测，方法给到：

- `vite build` → 看 `dist/assets/*.css` 的 gzip 体积
- `rollup-plugin-visualizer` / `source-map-explorer` → 看 JS 里有没有样式运行时
- DevTools Performance → 看首屏脚本执行时间
- 控制台跑 `document.styleSheets` 规则数 / `<style>` 标签数 → 看运行时注入了多少规则

🔧 **真实场景**：药师工作台是重交互、重主题切换的后台，动态需求多，历史上用 styled-components 很顺；而患者端药品详情页是 SSR 重、首屏敏感的场景，同样的标签组件换 vanilla-extract 后，首屏少了运行时注入这一步，FOUC 风险直接消失。**同一个「标签」，在不同场景下最优解不同**——这就是选型的意义。

---

## ⚙️ 组件库与框架生态

除独立 CSS-in-JS 库之外，主流组件库和框架各自有「内置」样式方案，选型时要一起看。

### React 组件库

- Ant Design 5 内置了自己的运行时 CSS-in-JS（`@ant-design/cssinjs`，含 `useToken`、hash 类名、SSR 提取）
- MUI 5+ 基于 emotion（`@mui/system`）
- Mantine / Chakra 也基于 emotion
- Radix UI / shadcn/ui 则反其道，用 CSS 变量 + Tailwind，无运行时

AntD 5 的 `useToken` 用法示意：

```jsx
import { useToken } from 'antd'

const { token } = useToken()
// token.colorPrimary 等 token 由 ThemeProvider 注入，组件样式按 token 动态生成
```

### Next.js App Router 与 RSC

RSC 为什么不能跑运行时注入：服务端组件在服务端执行，没有 DOM，也没有 React 运行时的 effect。运行时方案要注入 style 必须在客户端组件里，并且要配合 SSR 提取。

Next.js 提供了 `useServerInsertedHTML` 把客户端注入的样式收集进服务端 HTML：

```jsx
// app/registry.tsx —— styled-components / emotion 在 App Router 下的典型配合
'use client'
import { useServerInsertedHTML } from 'next/navigation'
import { useState } from 'react'
import { ServerStyleSheet, StyleSheetManager } from 'styled-components'

export function StyledRegistry({ children }: { children: React.ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet())
  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement()
    sheet.instance.clearTag()
    return <>{styles}</>
  })
  return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>
}
```

styled-components v6 起已逐步支持 RSC（提供 `configureServerStyles` 等 API），但需要配合上面的 Registry 写法，且组件仍要标 `'use client'`。零运行时方案不需要这层包装。

### Vue

scoped + CSS Modules + UnoCSS / Tailwind，需要「样式带类型」时走编译期方案（如 `unplugin-vue-jsx`、`defineStyles`），而非运行时注入。

### 趋势

新框架几乎都选「编译期样式」路线：Svelte 靠 scoped 编译期样式，Solid 社区偏原子化 / 编译期方案。**运行时 CSS-in-JS 是 React 生态在特定历史阶段的产物。**

> 💬 **面试官会问**：为什么 React 用 CSS-in-JS，Vue 却基本不用？为什么说零运行时天然兼容 RSC？
>
> ✅ **标准答案**：Vue 的单文件组件天然把「模板 + 逻辑 + 样式」收在一个文件里，`<style scoped>` 已经解决了组件级样式隔离，无需再引入运行时 CSS-in-JS；React 只负责渲染，样式隔离没有官方方案，于是社区用「JS 写样式」来补「组件即样式」这块。RSC 里没有 DOM 和 effect，运行时方案无法在服务端组件里注入样式；零运行时在服务端组件里就是类名字符串。

> 🎁 **加分答案**：这也解释了为什么「React 的样式方案大分裂（styled-components / emotion / Tailwind / CSS Modules / 零运行时）」而 Vue 生态相对统一——**框架是否内置样式方案，决定了生态会不会长出一堆第三方方案**。运行时方案在 App Router 下需要 `useServerInsertedHTML` + Registry 配合。

---

## 🧭 选型与新老项目迁移

这是本篇最实用的一节：**新项目怎么选、老项目怎么迁，是两个完全不同的决策。**

### 四种方案横向对比

| 方案 | 动态性上限 | 迁移成本 | 团队心智 |
|------|-----------|---------|---------|
| 运行时 CSS-in-JS | 任意 props | 中（已有代码多则高） | 熟悉 styled 语法即可 |
| 零运行时 CSS-in-JS | 枚举 + CSS 变量 | 中高（新语法 + 构建配置） | 需要理解构建期求值 |
| CSS Modules | 枚举 + CSS 变量 | 低（会写 CSS 即可） | 最熟悉 |
| Tailwind / 原子化 | 枚举 + 变量 + 任意值 | 中（要学类名体系） | 需要设计系统约束 |

### 新项目选型的决策路径

按三个问题走：

- 样式是否强依赖任意运行时 props（比如用户上传图片取色）？是 → 运行时 CSS-in-JS，或零运行时 + 内联 style 兜底。
- 是否走 SSR / RSC、首屏敏感？是 → 零运行时（Panda / vanilla-extract / @yak/react）或 Tailwind。
- 团队 TS 深度高、要「样式也类型安全」？是 → vanilla-extract / Panda CSS。
- 团队熟悉 CSS、想少引入依赖？→ CSS Modules。

### 老项目去运行时迁移

老项目里已经用上了 styled-components / emotion，现在想「去掉运行时」，和新项目选型**不是同一个问题**——你要迁的不是「一张白纸」，是**存量代码 + 团队习惯**。

**为什么迁**：运行时成本、RSC 不兼容、bundle 膨胀，通常是这三个动因之一。

**语法最接近的迁移**：`@compiled/react` 保留了 `css` prop / `styled` 的 API 外观，却是构建期编译；`Linaria` 同理，`styled` 语法基本不动。

```jsx
// 迁移前：styled-components
import styled from 'styled-components'
const Tag = styled.span<{ status: string }>`
  padding: 2px 8px;
  background: ${({ status }) => statusColor[status]};
`

// 迁移后：Linaria（import 路径 + 构建插件，写法几乎不变）
import { styled } from '@linaria/react'
const Tag = styled.span<{ status: string }>`
  padding: 2px 8px;
  background: ${({ status }) => statusColor[status]};
`
```

**渐进式，不一步到位**：

- 按组件 / 路由分批替换：新功能一律用新方案，存量样式先冻结
- 逐步把高频、SSR 相关的页面迁成 CSS 变量 + 原子类
- codemod 思路：正则 / AST 批量改 import 路径，动态插值处人工 review
- 兜底：迁移前后用视觉回归（Playwright 截图对比 / Storybook Chromatic）保证「样式看起来没变」

**迁移与重构的边界**：迁移是「等价替换样式机制」，重构是「顺带改设计」；两者混在一起是迁移失败的头号原因——先等价迁移、验收通过，再谈设计优化。

**什么时候不该迁**：运行时成本不是瓶颈、团队没有构建期方案经验、迁移收益小于回归风险——这时「不动」是合理决策。

> 💬 **面试官会问**：CSS-in-JS、CSS Modules、Tailwind 三种方案怎么选？
>
> ✅ **标准答案**：先看动态性——样式强依赖运行时 props / 主题，选运行时 CSS-in-JS；再看性能与 SSR——首屏敏感或走 RSC，选零运行时或 Tailwind；团队追求约定简单、不引入额外依赖，选 CSS Modules。没有银弹，按「动态性 × 性能 × 团队」三个维度取舍。

> 🎁 **加分答案**：能主动区分「新项目选型」和「老项目迁移」——新项目是白纸，可以激进；老项目要去运行时，优先选**语法兼容的编译期替代**（Linaria / Compiled）做渐进替换，而不是推倒重写，同时用视觉回归兜底。还能说出「什么时候不该迁」。

---

## 📚 参考

- styled-components docs（StyleSheet 与 SSR）：https://styled-components.com/docs/advanced
- emotion docs（serializeStyles / insertStyles / SSR）：https://emotion.sh/docs/ssr
- vanilla-extract docs（styleVariants / recipe / createTheme）：https://vanilla-extract.style/documentation/
- Linaria docs（构建期标签模板抽离）：https://linaria.dev/
- WyW-in-JS docs：https://wyw-in-js.dev/
- Panda CSS docs（build-time CSS、cva、RSC）：https://panda-css.com/docs
- StyleX docs（stylex.create / defineVars）：https://stylexjs.com/docs/learn
- Compiled docs（css prop / extractStylesToDirectory）：https://compiledcssinjs.com/
- @yak/react（原 next-yak）docs：https://yak.style/docs/how-does-it-work
- Tailwind CSS v4：https://tailwindcss.com/docs/theme
- class-variance-authority cva：https://cva.style/docs
- Vue SFC CSS features scoped v-bind：https://vuejs.org/api/sfc-css-features
- React useInsertionEffect 官方文档：https://react.dev/reference/react/useInsertionEffect
- Next.js useServerInsertedHTML：https://nextjs.org/docs/app/api-reference/functions/use-server-inserted-html

---

## 💬 面试核心问

- 运行时 CSS-in-JS 是怎么生成类名并注入样式的？hash 类名如何保证不冲突？
- `useInsertionEffect` 解决了什么问题？放在 `useLayoutEffect` 里会怎样？它有哪些官方限制？
- 零运行时 CSS-in-JS 是怎么在构建期抽离样式的？动态性边界在哪？
- Tailwind 为什么 `bg-${color}` 会丢样式？动态颜色怎么解决？
- Vue 的 `<style scoped>` 和 `v-bind()` in CSS 分别是怎么实现的？
- 为什么说零运行时天然兼容 RSC？运行时方案在 App Router 下要做什么？
- CSS-in-JS、CSS Modules、Tailwind 三种方案怎么选？（新项目 vs 老项目迁移分开答）

---

## 💡 一张图总结（面试速记）

| 知识点 | 一句话解释 | 面试价值 |
|--------|-----------|---------|
| 运行时注入 | 浏览器里生成 CSS、插 style 标签 | 高频 |
| hash 类名 | 以 CSS 内容为 hash 输入，去重 + SSR 对齐 | 必考 |
| 零运行时 | 构建期抽成静态 CSS，运行时只拼类名 | 高频 |
| CSS Modules | hash 输入是「文件路径 + 类名」 | 高频 |
| Tailwind JIT | 扫描完整 class token，动态拼接会丢 | 高频 |
| CSS 变量桥接 | 零运行时处理任意动态值的通用解法 | 加分 |
| Vue scoped | `data-v-xxxx` 属性选择器 + `v-bind()` 转 CSS 变量 | 高频 |
| useInsertionEffect | 布局读取前插入样式，早于 useLayoutEffect | 高频 |
| RSC 兼容 | 零运行时无运行时状态，天然兼容 | 加分 |
| 选型 | 动态性 × 性能 × 团队；新项目与迁移分开 | 高频 |

---

## 💬 留个问题

如果一个组件的样式既要「按用户上传的图片颜色动态上色」（任意运行时值），又要「零运行时、首屏零成本」，这两件事能同时满足吗？如果必须妥协，你会妥协哪一边、为什么？评论区聊聊你的取舍。

---

> 🔖 这是「前端专题」系列第 1 篇。下一篇预告：《前端换肤与主题系统：CSS 变量、Design Token 与多品牌》
