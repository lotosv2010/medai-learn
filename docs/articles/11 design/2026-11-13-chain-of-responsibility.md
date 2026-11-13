# 职责链模式：中间件、拦截器与事件冒泡的本质（面试收藏级）

> **副标题**：Express/Koa 中间件、axios 拦截器、事件冒泡——全是职责链，只是形态不同

> 面试官问：「axios 的请求拦截器和响应拦截器，执行顺序一样吗？」
>
> 候选人答得很快：「请求拦截器逆序，响应拦截器正序。」
>
> 面试官点头，追问了一句：「那为什么请求拦截器要逆序？」
>
> 候选人沉默了三秒，说：「记住的。」
>
> 这一篇要补的，就是这沉默的三秒。**「知道结论」和「知道为什么」之间，差的是一个模式**——不是差一段源码。

---

## 🎯 这篇文章解决什么问题

职责链是前端「用得最多、认得最少」的一个模式。你不是没接触过它，你每天都在调它——`app.use()`、`axios.interceptors`、`addEventListener`、`configureWebpack.module.rules`，四个截然不同的 API，底下是同一个结构。

这篇文章做三件事：

- **认出同源**：中间件、拦截器、事件冒泡、Redux middleware、Webpack loader，为什么说它们是同一种东西
- **分清形态**：GoF 原版的「指针链」、前端的「数组 + 闭包」、Koa 的「洋葱」——它们不是三种模式，是一个模式的三种形态，混淆了就会答错
- **答出「为什么」**：为什么 axios 请求拦截器是逆序、为什么 Koa 的 `await next()` 能「穿进去再出来」、为什么 `i` 必须写在闭包里

读完你手上会有两样东西：一个十几行、能直接放进业务代码的 `compose`，一张「谁是谁的变体」的辨析表。

---

## 一、场景切入：处方提交前的四道关

### 朴素写法：一个函数串起四道关

医疗系统里，一张处方提交给后台之前，必须依次通过四道关：

- **参数校验**：药品 ID、剂量、用法用量是否完整
- **用药禁忌检查**：是否与该患者的过敏史、正在服用的药物冲突
- **库存校验**：所选药房当前是否有货
- **风控审核**：是否属于超量开方、重复开方、异常科室开方

最直接的写法，是把四段逻辑串进一个函数：

```typescript
async function submitPrescription(ctx: PrescriptionCtx) {
  if (!ctx.drugId || !ctx.dosage) throw new BizError('参数不完整');
  const conflict = await checkContraindication(ctx);
  if (conflict) throw new BizError(`存在用药禁忌：${conflict}`);
  const stock = await checkStock(ctx);
  if (stock <= 0) throw new BizError('库存不足');
  const risky = await riskAudit(ctx);
  if (risky) throw new BizError('风控拦截');
  return createOrder(ctx); // 👈 四关全过，才真正提交
}
```

这段代码能跑，而且大部分人第一天就是这么写的。问题不在「错」，在于**它把四件互不相关的事焊死在了一个函数里**。

### 病灶在哪

把上面那段代码的痛点逐条摊开，每一条都对应职责链要解决的一件事：

| 症状 | 具体表现 | 根源 |
|------|---------|------|
| 改一处要读懂全部 | 调整风控规则，得先看完整 30 行 | 四段逻辑共享一个作用域 |
| 顺序写死 | 想把库存校验提到禁忌检查前面，要挪代码块 | 执行顺序是「代码位置」 |
| 无法复用 | 只有「新建处方」要校验，改处方也想要同样的检查，只能复制 | 检查逻辑不是独立单元 |
| 错误处理散落 | 每个 `if` 各自 `throw`，想统一记录一次审计日志做不到 | 没有统一的「链」概念 |

再往下追一层，真正的病根只有一句：**「提交处方」这个动作，不该知道「要经过哪些检查」**。

开处方的人关心的是「这张处方能不能过」，不关心「是谁拦的、按什么顺序拦的」。而上面那段代码，恰恰把这两件事绑在了一起。

### 职责链接管之后

在拆解写法之前，先看一眼职责链在最直观的形态下是什么样子——请求像接力棒一样在一条链上传下去，每一环决定「处理」还是「往下传」，任何一环都可以把棒子扔掉：

![](https://refactoring.guru/images/patterns/content/chain-of-responsibility/chain-of-responsibility.png)

这张图展示了职责链的日常隐喻：请求沿着一条由处理者组成的链依次传递，每一环先判断自己能不能接，能接就处理，不能接就交给下一环，链上的处理者可以自由增减。

职责链的改法，是把每道关剥离成一个独立函数，签名统一成「拿到上下文 + 一个 next」：

```typescript
type Handler = (ctx: PrescriptionCtx, next: () => Promise<void>) => Promise<void>;

const validateParams: Handler = async (ctx, next) => {
  if (!ctx.drugId || !ctx.dosage) throw new BizError('参数不完整');
  await next(); // 👈 我这关过了，交给下一关
};
```

四个 `Handler` 各自只做一件事，然后注册成一条链：

```typescript
const submitPipeline = compose([
  validateParams,
  checkContraindication,
  checkStock,
  riskAudit,
]);

await submitPipeline(ctx); // 👈 调用方只剩一句
```

现在回头看那四个病灶：

- 改风控规则 → 只打开 `riskAudit` 一个函数
- 调顺序 → 改数组里的元素位置，不动任何 handler 内部
- 想复用 → 把数组换个组合，改处方走 `[validateParams, checkStock]`
- 统一错误处理 → 在外面套一个 `try/catch`，一次兜住整条链

### 一个词的语义差别

这里有个很容易被滑过去的细节：**`next()` 到底是什么？**

直觉会答「调用下一个 handler」。这个理解能用，但会让你在第五章的洋葱模型上撞墙。

准确的答案是：**`next()` 是「把控制权交出去」**——交出去之后，我这一层还在栈上等着，等链后面的全部跑完，控制权会回到我这里。

这个语义差别，是后面所有形态差异的总开关：

- 如果 `next()` 只是「调用下一个」，那它调用完就等于我结束了 → 只能做「前置处理」
- 如果 `next()` 是「交出去 + 等回来」，那它调用完我还能继续执行 → 可以做「后置处理」

**只有第二种理解，才解释得通 Koa 的洋葱模型、解释得通 `try/catch` 为什么能包住整条链、解释得通耗时统计为什么要写在 `await next()` 之后。**

---

## 二、意图与本质：解耦的是「谁发起」和「谁处理」

### GoF 的原话

《设计模式》里对职责链的意图描述是这句：

> 使多个对象都有机会处理请求，从而避免请求的发送者与接收者之间的耦合关系。将这些对象连成一条链，并沿着这条链传递该请求，直到有一个对象处理它为止。

这句话里藏着一个非常关键的限定——**「直到有一个对象处理它为止」**。

也就是说，GoF 原版职责链的假设是：**一个请求只需要被一个 handler 处理**。链上每个 handler 只有两个选择：

- 我能处理 → 处理完，链结束
- 我不能处理 → 传给下一个，我不再做任何事

**「处理」和「传递」是二选一的，不能既处理又继续传。**

这就是为什么 GoF 原版的实现必须让 Handler 持有一个 `next` 引用——因为一个 handler 处理完之后，链就该停了，它需要一种明确的方式表达「我不处理，你去找下一个」。

### 两种形态，不是一种

现在把前端那些 API 拿过来对照：Koa 中间件里，一个 handler 既能改 `ctx.body`（处理），又能 `await next()`（继续传递）——这违反 GoF 的「二选一」。

那它还是职责链吗？

**是，但它是变体。** 这是本篇最需要建立的一个认知：

| 维度 | 形态 A：纯职责链（GoF 原版） | 形态 B：中间件变体（前端主流） |
|------|---------------------------|---------------------------|
| 谁来组链 | 调用方手动 `handlerA.setNext(handlerB)` | 框架按注册顺序组数组 |
| next 从哪来 | Handler 自己的字段 | 框架运行时作为参数注入 |
| 处理与传递 | 二选一 | 可处理且可继续 |
| 能否后置 | 不能（处理完就结束） | 能（`next()` 前后都有代码） |
| 典型代表 | 审批流、日志分级处理 | Koa、Express、axios、Redux、DOM 事件 |

两者的**共性**才是模式的内核：**请求的发起者不认识处理者，请求沿着一条可变顺序的链传递**。

两者的**差异**决定了你什么时候用哪个。

### 为什么前端几乎只用形态 B

因为前端要处理的场景，绝大多数是「**每一环都要参与**」，而不是「谁接住谁负责」：

- 一个 HTTP 请求要经过：日志 → 鉴权 → 限流 → 参数校验 → 业务处理 → 响应包装 → 耗时上报。这不是「找到一个人处理」，这是「一排人流水作业」
- 一次图片上传要经过：格式校验 → 压缩 → 加水印 → 上传。少一步都不行
- 一次鼠标点击要经过：捕获阶段的三层 → 目标 → 冒泡阶段的三层。每一层都有机会响应

这些场景里，如果照搬 GoF 的「二选一」，你就写不出「统一响应包装」这种必须等业务跑完之后才执行的逻辑。

所以形态 B 不是为了「更优雅」，而是**业务需要「处理完还能继续」这个能力**。它不是对 GoF 的背叛，是把职责链的「链」保留、把「二选一」放开。

> 💬 **面试官**：职责链模式的本质是什么？它解决了什么耦合？
>
> ✅ 标准答案：职责链把「请求的发起」和「请求的处理」解耦。发起者只把请求交给链头，不需要知道谁会处理、按什么顺序处理；链上的每个 handler 只关心自己这一环要不要处理、要不要往下传。它解决的核心矛盾是：一段「多步骤、可插拔、顺序可变」的处理流程，不该写死在单个函数里——写死之后，改一步要动整体、加一步要改调用方。
>
> 🎁 加分答案：能点出「GoF 原版和前端中间件不是一回事」——原版要求每个 handler 在处理和传递之间二选一，请求最终只被一个 handler 处理；而前端中间件允许每个 handler 都处理一遍并继续传递，还能在 `next()` 之后做后置处理，这是变体。能主动说清这个差异，说明你不是把「中间件 = 职责链」当口号背下来的。

---

## 三、结构与角色：同一张类图，两种落地

### 两个角色，一句话

不管哪种形态，职责链的结构里永远只有两个角色：

- **Handler（处理器接口）**：声明「怎么处理」这个方法，它必须提供一种方式把控制权交给下一个
- **ConcreteHandler（具体处理器）**：实现具体逻辑，并决定「我要不要处理 / 要不要继续传」

![](https://refactoring.guru/images/patterns/diagrams/chain-of-responsibility/structure.png)

这张类图是 GoF 职责链的标准结构，读图时抓住三个关键点：**Handler** 是抽象接口，声明 `handle()` 并负责提供 `setNext()`；**BaseHandler** 是可选的基类，把「持有 next、转发给 next」这段重复逻辑收口；**ConcreteHandler** 只实现自己的判断逻辑，并在处理不了时委托给 `next`。最右侧那个 `Client` 只认识链头，不知道链有多长。

差别全在**「怎么表达传给下一个」**这件事上：

| 形态 | Handler 接口长什么样 | 「下一个」怎么拿到 |
|------|---------------------|------------------|
| 指针链 | `handle(request)` | Handler 内部字段 `protected next?: Handler` |
| 中间件 | `handle(ctx, next)` | 框架作为**第二个参数**传进来 |

一个存在对象字段里，一个作为参数传进来——就这么点差别，导致了后面全部的能力差异。

### 形态 A：指针链怎么写

先写完整的指针链版本，因为它是 GoF 的原意，也是理解形态 B 为什么「更强」的参照物。

先定义抽象基类，它自带「设置下一个」的能力：

```typescript
abstract class Handler {
  protected next?: Handler;

  setNext(next: Handler): Handler {
    this.next = next;
    return next; // 👈 返回 next，方便链式 setNext
  }

  abstract handle(ctx: PrescriptionCtx): Promise<void>;
}
```

注意这个基类只做一件事：**持有 next、并提供 setNext**。它不知道 next 是谁，也不知道链有多长。

再看一个具体 handler。以用药禁忌检查为例：

```typescript
class ContraindicationHandler extends Handler {
  async handle(ctx: PrescriptionCtx): Promise<void> {
    const conflict = await checkContraindication(ctx);
    if (conflict) {
      ctx.rejected = `存在用药禁忌：${conflict}`;
      return; // 👈 我处理了，链到此结束，不再往下传
    }
    await this.next?.handle(ctx); // 👈 我处理不了，交给下一个
  }
}
```

`handle()` 里那两行、两条路，就是 GoF「二选一」的字面体现：**要么 `return` 结束，要么 `this.next` 往下**。两者互斥。

组装这条链，得在调用方手动串：

```typescript
const head = new ValidateHandler();
head.setNext(new ContraindicationHandler())
    .setNext(new StockHandler())
    .setNext(new RiskAuditHandler());

await head.handle(ctx); // 👈 只需把头交给调用方
```

调用方只认识 `head`，不知道后面挂了几个——这一点，两种形态是一样的。

### 形态 B：数组 + 闭包怎么写

换成前端的写法：Handler 不再是 class，而是一个函数；`next` 不再存在对象里，而是**由框架注入的第二个参数**。

签名的变化，是整个能力升级的起点：

```typescript
// 第一个参数是上下文，第二个参数是「交出控制权」的动作
type Handler = (ctx: PrescriptionCtx, next: () => Promise<void>) => Promise<void>;
```

`next` 从「对象字段」变成「函数参数」，带来三个立竿见影的变化：

- handler 不再需要继承任何基类——它就是个普通函数，没有任何框架侵入
- 链的结构不归 handler 管——handler 只调用 `next()`，不知道下一个是谁、有几个
- 「交出去之后还能回来」变得天然可能——因为 `next()` 是一次函数调用，调用后面的代码自然会执行

用这个签名重写用药禁忌检查：

```typescript
const checkContraindication: Handler = async (ctx, next) => {
  const conflict = await checkContraindicationRules(ctx);
  if (conflict) {
    ctx.rejected = `存在用药禁忌：${conflict}`;
    return; // 👈 不调 next，链在这里截断
  }
  await next(); // 👈 我这关过了，往下走
};
```

对照形态 A 的那段，你会发现：逻辑一模一样，但**控制流不再依赖 `this.next` 是否存在**，而是依赖「我要不要调用 `next` 这个参数」。

这就是为什么同样的业务，形态 B 写出来更短、更好测——测 `checkContraindication` 时，你只要传一个 `next` 的 mock 函数，看它有没有被调用即可，不需要构造一个 Handler 对象。

### 三项能力升级

把两种形态并排看，形态 B 多出来的能力只有三项，但每一项都直接对应一个前端高频场景：

| 升级点 | 形态 A | 形态 B | 谁靠它活着 |
|--------|--------|--------|-----------|
| **可处理并继续** | 处理完必须 `return` | 处理完仍可 `await next()` | 日志、埋点、鉴权后继续走业务 |
| **可后置处理** | 做不到 | `next()` 之后的代码会执行 | 统一响应包装、耗时统计 |
| **可短路** | 只能靠 `return` 结束 | 不调 `next` 即可截断 | 风控拦截、鉴权失败 |

第三项其实两种都能做，但前两项是**形态 B 独有的**。第五章的洋葱模型，讲的就是第二项能力被推到极致之后的样子。

> 💬 **面试官**：职责链模式的角色有哪几个？为什么要有个抽象 Handler？
>
> ✅ 标准答案：两个角色——Handler 抽象接口声明「处理」方法，并负责提供「把控制权交给下一个」的能力；ConcreteHandler 实现具体判断逻辑，决定处理还是传递。抽象 Handler 的作用是让调用方和链的组装者只依赖抽象——你只需要知道链头是一个 Handler、能 `handle()`，不需要知道后面挂的是哪几个具体类。
>
> 🎁 加分答案：能补一句「抽象 Handler 在现代 JS 里经常被省掉」——因为函数本来就可以作为一等公民传递，`type Handler = (ctx, next) => void` 这个类型别名已经承担了「抽象接口」的职责，比抽象类更轻。同时能说清省掉它的代价：没有基类兜底，每个 handler 都得自己记得调 `next`，漏调就是静默截断，排除起来比「继承忘了 super」更烦。

---

## 四、核心实现：十几行写一个生产可用的 compose

### 先把最小版写出来

前面已经在用 `compose([...])` 了，但还没看它长什么样。它的全部内容就这么点：

```typescript
function compose(handlers: Handler[]) {
  return function run(ctx: PrescriptionCtx): Promise<void> {
    let i = 0; // 👈 关键：i 必须在这个函数内部
    const next = (): Promise<void> =>
      handlers[i] ? handlers[i++](ctx, next) : Promise.resolve();
    return next();
  };
}
```

逐行看这几行在干什么：

- `let i = 0`：游标，记录「现在跑到第几个 handler 了」
- `const next = () => ...`：一个闭包函数，每次调用都会取出第 `i` 个 handler 并把 `i` 加一
- `handlers[i] ? ... : Promise.resolve()`：数组取完就返回一个已完成的 Promise，链自然结束
- `handlers[i++](ctx, next)`：把 `ctx` 和 **`next` 自己** 传给 handler，于是 handler 内部可以继续调用 `next()`
- `return next()`：从第 0 个开始跑

**这段代码里最重要的不是逻辑，是作用域。**

### 那个 90% 的人第一次都会写错的地方

看下面这个「看起来更简洁」的写法，把 `let i = 0` 提到了 `compose` 外层，只创建一个 `next`：

```typescript
// ❌ 错误写法
function composeWrong(handlers: Handler[]) {
  let i = 0;
  const next = (ctx: PrescriptionCtx): Promise<void> =>
    handlers[i] ? handlers[i++](ctx, next) : Promise.resolve();
  return (ctx: PrescriptionCtx) => next(ctx);
}
```

单测能过——因为单测只调一次。一上生产就出问题：

```text
第一次提交处方：validateParams → checkContraindication → checkStock → riskAudit ✅
第二次提交处方：什么都没执行，直接返回 ✅（错误地「通过」了）
```

因为 `i` 已经等于 4，`handlers[4]` 是 `undefined`，`next()` 直接返回 `Promise.resolve()`。

**最阴的地方在于：它不报错，它「顺利通过」。** 风控审核被静默跳过，处方一路畅通无阻地提交到了后台——这种 bug 比崩溃难查一百倍。

所以判断一段 compose 写得对不对，只需要问一句：**这个 `i` 是每次调用都重置，还是一辈子只有一份？**

`i` 和 `next` 都属于「一次请求的执行状态」，它们必须活在 `run(ctx)` 这次调用的作用域里。这是闭包最经典的一次正确使用——**用闭包把「跨 handler 共享的游标」封在单次调用内，既不污染外部，也不在 handler 之间暴露。**

### 返回值必须透传：最容易在重构时弄丢的一行

上面那个最小版**恰好是对的**——因为箭头函数是隐式返回，`handlers[i++](ctx, next)` 这个 Promise 被原样 `return` 出去了。外层的 `await pipeline(ctx)` 才能真等到「链跑完」。

但这个「恰好正确」很脆。几乎每个人在「把箭头函数改写成块体」或「顺手加个判断」的时候，都会把那个隐式返回丢掉：

```typescript
// ❌ 加了块体和条件判断，return 忘了写
const next = (): Promise<void> => {
  if (handlers[i]) handlers[i++](ctx, next); // 👈 没有 return
  return Promise.resolve();
};
```

后果是链**看起来照常跑完**，但每个 handler 返回的 Promise 都被丢掉了。于是：

```typescript
const timing: Handler = async (ctx, next) => {
  const start = Date.now();
  await next(); // 👈 这里等到的不是「链跑完」
  console.log(`耗时 ${Date.now() - start}ms`); // 打印的是「启动耗时」
};
```

`await next()` 等到的只是一个立刻 resolve 的空 Promise，不是链的完成信号。**耗时统计从此永远是 0-1ms，`try/catch` 也永远抓不到后面抛的异常。**

所以判断标准不是「有没有写 `await`」，而是：**这条链的最外层，最终有没有 `return` 出 handler 的 Promise。**

加上 `Promise.resolve(...)` 包一层还有第二个好处：即使某个 handler 写成了同步函数（忘了 `async`），返回值也会被规整成 Promise，`compose` 的返回类型永远稳定是 `Promise<void>`——**调用方不需要关心链上每个 handler 是同步还是异步**。这是框架层该吸收的复杂度：

```typescript
function compose(handlers: Handler[]) {
  return function run(ctx: PrescriptionCtx): Promise<void> {
    let i = 0;
    const next = (): Promise<void> => {
      const handler = handlers[i];
      if (!handler) return Promise.resolve();
      i += 1;
      return Promise.resolve(handler(ctx, next)); // 👈 return 绝不能丢
    };
    return next();
  };
}
```

### 补齐生产细节：中断、错误收集、类型

真实业务还需要三件东西，缺一件都不好用。

**第一件：统一的校验结果结构。** 让 handler 不必各自 `throw`，而是把失败信息塞进 `ctx`：

```typescript
interface PrescriptionCtx {
  drugId: string;
  dosage: string;
  patientId: string;
  stock: number;
  rejected?: string;   // 👈 谁拦的，拦的原因
  errors: string[];    // 👈 收集全部错误，一次性返回给用户
}
```

**第二件：失败即中断的封装。** 每个 handler 开头加一行 `guard`，写法统一，不会漏：

```typescript
function guard(ctx: PrescriptionCtx, reason: string): boolean {
  if (!reason) return false;
  ctx.rejected = reason;
  ctx.errors.push(reason);
  return true; // 👈 true 表示「已被拦截，不要再往下走」
}
```

**第三件：compose 里补一道保险。** 即使某个 handler 忘了判断 `ctx.rejected`，链也不该继续：

```typescript
const next = (): Promise<void> => {
  if (ctx.rejected) return Promise.resolve(); // 👈 已拦截，链整体停止
  const handler = handlers[i];
  if (!handler) return Promise.resolve();
  i += 1;
  return Promise.resolve(handler(ctx, next));
};
```

这一行是「防呆设计」。它让「中断」从每个 handler 的自觉行为，变成了链本身的保证——**只要有一环拒绝，后面全部不再执行，包括它们 `next()` 之后的代码**。

### 完整跑一遍：处方提交的四道关

把前面所有积木拼起来，就是一套能直接用的处方校验链。

先写四个 handler，每个只做一件事：

```typescript
const validateParams: Handler = async (ctx, next) => {
  if (!ctx.drugId) return void guard(ctx, '药品 ID 不能为空');
  if (!ctx.dosage) return void guard(ctx, '剂量不能为空');
  await next();
};

const checkContraindication: Handler = async (ctx, next) => {
  const conflict = await contraindicationRules.match(ctx);
  if (guard(ctx, conflict ? `用药禁忌：${conflict}` : '')) return;
  await next();
};
```

后两个同理，一个查库存、一个走风控：

```typescript
const checkStock: Handler = async (ctx, next) => {
  const stock = await inventoryService.get(ctx.drugId);
  if (guard(ctx, stock <= 0 ? '库存不足' : '')) return;
  ctx.stock = stock;
  await next();
};

const riskAudit: Handler = async (ctx, next) => {
  const risk = await riskService.audit(ctx);
  if (guard(ctx, risk ? `风控拦截：${risk}` : '')) return;
  await next();
};
```

组装并调用，调用方只剩三行：

```typescript
const submitPipeline = compose([validateParams, checkContraindication, checkStock, riskAudit]);

const ctx: PrescriptionCtx = { drugId, dosage, patientId, stock: 0, errors: [] };
await submitPipeline(ctx);

if (ctx.errors.length) return { ok: false, messages: ctx.errors };
return createOrder(ctx); // 👈 四关全过
```

现在回头看第一章那四个病灶，逐条验证：

| 原病灶 | 现在怎么解决 |
|--------|------------|
| 改一处要读懂全部 | 打开对应 handler 一个函数，20 行内 |
| 顺序写死 | 改数组顺序即可，handler 内部不动 |
| 无法复用 | 改处方场景组装 `[validateParams, checkStock]` |
| 错误处理散落 | `guard` 统一收口，compose 统一兜底 |

### 加一个 handler 有多简单

这是职责链最实际的收益。假设产品明天说：「开精神类药品必须额外上传处方照片，并且要做一次药师资格复核。」

你不需要动 `submitPrescription`，不需要动现有四个 handler，只需要新写一个：

```typescript
const requirePsychPhoto: Handler = async (ctx, next) => {
  if (!ctx.drugId.startsWith('PSY') || ctx.photoUrl) return void next();
  guard(ctx, '精神类药品需上传处方照片');
};
```

然后在数组里插到风控之前：

```typescript
const submitPipeline = compose([
  validateParams,
  checkContraindication,
  checkStock,
  requirePsychPhoto, // 👈 只加这一行
  riskAudit,
]);
```

**这就是开闭原则在职责链里的样子：对扩展开放（加 handler），对修改关闭（不动已有代码）。** 对比一下原始写法——你会在那个 30 行的函数里插一段 `if`，然后所有人都要重新读一遍。

> 💬 **面试官**：手写一个中间件 compose 吧。
>
> ✅ 标准答案：核心是「数组 + 游标 + 闭包」。返回一个函数，函数内声明 `let i = 0` 和一个 `next`，`next` 每次取出 `handlers[i]`、把 `i` 加一、把 `next` 自己作为第二个参数传给它；数组取完就 `resolve`。这 8 行就能跑。
>
> 🎁 加分答案：主动点出三个易错点——① **`i` 必须在返回的函数内部**，提到 `compose` 外层会导致第二次调用链失效，而且不报错、静默通过，是最难查的 bug；② **handler 返回的 Promise 必须 `return` 透传**，否则洋葱的后置代码执行时机失控，`await pipeline(ctx)` 会提前 resolve；③ **用 `Promise.resolve()` 包一层**，让同步 handler 也能安全混进异步链，保证签名稳定。能主动说这三个坑，说明你真的写过而不是背过。

---

## 五、洋葱模型：await next 为什么能「穿进去再出来」

### 三层中间件的完整执行顺序

先看一段最小可运行的代码。为了聚焦「执行顺序」这件事，这里把上下文简化成一个只有 `body` 的对象，签名结构和前面完全一致：

```typescript
// 只为演示顺序，把 ctx 简化为通用对象
type Ctx = { body?: string };
type Mw = (ctx: Ctx, next: () => Promise<void>) => Promise<void>;

const mw1: Mw = async (ctx, next) => {
  console.log('1 进入');
  await next();
  console.log('1 返回');
};

const mw2: Mw = async (ctx, next) => {
  console.log('2 进入');
  await next();
  console.log('2 返回');
};
```

第三个也是最内层，它产出结果之后仍然调 `next()`——此时数组已经取完，`next()` 会立刻 resolve，于是它能接着走自己的后半段：

```typescript
const mw3: Mw = async (ctx, next) => {
  console.log('3 进入');
  ctx.body = '业务结果'; // 👈 最内层产出结果
  await next();          // 👈 后面没有 handler 了，直接返回
  console.log('3 返回');
};

await compose([mw1, mw2, mw3])({});
```

控制台输出是这六行，顺序一个都不能错：

```text
1 进入
2 进入
3 进入
3 返回
2 返回
1 返回
```

**前半段正序（1→2→3），后半段逆序（3→2→1）。** 这就是「洋葱模型」这个名字的全部含义：你从外层一层层剥进去，剥到芯之后再一层层退出来。

![](https://raw.githubusercontent.com/koajs/koa/master/docs/middleware.gif)

这张 GIF 来自 Koa 官方仓库的文档配图，它动态演示了一次请求如何穿过三层中间件：箭头先从上往下逐层进入（对应每个中间件的 `await next()` 之前），到达最内层后再从下往上逐层返回（对应 `await next()` 之后的代码），整个轨迹正好是一个纵向切开的洋葱。

### 为什么要用「调用栈」来解释

很多人把洋葱理解成「先执行所有前置，再执行所有后置」——这个理解会骗你。

它不是两个阶段，**它是一次嵌套的函数调用**。`mw1` 里的 `await next()` 是一次真实的、等待返回的调用，`mw2` 在它的调用栈里面；`mw2` 的 `next()` 又是次调用，`mw3` 在更里面。

所以真实的栈是三层：

| 时刻 | 调用栈（从外到内） | 正在执行 |
|------|------------------|---------|
| 打印「1 进入」后 | mw1 | mw1 前半段 |
| 打印「2 进入」后 | mw1 → mw2 | mw2 前半段 |
| 打印「3 进入」后 | mw1 → mw2 → mw3 | mw3 前半段 |
| 打印「3 返回」 | mw1 → mw2 → mw3 | mw3 后半段 |
| 打印「2 返回」 | mw1 → mw2 | mw2 后半段 |
| 打印「1 返回」 | mw1 | mw1 后半段 |

这个视角的价值在于：**你能一眼看出「谁在等谁」**。`mw1` 打印「1 返回」时，`mw2` 和 `mw3` 都已经从栈上弹出了——它们彻底结束了，`mw1` 才是最后收尾的那一个。

这也解释了为什么第一章那句话要死抠语义：`next()` 不是「交给下一个然后我结束」，而是「交给下一个，我在这里等」。**如果它是前者，`next()` 后面那半段代码就永远没有执行机会。**

### 后置处理：洋葱唯一不可替代的价值

有了「等回来」这个能力，中间件就能干两件前置处理干不了的事。

**第一件：包住整个链做错误兜底。** `try/catch` 要包住 `next()`，才能接住链后面任意一环抛出的错误：

```typescript
const errorBoundary: Handler = async (ctx, next) => {
  try {
    await next(); // 👈 包住整条链
  } catch (err) {
    ctx.status = 500;
    ctx.body = { code: 5000, message: (err as Error).message };
  }
};
```

**第二件：统计整条链的耗时。** 必须在 `next()` 前后各取一次时间：

```typescript
const timing: Handler = async (ctx, next) => {
  const start = performance.now();
  await next(); // 👈 等链全部跑完
  const cost = performance.now() - start;
  ctx.costMs = Math.round(cost);
};
```

### 一个只在生产环境才暴露的反例

耗时统计是最好写的，也是最容易写错的。看这段代码：

```typescript
// ❌ 错误：next() 前面就上报了
const badTiming: Handler = async (ctx, next) => {
  const start = performance.now();
  ctx.costMs = Math.round(performance.now() - start); // 👈 此刻链还没开始跑
  await next();
};
```

`ctx.costMs` 永远是 0 或 1。因为这一行执行时，`next()` 还没被调用，整条链一步都没跑。

更隐蔽的一种，是把上报放在 `next()` 之后但**忘了 `await`**：

```typescript
// ❌ 错误：没 await，等于没等
const badTiming2: Handler = async (ctx, next) => {
  const start = performance.now();
  next(); // 👈 漏了 await
  logger.report(performance.now() - start); // 报的是「启动耗时」，不是「执行耗时」
};
```

这两种错误在功能测试里都发现不了——接口照常返回数据，日志照常打出来，只是那个数字是假的。**所以洋葱模型不只是「顺序知识」，它是「你必须理解 `await` 在这里意味着什么」的知识。**

🔧 **真实场景**：处方提交接口曾经遇到一次线上问题——风控服务偶尔超时，但监控上看不到任何异常，耗时统计一直是 200-300ms。排查半天才发现，埋点中间件的 `next()` 漏了 `await`，报的是「中间件调度耗时」而不是「请求总耗时」。补上 `await next()` 之后，真实耗时暴露出 4-8 秒的长尾——**问题不是「埋点写错了」，是「埋点写错了导致问题看不见」**。这类 bug 的代价不在一处，而在它掩盖了后面所有的问题。

### 一张表：前置处理和后置处理怎么分工

这是写中间件时最容易拍脑袋的地方，记住这张表就不用想：

| 处理时机 | 典型职责 | 代码位置 | 出错后果 |
|---------|---------|---------|---------|
| 前置 | 鉴权、限流、参数校验、日志开始 | `next()` 之前 | 该拦的没拦住 |
| 后置 | 响应包装、耗时统计、错误兜底、缓存写入 | `next()` 之后 | 统计失真、错误漏接 |
| 包住 | 异常捕获、事务提交/回滚 | `try { await next() }` | 异常穿透到框架层 |

**一个判断口诀：如果这件事依赖「链后面的结果」，它就必须写在 `next()` 之后并 `await` 它。** 耗时、响应包装、缓存、事务——全都属于这一类。

> 💬 **面试官**：Koa 的洋葱模型和普通职责链有什么区别？
>
> ✅ 标准答案：普通职责链（GoF 原版）是单向传递——每个 handler 要么处理、要么传给下一个，处理完就结束，不存在「回来」这一步。洋葱模型是它的变体：`next()` 返回的是一个 Promise，`await next()` 让外层 handler 在链跑完后**恢复执行**，所以每个 handler 都有「前半段 + 后半段」两段逻辑，执行顺序变成「正序进入、逆序返回」。差别不在结构，在**控制流能不能回到上一层**。
>
> 🎁 加分答案：能讲清它的工程后果——因为能回来，中间件才能做「依赖后续结果」的事，比如统一响应包装、耗时统计、`try/catch` 兜底、事务提交。这些都是单向职责链做不到的。再补一句实现层面的关键：这个能力完全来自 `await`，`next()` 返回 Promise 且被 await，才让外层挂起等待；如果不 await，外层立刻继续往下跑，洋葱就不成立，耗时统计会退化成「启动耗时」。

---

## 六、易混淆辨析：五组必考对比

这一章是本篇最该反复读的部分。职责链和它旁边那几个模式，结构上都能写成「一层套一层」，一旦分不清意图，面试官问一句就露底。

下面五组是本系列反复强调、也是面试最爱拿来互相追问的对比，最后附一组 Express 与 Koa 的延伸辨析。

### 职责链 vs 中间件：是同一个模式吗

先把结论放前面：**中间件是职责链的变体，不是职责链本身。**

判断依据就是第二章那个「二选一」：

| 判断维度 | 纯职责链（GoF） | 中间件 |
|---------|---------------|--------|
| 处理与传递 | 二选一 | 两者都做 |
| 请求被处理几次 | 最多一次 | 每层都能处理 |
| 能否后置 | 不能 | 能 |
| 链由谁组装 | 调用方手串 `setNext` | 框架按注册顺序 |

如果面试官问「它们是同一种模式吗」，答「是变体」比答「是同一个」安全得多——因为你紧接着能补一句「差在能不能既处理又传递」，这一句就是分。

反过来，如果只答「不是同一个」，听起来像在抠字眼。真正有信息量的表述是：**内核相同（请求沿链传递、发起方不认识处理方），形态不同（二选一 vs 可叠加）。**

### 职责链 vs 装饰器：都「包一层」，差在哪

这两个最容易混，因为代码写出来几乎一样——都是「一个函数包住另一个函数」。

差别在**意图**和**链的形态**：

| 维度 | 装饰器 | 职责链（中间件） |
|------|--------|----------------|
| 目的 | 给对象**增加职责** | 决定请求**谁处理 / 放不放行** |
| 下一层是否必然执行 | 必然执行 | 可短路（不调 `next`） |
| 什么时候组链 | 编译期 / 构建期就定死 | 运行期按注册动态组装 |
| 典型例子 | `withLogging(fn)`、`@Component` | Koa 中间件、axios 拦截器 |

一个记法：**装饰器永远会执行完（它只是「加料」），职责链随时可能被截断（它要「把关」）。** 你写 `withLogging` 时从没想过「日志这一层可能让函数不执行」，但你写风控中间件时，天天在想「什么条件下不调 `next`」。

### 职责链 vs 策略：一个还是全部

这一组最简单，但也最常被答错，因为两者都能「消灭 if-else」。

- **策略**：从一堆算法里**选一个**执行。是「点菜」
- **职责链**：请求**依次经过**每一环，或在中途被拦。是「过安检」

判据只有一句：**问自己「是不是只要一个节点干活？」** 是，就是策略；不是（每一环都要参与），就是职责链。

⚠️ 一个常见的错答：「表单校验用策略模式」。要看场景——如果是「按支付方式选不同的校验规则」，选一个，是策略；如果是「必填 → 长度 → 格式 → 异步唯一性」依次都要过，那就是职责链。**很多人把校验链说成策略，就是因为没区分「选一个」和「依次过」。**

### 职责链 vs 观察者：单线传递 vs 广播

这一组看着不相关，但因为都能「解耦发送方和接收方」，常被放在一起问。

| 维度 | 职责链 | 观察者 |
|------|--------|--------|
| 传递方式 | **单线**，一个接一个 | **广播**，所有订阅者都收到 |
| 能否中断 | 能（不调 `next`） | 一般不能（除非显式去掉订阅） |
| 处理方数量 | 可能只有一部分参与 | 全部订阅者都参与 |
| 顺序是否重要 | 极重要（顺序决定拦截时机） | 通常不重要 |

一句话：**职责链是「击鼓传花」，观察者是「大喇叭」。**

### 职责链 vs 命令：传请求 vs 装请求

为下一篇埋个点。这两个都在「解耦请求和发起者」，但方向完全不同：

- **职责链**：请求**从一头传进去**，沿着链走，谁拦谁负责——关心的是「谁处理、怎么拦」
- **命令**：请求**被封装成对象**，可以排队、存日志、撤销——关心的是「请求本身能不能被存储和回放」

一个温柔的判断方法：如果你的需求里有「撤销」「重做」「任务队列」「延迟执行」，那你想的其实是命令模式，不是职责链。职责链解决的是「这一串检查怎么串起来」，命令解决的是「这个动作怎么变成一等公民」。

### Express 和 Koa 的中间件，差在哪

这一组是 Node 侧的高频延伸问，顺带说清，不展开源码（那部分留给《Node.js 全栈》系列）：

| 维度 | Express | Koa |
|------|---------|-----|
| 中间件签名 | `(req, res, next)` | `(ctx, next)` |
| 异步支持 | 回调，`next()` 不返回 Promise | 原生 `async/await`，`next()` 返回 Promise |
| 能否后置 | 需要监听 `res.on('finish')` 绕 | `await next()` 之后直接写 |
| 错误处理 | 四参数中间件 `(err, req, res, next)` | `try/catch` 包住 `await next()` |

核心差别就一句：**Express 的 `next()` 是「通知下一个开始跑」，Koa 的 `next()` 是「等下一个跑完再回来」。** 这也是为什么 Koa 敢说自己「更优雅」——洋葱模型不是设计出来的风格，是 `await` 白送的。

> 💬 **面试官**：职责链、装饰器、策略这三个模式，你能分别说说区别吗？
>
> ✅ 标准答案：三者都是「把变化从主流程里抽出来」，但抽的东西不同。**策略**抽的是「算法」——同一件事有多种做法，运行时选一个；**装饰器**抽的是「增强」——在不改原对象的前提下叠加上额外职责，每一层必然执行；**职责链**抽的是「处理流程」——请求沿链传递，每一环决定处理还是继续，可以中途截断。
>
> 🎁 加分答案：能给一句更底层的归纳——**策略是「选择」，装饰器是「叠加」，职责链是「传递」**。再补一个易错的实证：表单校验如果只是「必填/长度/正则逐条过」，那是职责链；如果是「按业务类型切不同的整套规则」，那是策略。能举出这个例子，说明你不是在背定义，而是真的在设计时用过这三种结构做取舍。

---

## 七、前端工程落地：五个你天天在用的形态

前面把模式讲完了。这一章回答一个更实际的问题：**这些东西在我每天写的代码里长什么样？**

### axios 拦截器：为什么请求拦截器是逆序的

这是本篇开头那个面试题的正面回答，也是最高频的追问点。

先记住结论，再理解原因：

- **请求拦截器**：按注册顺序的**逆序**执行（后注册的先跑）
- **响应拦截器**：按注册顺序的**正序**执行

很多人以为这是「设计者随意定的」，其实是被内部的组装方式逼出来的。

axios 在发请求时，会先造一条 Promise 链：起点是 `Promise.resolve(config)`，然后依次往里塞拦截器。**响应拦截器**是往后 `push` 的——先注册的先拼进链，所以先执行，正序。

而**请求拦截器**是往前 `unshift` 的——后注册的会被插到链的**最前面**，所以后注册的先执行，逆序。

用一段等价代码就很好懂：

```typescript
let chain: Array<(v: any) => any> = [];

// 请求拦截器：后注册的插到最前
const useRequest = (fn: (v: any) => any) => chain.unshift(fn); // 👈 逆序的根源

// 响应拦截器：后注册的追加到最后
const useResponse = (fn: (v: any) => any) => chain.push(fn);

useRequest((c) => { console.log('A'); return c; });
useRequest((c) => { console.log('B'); return c; }); // 👈 B 后注册，但先执行

// 结果：B → A
```

**为什么设计成`unshift`？** 因为请求拦截器的语义是「越靠后注册的，越接近请求发出的那一刻」。最后一个注册的拦截器，应该处理最「新鲜」的、即将发出去的 config。

🔧 **真实场景**：一个 axios 实例里注册了两个请求拦截器——先注册的是「给所有请求加 traceId」，后注册的是「token 过期时静默刷新，并把新 token 塞进 header」。因为逆序，刷新 token 会先跑，拿到新 token 后才加 traceId。如果顺序反了，你会往一个即将被刷新替换掉的旧 config 上加 traceId，重试时 traceId 就丢了——这类 bug 只在 token 快过期的时刻出现，测试很难覆盖。

> 💬 **面试官**：axios 的请求拦截器和响应拦截器，执行顺序一样吗？为什么？
>
> ✅ 标准答案：不一样。请求拦截器是逆序（后注册的先执行），响应拦截器是正序（先注册的先执行）。原因是 axios 内部把两者拼到同一条 Promise 链上时用了不同的插入方式：请求拦截器用 `unshift` 插到链头，响应拦截器用 `push` 追加到链尾。所以注册顺序直接决定了执行顺序，且两者方向相反。
>
> 🎁 加分答案：能讲清「为什么这么设计」——请求拦截器的语义是越接近发送时刻越优先，所以后注册的要先跑；响应拦截器的语义是越早注册的越先拿到响应，符合「先设置的处理逻辑先执行」的直觉。再补一句工程影响：依赖这个顺序的典型场景是 token 刷新拦截器，它必须后注册才能最先拿到 config，否则重试链路里的字段会丢。

### DOM 事件：浏览器原生的职责链

事件传播是职责链在浏览器里最原生的实现，而且它把「链」这个概念推到了极致——**同一批节点会被走两遍**。

一次点击，节点集合是固定的（从 `window` 一路到目标元素），但传播分成三个阶段：

| 阶段 | 方向 | 起点 | 终点 |
|------|------|------|------|
| 捕获阶段 | 从外到内 | window | 目标元素的父级 |
| 目标阶段 | — | 目标元素 | 目标元素 |
| 冒泡阶段 | 从内到外 | 目标元素 | window |

这正好对应我们讲的两种形态：

- **捕获 = 纯职责链**：从外向内单向传递，每层要么处理、要么放手
- **捕获 + 冒泡 = 洋葱模型**：同一层被走两次，一次向下一次向上

![](https://javascript.info/article/bubbling-and-capturing/eventflow.svg)

这张图用表格建模了一次 DOM 事件的完整传播路径：最上方是 `Window`、`Document`，向下逐层是 `<html>`、`<body>`、`<table>`、`<tbody>`、`<tr>`、`<td>`，最下方那个带颜色的椭圆就是被点击的文本节点。红色箭头（Capture Phase）标出的是从 window 一路向下的捕获路径，绿色箭头（Bubbling Phase）标出的是从目标节点回到 window 的冒泡路径，中间的「Target Phase」就是事件真正到达目标的那一个瞬间。

而且「中断」这件事也有现成的对照：

| 代码 | 语义 | 对应职责链中的 |
|------|------|--------------|
| 不阻止任何东西 | 继续传递 | 调用了 `next()` |
| `stopPropagation()` | 停止继续传递，但不影响**同层其他监听器** | 不调 `next()` |
| `stopImmediatePropagation()` | 停止传递，且同层剩下的监听器也不执行 | 不调 `next()` + 清空本层链 |

而 `addEventListener` 的第三个参数，本质上是在决定「**把这个 handler 挂在链的哪一段**」：

```typescript
// 挂在「进入」那半段（捕获阶段）
el.addEventListener('click', handler, true);

// 挂在「返回」那半段（冒泡阶段），默认值
el.addEventListener('click', handler, false);
```

🔧 **真实场景**：药品列表用事件委托，只在容器上挂一个 `click`。如果容器里有「删除药品」按钮，而外层还有个「点击整行跳详情」，不加 `stopPropagation()` 就会点删除的同时跳了详情页——这不是「事件冒泡的坑」，这是**你没意识到自己在一条链上，也没决定在哪一环截断**。

### Redux middleware：最标准的洋葱写法

Redux 的中间件签名是这个：

```typescript
type Middleware = (store: Store) => (next: Dispatch) => (action: Action) => any;
```

三层柯里化看着唬人，但它就是我们第五章那个 `(ctx, next) => Promise<void>`——只是把 `store` 单独提前注入了一层。

`next(action)` 前后可以各加逻辑，这正是洋葱：

```typescript
const logger: Middleware = (store) => (next) => (action) => {
  console.log('dispatch 前', action.type); // 👈 前置
  const result = next(action);             // 👈 交出去
  console.log('dispatch 后', store.getState()); // 👈 后置，能拿到新 state
  return result;
};
```

注意最后那行 `store.getState()`——它拿到的已经是 reducer 处理完的**新 state**。这个能力完全来自「`next` 返回后才继续执行」，和 Koa 的耗时统计是同一件事。

### Webpack loader：从右到左的 compose

`module.rules` 里一串 loader，执行顺序是**从右到左、从下到上**：

```javascript
{
  test: /\.tsx?$/,
  use: ['style-loader', 'css-loader', 'ts-loader'] // 👈 执行顺序：ts → css → style
}
```

为什么是反的？因为 loader 本质是**函数式 compose**：最终产物是 `styleLoader(cssLoader(tsLoader(source)))`。最内层最先执行，也就是数组最后一个。

这和职责链有一个关键区别：**loader 是「函数的嵌套调用」，不是「运行期传递」**——链在构建配置阶段就定死了，不能在运行时决定「跳过某个 loader」。所以严格说，loader 更接近**装饰器组合**，而不是职责链。

但它值得放在这一章，因为它让「compose 的方向」这个抽象概念变得具体：**你在 reducer/docs 里看到「从右到左」，几乎总是函数 compose 的结果。**

### 业务自建：什么时候值得拉一条链

最后给一个判断标准。不是所有「多步骤」都该上职责链，够了再上：

| 信号 | 说明 | 该不该上链 |
|------|------|----------|
| 步骤 ≥ 4 | 超过 4 步的串行处理 | 值得 |
| 步骤会增减 | 产品经常加/减检查项 | 强烈值得 |
| 步骤顺序会变 | 不同场景顺序不同 | 强烈值得 |
| 每步需要独立测试 | 想单测单个检查 | 值得 |
| 只有 2 步，且永远不变 | 就两个 `if` | 不值得，直接写 |

职责链的代价是**可读性下降**——你在 `submitPrescription` 里看不到流程了，得跳到数组定义处才知道走了哪些关。所以「两步就完事」的场景上链，纯属为了模式而模式。

🔧 **真实场景**：药品图片上传前的处理链——格式校验 → 尺寸压缩 → 加水印 → 敏感图检测 → 上传。五个环节，业务上还在不断加（后来加了「按科室打码」），任何一环失败都要中断并给出具体原因。这是职责链最合适的形态：**步骤多、会增长、每一步的失败原因都要单独告诉用户。**

> 💬 **面试官**：你在项目里怎么判断该不该用职责链？
>
> ✅ 标准答案：看三个信号——步骤数量够多（4 步以上）、步骤会动态增减或换序、每一步需要独立的错误语义。如果只是两三个固定的判断，直接写 `if` 更清楚，上链反而增加了「要跳到别处才能看懂流程」的成本。
>
> 🎁 加分答案：能说出代价——职责链把「流程」从代码的阅读顺序里抽走了，可读性一定下降。所以成熟的用法是「链只负责编排，每一步的逻辑留在自己的文件里，并且每一步的失败原因必须能透出到调用方」。如果一段链跑完之后你只知道「失败了」而不知道为什么失败，那这条链的设计是失败的。

---

## 八、面试高频问：三个主问题 + 追问链

前面各章的面试视角是「零散穿插」，这一章把最常被问的三个问题集中拆开，每题给出「标准答案 → 追问 → 加分点」的完整链条。**面试的真实难度不在第一问，在追问。**

### 职责链和中间件是什么关系？它们是同一种模式吗

**一问**（标准答案）：中间件是职责链的变体。职责链的内核是「请求沿一条可变链传递，发起方不认识处理方」；GoF 原版要求每一环在处理和传递之间二选一，而中间件允许既处理又继续传递，还能在 `next()` 之后做后置处理。

**追问一：那 GoF 为什么原版要设计成二选一？**

答：因为它假设的场景是「**找到一个人处理就够了**」——比如审批流、日志分级、客服升级。这类场景里，请求一旦被处理，继续往下传反而会造成重复处理。「二选一」既是约束，也是保护。

而前端的场景是「**一排人流水作业**」——一个请求要过日志、鉴权、限流、校验、业务、响应包装，每一环都得参与。所以前端把这个约束放开了。**不是 GoF 设计得不好，是场景变了。**

**追问二：放开这个约束，代价是什么？**

答：代价是「谁负责」变模糊了。纯职责链里，最后一个处理请求的人就是责任人；中间件里，每一环都动过 `ctx`，出了问题要沿着链回溯才能定位。这就是为什么中间件体系必须配一个好的 `ctx` 结构和统一的错误语义。

**加分点**：能说出「形态是被场景逼出来的，不是设计者的审美选择」，这个视角比背定义有价值得多。

### Koa 的洋葱模型和普通职责链有什么区别

**一问**（标准答案）：普通职责链是单向传递，处理完就结束，不存在「回来」这一步。洋葱模型依靠 `await next()` 让外层中间件在链跑完后恢复执行，所以每个中间件有「前半段 + 后半段」两段逻辑，执行顺序是「正序进入、倒序返回」。

**追问一：不 `await next()` 会怎样？**

答：外层不会等，立刻继续往下跑。后果有两层：

- 洋葱结构不成立——`next()` 之后的代码会在链还没跑完时就执行
- 这直接导致后置处理全错：耗时统计报的是「启动耗时」，`try/catch` 抓不到后面抛的异常，响应包装拿到的是空的 `ctx.body`

而且**它在功能测试里发现不了**——接口照常返回，日志照常打，只是那个数字是假的。

**追问二：那如果某个中间件故意不调 `next()` 呢？**

答：那是**合法用法**，叫短路。鉴权失败、风控拦截就该这么写——不调 `next()`，链就此结束，后面的中间件一步都不执行。所以「不调 `next`」和「忘了 `await next`」是两个完全不同的事：前者是有意的拦截，后者是无意的失控。区分它们的唯一方式，是看这个中间件在什么条件下不调。

**加分点**：能主动区分「故意短路」和「忘了 await」，说明你不是在背「洋葱模型」四个字，而是真的踩过这两种情况。

### 职责链、策略、命令都能解耦请求处理，区别在哪

**一问**（标准答案）：三者抽出来的东西不同。**策略抽算法**——同一件事有多种做法，运行时选一个；**职责链抽处理流程**——请求沿链传递，每一环决定处理还是继续，可中断；**命令抽请求本身**——把动作封装成对象，可排队、可存日志、可撤销。

**追问一：那「表单校验」到底算哪个？**

答：看场景。如果是「必填 → 长度 → 格式 → 异步唯一性」逐条都要过，任何一条失败就停，那是**职责链**；如果是「按支付方式选不同的校验规则集」，那是**策略**。

这个追问的陷阱在于：很多人一看到「多种校验规则」就答策略，但实际业务里的校验链绝大多数是「依次过」，不是「选一个」。

**追问二：那 Redux 的 action 是哪个？**

答：命令模式。`dispatch({ type: 'ADD_TO_CART', payload })` 是把「加购物车」这个动作封装成了一个可存储、可回放、可被 middleware 加工的对象。而 Redux 的 middleware 体系本身是职责链（洋葱）——**同一个架构里可以同时存在多个模式，这是常态，不是矛盾。**

**加分点**：能说清「一个系统里多个模式共存」，比强行给每个东西贴唯一标签更接近真实工程。

### 追加实战题一：手写一个 compose

```typescript
function compose(handlers: Handler[]) {
  return function run(ctx: PrescriptionCtx): Promise<void> {
    let i = 0; // 👈 必须在函数内部
    const next = (): Promise<void> => {
      if (ctx.rejected) return Promise.resolve(); // 👈 防呆：已拦截则整体停止
      const handler = handlers[i];
      if (!handler) return Promise.resolve();
      i += 1;
      return Promise.resolve(handler(ctx, next)); // 👈 Promise 透传
    };
    return next();
  };
}
```

**评分点**（面试官真正在看的三件事）：

- `i` 有没有写在返回的函数内部——写在外面，第二次调用链就失效，且**不报错、静默通过**
- 有没有把 handler 的返回值 `return` 出去——不透传的话，`await pipeline(ctx)` 会在链刚启动时就 resolve
- 有没有用 `Promise.resolve()` 兜一层——让同步 handler 也能安全混进异步链

**加分点**：主动说「我会加一道 `ctx.rejected` 的检查，让中断从每个 handler 的自觉行为变成链本身的保证」。这一句直接体现你写过生产代码。

### 追加实战题二：axios 拦截器顺序为什么是反的

**标准答案**：axios 内部把请求拦截器和响应拦截器拼到同一条 Promise 链上，请求拦截器用 `unshift` 插到链头，响应拦截器用 `push` 追加到链尾。所以请求拦截器逆序、响应拦截器正序。

**追问：为什么请求拦截器要插到链头？**

答：因为语义上「越晚注册的越接近请求发出的那一刻」。最后注册的拦截器处理的是最「新鲜」的 config，它应该先跑。

**加分点**：能举出真实依赖——token 静默刷新拦截器必须后注册才能最先拿到 config，否则它替换掉 token 之后，先注册的拦截器加的字段（traceId 之类）就留在了被丢弃的旧 config 上。这类 bug 只在 token 快过期时出现，测试很难覆盖。

---

## 💡 一张图总结（面试速记表）

| 要点 | 一句话内核 | 考察频率 |
|------|-----------|---------|
| 职责链的本质 | 请求沿可变顺序的链传递，发起方不认识处理方 | ⭐⭐⭐ 必考 |
| 纯职责链 vs 中间件变体 | 前者「处理或传递二选一」，后者「既处理又传递」 | ⭐⭐⭐ 必考 |
| 洋葱模型 | `await next()` 让外层挂起，形成「正进倒出」的嵌套调用 | ⭐⭐⭐ 必考 |
| compose 的坑 | `i` 必须在返回函数内部，否则第二次调用静默跳过全链 | ⭐⭐⭐ 必考 |
| axios 拦截器顺序 | 请求逆序（`unshift`）、响应正序（`push`） | ⭐⭐ 高频 |
| 职责链 vs 装饰器 | 装饰器必然继续（加料），职责链可截断（把关） | ⭐⭐ 高频 |
| 职责链 vs 策略 | 策略选一个执行，职责链依次全过 | ⭐⭐ 高频 |
| 职责链 vs 观察者 | 链是单线击鼓传花，观察者是广播 | ⭐ 中频 |
| DOM 事件传播 | 捕获 = 纯职责链，捕获 + 冒泡 = 洋葱 | ⭐⭐ 高频 |
| 该不该上链的判断 | 步骤 ≥4、会增减换序、每步需独立错误语义 | ⭐ 中频 |

> 💡 记住这条主线：**职责链不是「一串 if」，而是「把流程从代码位置里抽出来」。** 抽出来之后，顺序可以改、环节可以插、错误可以统一收口——这才是它值钱的地方。至于你在调用现场看不到流程长什么样了，那是它的代价，不是它的赠品。

---

## 📝 留个问题

打开你手头项目里任意一个「看起来只是普通函数」的工具方法，问自己一句：**它内部是不是串了好几步，而这几步里有两步以上是「以后可能会增减或换序」的？**

如果有，你就找到了一个「其实是职责链但没人认出来」的地方。把它抽成链的收益可能不只是好维护——更常见的是，**你会第一次看清这套流程到底有多少步**。很多「祖传逻辑」的复杂度，是被一个 `if` 包一个 `if` 藏起来的，抽成链的那一刻才暴露出来。

把你的发现写在评论区，我们一起看看有多少人的项目里藏着一条没被承认的链 👇

---

## 参考资料

https://refactoring.guru/design-patterns/chain-of-responsibility （职责链模式图解，含 UML 结构与多语言示例）

https://github.com/koajs/compose （Koa 的 compose 实现，约 50 行，是学习中间件变体的最佳范本）

https://github.com/koajs/koa/blob/master/docs/guide.md （Koa 官方中间件指南，洋葱模型的权威说明）

https://github.com/axios/axios/blob/main/lib/core/Axios.js （axios 拦截器组装逻辑，`unshift` / `push` 就在这里）

https://developer.mozilla.org/zh-CN/docs/Web/API/Event/stopPropagation （MDN 事件传播与中断 API）

https://redux.js.org/usage/writing-logic-thunks （Redux middleware 的洋葱式结构）

《设计模式：可复用面向对象软件的基础》 Erich Gamma 等四人组著，1994（GoF 23 种模式的权威出处）

《JavaScript 设计模式与开发实践》 曾探 著（前端场景化讲解，中文资料首选）

> 推荐搜索关键词：「职责链模式 中间件 变体 区别」「Koa 洋葱模型 await next 原理」「axios 拦截器 执行顺序 逆序」「手写 compose 中间件」「DOM 事件捕获 冒泡 三个阶段」「Redux middleware 洋葱」。

---

> 🔖 这是「前端设计模式」系列第 13 篇。上一篇《策略模式：从表单校验到 Hook 封装的算法替换术》；下一篇《命令模式：撤销重做、任务队列与 Redux Action》——聊一个和职责链最容易被搞混的模式，以及「请求」怎么才能变成一个能被存储、排队、撤销的对象。
