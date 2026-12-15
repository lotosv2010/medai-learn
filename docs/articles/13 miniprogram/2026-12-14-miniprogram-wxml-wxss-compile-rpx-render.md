# WXML/WXSS 底层机制：模板编译 / rpx 单位 / 条件与列表渲染性能（面试收藏级）

> **副标题**：WXML 长得像 HTML，但它在渲染层的处理方式和浏览器解析 HTML 完全不同

> 面试官问：「`wx:if` 和 `hidden` 有什么区别？」你答：「都是控制显隐的，效果一样，随便用哪个都行。」面试官不置可否，追问一句：「那假设我这个促销标签每秒闪一次，你用哪个？」你想了想：「……`wx:if` 吧，看着干净。」面试官接着问：「`wx:for` 里的 `wx:key`，我写 `index` 为什么不行？」你说：「能跑啊，我一直这么写。」最后面试官问：「那 WXML 最终是被浏览器解析成 DOM 的吗？」你停了半秒：「……应该是吧。」

面试官把笔放下，这题结束了。

这就是这一篇要解决的问题：**WXML 长得像 HTML，但它在渲染层的处理方式和浏览器解析 HTML 完全不同**。它不是「浏览器读到的字符串」，而是一段**在构建期就被编译成 JS 渲染函数的模板**；它不是 DOM，没有 `document`、没有 `addEventListener`、也没有浏览器的 CSS 引擎。理解了这一点，`wx:if` 为什么要分两套写法、`wx:key` 为什么不能写 `index`、`rpx` 为什么偏偏是 750，这三件看似无关的事才会串成一条线。

反过来说，如果一直用 HTML 的直觉去写小程序，你写出来的代码不会报错——它只会在长列表里卡、在排序后错位、在 iPad 上放大到离谱。**不会报错的错误，才是最贵的错误。**

---

## 🎯 这篇文章解决什么问题

前四篇分别讲了双线程模型、生命周期与路由、`setData` 的序列化开销、组件化与通信。到了这一篇，我们要往下再钻一层：**你写在 WXML 和 WXSS 里的每一样东西，编译之后到底变成了什么。**

三个具体的业务痛点，也是本文的三条主线：

- **显隐到底该用哪个**：药品列表里的促销标签，用 `wx:if` 还是 `hidden`，看起来效果一模一样，但在每秒切换十次的场景下，两者的耗时能差出一个数量级。
- **列表为什么老出错**：长列表渲染时忘了绑 `wx:key`，或者图省事写了 `wx:key="index"`，数据一排序、一插入，勾选状态就跑到别的药品上去了。
- **设计稿为什么还原不准**：多语言医疗小程序要在 320px 到 768px 之间适配，`rpx` 的换算规则决定了你从设计稿抄下来的数字，到真机上到底是准的还是偏的。

读完后你应该能答：WXML 的编译产物是什么、`wx:if` 与 `hidden` 在渲染层的两条不同路径、`wx:key` 在 diff 阶段到底帮了什么忙、`rpx` 的 750 基准从哪来、`styleIsolation` 的四档隔离分别是什么。既讲原理，也讲面试怎么答。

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

上一篇把组件抽出来之后，处方详情页的 WXML 长这样——注意这里的 `wx:key`、`wx:if`、`hidden`，本篇会把它们逐个拆开讲：

```xml
<!-- pages/prescription/index.wxml —— 处方详情页：本篇要拆解的三个知识点都在这里 -->
<view class="prescription">
  <view wx:if="{{ prescription.status === 'approved' }}">处方已通过审核</view>
  <view hidden="{{ !showPromotionTag }}" class="promo">限时促销</view>
  <view class="drug-list">
    <view wx:for="{{ prescription.drugList }}" wx:key="id" class="drug-card">
      <text class="name">{{ item.name }}</text>
      <text class="price">¥{{ item.price / 100 }}</text>
    </view>
  </view>
</view>
```

> 示例约定：本文所有 WXML/TS 只存在于文章示例中，仓库不落真实的小程序工程（不建 `project.config.json`、不建可运行的 wxml/wxss 目录）。每个代码块都「类型正确、可复制」，方法体有实现、变量有来源；但不要求跨文件真实编译通过。

**关于 `wx:key` 的一个说明**：本篇统一写 `wx:key="id"`，因为 `DrugItem` 的唯一标识字段就叫 `id`。如果你自己的数据字段叫 `drugId`，那就写 `wx:key="drugId"`——`wx:key` 的值是**数据项的属性名**，不是「随便写个字符串」。

---

## 🧩 WXML 编译机制：模板在构建期变成了 JS

这一节是整篇的地基。搞懂了它，后面四个知识点都是它的推论。

### WXML 不是 HTML：三处根本差异

第一次写小程序的人都会有这个错觉：WXML 长得太像 HTML 了，`<view>` 就是 `<div>`，`<text>` 就是 `<span>`，那它应该就是 HTML 吧？不是。三者根本不同：

- **它不是 DOM**：WXML 编译出来的节点不是 `HTMLElement`。在小程序里你找不到 `document.querySelector`，拿不到真实节点，所有「操作 DOM」的思路都得换成「改数据 + `setData`」。
- **它没有运行时 HTML 解析器**：浏览器每次拿到 HTML 字符串，都要做一遍词法分析 → 构建 DOM 树 → 样式计算 → 布局 → 绘制。WXML 完全不走这条路，因为它在**构建期**就已经被处理成 JS 了，运行时没有「解析字符串」这个动作。
- **它没有浏览器的 CSS 引擎**：WXSS 里的 `rpx` 浏览器根本不认识，是微信自己的框架把它换算成 `px` 之后再喂给 WebView 的。

一句话记住：**HTML 是「数据」，WXML 是「代码」。** 浏览器把 HTML 当字符串解析，小程序把 WXML 当函数执行。

### 编译产物长什么样：$gwx 与虚拟节点树

WXML 的编译器叫 `wcc`（WeChat Web Compiler）。它做的事，和 Vue 的 `vue-template-compiler` 是同一个思路——**把模板编译成一个函数，函数执行后返回一棵虚拟节点树**。

编译产物的主体是一个叫 `$gwx` 的闭包。它接收页面路径，返回一个函数；执行这个返回的函数，才真正把 WXML 实例化成节点树：

```javascript
// 编译产物（简化示意）—— WXML 在构建期被编译成返回虚拟节点的函数
var $gwx = function (path, global) {
  return function (env, instance) {
    // 每次执行，返回一棵虚拟节点树，而不是拼接 HTML 字符串
    return _n('view', { class: 'drug-card' }, [
      _v(item.name),
      _v('¥' + item.price / 100),
    ]);
  };
};
```

这里的 `_n`、`_v` 是编译器注入的节点构造器：`_n` 建元素节点（node），`_v` 建文本节点（text），`wx:for` 会被编译成列表构造（`_o`），`wx:if` 会被编译成条件分支（`_r`）。**你写的每一个 `wx:for`、每一个 `wx:if`，在编译产物里都是一次函数调用**——这就是为什么它们的写法会影响性能。

同步地，`wcsc` 负责编译 WXSS，其中就包括把 `rpx` 换算成 `px`。两个编译器的产物连同页面配置一起打进小程序包，运行时由渲染层直接调用。

![WXML 在构建期被 wcc 编译成 $gwx 渲染函数，运行时执行它生成虚拟节点树再交给渲染层](https://zhaomenghuan.js.org/assets/miniprogram-virtual-dom.Dpw-SpIi.jpeg)

▲ 图：小程序虚拟节点树的生成链路——WXML 不是运行时解析的字符串，而是构建期的编译产物，这也是它能做静态优化的前提。

### 为什么编译期做，比「拼字符串 + 运行时解析」更高效

这里有个很自然的疑问：既然最后都是要生成节点，那我手写 `innerHTML = '<view>...</view>'` 不是更直接吗？为什么小程序要绕这么一大圈？

答案是两个层面的收益：

- **省掉一次运行时字符串解析**：浏览器拿到 HTML 字符串必须做词法分析和树构建，这个过程在长列表里是实打实的开销。WXML 在构建期就完成了这一步，运行时只剩「执行函数 + 建节点」。
- **支持静态优化**：编译期知道哪些节点是静态的（不含数据绑定），就可以把它们标记出来、跳过 diff——这跟 Vue 3 的静态节点提升（hoist）是同一套思路。手拼字符串永远享受不到这个优化，因为它对框架来说是黑盒。

### WXML / Vue 模板 / React JSX 三者对照

| 维度 | WXML | Vue 模板 | React JSX |
|------|------|---------|-----------|
| 编译时机 | 构建期（wcc） | 构建期或运行时 | 构建期（Babel） |
| 编译产物 | `$gwx` 渲染函数 | render 函数 | `createElement` 调用 |
| 运行时环境 | WebView / Skyline | 浏览器 DOM | 浏览器 DOM |
| 跨端能力 | 渲染层可替换 | 依赖 DOM | 依赖 DOM |

三者本质上是同一件事：**模板 → 渲染函数 → 虚拟节点树 → 真实节点**。真正的差别在最后一步——Vue/React 的虚拟节点树最终 diff 出 DOM 操作，而小程序的虚拟节点树要跨线程交给渲染层，这一点 01 篇和 03 篇已经讲透了。

> 💬 **面试官**：WXML 是怎么变成页面的？它和 HTML 的本质区别在哪？
>
> ✅ **标准答案**：WXML 在构建期被 `wcc` 编译成一个 `$gwx` 渲染函数，运行时执行它生成虚拟节点树交给渲染层展示。它不是 HTML——没有 DOM、没有运行时 HTML 解析器、也没有浏览器的 CSS 引擎，`rpx` 是框架自己换算的。
> 🎁 **加分答案**：补一句「编译期的收益不只是省一次字符串解析，更重要的是让框架能在构建阶段做静态节点标记和事件绑定静态化，跳过不必要的 diff；手拼 `innerHTML` 对框架来说是黑盒，这些优化一个都吃不到」。

🔧 **医疗场景落地**：处方详情页的用药明细动辄二三十条，如果当初用「拼字符串 + `innerHTML`」的方式渲染，每次改一个勾选状态都要整段重解析；改成 WXML 的 `wx:for` 之后，编译产物是列表构造调用，配合 `wx:key` 只动变化的那一个节点。这就是「编译期做掉的事，运行时不用再做」的直观收益。

---

## ⚖️ wx:if vs hidden：一个改结构，一个改样式

这是面试最高频的一对概念。大多数人的答案是「`wx:if` 是条件渲染，`hidden` 是显示隐藏」，听起来对，但完全没答到点上——**真正的区别在于它们在编译产物里走的是两条完全不同的路径**。

### 两条路径：结构移除 vs 样式切换

回到上一节的编译产物，`wx:if` 和 `hidden` 编译出来根本不是一回事：

- **`wx:if` 编译成条件分支**：条件为 false 时，这一整棵子树**在构造阶段就不存在**。也就是说节点没被创建、数据绑定没被求值、组件没被初始化。
- **`hidden` 编译成 style 属性**：节点**永远会被构造**，只是当值为 true 时多加一个 `display: none`。数据绑定照常求值，组件照常初始化。

```xml
<!-- wx:if：条件不满足时节点完全不创建，适合初始化后很少切换的场景 -->
<view wx:if="{{ isPrescriptionDrug }}">处方药提示</view>

<!-- hidden：节点始终创建，仅切换 display，适合高频切换场景（如倒计时结束态） -->
<view hidden="{{ !showPromotionTag }}">限时促销</view>
```

注意这两行的语义方向是**相反**的：`wx:if` 是「值为 true 才显示」，`hidden` 是「值为 true 才隐藏」。第一次写的时候极易写反，写反了还不报错——这是这组 API 最坑的地方。

![wx:if 走条件分支在结构层面移除节点，hidden 只切换 display 样式，节点始终存在](https://www.arryblog.com/assets/img/image-20230410013732508.56c5a357.png)

▲ 图：两种显隐控制的路径差异——左侧是 `wx:if` 在节点树里直接删掉子树，右侧是 `hidden` 保留节点只改样式；路径不同，开销自然不同。

### 高频切换为什么 hidden 更省

关键要想清楚：**切换一次，两者各自要付什么代价？**

- **`wx:if` 切一次 = 销毁一棵子树 + 重建一棵子树**。销毁要清理组件实例、解绑事件、清定时器；重建要重新初始化组件、重新求值所有数据绑定、重新走一遍 diff。切换十次，这一整套就走十遍。
- **`hidden` 切一次 = 改一个 style 属性**。节点一直在，组件一直活着，只需要把 `display` 从 `none` 改成别的值（或改回去）。

省的不是「一次样式切换」，省的是**「构造节点 + 建立数据绑定 + 走 diff」这一整套**。在每秒切换十次的场景下，这个差距会被放大成一个数量级。

### 连带影响：组件的生命周期不一样

这条是很多人漏掉的，但面试官特别爱追问。因为两者的节点存在性不同，**组件的生命周期也完全不同**：

- **`wx:if` 为 false 时，组件被销毁**：会走 `detached`，组件内部的 `data` 全部重置，你在 `attached` 里起的定时器必须自己清理，否则就是内存泄漏。
- **`hidden` 为 true 时，组件仍然存活**：不会触发任何生命周期，`data` 保持原样，定时器继续跑——**这是优点也是坑**：优惠券倒计时用 `hidden` 恰好正确（切走再切回来时间还是准的），但如果你以为它「暂停了」，就会出 bug。

### 四种写法对照

| 写法 | 节点是否创建 | 数据绑定是否执行 | 切换开销 | 典型场景 |
|------|------------|----------------|---------|---------|
| `wx:if` | 否 | 否 | 高（销毁重建） | 初始确定、很少切换 |
| `hidden` | 是 | 是 | 低（改 display） | 高频切换 |
| `wx:elif` / `wx:else` | 同上 | 同上 | 同上 | 多分支互斥 |
| `display: none` | 是 | 是 | 低 | 与 `hidden` 等价 |

最后一行值得单独说一句：`hidden` 编译出来就是 `display: none`，所以手写 `style="display: none"` 和 `hidden` 在效果上等价。区别只在于 `hidden` 是声明式的、可读性更好，而且能跟 `wx:if` 的语义形成对照。

### 一个必须知道的注意点：不能混用

同一节点上**同时写 `wx:if` 和 `hidden`** 是典型的「以为在做加法，其实在打架」：

```xml
<!-- 反例：两个条件混用，语义会打架 -->
<view wx:if="{{ visible }}" hidden="{{ hidden }}">两种条件混在一起，谁赢？</view>
```

`wx:if` 的优先级更高——它为 false 时节点根本不存在，`hidden` 自然无从谈起。所以这种写法在 `visible` 为 true、`hidden` 为 true 时，节点存在但被隐藏；在 `visible` 为 false 时节点直接消失。**行为看起来对，但没人能一眼读懂**。选一个用，别混。

> 💬 **面试官**：`wx:if` 和 `hidden` 的核心区别是什么？分别适合什么场景？
>
> ✅ **标准答案**：`wx:if` 是条件渲染，为 false 时整棵子树在结构层面不创建，适合初始条件确定、很少切换的场景；`hidden` 是显隐控制，节点始终创建只切 `display: none`，适合高频切换的场景，省掉反复销毁重建的开销。
> 🎁 **加分答案**：补两个细节——「`wx:if` 为 false 时组件会被销毁，内部 `data` 重置、定时器需要手动清理；`hidden` 只加 `display: none`，组件仍然存活，定时器照跑，所以在 `display: flex` 的容器里可能被覆盖，必要时得用 `!important` 或换容器」。

🔧 **医疗场景落地**：处方详情页的「限时促销」标签挂在倒计时上，每秒切换一次，用 `hidden`——节点常驻，只改样式，切换成本几乎为零。而「处方药提示」是在开方那一刻就确定的，之后基本不会变，用 `wx:if`——不需要的节点根本不该占用内存。

---

## 🔑 列表渲染与 wx:key：diff 阶段的节点复用

如果说 `wx:if` 考的是「结构 vs 样式」，那 `wx:key` 考的就是「框架凭什么知道哪个节点是哪个节点」。

### wx:for 的编译产物与默认变量名

`wx:for` 会被编译成列表构造调用。它默认给每一项提供两个变量：`item`（当前项）和 `index`（当前下标）。这两个名字都可以用 `wx:for-item` / `wx:for-index` 改写：

```xml
<!-- 嵌套列表时，内层必须重命名，否则 item 会被外层覆盖 -->
<view wx:for="{{ prescription.drugList }}" wx:key="id" wx:for-item="drug" wx:for-index="i">
  <view wx:for="{{ drug.usageList }}" wx:key="id" wx:for-item="usage" wx:for-index="j">
    {{ i + 1 }}. {{ usage.desc }}
  </view>
</view>
```

嵌套循环里不重命名，内层的 `item` 会盖掉外层，这是很常见的一类「数据对不上」的 bug 源头。

### wx:key 的三种写法

`wx:key` 的值只接受三种形式：

- **字段名字符串**：`wx:key="id"`，表示「用 `item.id` 作为这一项的唯一标识」。这是最常用的写法。
- **`*this`**：表示「`item` 本身就是唯一值」，适用于 `drugList` 是 `string[]` 这种纯值数组的场景。
- **不写**：控制台会给出警告，框架退化为用 `index` 兜底——**这就是错乱的根源**。

再强调一次：`wx:key` 的值是**属性名**，不是表达式。写 `wx:key="item.id"` 是错的，写 `wx:key="id"` 才对。

### index 作 key 的重排灾难

为什么 `index` 不行？用一个推演表就全明白了。假设原列表是 `[A, B, C]`，现在在头部插入一个 `X`：

| 位置 | 旧 key | 旧数据 | 新 key | 新数据 | 框架的判断 |
|------|-------|-------|-------|-------|-----------|
| 0 | 0 | A | 0 | X | key 没变 → 复用 A 的节点，只更新内容为 X |
| 1 | 1 | B | 1 | A | key 没变 → 复用 B 的节点，只更新内容为 A |
| 2 | 2 | C | 2 | B | key 没变 → 复用 C 的节点，只更新内容为 B |
| 3 | — | — | 3 | C | 新 key → 创建新节点 |

看出来了吗？**用 index 作 key 时，框架认为「所有位置上的节点都没变，只是内容变了」**，于是它复用了原来的节点、只改了文本。如果节点上还挂着组件内部状态（比如「已勾选」），这些状态就全留在了错误的药品上。

正确做法是用业务唯一 id，框架这时的判断变成「key 为 X 的是新节点，key 为 A/B/C 的节点只是移动了位置」，于是它会**移动**已有节点而不是改造它们，状态跟着节点走，一个字都不会错。

![左侧是 index 作 key 时在列表头部插入一项的结果，位置 0、1、2 的节点被逐个复用只改文字，勾选状态全部错位到邻项；右侧是唯一 id 作 key 时同样的插入操作，三个旧节点命中同 key 原样复用并整体下移，只有新增的那一项是新建节点](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797215864168_oa92mhnmps.png)

▲ 图：同一个「列表头部插入一项」的操作在两种 key 策略下的 diff 结果——index 作 key 时框架按位置对齐，只能把内容一轮轮覆盖过去，全程一次「移动」判断都没有；唯一 id 作 key 时按身份对齐，能准确识别出「新增 1 个、移动 3 个」。

### 和 Vue/React 的 key 是同一个原理吗

**是同一个原理，但不是同一套实现**。核心思想完全一致：key 是「同一父节点下节点的唯一身份」，用来帮助 diff 算法准确判断「这个节点是新建的、还是从别处移动过来的」。差异在小程序特有的三点：

- **跨线程 diff**：Vue/React 的 diff 在同一个线程里跑，小程序的 diff 结果要跨线程序列化后交给渲染层，所以 key 选得好不好，直接影响跨线程传输的数据量。
- **只能写字面量**：Vue 可以写 `:key="item.id"` 这样的表达式，小程序的 `wx:key` **只能写字符串字面量**，这是编译期限制。
- **不参与渲染**：`wx:key` 不会出现在最终节点上，它纯粹是给 diff 阶段用的元信息。

### block：列表包裹但不出节点

`wx:for` 和 `wx:if` 经常需要「包一层但不要真的多一个节点」，这时用 `<block>`：

```xml
<!-- block 只是编译期的语法容器，不会产生任何真实节点 -->
<block wx:for="{{ prescription.drugList }}" wx:key="id">
  <view class="name">{{ item.name }}</view>
  <view class="spec">{{ item.spec }}</view>
</block>
```

`<block>` 在编译产物里直接消失，只留下里面的子节点。用 `<view>` 包会多一层 DOM，用 `<block>` 不会——在多一层就多一次布局计算的场景下，这个区别是实打实的。

> 💬 **面试官**：`wx:key` 的作用是什么？和 Vue/React 的 key 是同一个原理吗？
>
> ✅ **标准答案**：`wx:key` 帮助渲染层在 diff 阶段准确复用和移动已有节点，避免整体重建。原理和 Vue/React 的 key 完全一致——都是「同一父节点下的唯一标识」，key 相同则复用，key 变化才重建。
> 🎁 **加分答案**：补两个细节——「用 `index` 作 key 在插入、排序、删除时会让所有节点错位，典型症状是勾选状态跑到了别的药品上；小程序的 `wx:key` 只能写字段名字面量或 `*this`，不能写 `item.id` 这种表达式，这是编译期就定死的限制」。

🔧 **医疗场景落地**：药品列表支持「按价格排序」和「按销量排序」。用 `wx:key="id"` 时，排序只是节点的移动，用户的勾选状态跟着药品走；一旦写成 `wx:key="index"`，排序后每个位置的 key 都没变，框架只改内容不改节点，勾选状态就会集体串位——用户会看到「我明明勾的是 A，结算列表里变成了 B」，这类 bug 在测试里极难复现。

---

## 📐 rpx：750 基准的等比缩放

`rpx` 是小程序里最「好用」也最容易被误解的单位。好用的地方在于「一份设计稿走遍所有机型」，被误解的地方在于很多人以为它是 CSS 单位——它不是，它是微信框架自己实现的。

### 换算公式：750rpx 等于屏幕宽度

规则的原文很短：**屏幕宽度固定为 750rpx**。由此推出两条换算：

- `1rpx = 屏幕宽度 / 750`（单位 px）
- `750rpx = 屏幕宽度`（无论什么机型）

所以：

| 机型 | 屏幕宽度 | 1rpx 等于 | 750rpx 等于 |
|------|---------|----------|------------|
| iPhone 5 | 320px | 0.4267px | 320px |
| iPhone 6/7/8 | 375px | 0.5px | 375px |
| iPhone Plus | 414px | 0.552px | 414px |
| iPad | 768px | 1.024px | 768px |

看最后一列——**750rpx 永远是满屏宽度**。这就是 rpx 的全部魔法：它不关心具体是多少 px，只关心「占屏幕宽的百分之几」。

![rpx 以 750 为基准，同一份设计稿在不同屏幕宽度设备上自动等比缩放](https://zhaomenghuan.js.org/assets/weapp-architecture.BAw73Z5e.png)

▲ 图：rpx 的等比缩放模型——设计稿宽度被抽象成 750 份，任何机型上的一份都等于「屏幕宽 ÷ 750」，于是同一份代码在所有机型上占据相同的比例。

### 为什么基准是 750

这个数字不是随便定的，它来自设计稿的惯例：**主流设计稿（如 Sketch、Figma 的 iPhone 模板）导出宽度是 750px，正好对应 2 倍图**。于是产生了一条最省心的换算规则：

- 设计稿上标注 `200px` → 代码里写 `200rpx`
- 设计稿上标注 `24px` → 代码里写 `24rpx`

**一比一，不用算。** 如果设计稿是 375 宽（1 倍图），那就要乘 2：标注 `100px` → 写 `200rpx`。这条「设计稿宽度 ÷ 750 × 标注值」的换算，是每个小程序开发者都要过的一关。

### 与 rem / vw / vh 的本质差异

rpx 和 Web 的 `rem`、`vw` 解决的是同一类问题——「让页面随屏幕宽度等比缩放」，但实现路径完全不同：

| 单位 | 换算基准 | 换算时机 | 依赖 |
|------|---------|---------|------|
| `rpx` | 750rpx = 屏宽 | 编译期/框架层 | 微信框架 |
| `vw` | 1vw = 1% 视口宽 | 浏览器运行时 | 浏览器 |
| `vh` | 1vh = 1% 视口高 | 浏览器运行时 | 浏览器 |
| `rem` | 1rem = 根字号 | 浏览器运行时 | 需要 JS 动态设根字号 |

最关键的一行是「换算时机」。`vw` 和 `rem` 是浏览器在渲染时自己算的，而 `rpx` 是微信框架在把 WXSS 交给 WebView 之前就换算好的——**WebView 从来没见过 `rpx` 这个词**。这也是为什么在 `wxss` 里写 `calc()` 混算 `rpx` 和 `px` 有时会得到奇怪结果：它们是两个世界的单位。

### rpx 不适合的三个场景

`rpx` 很好用，但**不是所有地方都该用它**。三个典型反例：

- **1px 物理边框**：写 `border: 1rpx solid #eee` 在 2 倍屏上只有 0.5 物理像素，某些安卓机上会直接不显示。正确写法是 `border: 1px solid #eee`，或者在需要细线时用 `transform: scaleY(0.5)` 伪造。
- **无障碍字号**：`rpx` 是按屏宽算的，**不跟随系统字号设置**。用户在系统里把字号调大，你的 `rpx` 文字纹丝不动——这对医疗类小程序是个合规风险。正文类文字应该用 `px`，让系统的字号缩放能生效。
- **iPad / PC 大屏**：768px 的屏幕上，`1rpx = 1.024px`，一个设计稿上 `32rpx` 的标题会变成 32.8px——在小屏上刚好的字号，在大屏上会显得巨大且滑稽。大屏适配要靠媒体查询另写一套 `px` 规则。

### rpx 换算速查

| 设计稿宽度 | 标注值 | 应写 |
|-----------|-------|------|
| 750px（2 倍图） | 100px | 100rpx |
| 750px（2 倍图） | 24px | 24rpx |
| 375px（1 倍图） | 100px | 200rpx |
| 375px（1 倍图） | 12px | 24rpx |

记住一句话就够了：**设计稿多宽，就除以 750 再乘，得到的就是 rpx 值**。

> 💬 **面试官**：`rpx` 单位的换算规则是什么？和 Web 的 `rem`/`vw` 方案有什么本质不同？
>
> ✅ **标准答案**：屏幕宽度固定为 750rpx，所以 `1rpx = 屏幕宽度 / 750`，在 375px 的机型上 `1rpx = 0.5px`。本质区别是换算发生在框架层——微信在把 WXSS 交给 WebView 之前就把 rpx 换成了 px，而 `rem` 需要 JS 动态设根字号、`vw` 是浏览器原生按 1% 视口宽计算。
> 🎁 **加分答案**：点出三个坑——「1px 物理边框不能用 rpx 否则可能不显示；正文文字用 rpx 不跟随系统字号缩放，医疗类应用有合规风险；iPad/PC 大屏上 rpx 会把内容放大到离谱，得用媒体查询兜底」。

🔧 **医疗场景落地**：多语言医疗小程序要在 iPhone SE（320px）和 iPhone 14 Pro Max（430px）之间适配。药品卡片宽度写 `670rpx`，在两端分别是 285.9px 和 383.8px——**占比恒为 89.3%**，两端的留白比例完全一致。但同一张卡片上的「禁忌」说明文字，我们坚持用 `px`：用户在系统里调大字号时，这段关键医疗信息必须跟着放大。

---

## 🎨 WXSS 与 CSS 的差异：rpx / @import / styleIsolation

WXSS 是「CSS 的超集 + 子集」：多了一点东西（`rpx`、`@import`），少了一点东西（部分选择器和表达式），还多了一层 Web 没有的概念——**样式作用域**。

### WXSS 支持什么

- **`rpx` 单位**：上一节讲透了，WXSS 独有。
- **`@import`**：用相对路径引入其它样式文件，`@import "./common.wxss";`。注意它和 CSS 的 `@import` 一样有性能问题——串行加载，能合并就别用。
- **大部分 CSS2 / CSS3 属性**：`flex`、`grid`、`transition`、`animation`、`transform` 都能用，写法和 Web 一致。

### WXSS 不支持 / 受限什么

| 限制项 | 说明 | 替代方案 |
|-------|------|---------|
| CSS 表达式 | `expression()` 安全风险 | 用 JS 算好再 `setData` |
| 部分伪类 | `:hover` 在触摸设备无意义 | 用 `hover-class` |
| 复杂选择器 | `*` 通配符性能差 | 显式类名 |
| 属性选择器 | 部分属性不支持 | 用类名替代 |

其中 `:hover` 这条最容易被忽略——小程序是触摸设备，没有「悬停」这个状态。想要点击反馈，得用 `<view hover-class="active">`，这是 WXSS 特有的属性。

### 样式作用域：三层叠加

WXSS 最特殊的设计是**样式作用域**。一个组件最终的样式，来自三个层级的叠加：

- **`app.wxss`（全局）**：对所有页面和组件生效。
- **页面 wxss**：只对当前页面生效。
- **组件 wxss**：**默认只对组件自己生效**，这就是「样式隔离」。

前两层和 Web 一样，第三层是 Web 没有的——你在页面里写 `.drug-card { color: red }`，如果 `.drug-card` 是组件内部的类名，这条规则**不会生效**。这就是很多人「样式改不动」的根源。

![自定义组件的 Shadow 树带来样式隔离，组件 WXSS 默认不外泄，app.wxss 也进不去](https://res8.wxqcloud.qq.com.cn/wxdoc/87a7ef5c-84e0-4294-af7e-caba71cbc2c9.png)

▲ 图：组件的 Shadow 树与样式隔离边界——组件自己的 WXML 构成 Shadow 树，外部选择器默认无法穿透，这正是 `styleIsolation` 要解决的问题。

### styleIsolation 四档

要打破隔离，得显式配置组件的 `styleIsolation`。它有四个取值：

```typescript
// 组件样式隔离配置：允许外部样式类穿透到组件内部（谨慎使用，会破坏封装性）
Component({ options: { styleIsolation: 'apply-shared' } });
```

- **`isolated`（默认）**：完全隔离，内外互不影响。最安全，也最推荐。
- **`apply-shared`**：**页面的样式能影响组件**，但组件样式不影响页面。单向穿透。
- **`shared`**：双向穿透，页面和组件样式互相影响。破坏性最大。
- **`addGlobalClass`**：`apply-shared` 的**旧版写法**，等价于 `apply-shared: true`。新项目直接用 `styleIsolation` 就行。

除了这四个档位，还有一个更精细的手段叫 **`externalClasses`**——父组件把类名传进来，由父组件决定这个类名长什么样：

```typescript
// 组件声明一个外部类，由使用方注入具体样式
Component({
  externalClasses: ['custom-class'],
});
```

```xml
<!-- 使用方：把页面里的 highlight 类传进组件 -->
<drug-card drug="{{ item }}" custom-class="highlight" />
```

**这才是推荐做法**：它只开一个口子，而不是把整面墙推倒。用 `apply-shared` 是「全放开」，用 `externalClasses` 是「按需开一个门」。

> 💬 **面试官**：WXSS 和 CSS 有什么区别？组件内的样式怎么穿透？
>
> ✅ **标准答案**：WXSS 支持 `rpx` 和 `@import`，不支持 CSS 表达式和部分复杂选择器、伪类；组件样式默认隔离（类似 Shadow DOM 的样式封装），外部样式默认影响不到组件内部，需要配置 `styleIsolation` 或用 `externalClasses` 才能穿透。
> 🎁 **加分答案**：补两个细节——「`isolated` 是默认值，`apply-shared` 是页面样式单向影响组件、`shared` 是双向，隔离思路类似 Shadow DOM 但实现不同；另外 `:hover` 在触摸设备上没有意义，点击反馈要用 `hover-class`」。

🔧 **医疗场景落地**：设计要求所有页面的「加入购物车」按钮统一成品牌色，但按钮在 `components/drug-card` 里面。最省事的做法是把组件改成 `shared`，但那等于放弃了组件的样式封装，以后改组件内部结构会波及所有页面。正确做法是用 `externalClasses` 声明一个 `btn-class`，由三个页面各自注入——**只开一个门，而不是拆掉整面墙**。

---

## 🧪 动手验证：三个实验

原理讲完，用三个能在开发者工具里跑通的小实验验证一遍。

### 实验一：Trace 面板对比 wx:if 与 hidden 的高频切换

准备一个每秒切换十次的定时器，两个标签分别用两种方式控制：

```typescript
// pages/prescription/index.ts —— 每秒切换 10 次，分别驱动 wx:if 与 hidden
Page({
  data: { visible: true, promoHidden: false },
  timer: 0 as number,
  onLoad() {
    let flag = false;
    this.timer = setInterval(() => {
      flag = !flag;
      this.setData({ visible: flag, promoHidden: !flag });
    }, 100) as unknown as number;
  },
  onUnload() {
    clearInterval(this.timer);
  },
});
```

```xml
<!-- 两个标签，一个走结构移除，一个走样式切换 -->
<view wx:if="{{ visible }}" class="probe">wx:if 标签</view>
<view hidden="{{ promoHidden }}" class="probe">hidden 标签</view>
```

打开开发者工具的 Trace 面板录制 10 秒，观察结论：

- **`wx:if` 那一侧**：Scripting 时间里能看到大量「创建/销毁节点」的记录，Nodes 数量在反复震荡。
- **`hidden` 那一侧**：几乎没有节点创建记录，只有 Style 变化的记录，耗时明显更低。

结论一句话：**高频切换一定用 `hidden`，省下的是整棵子树的构造与销毁。**

### 实验二：wx:key 的三种写法，同一份数据重排三次

准备一份药品列表，分别用三种 key 渲染，每张卡片上带一个勾选状态：

```xml
<!-- 三组对照：不写 key / index 作 key / 唯一 id 作 key -->
<view wx:for="{{ listA }}" class="card">{{ item.name }}<switch /></view>
<view wx:for="{{ listB }}" wx:key="index" class="card">{{ item.name }}<switch /></view>
<view wx:for="{{ listC }}" wx:key="id" class="card">{{ item.name }}<switch /></view>
```

操作步骤：先勾选第一项，再点「按价格排序」把列表倒序，观察勾选状态落在谁身上。

- **不写 key / `index` 作 key**：勾选状态留在了「第一个位置」上，但那个位置的药品已经换了——**状态串位**。
- **`wx:key="id"`**：勾选状态跟着药品一起移动到了新位置——**正确**。

结论一句话：**`wx:key` 必须是业务唯一 id，`index` 在顺序会变的列表里等同于没写。**

### 实验三：rpx 在不同机型上的等比缩放

写一个固定 `750rpx` 宽、`200rpx` 高的色块，在开发者工具的机型模拟器里依次切到 320 / 375 / 414 / 768：

```css
/* 宽度恒为满屏，高度恒为屏宽的 4/15 */
.probe-box {
  width: 750rpx;
  height: 200rpx;
  background: #4a90e2;
}
```

用标尺量一下实际渲染宽度：

| 模拟器宽度 | 期望渲染宽度 | 说明 |
|-----------|------------|------|
| 320px | 320px | 750rpx 撑满屏 |
| 375px | 375px | 750rpx 撑满屏 |
| 414px | 414px | 750rpx 撑满屏 |
| 768px | 768px | 750rpx 撑满屏 |

结论一句话：**`750rpx` 在任何机型上都恒等于满屏宽度，这正是「一份设计稿走遍所有机型」的底层保障。**

---

## 💡 一张图总结（面试速记表）

五个知识点，一张表装下：

| 知识点 | 一句话解释 | 面试价值 |
|-------|-----------|---------|
| WXML 编译 | 构建期编译成 `$gwx` 渲染函数 | ⭐⭐⭐ |
| `wx:if` vs `hidden` | 结构移除 vs 样式切换 | ⭐⭐⭐ |
| `wx:key` | diff 阶段的节点身份标识 | ⭐⭐⭐ |
| `rpx` | 750rpx 恒等于屏幕宽 | ⭐⭐ |
| `styleIsolation` | 组件样式默认隔离，四种档位 | ⭐⭐ |

关键数字与结论速记：

| 概念 | 关键结论 |
|------|---------|
| `wx:if` | 为 false 时**不创建**节点，组件被销毁，适合少切换 |
| `hidden` | 始终创建，只切 `display: none`，适合高频切换 |
| `wx:key` | 只能写字面量，`index` 作 key 在重排时**必错位** |
| `rpx` | `1rpx = 屏宽 / 750`，`750rpx = 满屏` |
| 样式隔离 | 默认 `isolated`，穿透用 `externalClasses` 而非 `shared` |

---

## 📝 留个问题

留一道开放题，欢迎在评论区写下你的答案：

> 给一个**自定义组件**加 `hidden` 属性，为什么有时候完全不生效？比如 `<drug-card hidden="{{ true }}" />`，页面上那个组件明明该消失，它却好端端地待在那里。—— 提示：`hidden` 编译出来是给节点加 `display: none`，而自定义组件的根节点是谁？如果连根节点都不知道是哪个，`display: none` 又加到了谁头上？再往深想一层：如果组件内部自己写了一个 `display: flex` 的根节点，外部加的 `display: none` 还能生效吗？

---

## 参考资料

- 微信官方文档《WXML》：https://developers.weixin.qq.com/miniprogram/dev/reference/wxml/
- 微信官方文档《WXSS》：https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html
- 微信官方文档《rpx 尺寸单位》：https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html#尺寸单位
- 微信官方文档《组件模板和样式 · styleIsolation》：https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/wxml-wxss.html
- 微信官方文档《WXML · 列表渲染 wx:key》：https://developers.weixin.qq.com/miniprogram/dev/reference/wxml/list.html
- 图片来源一：小程序虚拟节点树生成链路，https://zhaomenghuan.js.org/assets/miniprogram-virtual-dom.Dpw-SpIi.jpeg
- 图片来源二：`wx:if` 与 `hidden` 的节点路径差异示意图，https://www.arryblog.com/assets/img/image-20230410013732508.56c5a357.png
- 图片来源三：rpx 等比缩放模型图，https://zhaomenghuan.js.org/assets/weapp-architecture.BAw73Z5e.png
- 图片来源四：组件 Shadow 树与样式隔离边界，https://res8.wxqcloud.qq.com.cn/wxdoc/87a7ef5c-84e0-4294-af7e-caba71cbc2c9.png
- 图片来源五：index 作 key 与唯一 id 作 key 的 diff 结果对比示意图（本文按框架 diff 规则自绘），https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797215864168_oa92mhnmps.png

---

> 🔖 这是「泛客户端：微信小程序系列」的第 5 篇。上一篇：《组件化开发：Component 构造器 / behaviors 混入 / 组件通信全解》；下一篇预告：《网络与存储：wx.request 封装实战 / 本地缓存策略 / 文件系统》
