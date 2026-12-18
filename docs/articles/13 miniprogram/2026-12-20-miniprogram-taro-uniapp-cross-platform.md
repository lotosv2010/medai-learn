# Taro / uni-app 跨端方案：编译时 vs 运行时架构对比、条件编译与选型决策（面试收藏级）

> **副标题**：两大跨端框架的性能差异，根源在于"何时把小程序语法转换成目标平台代码"这一个架构选择

面试官问：「Taro 和 uni-app 你选哪个？」你脱口而出：「看团队是 React 还是 Vue 背景。」

面试官没停，继续追：「那架构上到底差在哪？性能为什么会有差距？条件编译是解决什么问题的？React 团队就一定要选 Taro 吗？」

四个追问，把「看技术栈选」这个安全答案拆得七零八落。这恰恰是本篇要一次讲透的三件事：**两种跨端架构**（编译时转换 vs 运行时转换）、**条件编译**、**选型决策**。

---

## 🎯 这篇文章解决什么问题

跨端框架选型，是很多团队从「只做小程序」走向「多端」时躲不开的一道题。三个痛点绕不开：

- **三端各写一套，维护成本翻倍**——小程序、H5、未来的 App，如果各写一套，同样的业务逻辑写三遍，一个 Bug 修三遍，发布节奏互相拖累。
- **选型只看性能，忽略了团队**——网上吵「Taro 快还是 uni-app 快」，却很少有人问「团队现有 React 还是 Vue 背景，换框架的学习成本谁来扛」。
- **平台差异代码靠 if 硬判断**——支付、原生能力、跳转方式各平台都不一样，如果业务代码里到处是 `if (platform === ...)`，跨端的意义就没了。

读完这一篇，你能答清三件事：**两种跨端架构的本质差异、条件编译怎么用、选型该看哪几个维度**。每一节都按同一个节奏走：先讲透机制，再跟上面试官视角，最后落到「处方助手」这个真实项目里。

> 说明：本篇只讲跨端框架的架构与选型。React Fiber 原理见《React 深度》系列，Vue 响应式原理见《Vue 深度》系列；小程序双线程模型与 setData 的性能机理见本系列第 1、3 篇，本篇直接复用结论。

---

## 贯穿全篇的案例：处方助手小程序

全系列共用一个虚拟项目：「在线问诊 → 电子处方 → 购药支付」的医疗小程序。核心页面路径统一为 `/pages/xxx/index`，核心数据模型复用同一套 TypeScript 类型。

前几篇已经建好 `DrugItem`（药品）和 `Prescription`（处方）两个模型，本篇的跨端组件、支付分支，用的就是这份定义（来自第 3 篇，字段有出处），另外补上支付场景需要的 `Order` 与 `PayParams`：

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
}

export interface Prescription {
  id: string;
  patientName: string;    // 患者姓名
  diagnosis: string;      // 诊断
  drugList: DrugItem[];   // 用药明细
  status: 'pending' | 'approved' | 'rejected'; // 审核状态
  createdAt: number;      // 开方时间戳
}

// 本篇新增：订单（支付场景需要，第 11 篇引入）
export interface Order {
  orderId: string;
  prescriptionId: string;           // 关联的处方 id
  amount: number;                   // 支付金额（单位：分）
  status: 'pending' | 'paid' | 'cancelled';
  payMethod: 'weapp' | 'h5';        // 下单渠道
  createdAt: number;
}

// 微信支付参数：字段与 wx.requestPayment 官方入参一一对应
export interface PayParams {
  timeStamp: string;   // 时间戳（秒）
  nonceStr: string;    // 随机字符串
  package: string;     // 形如 prepay_id=wx20261220 的预支付参数
  signType: 'MD5' | 'HMAC-SHA256' | 'RSA';
  paySign: string;     // 签名
}
```

> 示例约定：本文所有代码只存在于文章示例中，仓库不落真实小程序工程。代码块都是完整可复制的，读者照抄到自己项目里即可运行，不要求跨文件真实编译。

---

## 为什么需要跨端：三端一套代码的成本账

### 三端各写一套的成本

医疗集团同时有小程序（医生开方、患者购药）、H5（分享电子处方给患者打开）、未来还想做 App（药房店员端）。如果三端各写一套，成本长这样：

| 平台 | 独立开发方式 | 一套代码跨端 |
|------|-------------|-------------|
| 微信小程序 | 原生 WXML/WXSS 一套 | 同一套源码编译出小程序产物 |
| H5 | 另起一个 Vue/React 工程 | 同一套源码多一个 h5 构建目标 |
| App（未来） | 再学一套原生或再搭一套跨端 | 同一套源码加一个 App 构建目标 |
| 业务逻辑 | 一个 Bug 修三遍 | 只改一处，多端同步生效 |

成本账的本质要看清：跨端框架**不是免掉平台差异，而是把重复的 90% 合并成一份，只留下 10% 的差异单独维护**。省下来的是三份重复人力、三份不一致的业务逻辑、三条互相等待的发布线。

### 跨端框架的本质：一套源码，多端产物

不管 Taro 还是 uni-app，本质都是一条转换流水线：**一套源码（React / Vue 写法）→ 转换器 → 多端产物（小程序 WXML/WXSS/JS、H5 的 DOM、App 的原生渲染）**。

转换这一步放在哪里，就是两条技术路线：

- **编译时转换**：构建阶段就把源码翻译成目标平台代码，运行时不再需要框架层
- **运行时转换**：源码先打包，运行时再由框架把更新转换成目标平台的调用

先记住这个问题：「转换发生在什么时候？」——下一章的全部内容都在回答它。

### 选型不能只看性能，还要看人

网上对比 Taro 和 uni-app，十篇有九篇在比性能。但真实团队选型，还有一个更隐形的成本：**团队现有技能栈**。

- 团队主力是 React：Taro 用 React 语法写，JSX、Hooks、TypeScript 类型全部能复用，上手接近零成本
- 团队主力是 Vue：uni-app 用 Vue 语法写，指令、单文件组件、`defineProps` 直接用

让 React 团队去写 uni-app，等于全员先补一门 Vue——不只是「看两天文档」的事，而是组件抽象方式、代码 Review 习惯、类型复用策略都要重来。**性能是线上的成本，学习成本是人头上的成本，两个都不能省**。

### 条件编译：跨端框架的「最后一块拼图」

跨端框架都会提供统一 API 层——`wx.request` 和 `fetch` 被包成同一个 `Taro.request` / `uni.request`，开发者只写一次。但统一抽象总有覆盖不到的角落：

- 微信支付走 `wx.requestPayment`，H5 走 `window.location.href = 支付链接`，连交互形态都不同
- 微信登录、支付宝登录、H5 的 OAuth 登录，流程各不相同
- H5 的 `window`、`document`，在小程序里根本不存在

这些差异没法统一抽象。如果框架不留一个「分平台写代码」的出口，开发者就只能自己写 `if (platform === 'weapp')`，跨端就名存实亡了。这个出口就是**条件编译**，第三章会详细讲。

> 💬 **面试官**：你们业务为什么考虑引入跨端框架？成本是怎么算的？
>
> ✅ 标准答案：业务需要同时覆盖微信小程序和 H5（以及未来的 App），如果三端各写一套，业务逻辑要维护三份、Bug 修三遍，发布节奏互相拖累。跨端框架的本质是用一套源码通过编译或运行时转换产出多端产物，把重复的 90% 合并成一份、只维护 10% 的平台差异。成本账不只看代码量，还要算团队技能栈和历史资产——比如团队是 React 背景，选 Taro 的学习成本就远低于选 Vue 语法的 uni-app。
> 🎁 加分答案：再补一句「跨端不能免掉平台差异，只能收敛差异」——统一 API 层解决大部分公共能力，支付、原生能力这类无法抽象的部分靠条件编译兜底，所以选型时还要看目标平台差异程度和生态成熟度。

🔧 **真实场景**：处方助手的诉求很明确——小程序给医生和患者用，H5 是把电子处方通过链接分享给患者看，明年计划给药房店员做 App 端。团队前端全是 React / Next.js 背景，所以第一轮选型就锁定 Taro，不是因为 Taro 一定更快，而是因为团队的 React 资产（组件、Hooks、类型）能直接复用，学习成本最低。

---

## 🏗️ 两种架构：编译时转换 vs 运行时转换

### 先回顾地基：小程序为什么慢

聊性能差异之前，先把地基摆出来。小程序是双线程模型：**渲染层（WebView）负责显示，逻辑层（JSCore）负责跑 JS**，两层之间不能共享内存，只能靠 `setData` 传数据——数据要序列化、跨线程传过去、再反序列化渲染。

所以小程序性能的两个核心变量是：

- **setData 的数据量**：一次传 200KB 和一次传 2KB，耗时差的是量级
- **单位时间内 setData 的调用次数**：一秒调 50 次和调 5 次，渲染线程直接堵住

记住这两条。后面所有关于「框架快慢」的讨论，最后都会落回这两个指标。

### Taro 的编译时方案（经典理解）

先按最经典的理解讲：**Taro 的思路是「编译时把 React / Vue 语法翻译成目标平台的代码」**。

你写的是 JSX：

```tsx
// Taro：React 语法，编译时转换为小程序 WXML/WXSS/JS
export default function DrugCard({ drug }: { drug: Drug }) {
  return (
    <View className="drug-card">
      <Text>{drug.name}</Text>
    </View>
  );
}
```

Taro 在**构建阶段**把这份源码编译成目标平台的产物：WXML（结构）、WXSS（样式）、JS（逻辑）、JSON（配置）。产物看起来和原生手写的差不多，运行时不需要额外框架介入，性能自然更接近原生小程序开发。

### uni-app 的运行时方案（经典理解）

uni-app 的思路是：**源码先打包，运行时由 uni-app 运行时框架负责转换**。

你写的是 Vue 单文件组件：

```vue
<!-- uni-app：Vue 语法，运行时框架转换为 setData 调用 -->
<template>
  <view class="drug-card">
    <text>{{ drug.name }}</text>
  </view>
</template>
```

小程序端，uni-app 会把一个**运行时框架**打进产物：它负责把 Vue 响应式数据的变化转换成 `setData` 调用、把虚拟节点渲染成小程序的组件体系。这套运行时框架本身占体积，每次数据更新还要多经过一层「响应式 → 找差异 → 转 setData」的转换，所以多了一层开销。换来的是更灵活的动态特性——比如运行时动态生成组件结构，在 Vue 写法里更自然。

### ⚠️ 一个必须说清的事实：Taro 3 已经不完全是「纯编译时」

如果面试官追问「Taro 3 还是编译时吗」，上面那套说法就会露出破绽。**Taro 的架构在 3.0 做过一次大转向**，这里必须补清楚（也是很好的加分点）：

- **Taro 1 / 2 时代**是重编译时、轻运行时：Babel 把 JSX 转成 AST 再生成 WXML 模板，产物和 React 没有关系，确实不依赖运行时框架
- **Taro 3 之后**转向重运行时、轻编译时的「解释型架构」：在小程序逻辑层里模拟一套 DOM / BOM 环境，用 React 自定义渲染器（角色类似 `react-dom`）把 React 虚拟 DOM 映射成小程序自定义组件体系，再靠模板渲染
- 转向的原因很实际：纯编译时方案对 React 完整语法的支持很难做全，改走运行时路线后 React / Vue / jQuery 等写法都能跑，生态和灵活性大幅提升

Taro 3 的渲染流程大致是：组件调用 setState → React 自定义渲染器更新 Taro 的 DOM 树 → 遍历节点匹配对应的小程序模板 → 生成传给 `setData` 的数据。

**所以面试时不要只说「Taro 是编译时、uni-app 是运行时」。** 更准确的说法是：用「编译时做多少、运行时做多少」这条光谱来理解——Taro 1/2 是编译时重度路线，Taro 3 转向运行时路线；uni-app 是编译时编译模板 + 运行时处理逻辑层响应式转换的混合路线。不变的是那条本质规律：**编译时做的工作越多，运行时越轻、性能越接近原生**。

> 想看清 Taro 3 的分层结构，搜索关键词：Taro 3 运行时架构图。核心就是三层：`@tarojs/runtime`（模拟 DOM/BOM）→ 自定义渲染器 → 小程序模板层。

### 同一张药品卡片，两个框架的完整写法

把用户给出的两段骨架补全，就是可以直接放进项目的完整组件。Taro 版（React）：

```tsx
// src/components/DrugCard/index.tsx —— Taro 版药品卡片（React 语法书写）
import { View, Text } from '@tarojs/components';
import type { DrugItem } from '@/types/domain';
import './index.scss';

interface DrugCardProps {
  drug: DrugItem;
  onSelect?: (drug: DrugItem) => void; // 点击卡片回调，可选
}

export default function DrugCard({ drug, onSelect }: DrugCardProps) {
  const outOfStock = drug.status === 'outOfStock'; // 👈 状态来自 DrugItem，不另造字段

  return (
    <View
      className={`drug-card ${outOfStock ? 'drug-card--disabled' : ''}`}
      onClick={() => !outOfStock && onSelect?.(drug)}
    >
      <Text className="drug-card__name">{drug.name}</Text>
      <Text className="drug-card__spec">{drug.spec}</Text>
      <Text className="drug-card__price">¥{(drug.price / 100).toFixed(2)}</Text>
    </View>
  );
}
```

```scss
// src/components/DrugCard/index.scss —— Taro 默认 designWidth 750，样式里的 px 会按设计稿自动换算
.drug-card {
  display: flex;
  flex-direction: column;
  padding: 24px;          // 👈 设计稿宽 750 时，24px 会被 postcss-pxtransform 转成 24rpx（小程序）/ rem（H5）
  background: #fff;
  border-radius: 16px;

  &--disabled {
    opacity: 0.5;
  }
  &__name {
    font-size: 32px;
    color: #1a1a1a;
  }
  &__spec {
    font-size: 24px;
    color: #888;
  }
  &__price {
    font-size: 30px;
    color: #e4393c;
  }
}
```

uni-app 版（Vue 3）：

```vue
<!-- src/components/DrugCard.vue —— uni-app 版药品卡片（Vue 3 语法书写） -->
<template>
  <view class="drug-card" :class="{ 'drug-card--disabled': isOutOfStock }" @click="handleClick">
    <text class="drug-card__name">{{ drug.name }}</text>
    <text class="drug-card__spec">{{ drug.spec }}</text>
    <text class="drug-card__price">¥{{ priceText }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { DrugItem } from '@/types/domain';

const props = defineProps<{ drug: DrugItem }>(); // 👈 Vue 3 + TS 直接用接口声明 props 类型
const emit = defineEmits<{ (e: 'select', drug: DrugItem): void }>();

const isOutOfStock = computed(() => props.drug.status === 'outOfStock');
const priceText = computed(() => (props.drug.price / 100).toFixed(2)); // 👈 分转元

function handleClick() {
  if (!isOutOfStock.value) emit('select', props.drug);
}
</script>

<style scoped>
.drug-card {
  display: flex;
  flex-direction: column;
  padding: 24rpx;        /* 👈 uni-app 样式直接写 rpx，各端自动适配 */
  background: #fff;
  border-radius: 16rpx;
}
.drug-card--disabled { opacity: 0.5; }
.drug-card__name { font-size: 32rpx; color: #1a1a1a; }
.drug-card__spec { font-size: 24rpx; color: #888; }
.drug-card__price { font-size: 30rpx; color: #e4393c; }
</style>
```

两个组件对比一下，差异一目了然：**组件标签**（Taro 的 `View` / `Text` vs uni-app 的 `view` / `text`）、**事件写法**（`onClick` vs `@click`）、**props 声明**（TS 函数参数 vs `defineProps`）、**样式单位**（Taro 用设计稿 px 自动换算 vs uni-app 直接写 rpx）。

### 架构差异到底影响什么

| 对比项 | 编译时（重） | 运行时（重） |
|--------|-------------|-------------|
| 产物结构 | 接近原生的 WXML/WXSS/JS | 原生产物 + 运行时框架代码 |
| 产物体积 | 更小 | 运行时框架占一部分体积 |
| 运行时性能 | 更接近原生，少一层转换 | 多一层转换开销，低端机差距更明显 |
| 高度动态 JS 特性 | 支持有限 | 更灵活 |

uni-app 这一侧也要说准：它在编译时同样会把 Vue 模板编译成 WXML/WXSS，运行时框架主要负责逻辑层「响应式 → setData」的转换。所以两家最后的优化落点是一样的——**setData 的数据量和调用次数**。哪怕选对了框架，一个列表页每次更新都全量 setData，该卡还是卡。

> 💬 **面试官**：Taro 和 uni-app 最核心的架构差异是什么？分别带来什么优劣势？
>
> ✅ 标准答案：最核心的差异是「何时把源码转换成目标平台代码」——Taro 以编译时为主，构建阶段就把 React/Vue 语法转成 WXML/WXSS/JS，运行时不需要额外框架层，产物体积更小、性能更接近原生，但对高度动态的 JS 特性支持有限；uni-app 以运行时为主，源码先打包，运行时由 uni-app 运行时框架把 Vue 响应式更新转成 setData 调用，更灵活，但运行时框架自身占用体积和有执行开销，低端设备上差距会被放大。
> 🎁 加分答案：补两点——① Taro 3 已经把路线从「重编译时」转向了「轻编译时、重运行时」的解释型架构（模拟 DOM/BOM + 自定义渲染器），所以更准确的说法是「两家在编译时和运行时之间取不同权重」，本质规律是编译时做得越多、运行时越轻；② 无论哪家框架，性能优化最终都落在 setData 的数据量和调用次数上。

🔧 **真实场景**：处方助手做跨端评估时，选了一个最小页面——`/pages/prescription/index` 药品卡片列表——分别用两套框架实现，采集两个指标：构建产物主包体积、首屏加载时的 setData 数据量。为什么选这两个？主包体积决定下载和启动耗时，setData 数据量决定首屏渲染耗时，正好对应前面说的两个性能变量。

---

## 🔀 条件编译：同一份代码，不同平台不同实现

### 为什么必须有条件编译

跨端框架的统一 API 层已经抹平了大部分差异——请求、路由、存储、基础组件都能一套写法。但有些能力**天生就是平台特异的**：

- 微信支付要调 `wx.requestPayment`，H5 是跳转收银台 URL，交互形态完全不同
- 微信登录、支付宝登录、H5 的 OAuth 登录，流程各不相同
- 有的原生能力支付宝小程序有、微信没有，反之亦然

这些差异没法再往上抽象一层（硬抽象也只是一堆空壳 if）。所以框架把选择权交回开发者：**用条件编译，在同一个文件里写「只在某平台编译」的分支**。

记住一个原则：**条件编译是逃生舱，不是主路径**。能用统一 API 就用统一 API，只有最后 1% 实在无法抽象的平台差异，才用条件编译。滥用它的后果是代码退化成「一半 A 平台、一半 B 平台」的分支地狱，跨端就失去意义了。

### Taro 的两种条件编译写法

**第一种：`process.env.TARO_ENV` 编译期常量**

```typescript
if (process.env.TARO_ENV === 'weapp') {
  // 只有构建小程序时这段代码会保留
}
```

`TARO_ENV` 在构建时被替换成字面量，等于打成了常量，压缩工具能把另一分支直接删掉——**不执行、不占体积**。常见取值：`weapp`（微信小程序）、`swan`（百度）、`alipay`（支付宝）、`tt`（抖音）、`h5`、`rn`、`qq`、`jd` 等。

**第二种：平台文件后缀**

```text
src/pages/payment/pay.weapp.ts   ← 构建 weapp 时解析
src/pages/payment/pay.h5.ts      ← 构建 h5 时解析
src/pages/payment/pay.ts         ← 没有对应平台文件时的兜底
```

业务代码里统一 `import { payOnPlatform } from './pay'`，构建时按目标平台自动解析出对应文件；没有对应平台后缀时回退到 `pay.ts`。好处是业务代码里**一个 if 都没有**，而且平台文件根本不会打进另一端的产物。

### uni-app 的 `#ifdef` 注释块

uni-app 用的是「预处理注释」风格：编译前由预处理器扫描注释，只保留目标平台的代码块。

```javascript
// #ifdef MP-WEIXIN
wx.requestPayment(payParams);
// #endif
// #ifdef H5
window.location.href = h5PayUrl;
// #endif
```

`#ifdef` 的意思是「只在这些平台编译」，`#ifndef` 是取反——「除了这些平台都编译」。

**注释写法因文件类型而异**，这是最容易踩的坑：

| 文件类型 | 条件编译注释写法 |
|---------|----------------|
| js / ts | `// #ifdef MP-WEIXIN` |
| css / scss / less | `/* #ifdef MP-WEIXIN */` |
| vue 模板 | `<!-- #ifdef MP-WEIXIN -->` |

样式文件里如果写成 `//`，预处理器根本识别不到，条件编译会静默失效。官方文档专门给了正确与错误写法对照：

![uni-app 样式条件编译正确写法示例，在 css 中使用 /* */ 形式的注释包裹条件编译行](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-2.png)

▲ 图：样式文件里的条件编译必须用 `/* */` 注释形式，这才是预处理器能识别的正确写法。

![uni-app 样式条件编译错误写法示例，在 css 中使用 // 形式的注释导致条件编译不生效](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-3.png)

▲ 图：同样一段样式写成 `//` 注释形式就失效了——这是样式条件编译最常见的坑。

**平台标识（精简版）**：

| 标识 | 含义 |
|------|------|
| `MP-WEIXIN` / `MP-ALIPAY` | 微信 / 支付宝小程序 |
| `MP` / `H5`（推荐改用 `WEB`） | 所有小程序 / H5 端 |
| `APP-PLUS` / `APP` | App 端（`APP-PLUS` 覆盖 `APP-NVUE` 与 `APP-VUE`） |
| `VUE3` / `APP && VUE3-VAPOR` | Vue 版本与渲染引擎的区分 |

平台名可以用 `||`、`&&`、`!` 组合，比如 `H5 || MP-WEIXIN`、`APP && VUE3-VAPOR`、`APP && !VUE3-VAPOR`。官方文档给了下面这几个示例：

![uni-app 条件编译示例，单平台写法，这段代码只在 App 平台下编译出现](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-7.png)

▲ 图：只对单一平台生效的写法——`APP-PLUS` 条件下的代码只在 App 端出现。

![uni-app 条件编译示例，用 || 连接多个平台名，这段代码在多个目标平台同时编译出现](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-5.png)

▲ 图：多平台同时生效用 `||` 连接——这段代码会在列出的每个平台上都出现。

![uni-app 条件编译示例，用 #ifndef 排除某个平台，这段代码在除该平台外的其他平台编译出现](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-6.png)

▲ 图：与之相对的排除写法——用 `#ifndef` 让代码在除 H5 以外的平台出现。

**支持条件编译的文件**：`.vue` / `.nvue` / `.uvue`、`.js` / `.uts`、`.css`、`pages.json`（页面路由也能按平台开关）、scss / less / ts 等；`static` 目录下还可以建平台专有目录（小写命名，如 `mp-weixin`、`web`），只往对应平台打包资源。官方文档里 `pages.json` 同样支持条件编译：

![uni-app pages.json 条件编译示例，页面配置只有在运行到 App 时才会被编译进去](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-4.png)

▲ 图：`pages.json` 里也能条件编译——下面的页面只在运行到 App 端时才会被编译进路由。

**三个必须知道的坑**：

- **编译前后的语法都要合法**——预处理器只是删除行，被删之前语法不能坏。典型例子：JSON 里多写一个逗号，删掉最后一个字段后就语法错了；JS 里两个平台各 import 同名模块，要给它们起不同别名，再在条件块外声明统一变量
- **平台名拼错时，`#ifdef` 里不生效、`#ifndef` 里反而生效**——比如把 `MP-WEIXIN` 拼成 `MP-WEIXI`，`#ifdef` 块内代码全部消失；更危险的是本来想「排除 H5」的 `#ifndef` 块反而全被编译进去，问题还很难发现
- **样式注释写法要匹配文件类型**——CSS 用 `/* */`，写成 `//` 会静默失效

### 完整代码对比：从支付分支到跨端请求

用户给出的支付条件编译骨架，补全后长这样——放在处方助手 `/pages/payment/index`：

```typescript
// pages/payment/index.vue —— 支付页逻辑（script setup 部分）
import { ref } from 'vue';
import type { Order, PayParams } from '@/types/domain';

const paying = ref(false);

// 后端统一下单接口的返回结构（字段来自支付服务接口约定）
interface CreateOrderResp {
  order: Order;
  payParams?: PayParams;  // 小程序端返回，用于 wx.requestPayment
  h5PayUrl?: string;      // H5 端返回，用于跳转收银台
}

async function handlePay(prescriptionId: string): Promise<void> {
  if (paying.value) return;
  paying.value = true;
  try {
    // ① 统一下单：uni.request 是跨端统一 API，两端写一份就够
    const res = await uni.request<CreateOrderResp>({
      url: '/api/order/create',
      method: 'POST',
      data: { prescriptionId },
    });
    const { payParams, h5PayUrl } = res.data;

    // ② 平台差异分支：同一份代码，不同平台只编译各自的实现
    // #ifdef MP-WEIXIN
    if (payParams) {
      await new Promise<void>((resolve, reject) => {
        wx.requestPayment({
          ...payParams,  // 👈 字段与 PayParams 一一对应，直接展开传参
          success: () => resolve(),
          fail: (err) => reject(err),
        });
      });
    }
    // #endif
    // #ifdef H5
    if (h5PayUrl) {
      window.location.href = h5PayUrl;  // 👈 H5 跳收银台，交互形态与小程序完全不同
    }
    // #endif

    // ③ 之后的逻辑两端共用，不用重复写
    uni.navigateTo({ url: '/pages/result/index?status=paid' });
  } finally {
    paying.value = false;
  }
}
```

> 补充一句：uni-app 其实也提供了跨端的 `uni.requestPayment`，能覆盖大部分支付场景。条件编译是遇到「参数格式、交互流程确实无法统一」时的兜底，不是让你一上来就把支付写成两个分支。

Taro 侧的等价实现有两种写法。第一种，`process.env.TARO_ENV` 判断：

```typescript
// src/pages/payment/index.tsx —— 支付逻辑（Taro，TARO_ENV 判断版）
import Taro from '@tarojs/taro';
import type { Order, PayParams } from '@/types/domain';

interface CreateOrderResp {
  order: Order;
  payParams?: PayParams;
  h5PayUrl?: string;
}

async function handlePay(prescriptionId: string): Promise<void> {
  const res = await Taro.request<CreateOrderResp>({
    url: '/api/order/create',
    method: 'POST',
    data: { prescriptionId },
  });
  const { payParams, h5PayUrl } = res.data;

  // 👈 TARO_ENV 是构建期常量，打包时被替换成字面量，另一分支会被摇树删掉
  if (process.env.TARO_ENV === 'weapp') {
    if (payParams) await Taro.requestPayment(payParams);
  } else if (process.env.TARO_ENV === 'h5') {
    if (h5PayUrl) window.location.href = h5PayUrl;
  }

  Taro.navigateTo({ url: '/pages/result/index?status=paid' });
}
```

第二种，平台文件后缀——把平台差异拆进独立文件，业务代码零 `if`：

```typescript
// src/pages/payment/pay-types.ts —— 两份平台实现共同遵守的契约
import type { PayParams } from '@/types/domain';

export interface PayContext {
  payParams?: PayParams;  // 小程序端下单返回
  h5PayUrl?: string;      // H5 端下单返回
}

export type PayAdapter = (ctx: PayContext) => Promise<void>;
```

```typescript
// src/pages/payment/pay.weapp.ts —— 只有构建 weapp 时才被解析，h5 产物里根本没有这个文件
import Taro from '@tarojs/taro';
import type { PayAdapter } from './pay-types';

export const payOnPlatform: PayAdapter = async ({ payParams }) => {
  if (!payParams) throw new Error('缺少微信支付参数');
  await Taro.requestPayment(payParams);
};
```

```typescript
// src/pages/payment/pay.h5.ts —— 只有构建 h5 时才被解析
import type { PayAdapter } from './pay-types';

export const payOnPlatform: PayAdapter = async ({ h5PayUrl }) => {
  if (!h5PayUrl) throw new Error('缺少 H5 收银台地址');
  window.location.href = h5PayUrl;
};
```

业务页面里统一这样引用：

```typescript
import { payOnPlatform } from './pay'; // 👈 构建时按目标平台自动解析：weapp → pay.weapp.ts，h5 → pay.h5.ts
```

`window` / `fetch` 这类 DOM API 依赖 tsconfig 里的 DOM lib，Taro 与 uni-app 的默认配置都已包含，不用额外处理。

再把知识点里「小程序 `wx.request`、H5 用 `fetch`」的场景完整对比一下。uni-app 的 `#ifdef` 写法：

```typescript
// utils/request.ts —— uni-app：用 #ifdef 把两端实现写在同一文件
interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST';
  data?: Record<string, unknown>;
}

export async function request<T>(options: RequestOptions): Promise<T> {
  // #ifdef MP-WEIXIN
  return new Promise<T>((resolve, reject) => {
    wx.request({
      url: options.url,
      method: options.method ?? 'GET',
      data: options.data,
      success: (res) => resolve(res.data as T),
      fail: (err) => reject(err),
    });
  });
  // #endif

  // #ifdef H5
  const res = await fetch(options.url, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: options.method === 'POST' ? JSON.stringify(options.data ?? {}) : undefined,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
  // #endif
}
```

注意：这份示例只覆盖了两个平台。如果还要构建到支付宝等其他小程序，记得给它们补分支，或者把 `#ifdef H5` 换成兜底写法，否则其他平台两个分支都被删掉，函数会直接返回 `undefined`。

Taro 的 `TARO_ENV` 写法（同样可以改用平台文件后缀，思路一样）：

```typescript
// src/utils/request.ts —— Taro：用 TARO_ENV 常量分流
import Taro from '@tarojs/taro';

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST';
  data?: Record<string, unknown>;
}

export async function request<T>(options: RequestOptions): Promise<T> {
  if (process.env.TARO_ENV === 'h5') {
    const res = await fetch(options.url, {
      method: options.method ?? 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: options.method === 'POST' ? JSON.stringify(options.data ?? {}) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  }

  // weapp、alipay 等其他小程序端走框架的统一请求 API
  const res = await Taro.request<T>({
    url: options.url,
    method: options.method ?? 'GET',
    data: options.data,
  });
  return res.data;
}
```

一个对比要点：uni-app 的 `#ifdef` 是**预处理**，编译前就把另一平台代码删掉；Taro 的 `TARO_ENV` 是**构建期常量替换**，分支由压缩工具消除——效果都是「另一平台的代码不进产物」，路径不同。而平台文件后缀这一招，让业务代码零判断，比在函数里塞 if 更干净。

> 💬 **面试官**：什么是条件编译？为什么跨端框架都需要这个能力？
>
> ✅ 标准答案：条件编译是让同一份源码在不同目标平台编译出不同代码的能力。Taro 用 `process.env.TARO_ENV` 构建期常量判断或平台文件后缀，uni-app 用 `#ifdef MP-WEIXIN` 这种预处理注释块。跨端框架的统一 API 只能覆盖公共能力，支付、登录、原生能力这些平台特异能力没法统一抽象，必须留一个「分平台写代码」的逃生舱，否则开发者只能在业务代码里写 if 判断，跨端就失去意义了。
> 🎁 加分答案：补两句——① 条件编译是最后手段，原则是「能统一抽象就统一，剩最后 1% 才用」，滥用会让代码退化成分支地狱；② 具体坑：uni-app 的注释语法要匹配文件类型（CSS 用 `/* */`，写成 `//` 静默失效），平台名拼错时 `#ifdef` 内不生效、`#ifndef` 内反而全部生效；Taro 的平台文件后缀是构建期解析，业务代码零 if，也没有运行时代价。

🔧 **真实场景**：处方助手 `/pages/payment/index` 的支付分支，一开始写的是 `if (process.env.TARO_ENV === 'h5')`。后来拆成平台文件后缀——`pay.weapp.ts` 和 `pay.h5.ts`，页面里只 `import { payOnPlatform } from './pay'`。好处是评审时一眼就能看出「这个项目有哪些平台差异」，以后要接支付宝，只需加一个 `pay.alipay.ts`，页面代码一个字不用改。

---

## 🧭 选型决策：五个维度与一份清单

### 五个选型维度

网上说「这个框架更快」或「那个生态更好」，都是单一维度的结论。真实选型要放在五个维度上一块看：

| 维度 | 倾向 Taro | 倾向 uni-app |
|------|-----------|--------------|
| 团队技术栈 | React / JSX / Hooks 背景 | Vue / 单文件组件背景 |
| 目标平台与差异 | 小程序 + H5 为主，差异可控 | 目标平台多、要同时覆盖 App |
| 性能敏感度 | 追求极致首屏 / 长列表 | 一般交互，可接受运行时开销 |
| 生态与插件 | 看重 React 生态与 Taro 组件 | 看重插件市场成熟度与 App 生态 |

再加两个加分维度：**是否需要同时产出 App**——uni-app 的 App 端基于原生渲染引擎、生态更完整；**招人与协作成本**——后续招 React 还是 Vue 的人，代码 Review 和组件规范能不能统一。

逐条展开一下：

**团队技术栈**：权重最高的一票否决项。React 团队选 Taro 是零学习成本，选 uni-app 要全员转 Vue；反之亦然。技术栈不是面子问题，它决定了新功能写多快、Review 多顺、历史组件资产能不能复用。

**目标平台数量与差异程度**：只做微信小程序 + H5，两家都能做，看技术栈定；要同时上五六家小程序平台或 App，平台差异越多，越要看哪家的生态覆盖更全（uni-app 的插件市场覆盖更广，这是它的老本）。

**性能敏感度**：业务是长列表、低端机用户多、首屏指标苛刻时，跨端框架的运行时开销会被放大，要更谨慎评估（编译时权重更高的路线理论上更贴近原生，但两家最终都要靠 setData 优化兜底）。

**生态与插件丰富度**：uni-app 历史更久，插件市场更成熟，App 端生态完整；Taro 背靠 React 生态，组件库和社区方案更贴合 React 团队习惯。

**是否需要同时产出 App**：确定要 App 时，uni-app 的 App 端（基于原生渲染引擎）生态更完整，是它的强项；Taro 也能出 RN、鸿蒙等产物，但成熟度和 uni-app 侧不同。

### 一份可以直接抄的选型清单

- 团队主力框架是 React 还是 Vue？（一票决定）
- 要覆盖哪几端？有没有 App 端？
- 是否有性能红线（首屏耗时、长列表、低端机占比）？
- 需要的插件 / 原生能力，目标框架是否已有现成方案？
- 迁移成本与试错成本：现有组件、类型、工程配置能复用多少？

### 结合本项目：处方助手的倾向性结论

处方助手团队是 React / Next.js 为主，几个关键事实直接落到 Taro 上：

- **团队零学习成本**：JSX、Hooks、TS 类型、组件拆分习惯全部能复用，不用为跨端额外学 Vue
- **共享类型与工具**：`packages/shared` 里的 `DrugItem` / `Prescription` / `Order` 类型和工具函数能直接复用进 Taro 工程
- **条件编译是构建期分流**：`TARO_ENV` 和平台文件后缀都没有运行时代价，写法也贴近 React 工程习惯
- **H5 端需求可控**：分享电子处方给患者的 H5 页面逻辑简单，不需要完整 App 化

给个评分表（权重 1-5）：

| 维度 | 权重 | Taro | uni-app |
|------|------|------|---------|
| 团队技术栈匹配 | 5 | 5 | 2 |
| 性能敏感度 | 3 | 4 | 4 |
| 生态与插件成熟度 | 3 | 4 | 5 |
| 是否要出 App | 2 | 3 | 5 |

加权平均下来，Taro 约 4.2、uni-app 约 3.6（总权重 13）。但也要说清什么情况下该换：如果明年确定要做 App 端、且需要大量原生插件，或者团队以 Vue 为主，那 uni-app 可能是更优解——**选型是团队决策，不是技术偏好**。

> 💬 **面试官**：如果团队是 React 背景，为什么更适合选 Taro 而不是 uni-app？
>
> ✅ 标准答案：① 语法一致，React 团队写 JSX/TS 零学习成本，Hooks、组件拆分、类型定义都能直接用；② 团队协作规范统一，Review 成本低，不需要为跨端单独引入 Vue 技术栈；③ Taro 的条件编译（`process.env.TARO_ENV` 或平台文件后缀）在构建期完成分流，写法贴近 React 工程习惯、没有运行时代价；④ 已有的 React 组件和类型资产（比如 `DrugItem` / `Prescription`）可以跨端复用。但选型不是只看技术栈，还要评估目标平台、性能敏感度、插件生态以及是否需要产出 App——如果必须出 App 且看重插件生态，uni-app 也可能是更优解。
> 🎁 加分答案：补上「选型是团队决策不是技术偏好」——用打分矩阵把五个维度加权打分，先做一个小页面原型验证（产物体积、首屏耗时）降低试错风险；再点出 Taro 3 运行时架构、uni-app `#ifdef` 语法坑这类细节，证明你真的用过而不是只看对比表。

🔧 **真实场景**：处方助手的选型评审会上，三个 React 背景前端加一个临时支援的 Vue 同学各自讲了顾虑，最后打分矩阵 Taro 胜出，结论是「主工程用 Taro」。同时定了一个复盘节点：如果明年 App 端要落地且需要大量原生插件，再拿这份评分表重评一次——选型本身也是一个迭代决策。

---

## 🧪 动手验证：三个实验

### 实验一：同页面双框架实现，对比产物体积与真机耗时

用处方助手的药品卡片页（`/pages/prescription/index` 的最小版）分别用 Taro（React）和 uni-app（Vue）实现，记录三个值：

- 主包体积：开发者工具构建后看产物大小（KB）
- 首屏 setData 数据量：用 `wx.getPerformance` 或开发者工具「性能分析」面板采集
- 真机首屏耗时：选一台中低端机，记录从页面加载到可交互的耗时

对比表模板：

| 实验对象 | 主包体积 | 首屏耗时 | 观察 |
|---------|---------|---------|------|
| Taro 实现 | ___KB | ___ms | 主包多大、setData 数据量多少 |
| uni-app 实现 | ___KB | ___ms | 运行时框架占了多少体积 |

关键不是谁赢了，而是**方法论**：同一页面、同一真机、同一套指标，把「感觉快慢」变成可量化数据；同时要看两套框架产出的 setData 数据量本身——业务写法不对（比如全量 setData），换框架救不了。

### 实验二：两框架条件编译语法对比（`wx.request` vs `fetch`）

同一需求——「小程序用 `wx.request`，H5 用 `fetch`」——分别用 Taro 和 uni-app 实现一遍，对比三点：

- 语法形式：`process.env.TARO_ENV === 'weapp'` vs `// #ifdef MP-WEIXIN`
- 分流时机：常量替换摇树 vs 预处理删除行
- 产物验证：构建后到产物目录里搜另一平台代码是不是真没了（Taro 看 `dist/weapp`、`dist/h5`，uni-app 看 `unpackage/dist`）

再补一个小实验：在 uni-app 里故意把 `#ifdef MP-WEIXIN` 拼成 `#ifdef MP-WEIXI`，观察 `#ifdef` 块内代码全部消失、而 `#ifndef` 块反而全被编译进去——用实际结果记住「平台名拼错」这个坑。

### 实验三：落地选型决策清单，产出一页结论

用五个维度加评分表给「处方助手」打一次分，把权重、分数、结论写成一页纸：

- 结论：倾向 Taro（团队 React / Next.js 为主）
- 理由：技术栈零学习成本、共享类型可复用、条件编译构建期分流
- 例外条件：明年 App 端落地且需要大量原生插件时重新评估
- 复盘节点：App 端排期启动前

---

## 💡 一张图总结（面试速记）

| 知识点 | 一句话结论 | 高频问法 |
|--------|-----------|---------|
| 跨端成本账 | 一套源码多端产物，合并重复的 90%，差异框架兜底 | 为什么用跨端 |
| 编译时转换 | 构建阶段译成目标平台代码，运行时无框架层 | 编译时是什么 |
| 运行时转换 | 运行时把响应式更新转 setData，灵活但多一层开销 | 运行时是什么 |
| Taro 3 演进 | 1/2 重编译时，3.x 转向重运行时（模拟 DOM + 渲染器） | Taro 还是编译时吗 |
| 架构差异影响 | 编译时体积小贴近原生；运行时灵活但低端机差距放大 | 性能差在哪 |
| Taro 条件编译 | `process.env.TARO_ENV` 常量 + 平台文件后缀 | 怎么处理平台差异 |
| uni-app `#ifdef` | `//`、`/* */`、`<!-- -->` 按文件类型，防拼写与语法错 | 条件编译怎么用 |
| 条件编译定位 | 逃生舱不是主路径，能统一抽象就统一 | 为什么要条件编译 |
| 选型五维度 | 技术栈 / 平台差异 / 性能 / 生态 / 是否出 App | 怎么选型 |
| React 团队选 Taro | 语法与资产可复用、Review 成本低、构建期分流 | 为什么选 Taro |

十个知识点，十个高频问法。真正拉开差距的，是把它们串回一条主线——**跨端框架的分水岭是「转换发生在编译时还是运行时」，条件编译是平台差异的兜底出口，选型则是团队技术栈、性能与生态的加权平衡**。

---

## 留个问题

如果要把「处方助手」从 Taro 渐进迁移到 uni-app（或者反向），你会怎么设计一个不推倒重来的迁移方案？需要考虑哪些风险点？

- 路由与页面栈怎么适配（Taro 的 `/pages/xxx/index` 与 uni-app 的 `pages.json` 配置）
- 组件库与样式单位怎么摆平（Taro 的 px 自动换算 vs uni-app 直接用 rpx）
- 条件编译代码要先做一次全量盘点，否则迁移时容易漏
- 双端并行期怎么验证一致性（灰度、自动化截图或真机回归）

评论区聊聊你的方案。

---

## 参考资料

- Taro 官方文档《编译原理》（搜索关键词：Taro 编译原理）
- Taro 官方博客《小程序跨框架开发的探索与实践》（搜索关键词：Taro 小程序跨框架开发的探索与实践）
- uni-app 官方文档《条件编译》（搜索关键词：uni-app 条件编译）
- uni-app 官方文档《性能优化专题》（搜索关键词：uni-app 性能优化）
- 跨系列指引：React Fiber / Vue 响应式原理见《React 深度》《Vue 深度》系列；Node.js 后端见《09 Node.js 全栈》系列；小程序双线程模型见本系列第 1、3 篇

## 图片来源

- 图一：uni-app 样式条件编译正确写法，取自 uni-app 官方文档《条件编译》页面原图（https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-2.png ）
- 图二：uni-app 样式条件编译错误写法，取自 uni-app 官方文档《条件编译》页面原图（https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-3.png ）
- 图三：uni-app 单平台条件编译示例，取自 uni-app 官方文档《条件编译》页面原图（https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-7.png ）
- 图四：uni-app 多平台条件编译示例（`||`），取自 uni-app 官方文档《条件编译》页面原图（https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-5.png ）
- 图五：uni-app 排除平台条件编译示例（`#ifndef`），取自 uni-app 官方文档《条件编译》页面原图（https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-6.png ）
- 图六：uni-app pages.json 条件编译示例，取自 uni-app 官方文档《条件编译》页面原图（https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/platform-4.png ）

---

> 🔖 这是「泛客户端：微信小程序系列」的第 11 篇。上一篇：《小程序工程化与发布流程：miniprogram-ci 自动化上传、分包体积治理与审核策略》；下一篇预告：《小程序云开发：云函数 / 云数据库 / 云调用与自建后端对比》
