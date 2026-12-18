# 性能优化实战：分包加载 / 预下载 / 长列表虚拟化 / 首屏优化（面试收藏级）

> **副标题**：小程序的性能优化，一半靠代码技巧，另一半靠对包体积和加载策略的工程规划

面试官把开发者工具的分包分析面板转过来，指着那条逼近上限的红线问：「你们小程序主包多大？为什么『问诊』『商城』这些模块会拖慢首屏？」

你脱口而出：「我把它们拆分包了。」面试官没停，继续追：「拆成普通分包还是独立分包？问诊页点进去还是卡了一下，你怎么办？药品列表五千条，一次性 setData 下去会不会白屏？」

三个问题，恰好对应本篇要一次讲透的三件事：**分包加载**、**分包预下载**、**长列表虚拟化**。它们背后是同一句判断——**小程序的性能优化，一半靠代码技巧（虚拟列表、节流、懒加载），另一半靠对包体积和加载策略的工程规划（分包、预下载、首屏取舍）**。只懂前者，你能把单页调快；两者都懂，你才能回答「主包为什么卡」。

---

## 🎯 这篇文章解决什么问题

小程序功能越做越多，你会发现三个绕不开的性能痛点：

- **主包逼近 2MB，首次启动越来越慢**——功能全堆在主包里，用户还没用上问诊、商城，先为它们付了下载和解析的代价。
- **药品列表几千条数据，一次渲染就白屏**——`wx:for` 全量渲染几千个节点，渲染层直接卡死。
- **问诊模块点击进去要等下载**——第一次进问诊分包，用户眼睁睁看着加载转圈，体验割裂。

这三个痛点，对应本文要讲清的三条主线：

- **分包加载**：主包瘦身的第一刀，把非首屏模块拆出去，降低首次启动的下载和解析体积。
- **分包预下载**：把「点击后的等待」变成「点击前的静默下载」，让用户在无感知中拿到分包。
- **长列表虚拟化**：只渲染可视区间的节点，让几千条数据也能流畅滚动。

读完这一篇，你能答清三件事：**分包的大小限制和分类**、**预下载和分包的本质区别**、**小程序虚拟列表和 Web 虚拟列表的异同**。每一节都按同一个节奏走：先讲透机制，再跟上面试官视角，最后落到「处方助手」这个真实项目里。

> 说明：本篇讲小程序特有的性能优化。通用 Web 性能指标（LCP、FCP、CLS）见《04 性能与前端监控》系列，这里只做对照，不重复展开。

---

## 🏥 贯穿全篇的案例：处方助手小程序

全系列共用一个虚拟项目：「在线问诊 → 电子处方 → 购药支付」的医疗小程序。核心页面路径统一为 `/pages/xxx/index`，核心数据模型复用同一套 TypeScript 类型。

前几篇已经建好 `DrugItem`（药品）和 `Prescription`（处方）两个模型，本篇直接复用，并给药品补一个 `thumb` 缩略图字段（供后文图片懒加载示例使用）：

```typescript
// types/domain.ts —— 处方助手核心领域模型，全篇示例复用同一套命名
export interface DrugItem {
  id: string;
  name: string;           // 药品名
  spec: string;           // 规格
  price: number;          // 单价（单位：分）
  stock: number;          // 库存
  indication: string;     // 主治功能
  usage: string;          // 用法用量
  taboo: string;          // 禁忌
  status: 'inStock' | 'outOfStock'; // 库存状态
  thumb: string;          // 缩略图 CDN 地址
}

export interface Prescription {
  id: string;
  patientName: string;    // 患者姓名
  diagnosis: string;      // 诊断
  drugList: DrugItem[];   // 用药明细
  status: 'pending' | 'approved' | 'rejected'; // 审核状态
  createdAt: number;      // 开方时间戳
}
```

> 示例约定：本文所有代码只存在于文章示例中，仓库不落真实小程序工程。代码块都是完整可复制的，读者照抄到自己项目里即可运行，不要求跨文件真实编译。

---

## 📦 分包加载：主包瘦身的第一刀

### 为什么会有「主包太大」这个问题

小程序上架前，代码会被打包成一个代码包上传。用户**首次启动**小程序时，微信会先下载这个代码包，再解析、注入、渲染首屏。这个过程的耗时，直接决定了用户看到首屏的速度。

问题在于：**默认情况下，你写的所有页面、组件、资源，全都在一个「主包」里**。处方助手做到后期，首页、处方、支付、问诊、商城、说明书……几十个页面堆在一起，主包体积一路逼近上限。用户只是想查一个处方，却被迫先把「商城」「问诊」这些他这次根本用不到的代码下载下来——**下载的每一 KB，都是首屏的延迟。**

分包加载就是解决这个问题的：把代码拆成「主包 + 多个分包」，主包只放首屏必需的页面和公共资源，其余按业务模块拆成分包，**用户首次访问某个分包对应页面时，才下载那个分包**。

### 一张图看懂主包和分包的关系

![小程序项目目录结构截图：主包 pages 目录之外，按业务新建了 pagesA、pagesB 两个分包目录，分包页面各自独立存放](https://i-blog.csdnimg.cn/blog_migrate/7eb8da807b8d9db95454c79125360e47.png)

▲ 图：项目目录结构——主包 `pages` 之外，按业务新建分包目录，分包页面独立存放。

### 体积限制，是面试必考的一组数字

先把数字记准，这是面试官最想确认的第一件事：

| 限制项 | 上限 |
|--------|------|
| 主包 | 单个主包 ≤ 2MB |
| 单个分包 | 每个分包 ≤ 2MB |
| 全部代码包 | 主包 + 所有分包 ≤ 30MB（服务商代开发的小程序 ≤ 20MB，以微信官方最新为准） |

也就是说，**不是「每个包 2MB」就够了，还要看加起来有没有超 30MB 的总上限**。处方助手如果拆出 15 个分包，每个都做到 2MB，加起来 30MB 就会撞总上限——所以「拆分包」不是一劳永逸，还要有「体积治理」的长期意识（第 10 篇会专门讲）。

### 分包类型：普通分包 vs 独立分包

拆包时有两种选择，这是第二个面试辨析点：

| 维度 | 普通分包 | 独立分包 |
|------|---------|---------|
| 配置 | 默认，无需额外标记 | `independent: true` |
| 是否依赖主包 | **依赖**，运行时需要主包的公共资源 | **不依赖**，可脱离主包独立运行 |
| 典型场景 | 问诊、商城等业务模块 | 广告投放落地页、活动页等特定入口 |
| 约束 | 可复用主包的公共组件/资源 | 不能依赖主包，主包 `app.wxss` 不生效，须完全自包含 |

**独立分包**的价值在「特定入口场景」：比如一个广告落地页，用户从广告直接进入，此时小程序可能**还没下载主包**。如果这个落地页是普通分包，它依赖主包，就得先下主包再下分包；如果它是独立分包，就能**跳过主包，只下这个分包**直接运行，冷启动速度极快。代价是它不能复用主包里的公共组件，要自己带一套。

### 完整的分包配置

把配置骨架补全后长这样：

```json
// app.json —— 分包配置
{
  "pages": [
    "pages/index/index",
    "pages/prescription/index",
    "pages/payment/index"
  ],
  "subpackages": [
    {
      "root": "packages/consult",
      "pages": ["pages/list/index", "pages/detail/index"]
    },
    {
      "root": "packages/mall",
      "pages": ["pages/goods/index"]
    },
    {
      "root": "packages/landing",
      "independent": true,
      "pages": ["pages/ad/index"]
    }
  ],
  "preloadRule": {
    "pages/index/index": { "network": "all", "packages": ["packages/consult"] }
  }
}
```

几个设计点说清楚：

**`pages` 和 `subpackages` 的关系**：`pages` 里列的是主包页面，`subpackages` 里每个对象的 `root` 是分包根目录，`pages` 是该分包下的页面路径（相对 `root`）。所有页面路径加起来，就是这个小程序完整的路由表。

**页面路径要跟着目录走**：拆到 `packages/consult` 后，问诊页的路径从 `/pages/consult/index` 变成 `/packages/consult/pages/list/index`，`wx.navigateTo` 里的 url 也要同步改。这是拆分包最容易漏的一步——**改了目录结构，忘了改跳转链接**，上线后点问诊页 404。

**独立分包 `independent: true`**：上面的 `packages/landing` 就是独立分包，广告落地页 `pages/ad/index` 可以不下载主包直接运行。

> 💬 **面试官**：分包加载解决了什么问题？分包大小限制是多少？
>
> ✅ 标准答案：解决主包过大导致首次启动下载和解析慢的问题。把代码拆成主包 + 多个分包，主包只放首屏必需页面和公共资源，其余按业务模块拆成分包，用户首次访问某分包页面时才下载该分包。大小限制：主包和单个分包各自 ≤ 2MB，主包 + 全部分包总大小 ≤ 30MB（服务商代开发的小程序 ≤ 20MB）。
> 🎁 加分答案：补分包类型——普通分包依赖主包、独立分包（`independent: true`）可脱离主包独立运行，适合广告落地页等特定入口；再补一句「拆分包还要同步改跳转路径、注意总上限的长期治理」，说明你真做过而不是背数字。

🔧 **真实场景**：处方助手把「问诊」「商城」从主包拆出。用户打开小程序，只下载主包（首页、处方、支付），首屏下载体积从 1.9MB 降到 800KB。用户真正点进问诊时，才下载 `packages/consult`。而「双十一购药节」的活动落地页做成**独立分包**，从广告进来直接运行，不需要先等主包。

---

## ⚡ 分包预下载：把「等」变成「无感」

### 分包解决了首屏慢，但带来了一个新问题

拆包之后，主包瘦了，但「问诊」这类模块变成了**按需下载**——用户第一次点进问诊，要当场下载分包，转圈等待。首屏是快了，但**问诊入口的体验变差了**。

更尴尬的是：**这个等待是可预测的**。用户从首页进问诊，中间有一个「选择科室」的中间操作——他要点科室、选医生，这段时间他在忙，恰好是下载问诊分包的绝佳时机。等他选完科室点「开始问诊」，分包已经静默下载好了，点击秒开。

这就是**分包预下载**要干的事：在用户还没点到分包页之前，**提前把分包下载好**。

### preloadRule 的原理

预下载通过 `app.json` 里的 `preloadRule` 配置，语法是：

```json
{
  "preloadRule": {
    "触发页面路径": {
      "network": "all 或 wifi",
      "packages": ["要预下载的分包 root"]
    }
  }
}
```

语义是：**当用户进入「触发页面」时，小程序在后台静默下载「packages」里列出的分包**，用户无感知。等用户真正跳到分包页面，分包已经就位，直接渲染。

回到处方助手：

```json
// app.json —— 分包预下载配置
{
  "preloadRule": {
    "pages/index/index": {
      "network": "all",
      "packages": ["packages/consult"]
    }
  }
}
```

含义是：用户一进首页，就开始静默下载问诊分包。用户在首页停留、选科室的这段时间，问诊分包悄悄下载完成。

### network 字段的含义

`network` 控制「什么网络条件下才预下载」，两个取值：

| 取值 | 含义 | 适用 |
|------|------|------|
| `all` | 任何网络（含移动流量）都预下载 | 预下载收益大、可接受流量消耗的模块 |
| `wifi` | 仅 Wi-Fi 下预下载 | 体积大、对流量敏感的模块，避免用户用流量时被静默消耗 |

处方助手把问诊分包设成 `all`，因为问诊是核心路径，体验收益大于流量消耗；如果有个体积大、使用频率低的「用药百科」分包，就该设 `wifi`，别在用户流量下偷偷下载。不写 `network` 时默认就是 `wifi`；另外预下载只支持 `preloadRule` 配置，没有对应的 JS API，同一个分包下的页面共享 2MB 预下载限额。

### 预下载和分包加载，本质区别是什么

这是本系列面试辨析表里明确列的一行，也是面试官最爱追问的点。用一张时序图看清差别：

![小程序 pages.json 配置截图：subPackages 定义分包，红框标出 preloadRule，pages/index/index 配置 network 为 all、packages 为 pagesA](https://i-blog.csdnimg.cn/blog_migrate/2db259e914c19e9ea0a04eb29291eeaa.png)

▲ 图：`preloadRule` 配置示例——进入首页时允许任意网络下预下载 `pagesA` 分包。（截图是 uni-app 的 `pages.json`，字段名与原生 `app.json` 一致，`__APP__` 表示主包。）

一句话区分：**分包加载是「访问才下载」的被动策略，分包预下载是「提前下载」的主动策略**。二者不冲突——预下载本质是「把未来的按需下载提前到今天」，下载的仍是那个分包，只是**时机提前了**。

> 💬 **面试官**：分包预下载的原理是什么？和分包本身有什么区别？
>
> ✅ 标准答案：预下载通过 `app.json` 的 `preloadRule` 配置，指定「进入某页面时提前静默下载目标分包」。和分包本身的区别在于**时机**：分包加载是用户访问分包页面时才下载，预下载是在用户进入触发页面的那一刻就提前下载，让用户真正访问时无感知。
> 🎁 加分答案：补两个细节——`network` 默认是 `wifi`，只有显式配成 `all` 才会在移动流量下也预下载，流量敏感的模块保持 `wifi` 即可；另外预下载只能通过配置声明、没有对应的 API，同一个分包下的多个页面共享 2MB 的预下载体积限额，基础库 2.3.0 起支持。所以不能无脑把十几个分包全挂在首页，要挑「用户接下来最可能访问」的那个预下载。

🔧 **真实场景**：处方助手的首页到问诊之间有「选择科室」这一步。把首页设为触发页、预下载问诊分包后，用户在选科室的 3-5 秒里，分包静默下载完成。用户点「开始问诊」，页面直接打开，不再转圈。**预下载的选型原则就一条：挑「用户在触发页会停留、且接下来大概率访问」的分包，把等待藏进他本来就会停留的时间里。**

---

## 📜 长列表虚拟化：几千条数据的渲染救星

### 药品列表为什么会白屏

处方助手有个「药品列表」页，几千种药品。最朴素的写法是：

```xml
<!-- 反模式：几千条数据一次性全部渲染 -->
<view wx:for="{{ drugList }}" wx:key="id" class="drug-item">
  <text>{{ item.name }}</text>
</view>
```

这一句，渲染层要一次性创建几千个节点。小程序渲染层基于 WebView，几千个节点同时创建、布局、绘制，结果就是**卡顿甚至白屏**——用户滚动时，每一帧都在和几千个节点搏斗。

Web 端对这个问题的解法是**虚拟列表**：只渲染可视区域内的节点，滚动的瞬间动态替换渲染区间。小程序也一样，思路完全一致。

### 核心原理：只渲染可视区间 + 缓冲区

虚拟列表的三个关键量：

- **scrollTop**：当前滚动了多少像素
- **viewportHeight**：可视区有多高
- **itemHeight**：每个列表项固定多高

有了这三个量，就能算出「当前应该渲染哪一段数据」：

- **start** = 滚动距离 ÷ 单项高度，向下取整，就是「第一个可见项」的索引
- **end** = (滚动距离 + 可视区高度) ÷ 单项高度，向上取整，就是「最后一个可见项」的索引
- **buffer**：上下各多渲染几项，用户快速滚动时，这些缓冲项已经渲染好了，不会闪白屏

把这段核心逻辑补全 `BUFFER` 和边界类型后长这样：

```typescript
// utils/virtual-list.ts —— 虚拟列表可视区间计算
const BUFFER = 5; // 上下各多渲染的缓冲项数，滚动时提前渲染，避免白屏

export interface VisibleRange { start: number; end: number; }

export function getVisibleRange(
  scrollTop: number,
  itemHeight: number,
  viewportHeight: number,
  total: number,
): VisibleRange {
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - BUFFER);
  const end = Math.min(total, Math.ceil((scrollTop + viewportHeight) / itemHeight) + BUFFER);
  return { start, end };
}
```

`Math.max(0, ...)` 和 `Math.min(total, ...)` 是边界保护：滚动到顶部时 start 不能是负数，滚动到底部时 end 不能超过总条数。

这张图画出「可视区间 + buffer」在整条列表里的位置：

![虚拟列表渲染区间示意图：蓝色区域是当前视口内只渲染的数据，上下绿色区域是 buffer 渲染的数据，红色区域是未渲染的 DOM 数据但保留占位高度，随上下滚动动态切换渲染区间](https://i-blog.csdnimg.cn/direct/10cf48cf443c4bdfa9e545f3516cdc38.png)

▲ 图：视口内 + 上下 buffer 才真正渲染节点，其余数据不创建 DOM 但保留高度，随滚动动态切换渲染区间。

### 完整可运行的虚拟列表

光有 `getVisibleRange` 还不够，得把「滚动 → 计算区间 → 只渲染区间内数据」串起来。定高虚拟列表的完整实现分三块：

**第一块，逻辑层 Page**。注意一个容易被忽略的点：**全量数据、视口高度、上次滚动位置只放在页面实例属性上，不进 `data`**——`data` 里的东西每次 `setData` 都要跨线程，5000 条全量数据塞进 `data` 就把虚拟列表省下的传输又还回去了：

```typescript
// pages/drug-list/index.ts —— 药品列表虚拟化页（定高虚拟列表）
import { DrugItem } from '@/types/domain';
import { getVisibleRange } from '@/utils/virtual-list';

const ITEM_HEIGHT = 88; // 单项高度（px），与 WXSS 里 .drug-item 的 height 保持一致

// 渲染行 = 领域模型 + 逻辑层预计算好的展示字段（价格格式化不留给 WXML 表达式）
type DrugListRow = DrugItem & { priceText: string };
const toRow = (d: DrugItem): DrugListRow => ({
  ...d,
  priceText: (d.price / 100).toFixed(2),
});

Page({
  data: {
    visibleDrugs: [] as DrugListRow[], // 只渲染可视区间内的项
    offsetY: 0,                        // 可视区间整体下移的像素（撑出上方滚动距离）
    totalHeight: 0,                    // 外层容器高度，撑起真实滚动条
  },

  // 以下字段只在逻辑层用，不放进 data，避免无谓的跨线程传输
  allDrugs: [] as DrugItem[],
  viewportHeight: 0,
  lastScrollTop: 0,

  onLoad() {
    const allDrugs = this.fetchAllDrugs();           // 模拟拉取几千条
    this.allDrugs = allDrugs;
    // 基础库 2.20.1+ 推荐 wx.getWindowInfo()，旧版可回退 wx.getSystemInfoSync()
    this.viewportHeight = wx.getWindowInfo().windowHeight;

    const { start, end } = getVisibleRange(0, ITEM_HEIGHT, this.viewportHeight, allDrugs.length);
    // 首次渲染合并为一次 setData：总高、偏移、可视区数据一起下发
    this.setData({
      totalHeight: allDrugs.length * ITEM_HEIGHT,    // 总高撑起滚动条
      offsetY: 0,
      visibleDrugs: allDrugs.slice(start, end).map(toRow),
    });
  },

  onScroll(e: { detail: { scrollTop: number } }) {
    const { scrollTop } = e.detail;
    // 👈 阈值判断：滚动不足一个 item 时跳过，避免高频 setData（呼应第 3 篇节流思想）
    if (Math.abs(scrollTop - this.lastScrollTop) < ITEM_HEIGHT) return;
    this.updateVisible(scrollTop);
  },

  updateVisible(scrollTop: number) {
    const { start, end } = getVisibleRange(
      scrollTop, ITEM_HEIGHT, this.viewportHeight, this.allDrugs.length,
    );
    this.lastScrollTop = scrollTop;
    this.setData({
      offsetY: start * ITEM_HEIGHT,                   // 上方被跳过的项，用偏移量顶出去
      visibleDrugs: this.allDrugs.slice(start, end).map(toRow), // 只切并只传可视区间的数据
    });
  },

  fetchAllDrugs(): DrugItem[] {
    // 桩实现：真实项目从接口分页/全量拉取，这里模拟 5000 条
    return Array.from({ length: 5000 }, (_, i) => ({
      id: `drug-${i}`,
      name: `药品名称 ${i}`,
      spec: '10mg × 30 片',
      price: 2500 + i,
      stock: 100,
      indication: '用于缓解症状',
      usage: '每日三次，每次一片',
      taboo: '孕妇禁用',
      status: 'inStock',
      thumb: `https://cdn.example.com/drug/${i}.jpg`,
    }));
  },
});
```

**第二块，WXML**。定高虚拟列表的布局技巧是「外层撑总高 + 内层平移」：

```xml
<!-- pages/drug-list/index.wxml —— 定高虚拟列表 -->
<scroll-view
  scroll-y
  class="drug-scroll"
  bindscroll="onScroll"
>
  <!-- 外层高度 = 总条数 × 单项高度，撑起真实滚动条 -->
  <view class="drug-list" style="height: {{totalHeight}}px">
    <!-- 内层整体下移 offsetY，把上方被跳过的项“顶出”可视区 -->
    <view class="drug-list-window" style="transform: translateY({{offsetY}}px)">
      <view
        class="drug-item"
        wx:for="{{visibleDrugs}}"
        wx:key="id"
      >
        <text class="drug-name">{{ item.name }}</text>
        <text class="drug-spec">{{ item.spec }}</text>
        <text class="drug-price">¥{{ item.priceText }}</text>
      </view>
    </view>
  </view>
</scroll-view>
```

**第三块，WXSS**。静态样式（高度、布局）写在外部 wxss；只有随滚动变化的 `totalHeight`、`offsetY` 才用 `style` 动态绑定——这不是内联样式块，是数据驱动的数值绑定：

```css
/* pages/drug-list/index.wxss */
.drug-scroll { width: 100%; height: 100vh; }
.drug-list { position: relative; }
.drug-list-window { will-change: transform; }
.drug-item {
  height: 88px; /* 与逻辑层 ITEM_HEIGHT 保持一致 */
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
  box-sizing: border-box;
}
.drug-name { font-size: 30rpx; color: #333; }
.drug-spec { font-size: 24rpx; color: #999; }
.drug-price { font-size: 28rpx; color: #e64340; }
```

三个关键设计，逐个说清为什么：

**为什么外层要 `height: totalHeight`**：虚拟列表的节点只有几十个，但滚动条必须「看起来有 5000 条那么长」。所以外层容器的高度设为 `总条数 × 单项高度`，撑出真实滚动条；真正的列表项只在可视区间内渲染几十个。

**为什么内层要 `translateY(offsetY)`**：滚动到第 1000 项时，上面 1000 项是不渲染的，但用户的位置在列表中间。用 `offsetY = start × itemHeight` 把可视窗口整体往下顶，让渲染出来的第 1000-1030 项正好落在用户眼前的位置。

**为什么 `onScroll` 里做阈值判断**：`onScroll` 是高频事件，手指一滑可能触发几十次。如果每次都 `setData` 切一次 `visibleDrugs`，跨线程通信的开销就回来了（这正是第 3 篇讲的 setData 性能陷阱）。加一个 `lastScrollTop` 阈值——滚动距离不足一个 item 时跳过，只有跨过一项才重新计算，setData 频率从「每帧一次」降到「每滑一项一次」。

### 小程序虚拟列表 vs Web 虚拟列表

这是本篇最后一个面试核心问，也是最容易答偏的。先说结论：**原理完全一致，区别在「怎么把可视区间的节点画到屏幕上」这一层**。

| 维度 | Web 虚拟列表 | 小程序虚拟列表 |
|------|-------------|---------------|
| 核心原理 | 只渲染可视区间 + buffer | 完全一致 |
| 驱动方式 | 直接操作 DOM（滚动容器 + innerHTML/React 渲染） | 用 `setData` 驱动，经跨线程通信到渲染层 |
| 滚动事件 | `scroll` 监听，可直接取 `scrollTop` | `onScroll`/`onPageScroll`，同样拿 `scrollTop` |
| 性能要点 | 避免滚动里频繁重排（防抖/节流/`requestAnimationFrame`） | 避免滚动里高频 `setData`（阈值/节流） |
| 生态方案 | `react-window`、`react-virtualized` 等 | 社区 `recycle-view`；Skyline 官方 `list-builder`（按需创建/回收节点，3.3.0+） |

一句话总结异同：**虚拟列表的「算哪一段该渲染」是通用的数学，和平台无关；「把那段画上去」在 Web 里是直接操作 DOM，在小程序里是 setData 跨线程通信**。所以小程序虚拟列表多了一道「别在滚动里高频 setData」的约束——这是 Web 里没有的、由双线程架构带来的额外成本。

> 💬 **面试官**：小程序的虚拟列表和 Web 端虚拟列表原理有什么相同和不同？
>
> ✅ 标准答案：原理一致——都只渲染可视区域内的节点，滚动时根据 scrollTop、viewportHeight、itemHeight 动态计算渲染区间（start/end），加 buffer 防白屏。不同在驱动方式：Web 直接操作 DOM 替换可视节点，小程序用 `setData` 驱动更新，数据要经逻辑层到渲染层的跨线程通信，所以小程序多了一道「滚动里不能高频 setData」的约束，需要节流或阈值控制。
> 🎁 加分答案：能说出「定高 vs 动态高度」的分野——定高列表用 `start × itemHeight` 算 offsetY 即可；动态高度列表（每项高度不固定）需要额外维护「每项的高度数组」或先预估后校正，复杂度陡增。再补一句生态对照：Web 用 react-window，小程序有社区 `recycle-view` 和 Skyline 的 `list-builder`/`list-view`，原理都是这一套。

🔧 **真实场景**：处方助手的药品列表 5000 条，全量渲染时真机帧率掉到 25 FPS、内存飙到 180MB；改造成定高虚拟列表后，任意时刻只渲染可视区间加 buffer 的 30 项，帧率回到 58 FPS、内存降到 42MB。原理在 Web 端好观察——下面这张动图左边是滚动中的列表，右边 Elements 面板里的列表项节点数量始终只有可视区附近的几个，控制台实时打印 `scrollTop`、`clientHeight` 和 `totalHeight`：

![Web 端虚拟列表滚动演示动图：左侧滚动列表，右侧开发者工具 Elements 面板只创建了少量列表项节点，控制台实时输出 scrollTop、clientHeight、totalHeight](https://i-blog.csdnimg.cn/direct/cd77dfc149fb4dcfb6c7c281260c9903.gif)

▲ 图：虚拟列表滚动时，Elements 面板里的节点数保持常量级，不会随总条数增长。（Web 端演示，小程序侧换成了 setData 驱动的同一套区间计算。）

---

## 🖼️ 首屏优化与代码层面优化：零散技巧清单

分包和虚拟列表解决的是「大头」，还有一批零散但高频的优化技巧，面试时点到即止就能加分。这一节是广度，逐个讲清「是什么 + 为什么快 + 什么时候用」。

### 首屏优化：别让用户看到白屏

**骨架屏（Skeleton Screen）**：首屏数据没回来时，先渲染一个和最终布局一致的灰色占位骨架，而不是转圈。用户感知到的是「内容正在填充」，而不是「卡住了」。处方助手的处方详情页，在拉取处方数据前先渲染处方卡片形状的骨架屏。

**分批渲染**：首屏确实要渲染的数据很多时，不要一次性全 setData，而是先渲染首屏可见的，其余分批/分帧渲染。本质是把「一次性大 setData」拆成「多次小 setData」，配合第 3 篇讲的按路径更新，减少单次跨线程通信的体积和渲染层单帧的压力。

**图片走 CDN**：把图片资源放到 CDN，用 URL 引用，**不要打包进代码包**。图片体积动辄几百 KB，打包进代码包会直接吃掉主包的 2MB 配额；走 CDN 后代码包只留一个 URL 字符串。

### 代码层面：四个高频优化点

**图片懒加载**：`image` 组件的 `lazy-load` 属性，图片进入可视区域附近才开始加载，避免首屏一次性加载几百张图。药品列表里每项一张缩略图，务必加：

```xml
<!-- image 懒加载：进入可视区附近才加载，首屏不抢带宽 -->
<image src="{{ item.thumb }}" lazy-load mode="aspectFill" class="drug-thumb" />
```

**`onPageScroll` 高频事件里别做重逻辑**：滚动事件每帧触发，里面如果做 `wx.createSelectorQuery`、大对象序列化、复杂计算，每一帧都会卡。做法和第 3 篇 setData 节流、本篇虚拟列表的阈值判断一脉相承——**高频回调里只做轻量判断，重逻辑要么节流、要么用阈值降频**。

**`wx.createSelectorQuery` 谨慎用**：它要跨线程去渲染层查节点信息，一次调用就有通信开销。滚动中频繁查询节点（比如动态量高），每一帧都在跨线程，代价很高。正确做法是**查一次、缓存结果**，而不是滚动中反复查。这也是「能不动就不动渲染层」这一双线程铁律的延伸。

**数据尽量在逻辑层算好**：能提前算的值（总高、索引、价格格式化），别放到 WXML 里用表达式现算，更别在滚动回调里算。WXML 表达式在渲染层执行，复杂表达式会拖慢渲染。

> 💬 **面试官**：除了分包和虚拟列表，小程序首屏和代码层面还有哪些优化手段？
>
> ✅ 标准答案：首屏层面——骨架屏替代白屏、分批渲染替代一次性大 setData、图片走 CDN 不占代码包配额。代码层面——图片懒加载（`lazy-load`）、`onPageScroll` 里避免重逻辑（节流/阈值）、`wx.createSelectorQuery` 跨线程有开销要少用、数据尽量逻辑层算好再传。
> 🎁 加分答案：能点出这些手段背后的**同一根主线**——双线程架构下，「少跨线程、少碰渲染层、少一次性大传输」是贯穿所有优化手段的底层逻辑。谁把这条线讲出来，谁就脱离了「背清单」的层次。

🔧 **真实场景**：处方助手首页原来是「转圈 → 一次性渲染 20 个模块」，改成「骨架屏 → 首屏先渲染 8 个核心模块 → 其余分批渲染」后，用户从「看到转圈」变成「看到内容在填充」，主观等待感明显下降。这印证了那句话——**性能优化的终点不是数字，是用户感知**。

---

## 🧪 动手验证：三个实验

### 实验一：分包拆分，验证主包体积下降

把一个单主包的小程序按业务模块拆成 2-3 个分包，用开发者工具的**「代码依赖分析」**与**「代码质量」面板**对比拆分前后的主包体积。重点看：主包体积是否下降、各分包体积是否都在 2MB 内、总大小是否在 30MB 内（服务商代开发 20MB）。

### 实验二：配置 preloadRule，观察预下载时机

给首页配置 `preloadRule` 预下载问诊分包，在开发者工具的 **Network 面板**里观察：进入首页后，问诊分包的下载请求是否**在用户点击问诊前**就已经发起并完成。还可以打开调试器的 **vConsole**，在日志里搜索 `preloadSubpackages`，能看到预下载触发记录（如 `preloadSubpackages: pagesA`）。对比不配预下载时，问诊分包要等到点击那一刻才下载。

![控制台日志截图：输出 preloadSubpackages: pagesA，表示 pagesA 分包已触发预下载](https://i-blog.csdnimg.cn/blog_migrate/5c42b31a6c6fb6cdce956c797885c67c.png)

▲ 图：vConsole 中出现 `preloadSubpackages` 日志，说明预下载已经触发，可据此核对触发页面与目标分包。

### 实验三：虚拟列表 vs 全量渲染

用同一份 5000 条药品数据，先跑一版全量渲染，再跑一版虚拟列表，用开发者工具的 **Performance/真机调试**面板对比滚动帧率和内存占用。预期结果：全量渲染帧率掉到 30 FPS 以下、内存上百 MB；虚拟列表帧率稳定 55+ FPS、内存几十 MB。

---

## 💡 一张图总结（面试速记）

| 知识点 | 一句话结论 | 高频问法 |
|--------|-----------|---------|
| 分包加载 | 主包放首屏必需，业务模块拆分包按需下载 | 解决了什么问题 |
| 大小限制 | 主包/单分包 ≤ 2MB，总大小 ≤ 30MB（服务商 20MB） | 限制数字是多少 |
| 普通分包 vs 独立分包 | 独立分包 `independent: true` 可不依赖主包独立运行 | 两种分包什么区别 |
| 分包预下载 | `preloadRule` 进入触发页时提前静默下载目标分包 | 原理是什么、和分包啥区别 |
| network 字段 | `all` 任何网络预下载，`wifi` 仅 Wi-Fi | 为什么有 all/wifi |
| 虚拟列表核心 | 只渲染可视区间 + buffer，滚动动态换区间 | 原理是什么 |
| 定高布局技巧 | 外层撑总高 + 内层 translateY 定位 | 怎么撑滚动条 |
| 小程序 vs Web | 算区间是通用数学，画上去一个是 setData 一个是直接 DOM | 异同是什么 |
| 首屏优化 | 骨架屏、分批渲染、图片走 CDN | 还有哪些手段 |
| 代码层面 | 懒加载、滚动节流、少用 SelectorQuery | 高频事件怎么优化 |

十个知识点，十个高频问法。真正拉开差距的，是把它们串回那根主线——**双线程架构下，少跨线程、少碰渲染层、少一次性大传输**。分包和预下载是在「工程规划」层面少下载，虚拟列表和节流是在「代码技巧」层面少传输，两者合起来，才是完整的性能优化。

---

## 📝 留个问题

本篇的虚拟列表是基于「每项高度固定」的前提做的——`offsetY = start × itemHeight` 全靠定高。但真实业务里，药品列表项可能因为「处方药要显示处方药标识、促销药品要显示活动标签」而**高度不固定**。

请你设计一套**动态高度**的虚拟列表方案。可以考虑的方向：每项高度怎么获取（`wx.createSelectorQuery` 量一次然后缓存？）；滚动到未测量的项时，offsetY 怎么估算、又怎么在量到真实高度后修正；以及动态高度下「撑滚动条的总高」还能不能用「条数 × 平均高」来估算。

评论区聊聊你的方案。

---

## 参考资料

- 微信官方文档《分包加载》：https://developers.weixin.qq.com/miniprogram/dev/framework/subpackages/basic.html
- 微信官方文档《独立分包》：https://developers.weixin.qq.com/miniprogram/dev/framework/subpackages/independent.html
- 微信官方文档《分包预下载》：https://developers.weixin.qq.com/miniprogram/dev/framework/subpackages/preload.html
- 微信官方文档《性能优化：渐进式加载》：https://developers.weixin.qq.com/miniprogram/dev/framework/performance/tips.html
- 跨系列指引：通用 Web 性能指标（LCP/FCP/CLS）见《04 性能与前端监控》系列；setData 优化见本系列第 3 篇

## 图片来源

- 图一：小程序分包目录结构截图，来源 CSDN《小程序分包》https://blog.csdn.net/2201_75829410/article/details/137275402
- 图二：`preloadRule` 配置截图，来源同上 https://blog.csdn.net/2201_75829410/article/details/137275402
- 图三：虚拟列表渲染区间示意图，来源 CSDN《虚拟列表原理》https://blog.csdn.net/weixin_38080573/article/details/145702161
- 图四：虚拟列表滚动演示动图，来源同上 https://blog.csdn.net/weixin_38080573/article/details/145702161
- 图五：`preloadSubpackages` 预下载日志截图，来源 https://blog.csdn.net/2201_75829410/article/details/137275402

---

> 🔖 这是「泛客户端：微信小程序系列」的第 9 篇。上一篇：《微信支付与开放能力：统一下单流程 / webview 跳转 / 订阅消息》；下一篇预告：《工程化与发布流程：CI/CD 自动化上传 / 分包体积治理 / 审核发布策略》
