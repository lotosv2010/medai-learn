# prompt

```text
/publish 下面我们规划 泛客户端：微信小程序系列 的第4篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：组件化开发：Component 构造器 / behaviors 混入 / 组件通信全解

**副标题**：behaviors 长得像 mixin，但小程序组件树的通信方式和 Vue/React 完全是另一套逻辑

#### 一、使用与实践

- 药品卡片组件在"搜索结果页"、"收藏页"、"购物车页"里都要用，但每个场景的操作按钮不同——用自定义组件封装通用展示逻辑，用 `slot` 让不同场景注入不同的操作区域
- 处方审核组件和用药提醒组件都需要"倒计时"能力，直接复制代码不可维护——用 `behaviors` 把倒计时逻辑抽成可复用的混入模块
- 父子组件通信、跨层级组件通信（如深层嵌套的表单项要通知最外层表单容器）是小程序组件化开发里最容易写错的部分

#### 二、设计与原理

- **Component 构造器**核心字段：`properties`（外部传入的属性，类似 React props）、`data`（内部状态）、`methods`（方法）、`observers`（监听 data/properties 变化，类似 Vue watch）、`lifetimes`（组件生命周期）、`pageLifetimes`（监听所在页面的生命周期）
- **behaviors**：类似 mixin 的代码复用机制，可以定义一组 `properties`/`data`/`methods`/生命周期，多个组件通过 `behaviors: [myBehavior]` 混入——多个 behavior 混入同一组件时，同名字段有明确的合并规则（方法按 behavior 数组顺序执行，data 深度合并）
- **behaviors vs Vue mixin vs React HOC**（面试辨析重点）：三者都是"横向复用逻辑"的方案，但 behaviors 是小程序框架内置的组合机制（合并规则由框架保证），Vue mixin 也是选项合并但社会淘汰趋势明显（Vue3 推荐 Composition API 替代），React HOC 是包装组件返回新组件（结构上多一层嵌套）——三者的合并/包装方式不同，导致命名冲突排查的难度也不同
- **组件通信方式全览**：`properties` 向下传数据（父→子）、`triggerEvent` 向上派发自定义事件（子→父）、`relations` 声明组件间父子/祖先-后代关系并互相调用方法（用于强关联的组件族，如 `van-tabs` 和 `van-tab`）、`selectComponent`（父组件通过 ref 式选择器直接调用子组件方法，类似 Vue 的 `ref`）、跨层级用全局事件总线或状态管理（如 Store 模式）
- **slot**：默认插槽与具名多插槽（`slot="name"`），是小程序组件内容分发能力，语义上对应 Vue slot / React children

#### 三、工程落地参考

```typescript
// behaviors：抽取可复用的倒计时逻辑
export const countdownBehavior = Behavior({
  data: { remainSeconds: 0 },
  methods: {
    startCountdown(seconds: number) {
      this.setData({ remainSeconds: seconds });
      this._timer = setInterval(() => {
        const next = this.data.remainSeconds - 1;
        if (next <= 0) clearInterval(this._timer);
        this.setData({ remainSeconds: Math.max(next, 0) });
      }, 1000);
    },
  },
});

Component({
  behaviors: [countdownBehavior], // 混入倒计时能力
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
<!-- 父组件监听子组件事件，selectComponent 主动调用子组件方法 -->
<drug-card bind:confirm="handleConfirm" id="card1" />
```

#### 四、实践演示与验证

给两个不同场景的卡片组件混入同一个 `countdownBehavior`，验证复用逻辑生效且互不干扰；用 `triggerEvent` 实现子组件向父组件通信，用 `selectComponent` 实现父组件主动调用子组件方法，对比两种通信方向的适用场景；实现一个具名多插槽的通用卡片组件，验证不同页面注入不同内容。

#### 五、参考

- 微信官方文档《自定义组件》
- 微信官方文档《behaviors》

**面试核心问**：
- behaviors 和 Vue mixin、React HOC 分别有什么相似和不同？
- 小程序组件通信有哪几种方式？分别适合什么场景？
- 多个 behaviors 混入同一组件，同名字段/方法的合并规则是什么？

---

}}

## 已有笔记

- @

## plans 地址

- @docs\plans\09 miniprogram-series-outline.md

## 规则

- 补全内容（保留原有内容，只增不删），保留图片，一些知识点的说明图片可以从网络上获取，尽量使用图片加以说明，这样跟容易学习和理解
- 将整理后的内容生成公众号文章，输出到 @docs\articles\13 miniprogram
- 文章结构：先出大纲等我确认，再逐节写作

## 注意⚠️
- 本系列 适用于 5-10年的开发者，想要系统性的学习，并且想要完全掌握 泛客户端：微信小程序系列 相关 的开发者。
- 保留笔记完整代码和图片，一些笔记中没有的配图从网络上搜索。
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点都要由浅入深的彻底讲透，讲明白。

## 补充

全系列以**同一个虚拟的「处方助手」小程序**为案例串联：所有文章里的代码示例、页面路径、数据模型、业务场景都来自这同一个项目，读者读完 12 篇，等于完整走了一遍这个项目的设计。

- **案例设定**：一个「在线问诊 → 电子处方 → 购药支付」的医疗小程序。核心页面路径统一为 `/pages/xxx/index`（如 `/pages/prescription/index` 处方详情、`/pages/payment/index` 支付页、`/pages/result/index` 结果页）；核心数据模型统一为 `Prescription`（处方）、`DrugItem`（药品）、`Order`（订单）等 TypeScript 类型，各篇复用同一套命名。
- **不新建项目**：仓库里**不落真实的小程序工程**（不建 `project.config.json`、不建 wxml/wxss 等可运行目录）。案例项目只存在于文章的示例代码中，靠「同一套页面路径 + 同一套数据模型 + 同一套命名」形成跨篇一致性。
- **每篇只补完整代码块**：每篇文章的代码示例都是**完整、可复制、类型正确**的代码块——类型定义有出处、方法体有实现、变量有来源，读者照抄到自己的项目里即可运行；但不要求跨文件真实编译通过，也不以「仓库里能跑起来」为目标。

```


```text
 /publish 根据大纲@docs\roadmap\ai-phase-03-context-engineering-outline.md 和学习路线@docs\roadmap\ai-agent-learning-roadmap.md，规划第三阶段第4篇文章(第 04 篇：记忆系统：跨会话长期记忆)，公众号不支持 mermaid，直接从网络上搜索图片，案例代码不需要太复杂，只要简短讲解清楚就行，参考@labs\phase2-api\02-sse-server, 先讲概念-再讲应用-再讲原理-再写案例代码-再讲扩展-再总结-再面试-再参考 按照这条主线规划文章
```
