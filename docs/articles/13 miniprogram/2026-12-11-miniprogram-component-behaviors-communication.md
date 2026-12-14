# 组件化开发：Component 构造器 / behaviors 混入 / 组件通信全解（面试收藏级）

> **副标题**：behaviors 长得像 mixin，但小程序组件树的通信方式和 Vue/React 完全是另一套逻辑

> 面试官问：「小程序的 behaviors 跟 Vue 的 mixin 有什么区别？」你答：「都是用 mixin 抽公共逻辑，差不多。」面试官不置可否，追问一句：「那我在两个 behavior 里都写了 `attached`，组件的 `attached` 也写了，三个哪个先执行？如果同一个 behavior 在 `behaviors` 数组里被引用了两次呢？」你停了半秒，说「应该是……组件里的先执行？」——面试官把笔放下，这题结束了。

这就是这一篇要解决的问题：**behaviors 确实长得像 mixin，但它的合并顺序不是「靠感觉」的，而是官方文档里写死的明文规则**。答「差不多」是印象流，答出「properties/methods 是覆盖式、lifetimes 是组合式、Definition 形式不重复执行」才是工程能力。

同样的问题还出现在通信上。在 Vue 里父子通信靠 props + emit，React 靠 props + 回调，这套心智模型已经刻进手指了；可到了小程序，组件不是函数、是构造器声明的对象，父子之间还隔着一层 Shadow 树，事件不会自动冒泡出组件边界。**这套通信模型是另一套逻辑，不能靠迁移过来。**

---

## 🎯 这篇文章解决什么问题

上一篇把 `setData` 的性能陷阱讲完了，你的药品列表页终于不卡了。但紧接着你会发现，列表里那个 `wx:for` 循环中的药品卡片，WXML 复制粘贴了三遍——搜索结果页一遍、收藏页一遍、购物车页一遍，操作按钮还各不相同。改一个字段名，三个文件一起改。

这就是组件化要处理的三个具体问题，也是本文的三条主线：

- **重复的 UI 结构怎么抽出来**：卡片本身抽成自定义组件，但三个页面的操作区不一样——这靠 `slot` 内容分发解决，不是靠传一堆 `showXxx` 布尔开关。
- **重复的行为逻辑怎么抽出来**：处方审核卡片和用药提醒卡片都要倒计时，复制粘贴一份定时器代码进去，改一次要改两处——这靠 `behaviors` 解决。
- **抽出来之后怎么通信**：父传子、子传父、祖先后代、跨层级——小程序的每一种通信方式都有明确的适用边界，选错了不会报错，只会越写越乱。

读完后你应该能答：Component 六个核心字段的分工、behaviors 的完整合并规则、behaviors 与 Vue mixin / React HOC 的本质差异、小程序的五种通信方式及其边界、slot 与 Shadow 树的关系。既讲原理，也讲面试怎么答。

---

## 🏥 贯穿全篇的案例：处方助手小程序

本文所有代码示例都来自同一个虚拟项目——「处方助手」医疗小程序（在线问诊 → 电子处方 → 购药支付）。页面路径与数据模型与前几篇完全一致：

- **核心页面路径**统一为 `/pages/xxx/index`：`/pages/result/index`（搜索结果页）、`/pages/prescription/index`（处方详情）、`/pages/payment/index`（支付页）。
- **核心数据模型**统一为 `Prescription`（处方）、`DrugItem`（药品）、`Order`（订单），字段与上一篇逐字相同：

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
```

```typescript
// types/domain.ts —— 处方与订单，同上文件
export interface Prescription {
  id: string;
  patientName: string;    // 患者姓名
  diagnosis: string;      // 诊断
  drugList: DrugItem[];   // 用药明细
  status: 'pending' | 'approved' | 'rejected'; // 审核状态
  createdAt: number;      // 开方时间戳
}

export interface Order {
  id: string;
  prescriptionId: string; // 关联处方 ID
  buyer: { name: string; phone: string };
  amount: number;         // 应付金额（单位：分）
  status: 'unpaid' | 'paid' | 'shipped'; // 订单状态
}
```

上一篇的性能优化做完之后，列表页的 `wx:for` 里现在是这么写的：

```xml
<!-- pages/result/index.wxml —— 优化前：卡片结构在三个页面各复制一份 -->
<view class="drug-list">
  <view class="drug-card" wx:for="{{ drugList }}" wx:key="id">
    <text class="name">{{ item.name }}</text>
    <text class="price">¥{{ item.price / 100 }}</text>
    <text class="spec">{{ item.spec }}</text>
    <button size="mini" bindtap="onAddCart" data-id="{{ item.id }}">加入购物车</button>
  </view>
</view>
```

本篇要做的第一件事，就是把这段 `drug-card` 抽到 `components/drug-card/` 里，把操作区交给使用方注入：

```text
components/
├── drug-card/          ← 药品卡片：三页复用，操作区用 slot 注入
├── prescription-review/ ← 处方审核卡片：混入 countdownBehavior
├── medication-reminder/ ← 用药提醒卡片：混入同一个 countdownBehavior
└── rx-form/ + rx-form-item/ ← 表单容器与表单项：用 relations 建立父子关系
```

> 示例约定：本文所有 WXML/TS 只存在于文章示例中，仓库不落真实的小程序工程（不建 `project.config.json`、不建可运行的 wxml/wxss 目录）。每个代码块都「类型正确、可复制」，方法体有实现、变量有来源；但不要求跨文件真实编译通过。

---

## 🧩 Component 构造器：六个字段的分工

小程序的自定义组件不是函数，也不是类，而是**一个用 `Component()` 声明的对象**。这个对象里能写什么、每个字段在什么时候起作用，是组件化的地基。

一句话概括：`Component()` 把「外部传入的」「内部自管的」「对外暴露的」「监听变化的」「跟着生命周期走的」这五类东西分门别类地收进固定字段里。分不清这几类，写出来的组件一定会乱。

### properties：外部传入，父组件驱动

`properties` 是父组件通过 WXML 属性传下来的值，语义上对应 React 的 props。它比 props 多出来的东西是**类型声明**——每个属性要写 `type`，还能写 `value`（默认值）和 `observer`（变化回调）：

```typescript
// components/drug-card/index.ts —— properties：外部传入 + 类型约束 + 变化回调
import type { DrugItem } from '../../types/domain';

Component({
  properties: {
    drug: { type: Object, value: null },
    showStock: { type: Boolean, value: true },
    remainSeconds: {
      type: Number,
      value: 0,
      observer(next: number) {
        // 单个属性变化：倒计时归零时向父组件回报
        if (next === 0) this.triggerEvent('timeup');
      },
    },
  },
});
```

`properties` 和 `data` 最容易混。记住一条界线就够了：

- **`properties` 是父组件驱动的**：它的值由外部 WXML 传参决定，组件内部只能读、不该主动改写（改了也会被下一次传参覆盖）。
- **`data` 是组件自驱动的**：它的值归组件自己管，只有调 `setData` 才会更新。

两者在运行时是**合并到同一个 `this.data` 里的**——你在 `this.data.drug` 和 `this.properties.drug` 都能读到；但语义上不要混，混了就会出现「我明明在组件里改了，父组件一传又变回去了」的困惑。

### data：内部状态

`data` 是组件的私有状态，写法与 `Page` 的 `data` 完全一样，更新必须走 `setData`。上一篇讲透的那套性能规则（按路径更新、合并批量、高频节流）在这里原样适用——**组件里的 `setData` 和页面里的 `setData` 走的是同一条跨线程链路**，不会因为「在组件里」就便宜。

### methods：方法集合，也是对外接口

`methods` 里的函数有两个用途：一是绑定 WXML 事件（`bindtap="onToggle"`），二是**作为对外接口被父组件调用**——父组件通过 `selectComponent` 拿到组件实例后，能直接调到这里的方法。这一点后面在通信章节会展开。

### observers：监听 data 与 properties 的变化

`observers` 对应 Vue 的 `watch`，但它有两个容易忽略的细节：

- 它监听的是 `data` 和 `properties` **合在一起**的效果——属性变化也会触发。
- 支持**同时监听多个字段**，也支持**路径监听**（`drug.stock`），字段名之间用逗号分隔。

```typescript
// components/drug-card/index.ts —— observers：同时监听属性与内部状态
Component({
  data: { remainSeconds: 0 },
  observers: {
    'drug.stock, remainSeconds': function (stock: number, remain: number) {
      const hint = stock === 0 ? '已售罄' : `剩余 ${remain} 秒`;
      this.setData({ hint });
    },
  },
});
```

和 Vue `watch` 的差别在时机上：**`observers` 的回调是在 `setData` 之后同步触发的**。如果观察者里的逻辑又调了 `setData`，会再触发一轮，写的时候要留意别形成回路。

### lifetimes：组件自己的生命周期

组件的生命周期挂在 `lifetimes` 里，一共六个：

| 回调 | 触发时机 | 这一阶段能做什么 |
|------|---------|-----------------|
| `created` | 组件实例刚被创建 | 只能做纯计算，**不能 setData** |
| `attached` | 实例进入节点树 | 通常在这里启初始化、拉数据 |
| `ready` | 视图层布局完成 | 可以测尺寸、拿节点 |
| `moved` | 实例被移到节点树另一位置 | 补做位置相关的逻辑 |
| `detached` | 实例从节点树移除 | **必须在这里清定时器、解绑事件** |
| `error` | 组件方法抛错时 | 兜底上报 |

这里有个从 Page 迁过来的人最容易踩的坑：**组件没有 `onLoad`**。`onLoad` 是页面独有的（它对应「路由进入这个页面」），组件是被谁、在什么时候插入节点树的都不确定，所以组件的「进入」语义用 `attached`，而不是 `onLoad`。这也解释了 `created` 里为什么不能 `setData`——此时实例还没挂到节点树上，渲染层根本没有它的位置。

### pageLifetimes：感知所在页面的显隐

`pageLifetimes` 是组件独有的能力：**组件可以监听它所在页面的生命周期**。三个回调 `show`、`hide`、`resize`。

```typescript
// components/medication-reminder/index.ts —— 页面切后台就暂停倒计时
Component({
  behaviors: [countdownBehavior],
  pageLifetimes: {
    show() { this.resumeCountdown(); },
    hide() { this.pauseCountdown(); },
    resize(size: { windowWidth: number }) {
      this.setData({ compact: size.windowWidth < 375 });
    },
  },
});
```

这个字段在倒计时、轮播、地图这类「页面不可见时应该停下来」的组件上几乎是必用的。没有它，用户切到后台，你的定时器还在每秒跑一次 `setData`——白烧电，还可能在回到前台时堆出一串过期更新。

### 六个字段一表收口

| 字段 | 职责 | 对应 Vue / React | 关键约束 |
|------|------|-----------------|---------|
| `properties` | 外部传入 | Vue props / React props | 有 type，父组件驱动 |
| `data` | 内部状态 | Vue data / React useState | 必须 setData 才更新 |
| `methods` | 方法 | Vue methods | 也是 selectComponent 的调用入口 |
| `observers` | 监听变化 | Vue watch | setData 后同步触发 |
| `lifetimes` | 组件生命周期 | Vue mounted 等 / React effect | 无 onLoad |
| `pageLifetimes` | 页面显隐 | 无直接对应 | show / hide / resize |

> 说明：官方《自定义组件》相关章节没有示意图，此处用表格呈现字段职责。

> 💬 **面试官**：`properties` 和 `data` 有什么区别？为什么不能都写成 data？
>
> ✅ **标准答案**：`properties` 是父组件通过 WXML 传参驱动的外部数据，有类型声明和默认值，组件内部只读；`data` 是组件自己维护的内部状态，只能通过 `setData` 更新。运行时两者都合并进 `this.data`，但来源和更新方向不同：一个从外向内，一个由内自管。
> 🎁 **加分答案**：补一句「**为什么这个区分重要**」——「如果我需要组件行为随外部输入变化，就必须放 `properties`，因为只有属性变化会触发 `observers` 和父组件的 diff；如果只是想规避传参、把外部值先塞进 `data`，那么父组件下次传参时它不会被同步覆盖，组件会拿到过期值。这两类数据在合并规则里也是分开处理的，混用会让合并顺序变得不可预期」。

---

## 🧬 behaviors：合并规则与工程价值

### 先看痛点：倒计时逻辑为什么要抽

处方审核卡片（`/pages/prescription/index`）上有个「审核剩余时间」，用药提醒卡片（`/pages/result/index`）上有个「下次服药倒计时」。两处逻辑一模一样：存一个 `remainSeconds`、每秒减一、到零停表、组件销毁时清理定时器。

最直接的写法是复制一份进去。问题是这份逻辑有四个关注点（状态、启动、递减、清理），复制两份等于八处代码要同步维护。behaviors 就是解决这个的：

```typescript
// behaviors/countdown.ts —— 倒计时能力：处方审核卡片、用药提醒卡片共用
const timers = new WeakMap<object, number>(); // 每个组件实例一份计时器

export const countdownBehavior = Behavior({
  data: { remainSeconds: 0 },
  methods: {
    startCountdown(seconds: number) {
      clearInterval(timers.get(this));
      this.setData({ remainSeconds: seconds });
      timers.set(this, setInterval(() => this.tick(), 1000));
    },
    tick() {
      const next = this.data.remainSeconds - 1;
      if (next <= 0) clearInterval(timers.get(this));
      this.setData({ remainSeconds: Math.max(next, 0) });
    },
  },
  lifetimes: {
    detached() {
      clearInterval(timers.get(this));
      timers.delete(this);
    },
  },
});
```

这份代码相比原始版本补了三处，都是为了「不被混入方式坑到」：

- **用 `WeakMap` 存计时器，而不是挂在 `this` 上**。挂在 `this._timer` 上虽然能跑，但实例类型里没有这个字段，TypeScript 严格模式下要写 `any`；`WeakMap` 以实例为 key，天然做到「一个实例一份」，也不会阻止实例被回收。
- **`detached` 里清表**。不清理的话，组件被移除后定时器还在跑，每秒对着一个已销毁的实例 `setData`——这是小程序里内存泄漏和「莫名其妙闪一下」的经典来源。
- **启动前先 `clearInterval`**。重复调用 `startCountdown` 时不会叠出两个定时器，这就是「互不干扰」在代码层面的具体实现。

### Behavior 构造器：写法与限制

`Behavior()` 的用法和 `Component()` 非常相似，同样能写 `properties`、`data`、`methods`、`lifetimes`、`pageLifetimes`、`observers`。官方对它的定位说得很直白：**引用 behaviors 之后，相当于把 behaviors 里的属性、数据字段、方法、生命周期函数全部合并到组件中。**

有两条使用限制必须记住：

- **`options` / `.options()` 对 `Behavior()` 无效**。你在 behavior 里写 `options: { multipleSlots: true }` 不会生效，这类组件级选项只能在 `Component()` 里声明。
- **`Behavior()` 的返回值必须存进变量或 `export` 出去**。它返回的不是组件实例，而是一个「可被混入的定义对象」，随手调用不接收等于白写。

写法有两种：

```typescript
// behaviors/countdown.ts —— Definition 形式（工程里推荐这种）
export const countdownBehavior = Behavior({
  data: { remainSeconds: 0 },
});

// components/prescription-review/index.ts —— Chaining 链式写法
Component()
  .behavior(countdownBehavior)
  .data(() => ({ ready: false }))
  .register();
```

两种写法功能上等价，但**在合并语义上不等价**——这一点是官方文档里的隐藏考点，下面合并规则的最后一条会讲。

### 合并规则：哪些是覆盖，哪些是组合

这是全篇最硬的一节，也是最容易在面试里翻车的地方。官方把合并行为分成两类：**覆盖式**和**组合式**。

**覆盖式：同名字段只留一个**

适用于 `properties`、`methods`，以及非对象类型的 `data` 字段。优先级顺序是：

- 组件自身有的，**组件覆盖 behaviors**；
- 组件自身没有的，**`behaviors` 数组里靠后的覆盖靠前的**；
- 出现嵌套引用（behavior 里又引了 behavior），**引用者覆盖被引用者**。

所以 `behaviors: [a, b]` 且 a、b 都有 `onTap` 方法时，生效的是 `b.onTap`。想覆盖 b，就在组件自己的 `methods` 里再写一个 `onTap`。

**data 的特例：同为对象才合并**

`data` 的同名字段有个例外——**如果两边都是对象类型，就做对象合并**，而不是整体覆盖；其余情况（数字、字符串、数组等）仍然按覆盖式走。

这条规则的价值在于：behavior 里放了 `data: { form: { name: '' } }`，组件里也写了 `data: { form: { phone: '' } }`，最终拿到的是 `{ name: '', phone: '' }`，不会丢掉任何一边。

**组合式：全都保留，按顺序执行**

适用于 `observers`、`lifetimes`、`pageLifetimes`、`externalClasses`。这类字段不会「互相覆盖」，而是**全部保留并按顺序依次执行**：

- 先按 `behaviors` 数组的顺序执行各 behavior 里的回调；
- **最后执行组件自身的回调**；
- 嵌套引用时，**被引用的 behavior 优先于引用它的 behavior 执行**。

这就回答了文章开头那个问题：`behaviors: [a, b]`，a、b、组件自身都有 `attached`，执行顺序是 `a → b → 组件`。组件自己的永远最后，因为它是最「具体」的一层。

**同一个 Behavior 被引用多次**

- **Definition 形式**（`behaviors: [x, x]`）：**不会重复执行**，框架会去重。
- **Chaining 形式**（`.behavior(x).behavior(x)`）：**会重复执行**。

这就是上一节说「两种写法在合并语义上不等价」的原因。链式写法看起来更「函数式」，但在这条规则上会出意外，所以工程里优先用 Definition 形式。

一表收口：

| 字段类别 | 合并方式 | 执行顺序 | 易错点 |
|---------|---------|---------|--------|
| properties / methods | 覆盖式 | 组件 > 靠后 behavior > 靠前 | 数组顺序即优先级 |
| data 同名字段 | 同为对象则合并 | — | 非对象仍为覆盖 |
| observers / lifetimes / pageLifetimes | 组合式 | behaviors 顺序 → 组件 | 嵌套时被引者优先 |
| 重复引用同一 behavior | — | Definition 去重 / Chaining 重复 | 链式写法会执行两次 |

> 说明：官方《behaviors》章节没有示意图，此处用表格呈现合并规则。

### 内置 behaviors：直接能用的五个

除了自己写，框架还内置了几个 behavior，前缀统一是 `wx://`：

| 内置 behavior | 作用 | 版本 |
|--------------|------|------|
| `wx://form-field` | 让组件能被 `form` 识别，补上 `name` / `value` | 基础库内置 |
| `wx://form-field-group` | 让组件内部的表单元素纳入外层 form | 2.10.2 |
| `wx://form-field-button` | 让组件内的按钮触发表单提交 | 2.10.3 |
| `wx://component-export` | 自定义 `selectComponent` 返回的对象 | 2.2.3 |
| `wx://translate` | 为组件接入国际化能力 | 3.17.3 |

第一个最常用。你写了一个自定义的「药品数量选择器」组件，它内部是 `input` 和加减按钮，但放进 `form` 里提交时，`form` 收集不到它的值——因为它不是原生表单控件。加上 `behaviors: ['wx://form-field']` 并声明 `name` 属性后，它就变成了一个「表单字段」，能被 `form` 正常收集。

`wx://component-export` 和 `selectComponent` 是一对，后面讲通信时会用到。

> 💬 **面试官**：多个 behaviors 混入同一个组件时，同名字段和方法的合并规则是什么？
>
> ✅ **标准答案**：分两类。`properties` 和 `methods` 是覆盖式——组件自身有的覆盖 behaviors 的，组件没有的按 `behaviors` 数组顺序靠后覆盖靠前；`data` 的同名字段如果两边都是对象则合并，否则也走覆盖。`observers`、`lifetimes`、`pageLifetimes`、`externalClasses` 是组合式——全部保留，按 behaviors 数组顺序执行，最后执行组件自身的。
> 🎁 **加分答案**：补两个细节——「嵌套引用 behaviors 时，**引用者覆盖被引用者**，但生命周期是**被引用者先执行**；同一个 behavior 被引用两次，**Definition 形式会去重不重复执行，Chaining 形式会重复执行**。所以工程里优先用 Definition 形式，链式写法在这条规则上会出意外」。

---

## ⚖️ behaviors vs Vue mixin vs React HOC

三者的共同目标都是「横向复用逻辑」——把不属于某一个组件的通用能力抽出来，让多个组件共享。但实现方式完全不同，这决定了它们的成本差异。

| 维度 | behaviors | Vue mixin | React HOC |
|------|-----------|-----------|-----------|
| 复用单元 | 定义对象，合并进组件 | 选项对象，合并进组件 | 函数，包装出新高阶组件 |
| 合并方式 | 框架保证的覆盖/组合规则 | 选项合并，规则按选项类型定 | 运行时包装，无合并概念 |
| 冲突排查 | 合并结果可预期 | 同名钩子叠加，来源难追 | props 被层层透传，来源难追 |
| 当前推荐 | 框架内置，官方主推 | Vue 3 已推荐 Composition API 替代 | 仍可用，但 Hooks 更主流 |

**behaviors 是框架内置的组合机制。** 它最大的优势不在于「能复用」，而在于「合并规则由框架写死且可预期」——前面那一整节合并规则，就是它的护城河。你知道 `attached` 一定按顺序跑、知道 `methods` 谁覆盖谁，出问题时有据可查。

**Vue mixin 是选项合并。** 它的合并规则分散在各选项类型上（数据递归合并、钩子合成数组、方法是覆盖），心智负担已经不小；更关键的是被官方明确降级——Vue 3 推荐用 Composition API 替代。原因很直接：mixin 的依赖关系是隐式的，组件 `this` 上多了哪些字段完全看不出从哪来，重名时静默覆盖，排查一个莫名其妙的 `this.foo` 要翻遍所有 mixin。

**React HOC 是包装组件返回新组件。** 它根本不是合并，是在外层套一层——结构上多一层嵌套（DevTools 里能看到 `withRouter(withAuth(Component))` 这种链条），代价是 props 命名为避免冲突要加前缀、ref 需要转发、静态属性需要手动提升。

三者的差异一句话总结：**behaviors 和 Vue mixin 都是「把东西合并进同一个实例」，差别在合并规则是否明确；HOC 是「在外面套一层」，代价是嵌套深度。** 排查命名冲突的难度也顺着这个顺序递增——behaviors 有明文规则、mixin 有隐式覆盖、HOC 的冲突藏在 props 链里。

> 💬 **面试官**：behaviors 和 Vue mixin、React HOC 分别有什么相似和不同？
>
> ✅ **标准答案**：相似之处是三者都在解决「多组件横向复用逻辑」。不同的是实现机制：behaviors 是框架内置的定义对象合并，合并规则（覆盖式 / 组合式）由框架明文保证；Vue mixin 也是选项合并，但依赖隐式、重名静默覆盖，Vue 3 已推荐用 Composition API 替代；React HOC 不是合并而是包装，返回一个新组件，结构上多一层嵌套，props 透传和 ref 转发是主要成本。
> 🎁 **加分答案**：补一句「**为什么三条路会走向不同结局**」——「合并式方案的核心矛盾是『同名冲突谁赢』，框架必须给出确定规则才能用；behaviors 选择把规则写进文档，mixin 的规则散落在各选项上越用越乱，所以 Vue 干脆换成了显式组合的 Composition API；HOC 则绕开了合并问题，代价是把复杂度转移到了嵌套和 props 链上。这说明『横向复用』这件事，问题不在怎么抽，而在怎么让合并结果可预期」。

---

## 📡 组件通信全览：四个方向

小程序的组件通信不能靠「props 一层层传」硬撑，因为组件树可能很深（表单容器 → 分组 → 表单项 → 内部控件），穿四层 props 是不可维护的。先看全景：

| 方向 | 方式 | 典型场景 |
|------|------|---------|
| 父 → 子 | `properties` | 下发数据、配置项 |
| 子 → 父 | `triggerEvent` | 用户操作上报、状态变化通知 |
| 父 → 子（主动） | `selectComponent` | 父组件主动触发子组件的刷新 |
| 祖先 ↔ 后代 | `relations` | tabs/tab、form/form-item 这类强关联组件族 |
| 任意层级 | 事件总线 / Store | 深层表单项通知最外层容器 |

### properties：父 → 子

已经在 Component 章节讲过，是默认的向下传数据方式。注意它只管「传」，不管「回」——子组件改了属性不会自动同步回父组件。

### triggerEvent：子 → 父

子组件通过 `this.triggerEvent(事件名, 数据)` 派发自定义事件，父组件用 `bind:事件名` 监听：

```typescript
// components/prescription-review/index.ts —— 子组件派发事件
Component({
  behaviors: [countdownBehavior],
  properties: { prescriptionId: String },
  methods: {
    onConfirm() {
      // 子组件通过 triggerEvent 向父组件派发自定义事件
      this.triggerEvent('confirm', { id: this.properties.prescriptionId });
    },
  },
});
```

```xml
<!-- pages/prescription/index.wxml —— 父组件监听子组件事件 -->
<drug-card bind:confirm="handleConfirm" id="card1" />
```

`triggerEvent` 的第三个参数是配置项，其中最常调的是两个：

- **`bubbles`**：事件是否冒泡，默认 `false`。设为 `true` 时，事件会沿节点树向上冒泡，祖先组件也能监听到。
- **`composed`**：事件能否**穿越组件边界**，默认 `false`。这条和 Shadow 树直接相关，下一节讲 slot 时会串起来。

### selectComponent：父 → 子，主动调用

父组件通过 `this.selectComponent(选择器)` 拿到子组件实例，然后直接调它的 `methods`。这就是小程序版的 `ref`：

```typescript
// pages/prescription/index.ts —— selectComponent：父组件主动调用子组件方法
Page({
  handleConfirm(e: WechatMiniprogram.CustomEvent<{ id: string }>) {
    wx.navigateTo({ url: `/pages/payment/index?id=${e.detail.id}` });
  },
  refreshCard() {
    const card = this.selectComponent('#card1');
    card?.startCountdown(600); // 直接调 methods 里的方法
  },
});
```

它和 `triggerEvent` 是**两个相反方向**，适用场景也不同：

- `triggerEvent` 是**子组件说了算**——用户点了按钮、倒计时走完了，子组件通知父组件「有事情发生了」，父组件决定怎么处理。父组件不能预知什么时候会触发。
- `selectComponent` 是**父组件说了算**——父组件在某个确定的时机（比如页面重新获得焦点、下拉刷新完成）主动让子组件做一件事。它需要父组件先知道子组件在不在，所以要判空。

`selectComponent` 有一个必须提醒的边界：**它会破坏封装**。父组件直接调子组件的方法，等于父子之间多了一条隐式契约——子组件改个方法名，父组件就崩了，而且 TypeScript 检查不到（`selectComponent` 返回的实例类型是宽松的）。它适合「命令式操作」（重置、聚焦、刷新），不适合当常规数据传递通道。

如果确实要用它，`wx://component-export` 能让返回值变得可控——给组件加上这个内置 behavior 并实现 `export()`，`selectComponent` 拿到的就不是整个实例，而是你显式导出的对象，封装边界就守住了。

### relations：声明式的祖先后代关系

前三种都是「点对点」的，`relations` 解决的是**组件族**的问题：`van-tabs` 和 `van-tab` 这种，父组件需要知道自己下面有几个子项、子组件需要知道自己在第几个。

官方给的例子是 `custom-ul` 和 `custom-li`：

```xml
<!-- 官方 relations 示例：ul 与 li 的组件族 -->
<custom-ul>
  <custom-li>item 1</custom-li>
  <custom-li>item 2</custom-li>
</custom-ul>
```

父组件侧声明 `type: 'child'`：

```typescript
// components/custom-ul/index.ts —— 父侧：声明 child 关系
Component({
  relations: {
    './custom-li': {
      type: 'child',
      linked(target) {
        const nodes = this.getRelationNodes('./custom-li'); // 按节点树顺序
        target.setData({ index: nodes.length - 1 });
      },
      linkChanged() {},
      unlinked() {},
    },
  },
});
```

子组件侧必须**反向登记** `type: 'parent'`：

```typescript
// components/custom-li/index.ts —— 子侧：必须反向登记 parent
Component({
  relations: {
    './custom-ul': { type: 'parent' },
  },
  methods: {
    notifySelect() {
      const [parent] = this.getRelationNodes('./custom-ul');
      parent?.onItemSelect(this.properties.index);
    },
  },
});
```

这里有三个官方明确写了的坑：

- **两个组件都需要把对方加入 relations，否则不生效**。只写父侧，关系建立不起来——这是最常见的错误。
- **`getRelationNodes()` 返回的数组是按节点树顺序排列的**。所以「第几个子项」直接取下标即可，不用自己排序。
- **`linked` / `linkChanged` / `unlinked` 的触发时机，是在目标节点的 `attached` / `moved` / `detached` 之后**。这意味着在父组件的 `attached` 里调 `getRelationNodes` 时，子节点可能还没全部挂载完——数量不对是正常现象，要等 `linked` 回调里的时机。

这套机制的价值在于「不用手动注册」：子组件自己出现在节点树里，关系就自动建立；被移除，关系自动断开。`van-tabs` / `van-tab`、`form` / `form-item` 这类组件族都靠它。

### 跨层级：事件总线与 Store

表单那个场景最典型：`/pages/prescription/index` 的表单结构是「表单容器 → 分组 → 表单项 → 内部输入控件」，深四层。某一层校验失败，要通知最外层容器「有错误，禁用提交按钮」。用 `triggerEvent` 逐层冒泡要写四个中间组件，用 `relations` 只适合直接父子。

这时候就是全局事件总线或 Store 的位置：

```typescript
// utils/store.ts —— 极简全局事件总线：跨层级组件通信的兜底方案
type Payload = Record<string, unknown>;
type Handler = (payload: Payload) => void;
const bus = new Map<string, Set<Handler>>();

export function on(key: string, fn: Handler): void {
  const set = bus.get(key) ?? new Set<Handler>();
  set.add(fn);
  bus.set(key, set);
}
export function off(key: string, fn: Handler): void {
  bus.get(key)?.delete(fn);
}
export function emit(key: string, payload: Payload): void {
  bus.get(key)?.forEach((fn) => fn(payload));
}
```

使用规则很简单：表单项 `attached` 时 `on('form:invalid', ...)`，`detached` 时 `off`，最外层容器只负责订阅和汇总。**`off` 必须和 `on` 成对出现**，否则组件销毁后回调还挂在 Map 上，一 `emit` 就对着死实例跑。

如果状态需要多组件共享读取（不只是通知），就用 Store 模式：把状态挂在 `getApp().globalData` 或一个独立模块里，组件订阅后各自 `setData`。到这里其实已经超出了「组件通信」的范畴，属于状态管理——它的代价是「谁改了状态」变得不透明，所以要克制使用，能靠 `properties` + `triggerEvent` 解决的就别上总线。

> 💬 **面试官**：小程序组件通信有哪几种方式？分别适合什么场景？
>
> ✅ **标准答案**：五种。`properties` 父传子，用于数据下发；`triggerEvent` 子传父，用于用户操作和状态变化的向上通知；`selectComponent` 父组件通过选择器拿实例主动调方法，类似 Vue 的 ref，适合命令式操作；`relations` 声明祖先后代关系，适合 tabs/tab、form/form-item 这类强关联组件族；跨层级用全局事件总线或 Store。
> 🎁 **加分答案**：补两条边界——「`selectComponent` 会破坏封装，它返回的实例类型宽松、守不住类型，只适合重置/聚焦/刷新这类命令式调用，不适合当数据通道；`relations` 必须**两个组件互相登记**才生效，只写一侧关系建立不起来，而且 `getRelationNodes()` 返回的是按节点树顺序排列的数组，父组件 `attached` 时子节点可能还没挂全，数量要等 `linked` 回调才准」。

---

## 🎨 slot：Shadow 树与内容分发

回到开头的第一个痛点：药品卡片在搜索结果页、收藏页、购物车页三处复用，但操作区三个样。如果用 `properties` 传一堆 `showAddCart`、`showFavor`、`showPay` 布尔开关，组件会迅速变成一个「什么都能干、什么都不敢删」的庞然大物。

正解是 `slot`——组件只负责「卡片长什么样」，操作区留一个洞，由使用方往里塞。

```xml
<!-- components/drug-card/index.wxml —— 默认插槽 + 具名插槽 -->
<view class="drug-card">
  <slot />                          <!-- 默认插槽：额外信息 -->
  <view class="drug-card__actions">
    <slot name="actions" />         <!-- 具名插槽：操作区 -->
  </view>
</view>
```

```xml
<!-- pages/result/index.wxml —— 搜索结果页：注入「加入购物车」 -->
<drug-card drug="{{ item }}">
  <view slot="actions">
    <button size="mini" bindtap="onAddCart">加入购物车</button>
  </view>
</drug-card>
```

要理解 slot 为什么能这样工作，得先理解小程序组件的**两棵树**。

### Shadow 树与 Composed 树

一个自定义组件的 WXML，默认是「与外界隔离」的。假设 `comp` 组件的 WXML 是 `<view class="inner"></view>` 加一个 `<slot></slot>`，那么：

- **Shadow 树**：组件自己的 WXML 构成的那棵树。它的根节点叫 `shadow-root`，而组件在父级节点树里对应的那个节点叫 `host`。
- **组合过程**分三步：先把组件的 Shadow 树放到 `host` 节点的位置；再把 `host` 标签内部的子内容投影到 `slot` 节点的位置；最后移除所有 `shadow-root` 和 `slot` 节点。
- **Composed 树**：组合完成后的最终树，也就是真正渲染到屏幕上的结构。

![小程序组件的 Shadow 树与 Composed 树组合过程示意图：组件的 shadow-root 先在 host 节点位置展开，host 标签内的子内容再投影到 slot 节点，最后移除 shadow-root 与 slot 节点形成 Composed 树](https://res8.wxqcloud.qq.com.cn/wxdoc/87a7ef5c-84e0-4294-af7e-caba71cbc2c9.png)

▲ 图：Shadow 树先在 host 节点位置展开，slot 内容再投影到 slot 节点，最后移除中间节点形成 Composed 树。

看这张图关键是抓住「投影」两个字：**放进去的内容仍然是父组件的节点，只是在渲染时被摆到了子组件内部的位置**。所以你在 `slot` 里写的 `bindtap`，事件处理函数是在父组件（页面）里找的，不是子组件——这是很多人第一次用 slot 时最迷惑的地方。

开发者工具的 WXML 面板可以在两种树之间切换，调试 slot 投影问题时很有用。

### 两条隔离：样式与事件

Shadow 树的「隔离」不只是概念，它有两条具体后果：

**样式隔离**。组件的 WXSS 默认只作用于组件内部，`app.wxss` 和页面 WXSS 里的类名也不会影响组件内部。这个默认值由 `options.styleIsolation` 控制：`isolated`（默认，完全隔离）、`apply-shared`（页面样式影响组件，组件不影响页面）、`shared`（双向影响）。如果确实需要父组件把样式传进子组件，用 `externalClasses` 声明名字，父组件直接写类名——这是官方给的「受控出口」，比关掉隔离更可控。

**事件隔离**。`triggerEvent` 派发的自定义事件，默认只能在 Shadow 树内部被捕获和冒泡，**不会穿透组件边界传到父组件**。要让事件穿出去，得在 `triggerEvent` 的配置里写 `composed: true`。这解释了前面通信章节为什么强调 `bubbles` 和 `composed` 两个开关——`bubbles` 管「沿树向上」，`composed` 管「能不能跨组件」，两者是正交的。

### 具名多插槽：一个洞不够，就开多个

默认情况下一个组件只支持一个 `slot`。要用多个，必须在 `Component()` 里显式打开 `multipleSlots`：

```typescript
// components/drug-card/index.ts —— 开启具名多插槽
Component({
  options: { multipleSlots: true },
  properties: { drug: { type: Object, value: null } },
});
```

开启后，使用方在子内容上写 `slot="actions"`，就会投影到组件里 `<slot name="actions" />` 的位置。这跟 Vue 的具名插槽写法几乎一致，语义上也对应 React 的 `children`（默认插槽）与「传一个 render prop」（具名插槽）。

三个页面的差异就此收敛到使用方，组件本身一个字都不用改：

```xml
<!-- pages/payment/index.wxml —— 购物车页：注入「去结算」 -->
<drug-card drug="{{ item }}">
  <view slot="actions">
    <button size="mini" type="primary" bindtap="onCheckout">去结算</button>
  </view>
</drug-card>
```

> 💬 **面试官**：小程序组件的 slot 是怎么实现的？放进去的内容，事件算谁的？
>
> ✅ **标准答案**：基于 Shadow 树。组件自己的 WXML 构成 Shadow 树，根是 shadow-root，组件在父级树里的节点叫 host。组合时先把 Shadow 树放到 host 位置，再把 host 内的子内容投影到 slot 节点，最后移除 shadow-root 和 slot 得到 Composed 树。由于只是「位置投影」，slot 里的内容仍属于父组件的作用域，事件处理函数绑定的也是父组件的方法。
> 🎁 **加分答案**：补上两条隔离——「Shadow 树带来**样式隔离**和**事件隔离**：组件 WXSS 默认不外泄，`app.wxss` 也进不来，要打通得用 `styleIsolation` 或 `externalClasses`；`triggerEvent` 派发的自定义事件默认不能穿透组件边界，必须显式设 `composed: true`，而 `bubbles` 只负责沿节点树向上，两者是正交的」。

---

## 🧪 动手验证：三个实验

理论讲完，用三个可运行的小实验把三件事验证一遍。

### 实验一：同一个 behavior，两个实例互不干扰

给处方审核卡片和用药提醒卡片混入同一个 `countdownBehavior`：

```typescript
// components/medication-reminder/index.ts —— 用药提醒卡片：混入同一个 behavior
import { countdownBehavior } from '../../behaviors/countdown';

Component({
  behaviors: [countdownBehavior],
  properties: { nextDoseAt: Number },
  lifetimes: {
    attached() {
      const left = Math.max(0, Math.floor((this.properties.nextDoseAt - Date.now()) / 1000));
      this.startCountdown(left);
    },
  },
});
```

```xml
<!-- pages/result/index.wxml —— 同一页面同时挂两个倒计时组件 -->
<medication-reminder next-dose-at="{{ a }}" />
<medication-reminder next-dose-at="{{ b }}" />
<prescription-review prescription-id="rx_001" audit-deadline="{{ 600 }}" />
```

预期结果：三个组件各自倒计时，互不影响。原因有两点——`data: { remainSeconds: 0 }` 在**每个组件实例上都是独立的一份**（不是共享的模块级变量）；计时器存在 `WeakMap` 里，key 是实例本身，所以也天然隔离。如果当初把 `remainSeconds` 写成模块顶层的 `let`，这里就会看到三个卡片同步跳秒的 bug。

### 实验二：triggerEvent 与 selectComponent，两个方向摆一起

```typescript
// pages/prescription/index.ts —— 两个方向对照
Page({
  data: { lastEvent: '' },
  // 方向一：子 → 父，子组件派发，父组件被动接收
  handleConfirm(e: WechatMiniprogram.CustomEvent<{ id: string }>) {
    this.setData({ lastEvent: `收到 ${e.detail.id} 的确认` });
  },
  // 方向二：父 → 子，父组件主动调子组件的方法
  onRefresh() {
    const card = this.selectComponent('#card1');
    card?.startCountdown(600); // 命令式：重置倒计时
  },
});
```

验证点：点卡片上的「确认」按钮，`handleConfirm` 触发（子组件发起）；点页面上的「刷新」，子组件的倒计时被重置（父组件发起）。**同一个子组件，两种方向各有用处**——这就是选型标准：谁掌握「时机」谁发起。

### 实验三：具名多插槽，三个页面注入不同操作区

```xml
<!-- pages/result/index.wxml —— 搜索结果页 -->
<drug-card drug="{{ item }}">
  <view slot="actions">
    <button size="mini" bindtap="onAddCart">加入购物车</button>
  </view>
</drug-card>
```

```xml
<!-- pages/prescription/index.wxml —— 收藏页 -->
<drug-card drug="{{ item }}">
  <view slot="actions">
    <button size="mini" bindtap="onUnfavor">取消收藏</button>
  </view>
</drug-card>
```

```xml
<!-- pages/payment/index.wxml —— 购物车页 -->
<drug-card drug="{{ item }}">
  <view slot="actions">
    <button size="mini" type="primary" bindtap="onCheckout">去结算</button>
  </view>
</drug-card>
```

验证点：三个页面用的是同一个 `components/drug-card`，但渲染出的操作按钮完全不同。同时可以顺便验证样式隔离——在页面 WXSS 里写 `.drug-card__actions { color: red }` 不会生效，因为类名在组件的 Shadow 树里。

---

## 💡 一张图总结（面试速记表）

通信方式速记：

| 方式 | 方向 | 一句话适用场景 |
|------|------|---------------|
| `properties` | 父 → 子 | 数据下发、配置项 |
| `triggerEvent` | 子 → 父 | 子组件通知父组件「发生了事」 |
| `selectComponent` | 父 → 子 | 父组件命令式子组件动作（类 ref） |
| `relations` | 祖先 ↔ 后代 | 组件族互认（tabs/tab、form/form-item） |
| 事件总线 / Store | 任意 | 跨多层，拿不到直接父子关系时 |

behaviors 合并规则速记：

| 字段类别 | 合并方式 | 顺序 |
|---------|---------|------|
| `properties` / `methods` | 覆盖式 | 组件 > 靠后 > 靠前 > 被引用者 |
| `data` 同名字段 | 对象则合并，否则覆盖 | — |
| `observers` / `lifetimes` | 组合式，全保留 | behaviors 顺序 → 组件自身 |
| 重复引用 | Definition 去重 / Chaining 重复 | — |

---

## 📝 留个问题

留一道开放题，欢迎在评论区写下你的答案：

> 如果一个 behavior 内部又引用了另一个 behavior（`Behavior({ behaviors: [inner] })`），外层叫 `outer`、内层叫 `inner`，两者都定义了 `attached`，而组件里写的是 `behaviors: [outer]`。那么 `attached` 的执行顺序是「inner → outer → 组件」还是「outer → inner → 组件」？再进一步：如果组件写成 `behaviors: [outer, inner]`，`inner` 的 `attached` 会执行一次还是两次？—— 提示：这题同时考了「嵌套引用的执行顺序」和「重复引用的去重规则」，两条规则的方向刚好相反，想清楚它们各自保护的是什么。

---

## 参考资料

- 微信官方文档《自定义组件》：https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/
- 微信官方文档《behaviors》：https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/behaviors.html
- 微信官方文档《组件间关系 relations》：https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/relations.html
- 微信官方文档《组件间通信与事件》：https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/events.html
- 图片来源：官方《自定义组件》Shadow 树与 Composed 树示意图，https://res8.wxqcloud.qq.com.cn/wxdoc/87a7ef5c-84e0-4294-af7e-caba71cbc2c9.png

---

> 🔖 这是「泛客户端：微信小程序系列」的第 4 篇。上一篇：《数据绑定与更新原理：setData 序列化开销与渲染性能陷阱》；下一篇预告：《WXML/WXSS 底层机制：模板编译 / rpx 单位 / 条件与列表渲染性能》
