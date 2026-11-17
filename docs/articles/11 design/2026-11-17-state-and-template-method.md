# 状态与模板方法模式：用结构取代 if-else 与流程复用（面试收藏级）

> **副标题**：状态模式管理「状态怎么迁移」，模板方法固定「骨架不能改、细节可以改」

> 面试官在白板上画了四个状态、五条箭头，然后把笔递给你：「处方订单从待审核到已发药，中间还能被拒，你来写这段流转逻辑。」你写下第一个 `if`，第二个 `if`，第三个 `elif`……写到第七个分支时，面试官打断你：「如果明天产品要加一个『已退回』状态，你要改几行？」你低头看了看自己那半个屏幕的条件判断，说了句「改几处」。他心里已经打完分了。这篇文章要补的，就是这两个被低估的模式——它们各自解决 if-else 的一种病，而大多数人只记住了它们的名字。

---

## 🎯 这篇文章解决什么问题

`if-else` 从来不是原罪。真正的原罪是**用条件判断去承载本该由结构承载的知识**。

这篇文章讲两个模式，它们治的是同一种病的两种症状：

- **状态模式**治的是「**行为随状态变**」——同一个方法，在待审核时该做的事和在已发药时该做的事完全不同，而状态之间还会自己迁移。写成 if-else，就是一棵越长越歪的判断树。
- **模板方法模式**治的是「**流程骨架重复**」——五个步骤的顺序永远不变，只有其中一步的实现因业务不同而不同。写成 if-else 或复制粘贴，就是五份 90% 相同、10% 不同的代码。

全篇只有一条主线：**把「变化」交给结构，把「不变」留在骨架里。** 状态模式把变化的维度（现在是哪个状态）抽成对象；模板方法把不变的维度（流程顺序）锁在父类。一散一聚，正好互补——这也是它们被合并成一篇的原因。

读完之后你手上会有三样东西：一张状态模式的判断清单、一套能上生产的状态机写法、一张「什么时候用 if-else、什么时候用策略、什么时候用状态、什么时候用模板方法」的选型表。

---

## 一、场景切入：一张处方单与三种问诊

### 处方单的四个状态，和一棵失控的判断树

医疗后台的处方订单，状态流转是这样的：

```text
待审核 ──审核通过──> 已通过 ──药房发药──> 已发药 ──患者签收──> 已完成
   │
   └──审核驳回──> 已拒绝
```

规则不算复杂，但真实业务里还有一堆隐含约束：

- 「待审核」的处方**可以**被审核通过或被驳回，但**不能**被发药
- 「已通过」的处方**可以**被发药，**不能**再被驳回（审核已经过了）
- 「已发药」的处方**不能**被任何人改状态，只能等签收
- 「已拒绝」是终态，任何操作都该被拒绝

第一版代码通常长这样：

```typescript
class PrescriptionOrder {
  status: 'pending' | 'approved' | 'rejected' | 'dispensed' | 'completed' =
    'pending';

  approve() {
    if (this.status === 'pending') {
      this.status = 'approved';
    } else {
      throw new Error('当前状态不允许审核');
    }
  }

  reject() {
    if (this.status === 'pending') {
      this.status = 'rejected';
    } else {
      throw new Error('当前状态不允许驳回');
    }
  }

  dispense() {
    if (this.status === 'approved') {
      this.status = 'dispensed';
    } else {
      throw new Error('当前状态不允许发药');
    }
  }
}
```

这段代码现在还能看。问题不在它「错」，而在于**它的扩展成本是指数级的**。

### 三个病灶，都在「加一个状态」时爆发

**病灶一：非法跳转靠人肉检查。** 每个方法开头都要写一遍「我现在是不是允许的状态」。五个方法五个判断，加一个状态就要回头检查五遍——而且你永远不知道有没有漏。真正的 bug 不是「被我拦住了」，是「我忘了拦」。

**病灶二：同一个状态的知识散落在五处。** 「已通过可以发药、不能再驳回」这条业务规则，被拆成了 `dispense()` 里的一个分支和 `reject()` 里的一个分支。想知道「已通过到底能做什么」，你得把整个类读一遍。

**病灶三：新增状态时，改动面不可控。** 产品说要加「已退回」——从哪个状态能退回？退回后能做什么？这套知识现在没有落点，你只能在五个 `if` 里各加一条，然后祈祷没漏。

🔧 **真实场景**：一条业务线曾把处方审核写成一个 300 行的 `updateStatus(next)` 方法，内部是一个 `switch (current)` 嵌套 `switch (next)`。上线半年加了三个状态，代码变成 700 行，谁都不敢动。最后出的事故是——**从「已拒绝」的处方被撤回成了「已通过」**。原因不是没写校验，而是在新增「已撤回」状态时，某个分支的 `case` 忘了加 `break`。

这就是状态模式要解决的问题：**让「某个状态能做什么」在代码里有一个唯一的、看得见的落点。**

顺手给个判断：如果你现在能在脑子里把「待审核能做什么、已通过能做什么」列成一张表——**那这张表在代码里也应该存在**。状态模式就是让这张表从你的脑子里，落实到代码里。

### 三种问诊，一套骨架

换个场景。图文问诊、电话问诊、视频问诊，业务流程是这样的：

```text
建档 ──> 候诊排队 ──> 接诊 ──> 开处方 ──> 结束
```

三种类型的**前两步和最后两步完全一样**：都要先建病历档案、都要进候诊队列、都要开处方、都要走结束结算。**只有「接诊」这一步不同**：

- 图文问诊：IM 消息通道，医生异步回复，超时自动关闭
- 电话问诊：呼叫中心外呼，接通后计时
- 视频问诊：WebRTC 房间，需要推拉流

第一版代码通常是三份复制粘贴：

```typescript
async function startTextConsult(order: ConsultOrder) {
  const record = await createRecord(order);
  await joinQueue(record);
  await openImChannel(order);       // 只有这里不同
  const rx = await issuePrescription(record);
  await finishConsult(record, rx);
}

async function startPhoneConsult(order: ConsultOrder) {
  const record = await createRecord(order);
  await joinQueue(record);
  await dialOut(order);             // 只有这里不同
  const rx = await issuePrescription(record);
  await finishConsult(record, rx);
}
```

三份代码，二十行里有十六行是重复的。现在产品说：「结算前要加一步满意度问卷。」你要改几处？三处。如果明天加了「复诊」类型，你要新增几份？一份，其中十六行继续重复。

**这就是模板方法要解决的问题：** 把骨架写一次，把差异点留成唯一的扩展口。骨架改了只改一处，新增类型只写差异点。

### 两个场景，两个问题

把两个场景并排放：

| 场景 | 变的是什么 | 不变的是什么 |
|------|-----------|-------------|
| 处方订单 | 当前处于哪个状态，以及状态能做什么 | 「状态迁移」这件事本身 |
| 三种问诊 | 「接诊」这一步的实现 | 建档、候诊、开方、结束这四步及其顺序 |

**状态模式把「变化的那一维」抽成对象，让每个状态自己管理自己的能力和去向；模板方法把「不变的那一维」锁进父类，只把差异点开一个口子。**

一个向外扩散成对象，一个向内收敛成骨架。这就是接下来两章要展开的东西。

---

## 二、状态模式：让对象「换了状态就像换了类」

### GoF 的原话，值得逐句拆

GoF 对状态模式的定义是：

> 允许一个对象在其内部状态改变时改变它的行为。对象看起来似乎修改了它的类。

这句话有三个层次，每一层都是一个常见误解的破口。

**「内部状态改变时」**——注意是**内部**。状态由对象自己维护，不是每次调用都从外面传进来。这一点把它和策略模式彻底分开了（第七章会专门辨析）。

**「改变它的行为」**——变的是**行为**，不是数据。如果只是字段值不同、做的事一样，那叫状态存储，不叫状态模式。

**「看起来似乎修改了它的类」**——这是最精妙的一句。对调用方来说，他手里的对象还是同一个引用，`order.approve()` 还是同一个方法名，但**这个方法在不同时刻干了完全不同的事**。从外部看，就像这个对象的类被换掉了——因为「类的行为」本来由方法决定，而现在方法的行为由状态决定。

笔记里的概述用五句话讲了同一件事：

> 当一个对象的内部状态发生改变时，会导致其行为的改变，这看起来像是改变了对象
>
> 对象有自己的状态
>
> 不同的状态下执行的逻辑不一样
>
> 明确状态和每个状态下执行的动作
>
> 用来减少 `if...else...` 子句

最后一句「用来减少 if-else」是最容易被当成全部的一句，但它是**结果**，不是**目的**。目的是前两句：让「状态」和「该状态下能做什么」在代码里各自有归属。

### 一句话本质，和三个识别信号

**状态模式的本质：把「状态」从一个字段值，升格成一个能做事、能决定去向的对象。**

什么时候该想到它？满足下面三条中的两条以上就值得考虑：

- **状态是有限的**，且任意时刻只处于其中一个（不是可以同时是 A 和 B）
- **每个状态下允许的操作不同**，非法操作要被明确拒绝，而不是静默失败
- **状态之间有迁移规则**，而且这个规则会随业务演进（今天加「已退回」，明天加「已撤回」）

反过来，下面这些情况**不该**用：

- 状态只有两三个，而且永远不会有新状态（一个 `isLoading` 布尔值就够，别上类）
- 状态之间没有规则，只是想存个标记（那就是一个字段）
- 行为不随状态变，只是展示文案不同（那是 UI 层映射表的事）

### 结构：三个角色和一张类图

这是笔记里那张类图：

![笔记中的电池状态类图，Battery 持有当前 Status 引用，SuccessState、WarningState、ErrorState 三个具体状态各自持有电池实例并实现 show 方法](https://cdn.nlark.com/yuque/0/2021/png/738210/1639112791504-d96eae9c-45b0-4e66-b0f6-7ced71706493.png)

它画的是一个「电池电量」的例子，但结构是通用的。换成 GoF 的标准画法，是这样一张图：

![状态模式的标准结构图，Context 持有 State 引用并通过 setState 切换，State 接口声明 handle 方法，三个 ConcreteState 各自实现自己的 handle 并可以调用 Context 触发迁移](https://refactoring.guru/images/patterns/diagrams/state/structure-en-2x.png)

三个角色：

**Context（上下文）**——持有当前状态的那个对象。它是被外部使用的门面，外部只知道它，不知道状态的存在。它有一个 `state` 字段，和一个（可选的）`setState` 方法。

**State（状态接口）**——声明这个状态下能响应哪些操作。注意这里声明的是**业务动作**（`approve`/`reject`/`show`），不是抽象的 `handle()`。

**ConcreteState（具体状态）**——每个状态一个类，实现「在这个状态下，这个动作该做什么」，通常的答案分两种：要么迁移到另一个状态，要么抛错表示不允许。

一个细节值得点出来：**状态对象通常要持有 Context 的引用**（或者 Context 作为参数传进来）。原因是它需要「发起迁移」——`PendingState.approve(order)` 里要能 `order.setState(new ApprovedState())`。这就是为什么笔记里 `SuccessState` 的构造函数要接收一个 `Battery`。

另一种做法是把 Context 作为方法参数传进去：

```typescript
interface OrderState {
  // 方式二：context 作为参数传入，而不是构造时持有
  approve(ctx: PrescriptionOrder): void;
}
```

两种方式都行。**持有引用**适合状态对象生命周期较长（每次 `new` 一次复用多次），**参数传入**适合状态对象是无状态单例（可以安全共享）。后文第四章会讲这个选择怎么影响内存。

### 核心实现：处方订单的四个状态

现在把第一章那棵判断树改造成状态模式。先定义接口：

```typescript
interface OrderState {
  /** 当前状态的名称，用于展示与日志 */
  readonly name: string;
  approve(order: PrescriptionOrder): void;
  reject(order: PrescriptionOrder): void;
  dispense(order: PrescriptionOrder): void;
  complete(order: PrescriptionOrder): void;
}
```

注意接口里声明的是**业务动作**，四个动作对应页面上四个按钮。这样设计的好处是：状态类实现它时，「这个按钮该不该亮、点了会怎样」有了统一的答案位置。

然后写 Context：

```typescript
class PrescriptionOrder {
  private state: OrderState;

  constructor(
    public readonly id: string,
    initialState: OrderState,
  ) {
    this.state = initialState;
  }

  /** 状态迁移的唯一入口 👈 所有迁移都必须走这里 */
  setState(next: OrderState): void {
    console.log(`[处方 ${this.id}] ${this.state.name} → ${next.name}`);
    this.state = next;
  }

  get currentStateName(): string {
    return this.state.name;
  }

  approve() { this.state.approve(this); }
  reject() { this.state.reject(this); }
  dispense() { this.state.dispense(this); }
  complete() { this.state.complete(this); }
}
```

Context 的职责非常薄：**持有一个状态，把四个动作原样转发给状态对象**。它不做任何判断。这是关键——一旦你在 Context 里写了 `if (this.state instanceof PendingState)`，模式就白做了。

接着是四个状态。先看 `PendingState`：

```typescript
class PendingState implements OrderState {
  readonly name = '待审核';

  approve(order: PrescriptionOrder): void {
    // 审核通过：只能去「已通过」
    order.setState(new ApprovedState());
  }

  reject(order: PrescriptionOrder): void {
    order.setState(new RejectedState());
  }

  dispense(): void {
    throw new BizError('待审核的处方不能直接发药');
  }

  complete(): void {
    throw new BizError('待审核的处方不能完成');
  }
}
```

`ApprovedState`：

```typescript
class ApprovedState implements OrderState {
  readonly name = '已通过';

  approve(): void {
    throw new BizError('已通过审核的处方不能重复审核');
  }

  reject(): void {
    // 👈 这条业务规则以前散落在 reject() 的 if 里，现在它在这里
    throw new BizError('已通过审核的处方不能驳回，如需取消请走退方流程');
  }

  dispense(order: PrescriptionOrder): void {
    order.setState(new DispensedState());
  }

  complete(): void {
    throw new BizError('尚未发药，不能完成');
  }
}
```

`DispensedState` 和 `RejectedState` 同理：

```typescript
class DispensedState implements OrderState {
  readonly name = '已发药';

  approve(): void { throw new BizError('已发药的处方不能审核'); }
  reject(): void { throw new BizError('已发药的处方不能驳回'); }
  dispense(): void { throw new BizError('已发药的处方不能重复发药'); }

  complete(order: PrescriptionOrder): void {
    order.setState(new CompletedState());
  }
}

class RejectedState implements OrderState {
  readonly name = '已拒绝';

  // 终态：四个动作全部拒绝，且拒绝理由统一
  approve(): void { throw new BizError('处方已被驳回，不能再审核'); }
  reject(): void { throw new BizError('处方已被驳回'); }
  dispense(): void { throw new BizError('已被驳回的处方不能发药'); }
  complete(): void { throw new BizError('已被驳回的处方不能完成'); }
}
```

还有 `CompletedState`，同样是终态，略。

用起来是这样：

```typescript
const order = new PrescriptionOrder('RX20261117001', new PendingState());

order.dispense();   // ❌ 抛错：待审核的处方不能直接发药
order.approve();    // ✅ 待审核 → 已通过
order.dispense();   // ✅ 已通过 → 已发药
order.complete();   // ✅ 已发药 → 已完成
order.reject();     // ❌ 抛错：处方已被驳回（这是终态拦截）
```

### 改造前后，差在哪

把两版放在一起比，会看到三个具体收益：

**收益一：非法跳转的可能性被压缩到「状态类内部」。** 在 if-else 版本里，五个方法各有一个 `if`，五个地方都可能漏写。在状态模式里，每个状态类的四个方法全部显式实现——TypeScript 的接口约束会强制你写全，**漏实现就是编译错误**，不是线上事故。

**收益二：知识有了唯一落点。** 「已通过的处方不能驳回」这条规则，现在只存在于 `ApprovedState.reject()` 里。产品来问「已通过的处方能做什么」，你打开一个文件就能回答。

**收益三：新增状态是加法，不是修改。** 要加「已退回」：新建一个 `ReturnedState` 类（实现四个动作）+ 在允许退回的状态里加一次 `setState`。**已有的四个状态类一行都不用改**，这就是开闭原则的落地。

代价也要说清楚：

- **类的数量线性增长**：N 个状态 × M 个动作 = N 个类、N×M 个方法。状态一多，文件数量会让人不舒服（第三章「点赞按钮」那种对象字面量形态，就是压缩办法）
- **迁移关系是隐式的**：`PendingState.approve()` 里 `new ApprovedState()`，你能看到「去哪」，但很难一眼看到「全貌」。想知道整个迁移图，你得把所有状态类读一遍。这正是有限状态机存在的理由（第三章最后会讲）
- **容易写歪**：最常见的写歪是在 Context 里加判断，或者在状态类里改业务数据。第四章专门讲五个坑

> 💬 **面试官**：你说状态模式「看起来像修改了对象的类」，这句话具体怎么理解？
>
> ✅ 标准答案：调用方持有的是同一个 Context 引用，调用的也是同一个方法名，但这个方法内部委托给了一个状态对象，而状态对象在运行时会变。所以「同一个方法的实际行为」在运行时被切换了——这等价于把对象的类换掉，但不需要重新构造对象、不需要调用方重新获取引用。这就是「看起来似乎修改了它的类」的准确含义。
>
> 🎁 加分答案：能补一句「这也解释了为什么状态模式必须靠委托而不是靠条件判断」——如果用 `if (this.status === 'pending')` 分派，行为确实会随状态变，但变化点仍然集中在一个方法里，类的边界没动；只有把行为**分散到多个实现了同一接口的对象里**，才谈得上「像换了类」。再补一句代价：委托带来了调用链变长（Context → State → Context.setState），调试时需要多跳一层，这是可读性上的真实成本。

> 💬 **面试官**：状态模式到底是怎么消除 if-else 的？把 if-else 换成类，不还是得判断？
>
> ✅ 标准答案：它消除的不是所有分支，而是「**集中式的状态分派**」。if-else 版本里有一个隐式的二维表：行是状态、列是动作，每个格子写「允许还是拒绝、去哪」。状态模式把这个表**按行切开**，每行变成一个类。判断并没有消失——它变成了「**用多态代替条件**」：运行时由 `this.state` 指向哪个对象来完成分派，而这个分派是语言层面的虚方法查表，不是你自己写的 if。
>
> 🎁 加分答案：能指出「换来的是可扩展性，付出的是类的数量」——如果状态数固定且很少（比如 2 个），if-else 更直接；状态模式的价值随「状态数 × 动作数 × 变更频率」增长。能主动说出「什么时候不该用」，比背出「什么时候该用」更能体现工程判断。

---

## 三、状态模式的五种前端形态：从电池到状态机

理论讲完了，接下来看笔记里的五段代码。它们分别代表状态模式在前端的五种典型形态，**从「教科书式的类实现」一路走到「配置化的状态机」**——这条路径本身就是一次认知升级。

五段代码全部保留，逐个讲透。

### 形态一：电池状态——最教科书的写法

笔记里第一段代码，是一个电池电量展示：

```typescript
abstract class Status {
  abstract show(): void;
}

class Battery {
  private amount: number = 100;
  public status!: Status;
  constructor() {
    this.status = new SuccessState(this);
  }
  show() {
    
    if(this.amount >= 80) {
      // this.amount = 90;
      this.status = new SuccessState(this);
    } else if(this.amount >= 20 && this.amount < 80) {
      // this.amount = 50;
      this.status = new WaringState(this);
    } else if(this.amount <= 20) {
      // this.amount = 10;
      this.status = new ErrorState(this);
    }
    this.status.show();
  }
  setAmount(amount: number) {
    this.amount = amount;
  }
}

class SuccessState extends Status {
  private battery: Battery;
  constructor(battery: Battery) {
    super();
    this.battery = battery;
  }
  show(): void {
    console.log('green');
    this.battery.setAmount(50);
  }
}

class WaringState extends Status {
  private battery: Battery;
  constructor(battery: Battery) {
    super();
    this.battery = battery;
  }
  show(): void {
    console.log('yellow');
    this.battery.setAmount(10);
  }
}

class ErrorState extends Status {
  private battery: Battery;
  constructor(battery: Battery) {
    super();
    this.battery = battery;
  }
  show(): void {
    console.log('red');
    this.battery.setAmount(100);
  }
}

const battery = new Battery();
battery.show();
battery.show();
battery.show();

battery.show();
battery.show();
battery.show();
```

这段代码值得逐层看，因为它**同时展示了状态模式的样子和它的三个典型隐患**。

**先看结构。** `Battery` 是 Context，`Status` 是状态接口（这里用抽象类），三个具体状态各自持有一个 `Battery` 引用。`show()` 根据电量选中状态，然后调 `this.status.show()`。每个状态类的 `show()` 打印颜色，并顺手改了一下电量——这一点是为了让例子能循环演示，真实业务里状态类不该改业务数据（第四章会讲）。

**运行一遍。** 初始 100，`SuccessState`，打印 green，把电量改成 50。第二次 `show()`，电量 50 落在 20~80 区间，切到 `WaringState`，打印 yellow，电量改 10。第三次，电量 10 ≤ 20，`ErrorState`，打印 red，电量改回 100。后面三次重复。**六次调用，三种颜色轮流转**——这就是「状态变了，同一个 `show()` 行为就变了」。

**现在看三个隐患，它们是真问题，不是吹毛求疵。**

**隐患一：每次 `show()` 都在 `new` 状态对象。**

```typescript
this.status = new SuccessState(this);
```

这三个状态对象**没有任何实例字段**（除了那个 `battery` 引用），它们是无状态的。每帧渲染一个电池图标、每次 `show()` 都 `new` 一次，在 React 里意味着每次渲染都产生三个垃圾对象。虽然没有实例字段的状态对象开销很小，但这是个习惯问题：**无状态的状态对象应该做成单例**。

```typescript
// 改进：无状态的状态对象复用同一个实例
class SuccessState extends Status {
  // 单例：所有 Battery 共享同一个 SuccessState
  static readonly instance = new SuccessState();
  private constructor() { super(); }

  show(battery: Battery): void {   // 👈 context 改为参数传入
    console.log('green');
  }
}
```

改完之后，`Battery.show()` 里就是 `this.status.show(this)`，状态对象从「持有 context」变成「接收 context」。这就是第二章那个「两种传参方式」的实际影响。

**隐患二：`public status!` 意味着任何人都能绕过规则改状态。**

```typescript
public status!: Status;   // 👈 外部可以 battery.status = new ErrorState(battery)
```

状态模式的全部价值在于「迁移由状态自己决定」。一旦 `status` 是 public，外部就能随便赋值，所有护栏瞬间失效。正确做法是 `private`（或用 `#` 私有字段），只暴露业务动作方法。

**隐患三：迁移逻辑其实还留在 Context 里。**

看 `Battery.show()` 里那个 if-else 链——它没有消失，只是从「按状态分派行为」变成了「按电量决定状态」。这在电池例子里是合理的（电量不是状态，是输入数据），但换个场景就会出事：如果迁移规则本身也在变（比如「电量低于 10 才报错，且充电中不算」），这三行 if 就会重新长成一棵判断树。

**判据**：**决定「迁移到哪个状态」的知识，应该放在状态对象里还是 Context 里？** 如果迁移只依赖「我现在在哪个状态 + 发生了什么事件」，就放状态对象里（`PendingState.approve()` 里决定去 `Approved`）；如果迁移依赖大量外部数据，放 Context 里也算合理，但要意识到你只是把复杂度挪了个地方，没有消掉。

### 形态二：点赞按钮——不必是 class

笔记里第二段是一个极简的点赞按钮：

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body>
  <div id="root"></div>
  <script>
    const likeState = {
      render(element) {
        element.innerHTML = '赞'
      }
    }
    const likedState = {
      render(element) {
        element.innerHTML = '取消'
      }
    }
    class Button {
      constructor(container) {
        this.liked = false; // 按钮的默认是未点赞状态
        this.state = likeState; // 设置当前的状态为点赞
        this.element = document.createElement('button');
        container.appendChild(this.element);
        this.render(); // 渲染按钮本身
      }
      render(){
        this.state.render(this.element);
      }
      setState(state) {
        this.state = state; // 修改状态
        this.render(); // 修改完状态重新渲染
      }
    }
    const button = new Button(document.body);
    button.element.addEventListener('click', () => {
      button.liked = !button.liked;
      button.setState(button.liked ? likedState : likeState);
    }, false);
  </script>
</body>
</html>
```

**这段代码的价值在于它打破了「状态模式必须用类」的迷思。**

`likeState` 和 `likedState` 是两个**对象字面量**，它们实现的是同一个隐式接口（都有 `render(element)`）。JavaScript 没有接口，但这里有接口的实质：两个对象可互换，调用方（`Button.render`）对它们一视同仁。

**为什么这段代码适合用对象字面量？**

- 状态对象无状态（不需要实例字段）→ 不需要类来封装
- 只有 2 个状态 → 用类会显得仪式感过重
- 状态之间没有复杂迁移（点击 → 切换）→ 迁移逻辑放在事件回调里就够了

**但要指出它的一个设计瑕疵：`liked` 和 `state` 双写。**

```javascript
this.liked = false;
this.state = likeState;
```

这两个字段存的是同一件事的两种表示。项目一复杂，就会出现「`liked` 是 true 但 `state` 是 `likeState`」的不一致。**状态模式的第一条纪律是：状态只有一个来源。** 应该删掉 `liked`，从 `state` 反推：

```javascript
// 单一来源：只用 state 表达，不给布尔值留位置
class Button {
  constructor(container) {
    this.state = likeState;
    this.element = document.createElement('button');
    container.appendChild(this.element);
    this.render();
  }
  render() { this.state.render(this.element); }
  setState(state) { this.state = state; this.render(); }
}

button.element.addEventListener('click', () => {
  // 👈 从当前 state 反推下一个，不再维护第二个布尔字段
  const next = button.state === likeState ? likedState : likeState;
  button.setState(next);
}, false);
```

两条状态都一样，但一致性风险消失了。这个小改动能看出一个人有没有真的理解状态模式——**它不是一个模式的使用技巧，而是一条数据一致性的纪律**。

### 形态三：Promise 三态——一个必须澄清的误区

笔记里第三段代码，是手写 Promise：

```typescript
enum State{
  PENDING = 'PENDING',     // 等待状态
  FULFILLED = 'FULFILLED', // 成功状态
  REJECTED = 'REJECTED'    // 失败状态
}

class Promise {
  private state = State.PENDING;
  private success: Array<Function> = [];
  private error: Array<Function> = []
  private value: any = undefined
  private reason: any = undefined
  constructor(executor: (resolve: Function, reject: Function) => any) {
    const resolve = (data: any) => {
      if(this.state === State.PENDING) {
        this.value = data;
        this.state = State.FULFILLED;
        this.success.forEach(fn => fn()); // 发布的过程
      }
    }
    const reject = (error: any) => {
      if(this.state === State.PENDING) {
        this.reason = error;
        this.state = State.REJECTED;
        this.error.forEach(fn => fn());
      }
    }
    try {
      executor(resolve, reject);
    } catch (error) {
      reject(error);
    }
  }
  then(onFulFilled: Function, onReject: Function) {
    if(this.state === State.FULFILLED) {
      onFulFilled(this.value);
    }
    if(this.state === State.REJECTED) {
      onReject(this.reason);
    }
    if(this.state == State.PENDING) { // 订阅的过程
      this.success.push(() => {
        // todo
        onFulFilled(this.value)
      })
      this.error.push(() => {
        onReject(this.reason)
      })
    }
  }
}

const promise = new Promise((resolve, reject) => {
  const random =  Math.random();
  random > 0.5 ? resolve(`data: ${random}`) : reject(`error: ${random}`);
}).then((data: any) => {
  console.log(data);
}, (error: any) => {
  console.log(error)
});
```

这段代码本身值得一看——它把 Promise 的两个核心机制压进了 40 行：

**一是状态单向锁定。** `resolve` 和 `reject` 开头都有 `if (this.state === State.PENDING)`，一旦离开了 PENDING，后面的调用全部被忽略。这就是 Promise「只能决议一次」的实现：**第一个决议生效，之后全部无效，且不报错**。

**二是订阅者队列。** `then` 在 PENDING 时不是立刻执行回调，而是把回调推进 `success`/`error` 数组；决议发生时 `forEach` 一次性清空。笔记注释写的「订阅的过程」和「发布的过程」，说的就是这个——**它其实是观察者模式的底子**（第 11 篇讲过）。

**但必须澄清一个常见误读：这不是状态模式的例子。**

很多文章和面试答案会把 Promise 当成「状态模式的经典应用」，理由是「它有三个状态，行为随状态变」。这个说法半对半错，**面试时说清楚能拉开差距**：

- **对的部分**：`then` 的行为确实随状态不同（已决议就同步执行，未决议就排队），`resolve`/`reject` 也确实有守卫。
- **错的部分**：这里**没有多态的状态对象**。分派靠的是三个 `if (this.state === ...)`，状态是一个枚举值，不是一个能做事的对象。按 GoF 的定义，状态模式的核心是「状态改变时改变其行为，**看起来像改变了类**」——而 Promise 的行为并没有「换类」，它一直在一个 `then` 方法里按枚举分支。

**准确的说法是**：Promise 是一个**有限状态机**——三个状态、两条迁移（pending → fulfilled、pending → rejected），状态总数有限、迁移不可逆、任意时刻只处于一个状态。它是状态机的教科书案例，但不是状态模式的教科书案例。

这个区分不是抠字眼。**它决定了你改造这段代码时的思路**：如果业务只需要「状态 + 迁移规则」，用枚举 + 守卫 + 一夜表就够了，不必上类；如果需要「每个状态有自己的复杂行为」，才该上状态模式对象。

> 💬 **面试官**：Promise 用了状态模式吗？
>
> ✅ 标准答案：严格说不算，它是有限状态机的实现。Promise 有三个状态（pending/fulfilled/rejected），只能从 pending 迁移到另外两个，且不可逆，`resolve`/`reject` 里的 `if (state === PENDING)` 就是守卫。但它没有多态的状态对象——行为分派靠枚举判断，不是靠委托给不同的对象，所以不构成状态模式。
>
> 🎁 加分答案：能补一句「这个区分有实际后果」——如果面试官追问「那你怎么改造它」，答「如果只是守卫和迁移，枚举 + 迁移表就够了，加状态类反而增加复杂度；如果每个状态要承担不同逻辑（比如 fulfilled 之后还要处理链式返回值的解包），把状态抽成对象才有收益」。能区分「模式」和「结构的相似性」，是资深工程师和背诵党的分界线。

### 形态四：React 导航——查表法

笔记里第四段是 React 类组件里的 Banner 开关：

```javascript
const State = {
  show: function() {
    this.setState({currentState: 'hide'})
  },
  hide: function() {
    this.setState({currentState: 'show'})
  }
}
class Banner extends React.Component {
  state = {currentState: 'show'}
  toggle = () => {
    const s = this.state.currentState;
    console.log(s)
    State[s] && State[s].apply(this);
  }
  render() {
    return (
      <div>
        {this.state.currentState === 'show' && <nav>导航</nav>}
        <button onClick={this.toggle}>toggle</button>
      </div>
    )
  }
}

ReactDOM.render(
  <Banner />,
  document.getElementById('app')
);
```

这段代码展示了状态模式的**第三种形态：查表**。

`State` 不是一堆类，是一张**以状态名为 key 的处理表**。`State[s].apply(this)` 用当前状态名去查表，然后用 `apply` 把 `this` 绑到组件实例上——因为表里的函数需要访问 `this.setState`。

**为什么是 `.apply(this)` 而不是 `State[s]()`？** 因为 `State.show` 是个独立函数，直接用 `this` 会指向 `State` 对象自己（严格模式下是 `undefined`），拿不到组件的 `setState`。`apply` 的作用就是**临时改写 `this` 的指向**。这一点在类组件时代很常见，在函数组件 + Hook 时代基本不用了——但也正好说明了 Hook 时代的替代方案：

```javascript
// Hook 版：不需要 apply，state 直接闭包捕获
function useBanner() {
  const [current, setCurrent] = useState('show');
  const toggle = () => setCurrent((s) => (s === 'show' ? 'hide' : 'show'));
  return { current, toggle };
}
```

**这段代码的问题在于：它省掉了「状态对象」，但没有省掉「状态判断」。**

`State[s]` 查表本身是一种简化——它把 N 个方法摊平成一张表，新增状态只需要加一行。但它把**迁移方向硬编码在表里**（`show` 只能去 `hide`），这对两状态开关没问题，对处方订单那种「多个状态 × 多个动作」就不够了。

**判据**：状态只有 2-3 个、动作只有 1 个（比如 toggle），查表法是最经济的；一旦「一个状态有多个动作」，就该升级成「每个状态一个对象，对象里有多个方法」——也就是形态一或形态二。

### 形态五：有限状态机——把规则变成数据

笔记最后一段讲有限状态机。先看它对 FSM 的定义，三句话：

> 事物拥有多种状态，任意时间只会处于一种状态不会处于多种状态
>
> 动作可以改变事物状态，一个动作可以通过条件判断，改变事物到不同的状态，但是不能同时指向多个状态
>
> 状态总数是有限的

这三句话是 FSM 的**判定条件**，缺一不可：状态互斥、动作驱动迁移、状态集合有限。

笔记接着列了 `javascript-state-machine` 这个库的 API：

> - `from`：当前行为从哪个状态来
> - `to`：当前行为执行完会过渡到那个状态
> - `name`：当前行为的名字
> - `fsm.can(t)` - return true：如果过渡方法 t 可以从当前状态触发
> - `fsm.cannot(t)` - return true：如果当前状态下不能发生过渡方法 t
> - `fsm.transitions()`：返回当前状态可以过渡到的状态列表
> - `fsm.allTransitions()`：返回所有过渡方法的列表
> - `fsm.allStates()`：返回状态机有的所有状态列表
> - `onBefore`：在特定动作 TRANSITION 之前触发
> - `onLeaveState`：离开任何一个状态时触发
> - `onLeave`：在离开特定状态 STATE 时触发
> - `onTransition`：在任何动作发生期间触发
> - `onEnterState`：当进入任何状态时触发
> - `onEnter`：进入一个特定的状态 STATE 时触发
> - `on`：onEnter 的简写
> - `onAfterTransition`：在任何动作触发之后触发
> - `onAfter`：在特定动作 TRANSITION 后触发
> - `on`：onAfter 的简写

这份 API 清单里藏着 FSM 相对状态模式的三个增益，值得点出来：

**增益一：可查询。** `can(t)` / `cannot(t)` / `transitions()` 让「这个状态能不能做这个动作」变成了**可以问的问题**。渲染按钮时直接 `if (fsm.can('approve'))` 就能决定按钮的 disabled，不需要在 UI 层再写一遍规则——这就是**单一来源**。

**增益二：生命周期钩子。** `onBefore` / `onLeave` / `onEnter` / `onAfter` 让「迁移前后要做什么」有了挂载点。状态模式里你只能在 `setState` 里塞日志，颗粒度很粗；FSM 能精确到「离开待审核时」「进入已通过后」。

**增益三：规则是数据。** `transitions` 数组是纯数据，可以序列化成 JSON、可以在后端下发、可以画成图。状态模式里规则是代码，只能读不能算。

然后是笔记里的手写实现：

```javascript
// const StateMachine = require('javascript-state-machine');

class StateMachine {
  constructor(options) {
    // init定义初始状态
    // transitions定义状态转化规则
    // methods定义监听函数
    const {init='', transitions=[], methods={}} = options;
    this.state = init;
    transitions.forEach(transition => {
      const {from, to, name} = transition;
      const onMethod = `on${name.slice(0,1).toUpperCase()}${name.slice(1)}`;
      this[onMethod] = function() {
        this.state = to;
        methods[onMethod] && methods[onMethod]();
      }
    });
  }
}

const fsm = new StateMachine({
  init: 'solid',
  transitions: [
    { name: 'melt',     from: 'solid',  to: 'liquid' },
    { name: 'freeze',   from: 'liquid', to: 'solid'  },
    { name: 'vaporize', from: 'liquid', to: 'gas'    },
    { name: 'condense', from: 'gas',    to: 'liquid' }
  ],
  methods: {
    onMelt:     function() { console.log('I melted')    }, // 监听融化的动作，当融化时触发
    onFreeze:   function() { console.log('I froze')     },
    onVaporize: function() { console.log('I vaporized') },
    onCondense: function() { console.log('I condensed') }
  }
});
// console.log(fsm.allStates());
fsm.onMelt();
fsm.onFreeze();
fsm.onVaporize();
fsm.onCondense();
```

这 40 行是 FSM 的最小骨架：**遍历迁移表，为每个迁移名动态挂一个方法**。`melt` 变成 `onMelt`，调用 `fsm.onMelt()` 就执行 `this.state = 'liquid'` 并触发 `methods.onMelt`。

物质的例子跑到最后：solid → liquid → solid → liquid → gas → liquid。注意 `fsm.onFreeze()` 在 `liquid` 时合法，但如果你先 `onVaporize()` 到 `gas` 再 `onFreeze()`，**这段代码不会报错，只会把 state 改成 solid**——因为它根本没检查 `from`。

**这就是这个最小实现的最大缺口，也是面试里最容易被追问的地方。**

### 补全：给手写状态机加上守卫和校验

笔记的实现有三个缺口，补上之后它才真的能上生产：

1. **没有校验 `from`**——任何迁移方法在任何状态下都能调用
2. **没有 `can` / `cannot`**——UI 层无法判断按钮该不该亮
3. **未知事件静默通过**——调用不存在的方法会抛 TypeError，错误信息不友好

补全版：

```typescript
type TransitionDef = { name: string; from: string | string[]; to: string };

class MiniStateMachine {
  state: string;
  private transitions: TransitionDef[];
  private byName: Map<string, TransitionDef>;
  private methods: Record<string, (...args: unknown[]) => void>;

  constructor(options: {
    init: string;
    transitions: TransitionDef[];
    methods?: Record<string, (...args: unknown[]) => void>;
  }) {
    this.state = options.init;
    this.transitions = options.transitions;
    this.methods = options.methods ?? {};
    this.byName = new Map(options.transitions.map((t) => [t.name, t]));

    // 为每个迁移动态挂方法
    for (const t of options.transitions) {
      const method = `on${t.name[0].toUpperCase()}${t.name.slice(1)}`;
      (this as any)[method] = (...args: unknown[]) => this.fire(t.name, args);
    }
  }

  private fromList(t: TransitionDef): string[] {
    return Array.isArray(t.from) ? t.from : [t.from];
  }

  /** 当前状态能否触发某个迁移 👈 UI 层判断按钮可用性的唯一来源 */
  can(name: string): boolean {
    const t = this.byName.get(name);
    if (!t) return false;
    return this.fromList(t).includes(this.state);
  }

  cannot(name: string): boolean {
    return !this.can(name);
  }

  /** 当前状态下所有可用的迁移名 */
  transitionsFromHere(): string[] {
    return this.transitions
      .filter((t) => this.fromList(t).includes(this.state))
      .map((t) => t.name);
  }

  private fire(name: string, args: unknown[]): void {
    const t = this.byName.get(name);
    if (!t) {
      throw new Error(
        `未知迁移 "${name}"，可用迁移：${[...this.byName.keys()].join(', ')}`,
      );
    }
    if (!this.fromList(t).includes(this.state)) {
      throw new Error(
        `非法迁移：${this.state} 状态不能执行 "${name}"；` +
        `当前可执行：${this.transitionsFromHere().join(', ') || '无'}`,
      );
    }
    const onMethod = `on${name[0].toUpperCase()}${name.slice(1)}`;
    this.methods[`before${onMethod.slice(2)}`]?.();   // onBefore 钩子
    this.state = t.to;
    this.methods[onMethod]?.();                        // onEnter 钩子
    this.methods[`after${onMethod.slice(2)}`]?.();     // onAfter 钩子
  }
}
```

三个缺口对应的修复，逐个看：

**修复一：`from` 校验。** `fire` 里先查 `this.fromList(t).includes(this.state)`，不合法就抛错，并在错误信息里**列出当前可执行的动作**——这对调试极其有用，用户报「点不了审核」，你一眼就知道他在哪个状态。

**修复二：`can` / `cannot` / `transitionsFromHere`。** 这三个方法是给 UI 用的：

```typescript
// UI 层不需要知道任何状态规则，只问状态机
const canApprove = fsm.can('approve');
<Button disabled={!canApprove}>审核通过</Button>
```

**修复三：未知事件明确报错。** `if (!t)` 分支把「拼错迁移名」从 TypeError 变成一条带上下文的业务错误。

补一个实际的例子，用处方订单跑一遍：

```typescript
const rx = new MiniStateMachine({
  init: 'pending',
  transitions: [
    { name: 'approve',  from: 'pending',  to: 'approved'  },
    { name: 'reject',   from: 'pending',  to: 'rejected'  },
    { name: 'dispense', from: 'approved', to: 'dispensed' },
    { name: 'complete', from: 'dispensed', to: 'completed' },
    // 👈 from 支持数组：多个状态都能执行同一个迁移
    { name: 'cancel',   from: ['pending', 'approved'], to: 'cancelled' },
  ],
});

rx.onApprove();                        // pending → approved
console.log(rx.transitionsFromHere()); // ['dispense', 'cancel']
rx.onReject();                         // ❌ 抛错：approved 状态不能执行 reject
```

**`from` 支持数组这个细节很重要**——状态模式里，如果「pending 和 approved 都能取消」，你要在两个状态类里各写一遍 `cancel`；迁移表里就是一行 `from: [...]`。**规则集中的地方，重复就消失了。**

### 状态机库：XState 的定位

手写迷你状态机是为了理解原理。生产里如果要更完整的能力，主流选择是 XState。这里只讲**定位**，不写完整教程——因为它值得单独一篇。

**XState 解决的是「手写状态机会退化成什么样」的问题。** 当状态数超过六七个、出现了嵌套状态（「审核中」内部还有「初审」「复审」）、并发状态（「支付状态」和「履约状态」互相独立）、历史态（记住上次在哪个子状态）时，手写代码会迅速失控。XState 把这些能力做成**配置化的声明**，顺带给了三个手写很难做到的收益：

- **可视化**：配置能直接导出成状态图（stately.ai 的在线编辑器），产品和测试能看懂
- **静态检查**：迁移表可以被静态分析——不可达状态、永远无法离开的状态、没有入口的状态，都能在编译期发现
- **actor 模型**：状态机不是被动对象，而是一个能收消息、能派生子状态的 actor，天然适配「一个订单一个状态机实例」的服务端场景

一个概念性的配置大概长这样（示意，非完整代码）：

```typescript
// XState v5 的形态：createMachine + createActor
const orderMachine = createMachine({
  id: 'prescriptionOrder',
  initial: 'pending',
  states: {
    pending:  { on: { approve: 'approved', reject: 'rejected' } },
    approved: { on: { dispense: 'dispensed', cancel: 'cancelled' } },
    dispensed:{ on: { complete: 'completed' } },
    rejected: { type: 'final' },
    cancelled:{ type: 'final' },
    completed:{ type: 'final' },
  },
});
```

注意它和本章前面那个迷你状态机的**数据同构**：都是一张「状态 → 事件 → 下一个状态」的表。差别在于 XState 把这套规则当成**机器定义**（可以序列化、可以图化、可以被工具检查），而迷你状态机只是 `Map` 里的一堆字符串。

⚠️ **一个容易踩的版本坑**：XState 从 v5 起把 `Machine(...)` / `interpret(...)` 改成了 `createMachine(...)` / `createActor(...)`，网上大量 2023 年之前的文章用的仍是旧 API。如果你照着老文章写 demo 却报「interpret is not a function」，不是你环境坏了，是版本不对。

**什么时候该上状态机库？** 第八章给判据，这里先埋一句：**当「迁移表」本身成了团队需要共同维护的资产时。**

> 💬 **面试官**：状态模式和有限状态机是什么关系？
>
> ✅ 标准答案：状态模式是有限状态机的一种**面向对象的实现方式**。FSM 是更抽象的数学模型——三要素是状态集合、事件集合、迁移规则；状态模式则用「Context 持有 State 接口，每个具体状态一个类」的方式把这个模型落到代码里，靠多态完成行为分派。状态模式里迁移关系是隐式的（藏在状态类的 `setState` 调用里），FSM 里是显式的（一张迁移表）。
>
> 🎁 加分答案：能补出「两者各有胜场」——状态模式胜在「每个状态有自己的复杂逻辑」（比如不同状态要调不同的接口、有不同的校验），因为这些逻辑天然属于那个状态类；FSM 胜在「迁移规则本身是核心资产」——规则可以查询（`can`）、可以序列化（后端下发）、可以可视化（给产品看）、可以做静态检查（发现不可达态）。再补一句实战判断：状态数超过六七个、或者需要画图跟产品对齐时，手写状态模式就开始亏了。

> 💬 **面试官**：让你手写一个状态机，你会怎么写？
>
> ✅ 标准答案：核心是三步——① 把迁移定义成 `{name, from, to}` 的数组；② 遍历数组，为每个迁移名动态挂一个方法，方法里校验 `from` 是否匹配当前状态，匹配则更新 `state` 并触发钩子；③ 暴露 `can(name)` / `transitionsFromHere()` 给 UI，让按钮的可用性只有状态机一个来源。
>
> 🎁 加分答案：能主动补三个「新手容易漏的点」——`from` 要支持数组（多个状态能执行同一迁移）；非法迁移的错误信息里要列出「当前可执行的动作」（否则线上排查只能靠猜）；未知事件名要明确报错而不是静默通过（否则拼错迁移名会变成幽灵 bug）。再加一句「如果状态数超过六七个、或需要嵌套/并发状态，就不该手写了，直接上 XState」，说明你有工程边界意识。

🔧 **真实场景**：我们做药品临期预警时，一开始用一个 `status` 字段加一堆 if 判断「未处理 / 已通知 / 已下架」。上线三个月后加了「已复检」和「已豁免」，`updateStatus` 变成 200 行 switch，UI 层的按钮禁用逻辑又各自复制了一份。改成手写状态机（就是上面那个 60 行版本）之后有两个立竿见影的变化：**一是按钮禁用逻辑变成 `fsm.can('notify')`，规则只有一处；二是新增状态只加一行迁移配置，UI 不用改。** 后来审计发现一个「已豁免的药品被重新通知」的历史 bug，根因就是老代码里两处 if 的判断顺序不一致——迁移表把这类问题从「靠人同步」变成了「结构上不可能」。

---

## 四、状态模式的五个坑

前面把状态模式讲成了「只要用上就变好」的东西。真实项目里不是这样——**状态模式是那种「写对了很香、写歪了比 if-else 更难维护」的模式**，因为错误会被分散到多个文件里，更难发现。

这一章把常见的五个坑列出来，每个都给出「错在哪、怎么改」。

### 坑一：每次迁移都 new 状态对象

就是电池例子里那个问题：

```typescript
// ❌ 每次迁移都造一个新对象
order.setState(new ApprovedState());
```

如果状态对象**没有实例字段**（只依赖 Context 传参），那它就是个无状态对象，`new` 一万次和 `new` 一次没有任何语义差别，只是在制造垃圾。

**改法**：要么做成单例，要么做成模块级常量。

```typescript
// ✅ 单例：所有订单共享同一个 ApprovedState 实例
class ApprovedState implements OrderState {
  static readonly instance = new ApprovedState();
  private constructor() {}
  readonly name = '已通过';
  approve(): void {
    throw new BizError('已通过审核的处方不能重复审核');
  }
  dispense(order: PrescriptionOrder): void {
    order.setState(DispensedState.instance);   // 👈 目标状态也复用
  }
}

order.setState(ApprovedState.instance);
```

**但反过来也要提醒**：如果状态对象**需要持有状态**（比如「计时中状态」要记录开始时间），那就不能共享，必须每次 `new`。**判据是「这个状态对象有没有实例字段」**，不是「大家都说该用单例」。

### 坑二：把 status 暴露给外部

```typescript
// ❌ 外部可绕过所有校验
class PrescriptionOrder {
  public status!: OrderState;
}
order.status = new ApprovedState();   // 待审核的处方被直接改成已通过
```

状态模式的护栏全在「迁移必须经过状态对象」这一条上。字段一公开，护栏就是摆设。

**改法**：字段私有，只暴露业务动作方法；如果 UI 必须知道当前状态，暴露**只读的字符串**或查询能力，不给状态对象本身。

```typescript
class PrescriptionOrder {
  private state: OrderState;

  // ✅ UI 只拿到名字，拿不到状态对象，改不了
  get currentStateName(): string {
    return this.state.name;
  }

  // 查询能力由 Context 代理，规则仍在状态对象里
  can(action: OrderAction): boolean {
    return this.state.can(action);
  }
}
```

### 坑三：状态类里直接改业务数据

回到电池那个例子：

```typescript
class SuccessState extends Status {
  show(): void {
    console.log('green');
    this.battery.setAmount(50);   // 👈 状态类在改业务数据
  }
}
```

这在演示里没问题（为了让状态能循环演示），但放到真实业务里很危险：**状态对象的职责是「决定这个动作在这个状态下该做什么」，不是「替你执行业务逻辑」**。一旦状态类开始写数据，它就同时承担「状态判定」和「业务执行」两个职责，而这些写入散落在 N 个状态类里，没人能一眼看出「改这个字段的地方有几处」。

**改法**：状态对象只返回「决策」，执行交给 Context 或领域服务。

```typescript
class PendingState implements OrderState {
  approve(order: PrescriptionOrder): void {
    // 决策：允许，目标是 approved
    order.transitionTo('approved');
  }
}

class PrescriptionOrder {
  async transitionTo(next: OrderStatus): Promise<void> {
    await this.auditLog.record(this.id, this.state.name, next);  // 统一审计
    await this.repo.updateStatus(this.id, next);                  // 统一持久化
    this.state = stateRegistry[next];                             // 统一切状态
  }
}
```

改完之后，**「改状态」这件事只有一个入口**，审计、持久化、埋点都能挂在这里，不会有人漏。这也是第八章讲「前后端共用状态机」的基础。

### 坑四：前端硬编码状态枚举，和后端脱节

这是医疗、电商这类业务里最常见的一类线上问题：

```typescript
// ❌ 前端自己抄一份
type OrderStatus = 'pending' | 'approved' | 'rejected' | 'dispensed' | 'completed';
```

后端加了 `returned` 状态，前端不认识这个值，于是：

- 状态机在 `returned` 下找不到匹配的迁移，任何操作都报「非法迁移」
- UI 的状态映射表里没有 `returned`，页面上显示空白
- 更糟的情况：某个 `default` 分支把未知状态当成 `pending`，用户看到「待审核」但其实已是终态，点了没反应

**改法有三层，从轻到重：**

**第一层：状态元信息由后端下发**（如 `GET /prescription/status-meta`），前端只做展示映射，不做枚举硬编码。

**第二层：迁移表也由后端下发**——前后端共用同一份状态机定义，后端做最终校验，前端做即时反馈。

**第三层：未知状态必须显式兜底**，不许静默当成某个已知状态。

```typescript
// ✅ 未知状态显式暴露，而不是静默归一化
const STATUS_LABEL: Record<string, string> = {
  pending: '待审核', approved: '已通过', rejected: '已拒绝',
  dispensed: '已发药', completed: '已完成', returned: '已退回',
};

function labelOf(status: string): string {
  return STATUS_LABEL[status] ?? `未知状态（${status}）`;   // 👈 兜底要能被看见
}
```

**这条是医疗行业的硬要求**：处方状态关系到用药安全。前端把「已退回」显示成「待审核」，医生可能重复开方。

### 坑五：把「能做什么」和「长什么样」混在一个状态里

```typescript
// ❌ 状态对象里混了 UI 关注点
class PendingState implements OrderState {
  readonly name = '待审核';
  readonly color = '#faad14';
  readonly icon = 'clock';
  readonly buttonText = '去审核';
  approve() { /* ... */ }
}
```

看起来很方便——一个状态对象把业务和 UI 都管了。问题在于**这两件事的变化频率不同**：业务规则三个月改一次，UI 样式可能一周改三次（品牌换色、暗黑模式、无障碍对比度）。混在一起，改颜色要动业务文件，改业务要担心破坏样式，而且**状态对象会被 UI 层依赖**，本来只该被 Context 依赖的东西暴露到了更外层。

**改法**：状态对象只管「能做什么」，展示信息放独立映射表，并以**状态名**为键。

```typescript
// ✅ 业务归业务
class PendingState implements OrderState {
  readonly name = 'pending';
  approve(order: PrescriptionOrder) { order.transitionTo('approved'); }
  reject(order: PrescriptionOrder) { order.transitionTo('rejected'); }
  dispense() { throw new BizError('待审核的处方不能直接发药'); }
}

// ✅ 展示归展示，换肤只改这里
const STATUS_UI: Record<string, { label: string; color: string; actions: string[] }> = {
  pending:  { label: '待审核', color: 'warning', actions: ['approve', 'reject'] },
  approved: { label: '已通过', color: 'success', actions: ['dispense'] },
};
```

注意 `actions` 这一列——**按钮该显示哪些也变成了数据**。它和状态机的 `transitionsFromHere()` 是同一件事的两种表达，理想情况下应该由状态机生成，避免两处不一致。

### 反向判据：什么时候不该用状态模式

这一节和前面五个坑同等重要，因为**过度使用状态模式比不用更常见**。

**一、状态只有两个，且永远不会有第三个。** `isLoading: boolean` 就是最好的抽象。为它写 `IdleState` / `LoadingState` 两个类，是把一行代码变成两个文件。

**二、状态之间没有规则，只是存个标记。** 比如「用户是否已实名」，它不影响任何行为分支，只是一个旗帜——那就是一个字段。

**三、行为不随状态变，只有文案变。** 那是 UI 映射表的事。

**一句话判据**：**只有当「同一个方法在不同状态下要做完全不同的事」时，状态模式才有价值；否则你只是在给枚举值套壳。**

---

## 五、模板方法模式：固定骨架，延迟细节

状态模式解决「分支爆炸」，模板方法解决「重复」。它们的共同点是——**都把一段本该唯一的知识，从 N 处收敛到 1 处**。区别是状态模式收敛到「每个状态一个类」，模板方法收敛到「父类一个方法」。

### GoF 的原话

> 定义一个操作中的算法的骨架，而将一些步骤延迟到子类中。模板方法使得子类可以不改变一个算法的结构即可重定义该算法的某些特定步骤。

拆成三句：

**「定义一个操作中的算法的骨架」**——骨架是**方法调用顺序**。`run()` 里先调 A 再调 B 再调 C，这个顺序由父类定。

**「将一些步骤延迟到子类中」**——不是所有步骤都可变，是**部分**步骤。父类决定「哪些固定、哪些可变」，可变的声明成抽象方法或钩子。

**「不改变算法结构即可重定义某些步骤」**——这是关键约束，也是误用的根源：**子类不能改顺序，只能改内容**。一旦子类能改顺序，模板方法就退化成「一个供人随意覆写的基类」，核心价值消失。

笔记里的概述：

> 模板方法模式在一个方法中定义一个算法骨架，而将一些步骤的实现延迟到子类中
>
> 模板方法使得子类可以在不改变算法结构的情况下，重新定义算法中某些步骤的具体实现
>
> 一般有两部分组成，第一部分是抽象父类，第二部分是具体的实现子类
>
> 好莱坞原则，子类放弃了控制权，改由父类调用
>     - 发布订阅
>     - 回调函数

最后那条值得展开，因为它解释了模板方法为什么这么设计。

**好莱坞原则（Hollywood Principle）**：别打给我们，我们会打给你（Don't call us, we'll call you）。

普通继承里子类是**主动方**：子类决定什么时候调父类的方法（`super.xxx()`）。好莱坞原则把方向翻过来：**子类只提供实现，什么时候调用由父类决定**。子类从「调用者」变成「被调用者」，控制权反转。

这个反转带来的最大好处是**流程不可篡改**。如果让子类自己调 `this.buy(); this.cook(); this.eat()`，每个子类都可能漏掉一步或改顺序；一旦由父类的 `dinner()` 统一调用，子类最多只能改 `cook()` 里做什么，改不了「先买菜再做饭」。

笔记把「发布订阅」和「回调函数」列为好莱坞原则的同族，这个类比很准：

- **回调函数**：调用方把函数交给你，你说「需要的时候我会调它」——控制权在接收方
- **发布订阅**：订阅者只注册回调，事件什么时候来由发布方决定——同样是控制权反转
- **模板方法**：子类只提供实现，什么时候调由父类决定

三者是同一种思想的三个尺度：**函数级的反转是回调，模块级的反转是发布订阅，类层级的反转是模板方法。**

### 一句话本质，和三个识别信号

**模板方法模式的本质：把「步骤顺序」锁在父类，把「步骤实现」开成受控的扩展点。**

三个识别信号：

- **有明确且稳定的步骤序列**（建档 → 候诊 → 接诊 → 开方 → 结束）
- **其中一部分步骤固定**（每种问诊都要建档、都要排队）
- **只有一小部分因场景而异**，且差异是**可枚举的有限几种**

反过来，如果每个子类几乎每一步都不一样，就没有骨架可复用——这时该用「组合 + 策略」，而不是继承。第七章会辨析这个边界。

### 结构：两个角色和一张类图

笔记里那张类图：

![笔记中的模板方法类图，抽象父类 Person 定义了 dinner 这个固定骨架，Man 和 Women 两个子类分别实现 buy、cook、eat 三个步骤](https://cdn.nlark.com/yuque/0/2021/png/738210/1639623658060-c80d54b7-d6a7-4813-b0e0-893bbec9915c.png)

对照 GoF 的标准画法看，角色名字更抽象，但结构和笔记那张图完全一致：

![模板方法模式的标准结构图，AbstractClass 里 templateMethod 固定调用顺序，两步 primitiveOperation 由 ConcreteClass 实现，另外两步是固定实现，子类只能覆写可变的那几步](https://refactoring.guru/images/patterns/diagrams/template-method/structure-2x.png)

两个角色：

**AbstractClass（抽象父类）**——持有两样东西：

- **模板方法**（`dinner()` / `templateMethod()`）：定义骨架，通常 `public` 且不允许覆写
- **基本方法**（`buy()` / `cook()` / `eat()`）：被骨架调用的步骤，声明为 `abstract` 或 `protected`

**ConcreteClass（具体子类）**——只实现基本方法，不碰模板方法。

结构简单到几乎不需要类图，但关键细节全在**访问修饰符**上：

| 成员 | 修饰符 | 原因 |
|------|--------|------|
| 模板方法 | `public`，禁止覆写 | 唯一入口，外部唯一调用点 |
| 抽象步骤 | `protected abstract` | 子类必须实现，外部不该直接调 |
| 固定步骤 | `private` 或 `#` | 父类内部实现，子类不该看见 |
| 钩子方法 | `protected`，有默认实现 | 可选覆写，受控扩展点 |

**「模板方法不可覆写」是整个模式的地基。** Java 用 `final`，TypeScript 没有 `final`，靠私有步骤 + 约定 + 测试兜底（后文展开）。

### 核心实现：买菜、做饭、吃饭

笔记里的代码：

```typescript
abstract class Person {
  dinner() {
    // 这个顺序是固定的，不能随意改变
    this.buy();  // 买菜
    this.cook(); // 做饭
    this.eat();  // 吃饭
  }
  abstract buy(): void;
  abstract cook(): void;
  abstract eat(): void;
}

class Man extends Person{
  buy(): void {
    console.log('买黄瓜');
  }
  cook(): void {
    console.log('拍黄瓜');
  }
  eat(): void {
    console.log('吃拍黄瓜');
  }
}
class Women extends Person{
  buy(): void {
    console.log('买西红柿');
  }
  cook(): void {
    console.log('糖拌西红柿');
  }
  eat(): void {
    console.log('吃糖拌西红柿');
  }
}

const man = new Man();
man.dinner();
const women = new Women();
women.dinner();
```

**先用最笨的方式读它解决了什么。** 如果不写模板方法，两份实现会是这样：

```typescript
// ❌ 没有模板方法：顺序知识重复了两遍
function manDinner() {
  console.log('买黄瓜');
  console.log('拍黄瓜');
  console.log('吃拍黄瓜');
}
function womenDinner() {
  console.log('买西红柿');
  console.log('糖拌西红柿');
  console.log('吃糖拌西红柿');
}
```

两个函数各自只有三行，看起来没多少重复。**重复是隐性的——它藏在「顺序」里。**

产品说：「吃饭前要先洗手。」没有模板方法时，你要在两个函数里各加一行，并**保证加的位置一致**；有模板方法时，只在 `dinner()` 里加一次：

```typescript
abstract class Person {
  dinner() {
    this.washHands();  // 👈 骨架改一处，所有子类同步生效
    this.buy();
    this.cook();
    this.eat();
  }
  private washHands() { console.log('洗手'); }   // 固定步骤，子类不关心
  abstract buy(): void;
  abstract cook(): void;
  abstract eat(): void;
}
```

**这就是模板方法最朴素的价值：让「所有子类都必须一致的东西」有且只有一个写法。** 收益与子类数量成正比——三个子类省两次改动，十个子类省九次，而每次省掉的那九次里都埋着一个「有人漏改」的概率。

**再看一个细节：三个步骤全是 `abstract`。** 这意味着 `Person` 无法实例化，每个子类必须实现全部三步。这是模板方法的「最严格形态」，适合「每一步都必须由具体业务决定」的场景。

但真实场景里，**常常有些步骤是有默认实现的**。这引出了模板方法最重要的补充概念：**钩子方法**。

### 补全：钩子方法——模板方法的柔性所在

GoF 原书里，模板方法的步骤分成两类：

- **抽象方法（abstract method）**：子类**必须**实现
- **钩子方法（hook method）**：父类给出**默认实现**，子类**可选**覆写

钩子是模板方法从「死板」变「灵活」的关键。没有钩子，子类要么全实现、要么一处都改不了；有了钩子，父类能表达「这一步默认这么做，你可以让它变成别的样子」。

三种钩子的典型形态：

**形态一：开关型钩子**——默认行为肯定，子类可以选择否定。

```typescript
abstract class ReportExporter {
  export(data: Report[]): string {
    const rows = data.map((r) => this.row(r));
    // 👈 默认要表头，子类可覆写返回 false
    return this.includeHeader() ? [this.header(), ...rows].join('\n') : rows.join('\n');
  }

  protected includeHeader(): boolean { return true; }   // 默认实现
  protected abstract header(): string;
  protected abstract row(r: Report): string;
}

class CsvExporter extends ReportExporter {
  protected header() { return '药品,数量,金额'; }
  protected row(r: Report) { return `${r.drug},${r.qty},${r.amount}`; }
}

class RawDataExporter extends ReportExporter {
  // 只要数据不要表头：覆写钩子即可，骨架不动
  protected includeHeader() { return false; }
  protected header() { return ''; }
  protected row(r: Report) { return `${r.qty},${r.amount}`; }
}
```

**形态二：空实现钩子**——生命周期挂载点，默认什么都不做。

```typescript
abstract class ConsultFlow {
  async run(order: ConsultOrder) {
    const record = await this.createRecord(order);
    await this.onRecordCreated(record);   // 👈 钩子：默认空
    await this.waitInQueue(record);
    await this.consult(order);
    await this.issuePrescription(record);
    await this.onFinished(record);        // 👈 钩子：默认空
  }

  protected async onRecordCreated(_r: MedicalRecord): Promise<void> {}  // 默认空
  protected async onFinished(_r: MedicalRecord): Promise<void> {}
  protected abstract consult(order: ConsultOrder): Promise<void>;
  // createRecord / waitInQueue / issuePrescription 为固定实现
}
```

**形态三：条件钩子**——父类在骨架里根据钩子返回值决定走哪条路。

```typescript
abstract class ImportFlow {
  async run(file: File) {
    const rows = await this.parse(file);
    if (this.shouldValidateBeforeImport()) {   // 👈 钩子影响骨架走向
      await this.validate(rows);
    }
    await this.import(rows);
  }

  protected shouldValidateBeforeImport(): boolean { return true; }
  protected abstract parse(file: File): Promise<Row[]>;
  protected abstract import(rows: Row[]): Promise<void>;
}
```

**由此得到一条判据：必须做的用 `abstract`，可以这样也可以那样的用钩子，必须做但做法固定的用 `private`（或 `#`）。** 三个修饰符对应三种职责，这本身就是设计决策的记录。

### 三条硬约束

模板方法的价值依赖三条约束，破一条就废一半。

**约束一：骨架不可被覆写。** TypeScript 没有 `final`，有三种防护手段：

```typescript
// 手段一：abstract class + 私有步骤（子类拿不到步骤，就改不了调用）
abstract class ConsultFlow {
  run() { /* 模板方法 */ }
  private createRecord() { /* 子类看不见 */ }
  protected abstract consult(): void;
}

// 手段二：用 # 私有方法（真正的运行时私有）
abstract class ConsultFlow2 {
  #createRecord() { /* 子类完全无法访问 */ }
  run() { this.#createRecord(); this.consult(); }
  protected abstract consult(): void;
}

// 手段三：组合替代继承（下一节展开）
function runConsultFlow(steps: { consult: () => void }) { /* 骨架 */ }
```

**手段二的 `#` 是真私有**——TypeScript 的 `private` 只在编译期检查，运行时仍能通过 `obj['createRecord']` 访问；`#` 是运行时私有，连反射都拿不到。**对「骨架必须不可绕过」这种要求，用 `#` 才是真的。**

**约束二：步骤顺序不可变。** 靠「只有父类的模板方法里出现调用序列」保证。如果某个步骤内又调了别的步骤，顺序就可能被改变：

```typescript
// ❌ 步骤内偷偷重排，骨架失效
class WeirdFlow extends ConsultFlow {
  protected consult() {
    this.finishFirst();   // 子类在自己的步骤里插入了别的步骤
    super.consult();
  }
}
```

**约束三：控制权在父类。** 子类只提供实现，不能决定「什么时候被调」。如果父类把步骤方法暴露成 `public`，外部就能自己组装顺序——**等于把骨架交了出去**。所以基本方法必须是 `protected` 或 `private`。

三条约束合起来一句话：**骨架的所有权在父类，子类只有实现权，没有编排权。**

> 💬 **面试官**：模板方法模式怎么体现「好莱坞原则」？
>
> ✅ 标准答案：好莱坞原则是「别调用我们，我们会调用你」——控制权反转。普通继承里子类是主动方，它决定何时调 `super.xxx()`；模板方法里子类只提供 `buy`/`cook`/`eat` 的实现，什么时候调用、按什么顺序调用都由父类的 `dinner()` 决定。子类从调用者变成被调用者，因此无法改变流程。
>
> 🎁 加分答案：能把这条原则扩到同族的三种结构——函数级是回调（你把函数交给我，我按自己的时机调），模块级是发布订阅（订阅者只注册，发布时机由发布方定），类级是模板方法（子类只实现，调度由父类定）。三者的共同点是「框架代码拥有控制权，扩展代码只提供能力」，这正是 React 生命周期、Koa 中间件、JUnit 的 setUp/test/tearDown 共同的底层哲学。能说出「框架」这个词，说明看到的不只是一个模式，而是一类设计范式。

> 💬 **面试官**：TypeScript 没有 `final`，你怎么保证子类不覆写模板方法？
>
> ✅ 标准答案：三层防护。第一层是**访问控制**——骨架调用的步骤全部 `private` 或用 `#` 私有无，子类拿不到就没法重排；第二层是**约定与命名**——模板方法命名成 `run`/`execute`/`start` 这类入口语义的名字，并在注释中明确「不要覆写」；第三层是**测试保护**——给模板方法写一条验证调用顺序的测试（用 spy 记录步骤序列），子类覆写破坏了顺序就会挂测试。
>
> 🎁 加分答案：能补一句「`#` 是唯一真正的运行时私有」——TS 的 `private` 只做编译期检查，`(obj as any).secret()` 照样能调；`#method()` 是硬私有，运行时拒绝访问。所以对「骨架安全」这类要求，`#` 比 `private` 靠得住。再补一句反向思考：如果骨架真的需要让子类改（比如允许插入自定义步骤），那就该用**钩子**而不是开放覆写——**「允许改」和「允许乱改」是两回事，钩子把「允许改的范围」显式化了**。

---

## 六、模板方法的前端形态：Modal、请求链路与 Hook

模板方法在前端出现频率不高，但一旦出现就是基础设施级别的——Modal、请求封装、埋点 SDK、测试基类，都是它的地盘。

这一章讲四种形态，从最原始的继承版本，一路走到 Hook 时代的组合版本。

### 形态一：Modal 提示框——最典型的继承用法

笔记里这段代码比较长（含 HTML 与 CSS），完整保留：

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>模板方法模式</title>
  <style>
    .modal {
      width: 400px;
      height: 400px;
      position: absolute;
      top: 50%;
      left: 50%;
      margin-top: -200px;
      margin-left: -200px;
      border: 1px solid rosybrown;
      background-color: antiquewhite;
      border-radius: 5px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }
    .modal .footer{
      width: 100%;
      height: 40px;
      line-height: 40px;
      position: absolute;
      bottom: 5px;
      text-align: right;
    }
    .modal .footer .button {
      font-size: 14px;
      color: #fff;
      width: 100px;
      height: 32px;
      background-color: #1890ff;
      border: 1px solid transparent;
      border-radius: 2px;
      cursor: pointer;
      font-weight: 400;
      margin-right: 10px;
    }
  </style>
</head>
<body>
  <button onclick="showConfirm()">Show Confirm Modal</button>
  <button onclick="showInfo()">Show Info Modal</button>
  <script>
    class Modal{
      constructor(options) {
        this.title = options.title || '标题';
        this.content = options.content || '内容';
        this.confirmBtnText = options.confirmBtnText || '确认';
        this.cancelBtnText = options.cancelBtnText || '取消';
        this.onConfirm = options.onConfirm;
        this.onCancel = options.onCancel;
        this.init(); // 初始化
        this.eventListener(); // 绑定事件
      }
      // 初始化，用于在界面上绘制一个对话框
      init() {
        this.panel = document.createElement('div');
        this.panel.className = 'modal';
        // 标题
        const titleP = document.createElement('p');
        titleP.innerHTML = this.title;
        this.panel.appendChild(titleP);
        // 内容
        const contentP = document.createElement('p');
        contentP.innerHTML = this.content;
        this.panel.appendChild(contentP);
        // footer
        const footer = this.footer = document.createElement('footer');
        footer.className = 'footer';
        this.panel.appendChild(footer);
        // 确认按钮
        const confirmBtn = this.confirmBtn = document.createElement('button');
        confirmBtn.className = 'button confirm-btn';
        confirmBtn.innerHTML = this.confirmBtnText;
        footer.appendChild(confirmBtn);
        // 取消按钮
        const cancelBtn = this.cancelBtn = document.createElement('button');
        cancelBtn.className = 'button cancel-btn';
        cancelBtn.innerHTML = this.cancelBtnText;
        footer.appendChild(cancelBtn);
        // document.body.appendChild(this.panel);
      }
      eventListener() {
        this.confirmBtn.addEventListener('click', (event) => {
          this.onConfirm && this.onConfirm({isClose: true});
          this.hide();
        });
        this.cancelBtn.addEventListener('click', (event) => {
          this.onCancel && this.onCancel({isClose: true});
          this.hide();
        });
      }
      hide() {
        // this.panel.style.display = 'none';
        this.panel.parentNode.removeChild(this.panel);
      }
      show() {
        // this.panel.style.display = 'block';
        document.body.append(this.panel);
      }
    }
    class ConfirmModal extends Modal{}
    class InfoModal extends Modal {
      constructor(options) {
        super(options);
        this.footer.removeChild(this.cancelBtn);
        this.panel.removeChild(this.panel.firstChild);
      }
    }
    const confirmDialog = new ConfirmModal({
      title: '温馨提示',
      content: '确认要删除吗？',
      onConfirm: (data) => {
        console.log(data);
      }
    });
    const infoDialog = new InfoModal({
      content: '这是一条基本信息',
      confirmBtnText: '知道了',
      onConfirm: (data) => {
        console.log(data);
      }
    });
    function showConfirm() {
      confirmDialog.show();
    }
    function showInfo() {
      infoDialog.show();
    }
  </script>
</body>
</html>
```

**先明确它凭什么算模板方法。** 按定义，模板方法需要一个「固定骨架的方法」和「延迟到子类的步骤」。这段代码里：

- **骨架**：`constructor` 里 `this.init()` → `this.eventListener()`，这是「先画 DOM 再绑事件」的固定顺序
- **步骤**：`init()` 和 `eventListener()` 都可覆写
- **具体子类**：`ConfirmModal` 完全复用骨架；`InfoModal` 在 `super()` 之后做「删掉取消按钮、删掉标题」的调整

所以它是**「构造函数当模板方法」的变体**——骨架藏在 `constructor` 里，而不是一个显式命名的 `run()`。这种写法在 jQuery 时代很常见，本质没变。

**但它有一个真实的坑，而且这个坑正好是「模板方法被误用」的典型教材。**

看 `InfoModal`：

```javascript
class InfoModal extends Modal {
  constructor(options) {
    super(options);                            // 👈 父类构造里已经 init + eventListener 完了
    this.footer.removeChild(this.cancelBtn);   // 👈 子类只能事后擦屁股
    this.panel.removeChild(this.panel.firstChild);
  }
}
```

`super(options)` 执行时，父类已经完成了 `init()`（创建了取消按钮）和 `eventListener()`（给取消按钮绑了监听）。子类想说「我不需要取消按钮」，只能在**构造完成之后把刚建好的 DOM 删掉**。

这就是**「构造期钩子失效」**：模板方法的经典价值是「子类能影响骨架的执行」，但在这段代码里，子类根本来不及影响——只能在骨架跑完之后做事后修补。

**三个具体后果：**

- **性能**：每个 `InfoModal` 都白建一个 `button`、白绑一个监听器、再删掉。一两个无所谓，列表里批量创建 50 个提示框就是 50 次无用功。
- **脆弱**：删按钮依赖 `this.footer.removeChild(this.cancelBtn)` 和 `this.panel.removeChild(this.panel.firstChild)` 这两个**实现细节**。父类哪天把标题从 `<p>` 改成 `<h3>`，或把 footer 结构改一层，这两行就静默失效或删错节点。
- **不可读**：读 `InfoModal` 的人看不出「这是一个没有取消按钮的 Modal」，只看到「继承了 Modal，然后删了两样东西」。**意图被写成了补救动作。**

**正规做法：把差异做成钩子。**

```javascript
class Modal {
  constructor(options) {
    this.options = options;
    this.title = options.title || '标题';
    this.content = options.content || '内容';
    this.confirmBtnText = options.confirmBtnText || '确认';
    this.cancelBtnText = options.cancelBtnText || '取消';
    this.onConfirm = options.onConfirm;
    this.onCancel = options.onCancel;
    this.init();
    this.eventListener();
  }

  init() {
    this.panel = document.createElement('div');
    this.panel.className = 'modal';
    // 👈 钩子一：要不要标题，由子类决定
    if (this.shouldShowTitle()) {
      const titleP = document.createElement('p');
      titleP.innerHTML = this.title;
      this.panel.appendChild(titleP);
    }
    const contentP = document.createElement('p');
    contentP.innerHTML = this.content;
    this.panel.appendChild(contentP);

    const footer = (this.footer = document.createElement('footer'));
    footer.className = 'footer';
    this.panel.appendChild(footer);

    const confirmBtn = (this.confirmBtn = document.createElement('button'));
    confirmBtn.className = 'button confirm-btn';
    confirmBtn.innerHTML = this.confirmBtnText;
    footer.appendChild(confirmBtn);

    // 👈 钩子二：要不要取消按钮
    if (this.shouldShowCancel()) {
      const cancelBtn = (this.cancelBtn = document.createElement('button'));
      cancelBtn.className = 'button cancel-btn';
      cancelBtn.innerHTML = this.cancelBtnText;
      footer.appendChild(cancelBtn);
    }
  }

  eventListener() {
    this.confirmBtn.addEventListener('click', () => {
      this.onConfirm && this.onConfirm({ isClose: true });
      this.hide();
    });
    // 👈 只在真的建了取消按钮时才绑
    if (this.cancelBtn) {
      this.cancelBtn.addEventListener('click', () => {
        this.onCancel && this.onCancel({ isClose: true });
        this.hide();
      });
    }
  }

  // ✅ 两个钩子：默认都要，子类按需关掉
  shouldShowTitle() { return true; }
  shouldShowCancel() { return true; }

  hide() { this.panel.parentNode.removeChild(this.panel); }
  show() { document.body.append(this.panel); }
}

class ConfirmModal extends Modal {}
class InfoModal extends Modal {
  // 👈 差异只有两行，而且「意图」直接写在方法名上
  shouldShowTitle() { return false; }
  shouldShowCancel() { return false; }
}
```

改完之后对比一下：

| | 原版 | 钩子版 |
|---|------|--------|
| 子类代码 | 两行 `removeChild` | 两个 `return false` |
| 意图可读性 | 看不出要干什么 | 方法名直接说清 |
| 性能 | 白建节点再删 | 不建 |
| 新增「只要取消」的弹框 | 再写一堆 remove | 加一个钩子 |

**这个改造示范了模板方法最重要的一条实践经验：差异应该表现为「钩子的返回值」，而不是「事后修补骨架的产物」。**

**顺带说一个 TS 化的收益。** 原版是 JS，`options` 没有任何约束，调用方传错字段名也不会报错。改成 TS 后，`ModalOptions` 这个接口就成了「模板方法的契约」：

```typescript
interface ModalOptions {
  title?: string;
  content?: string;
  confirmBtnText?: string;
  cancelBtnText?: string;
  onConfirm?: (data: { isClose: boolean }) => void;
  onCancel?: (data: { isClose: boolean }) => void;
}
```

**契约显式化本身就是一种约束**——它让「钩子该长什么样」从口头约定变成了编译期检查。

### 形态二：请求封装——流水线骨架

Modal 是 UI 的模板方法，请求封装是逻辑的模板方法，也是前端最常见的一种：

```typescript
abstract class ApiCall<TReq, TRes> {
  // 模板方法：所有接口请求都走这条流水线
  async execute(req: TReq): Promise<TRes> {
    this.onStart(req);
    try {
      const data = await this.send(req);        // 👈 唯一必需由子类实现
      const parsed = this.parse(data);          // 👈 钩子：默认原样返回
      this.onSuccess(parsed, req);              // 👈 钩子：默认空
      return parsed;
    } catch (err) {
      const handled = this.onError(err, req);   // 👈 钩子：默认不管
      if (handled) return handled as unknown as TRes;
      throw err;
    } finally {
      this.onFinally(req);                      // 👈 钩子：默认空
    }
  }

  protected abstract send(req: TReq): Promise<unknown>;

  protected parse(data: unknown): TRes { return data as TRes; }
  protected onStart(_req: TReq): void { /* 默认：打点开始 */ }
  protected onSuccess(_res: TRes, _req: TReq): void {}
  protected onError(_err: unknown, _req: TReq): unknown | void {}
  protected onFinally(_req: TReq): void { /* 默认：清 loading */ }
}
```

用法：

```typescript
class FetchDrugDetail extends ApiCall<{ id: string }, DrugDetail> {
  protected async send(req: { id: string }) {
    return fetch(`/api/drug/${req.id}`).then((r) => r.json());
  }
  // ✅ 差异只是「拆一层包 + 校验业务码」
  protected parse(raw: any): DrugDetail {
    if (raw.code !== 0) throw new BizError(raw.msg);
    return raw.data;
  }
}

class FetchDrugList extends ApiCall<{ page: number }, DrugDetail[]> {
  protected async send(req: { page: number }) {
    return fetch(`/api/drugs?page=${req.page}`).then((r) => r.json());
  }
  protected parse(raw: any): DrugDetail[] { return raw.data.list; }
  // ✅ 钩子：列表接口失败必须上报，不能静默
  protected onError(err: unknown) { reportError('drug-list', err); }
}
```

**为什么这个骨架值得抽出来？** 因为没它的时候，每个请求函数都在重复五件事：开 loading、发请求、拆包校验、错误提示、关 loading。**这五步的顺序在所有接口里必须一致**（比如 loading 必须在 `finally` 里关，否则失败就卡死），而「一致性」正是模板方法擅长的。

**但也要指出一个反模式**：如果只有两个接口、每个接口的 `send` 都长得一模一样，那这个基类就是过度设计。**模板方法的前提是「骨架里至少三步，且至少两步有默认值」**，否则它只是一层没必要的间接。

### 形态三：埋点 SDK 与测试基类

模板方法在「SDK / 基类」里几乎是标配，因为它们天然是「框架 + 扩展」的结构。

**埋点 SDK**：

```typescript
abstract class Tracker {
  // 模板方法：上报的固定流程
  async report(events: Event[]): Promise<void> {
    if (!events.length) return;
    const prepared = events.map((e) => this.enrich(e));    // 👈 钩子：补公共字段
    const batch = this.chunk(prepared);                     // 👈 钩子：分批策略
    for (const b of batch) {
      try {
        await this.send(b);                                 // 👈 抽象：发到哪
        this.onSent(b);                                     // 👈 钩子
      } catch (e) {
        this.onFailed(b, e);                                // 👈 钩子：重试/落盘
      }
    }
  }

  protected abstract send(batch: Event[]): Promise<void>;
  protected enrich(e: Event): Event { return e; }
  protected chunk(events: Event[]): Event[][] { return [events]; }
  protected onSent(_b: Event[]): void {}
  protected onFailed(_b: Event[], _e: unknown): void {}
}

class BeaconTracker extends Tracker {
  protected send(batch: Event[]) {
    navigator.sendBeacon('/log', JSON.stringify(batch));
    return Promise.resolve();
  }
  // ✅ 钩子：beacon 有大小限制，必须分批
  protected chunk(events: Event[]) {
    const size = 30;
    const out: Event[][] = [];
    for (let i = 0; i < events.length; i += size) out.push(events.slice(i, i + size));
    return out;
  }
  protected enrich(e: Event) {
    // ✅ 钩子：给每条事件补公共字段
    return { ...e, sessionId: getSessionId(), ts: Date.now() };
  }
}
```

**新增一个「图片上报」Tracker**，只需实现 `send`（把事件编码成图片 URL）、覆写 `chunk`（每条一张图，不分批）。**上报流程、失败处理、公共字段全部自动继承。**

**测试基类**：

```typescript
abstract class BaseDbTest {
  // 模板方法：每个用例的前后处理顺序固定
  async runTest(name: string, fn: () => Promise<void>) {
    await this.beforeAll();                 // 👈 钩子：默认空
    const tx = await this.beginTx();        // 👈 抽象：怎么开事务
    try {
      await fn();
      await this.assertNoLeak();            // 👈 钩子：默认空
      await tx.rollback();
    } catch (e) {
      await tx.rollback();
      throw e;
    } finally {
      await this.afterAll();                // 👈 钩子：默认空
    }
  }
  protected abstract beginTx(): Promise<Tx>;
  protected async beforeAll(): Promise<void> {}
  protected async afterAll(): Promise<void> {}
  protected async assertNoLeak(): Promise<void> {}
}
```

**测试基类的价值在于「正确性由父类保证」**：每个用例都自动开事务、自动回滚、异常也回滚。**子类根本没有机会忘记回滚**——这就是好莱坞原则在测试框架里的价值，JUnit / XCTest / pytest 的 fixture 全是这一套。

### 形态四：React 生命周期与 Hook 时代的替代

**React 类组件本身就是模板方法的教科书案例。** 框架（`React.Component`）定义了骨架：先 `constructor`，再 `render` 完成首次渲染，然后是 `componentDidMount`，状态更新后走 `componentDidUpdate`，卸载时 `componentWillUnmount`。

**注意这条链的顺序不是你决定的，是 React 决定的。你只能在这些钩子里填逻辑，不能调整调用的先后顺序，也不能让 `componentDidMount` 在 `render` 之前跑。** 这就是模板方法的骨架约束。

**你不是在写流程，你是在填钩子。** 这正是模板方法 + 好莱坞原则：**React 调用你，你调不了 React。**

所以「React 生命周期属于什么设计模式」的准确答案是：**它是模板方法的实例化——`React.Component` 是抽象父类，`render` 是抽象方法（必须实现），`componentDidMount` / `shouldComponentUpdate` 是钩子方法。** 这个回答能立刻把「背 API」和「看懂设计」区分开。

**Hook 时代发生了什么？** 函数组件 + Hook 用**组合**替代了继承：

```typescript
// ❌ 类组件：继承式模板方法
class DrugDetailView extends React.Component<{ id: string }, State> {
  componentDidMount() { this.fetch(); }
  render() {
    return this.state.loading ? <Spin /> : <Detail data={this.state.data} />;
  }
}

// ✅ Hook：组合式，把「加载中 / 出错 / 有数据」的骨架抽成 Hook
function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ loading: boolean; data?: T; error?: unknown }>({
    loading: true,
  });
  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    fn()
      .then((data) => alive && setState({ loading: false, data }))
      .catch((error) => alive && setState({ loading: false, error }));
    return () => { alive = false; };         // 👈 卸载时作废，避免竞态
  }, deps);
  return state;
}

function DrugDetail({ id }: { id: string }) {
  const { loading, data, error } = useAsync(() => fetchDrug(id), [id]);
  if (loading) return <Spin />;
  if (error) return <ErrorView error={error} />;
  return <Detail data={data!} />;
}
```

**`useAsync` 就是模板方法的组合版本**：骨架（loading → 请求 → 成功/失败）写在 Hook 里，差异（请求哪个接口）以函数参数传入。它保留了「流程一致性」的全部好处，却没有继承的耦合——**不同组件可以各自组合多个 Hook，而继承只能有一条父类链**。

**这就是「组合优于继承」在模板方法上的具体兑现**：差异只是一个函数（请求什么）时，用参数注入；差异是一整套「步骤实现」（三种问诊的完整流程）时，才值得用抽象基类。

**判据**：**差异是一个函数 → 用组合（回调 / Hook）；差异是一组有内在关联的步骤 → 用模板方法。** 三种问诊属于后者——差异不只是「怎么接诊」，还包括接诊前后的状态流转、超时处理、重连策略，这些是一整套逻辑，值得一个 `PhoneConsultFlow` 类。

> 💬 **面试官**：React 的生命周期方法体现了什么设计模式？
>
> ✅ 标准答案：模板方法模式。`React.Component` 是抽象父类，生命周期调用是模板方法（调用时机和顺序由 React 决定，子类无法改变），`render` 是必须实现的抽象方法，`componentDidMount` / `shouldComponentUpdate` / `componentWillUnmount` 是钩子方法——子类可以选择性覆写来插入逻辑。这也解释了为什么生命周期不能随便乱调：它们的所有权在 React，不在你。
>
> 🎁 加分答案：能接着答「Hook 时代这个模式去哪了」——它没有消失，而是从「继承式模板方法」变成了「组合式模板方法」。像 `useAsync` 这样的自定义 Hook 把「加载中 → 请求 → 成功/失败」的骨架封装起来，差异点通过函数参数传入。优势是不再有单继承限制、逻辑可以自由组合、副作用与它依赖的状态绑定在一起（`useEffect` 的依赖数组就是这个绑定关系的声明）。能说出「模式没变，实现范式从继承转向了组合」，比背「React 生命周期是模板方法」有价值得多。

🔧 **真实场景**：我们做过「药品说明书 PDF 导出」，三种格式（单个药品 / 批量清单 / 带审批章的正式版）流程完全一致：取数 → 组装模板 → 渲染 PDF → 加水印 → 上传 OSS → 返回链接。第一版是三份几乎相同的 200 行函数。改成 `PdfExportFlow` 抽象基类后，三份变成三个子类，各 20-40 行，只覆写 `assembleTemplate()` 和 `watermark()` 两个步骤。**收益不只是代码量——后来要求在「上传后」加一步「写审计日志」，基类里加一行就全生效了，三份实现不可能有这个保证。**

---

## 七、易混淆辨析：四组必考 + 一组追加

这一章是本系列的老规矩：**每个模式的价值，一半在「什么时候用它」，另一半在「什么时候它是另一个模式」**。状态和模板方法各自都有最容易混的对手，而且它们彼此的对手都出现了两次（策略模式同时是两者的对比对象），正好一起收掉。

### 辨析一：状态 vs 策略——谁决定切换

这是本系列出现频率最高的辨析（第 12 篇策略篇埋点、第 14 篇命令篇埋点，这里收口）。

先把两个模式的结构并排放成一张表：

| 维度 | 策略模式（第 12 篇） | 状态模式（本篇） |
|------|--------------------|-----------------|
| 谁来切换 | 外部调用方主动挑一个 | 对象自己决定换到哪个 |
| 彼此关系 | 平等、互不认识 | 构成一张迁移图 |
| 方法签名 | `(data) => result` | `handle(ctx)` |

**核心判据只有一个：切换权在谁手里。**

- **策略模式**：切换权在**外部调用方**。用户点了「按价格排序」，前端把 `priceSort` 策略塞给排序器。排序器自己不关心「上一个是哪个策略」，也不存在「策略 A 会自动变成策略 B」。
- **状态模式**：切换权在**对象内部**。处方在「待审核」状态被审批通过，是 `PendingState` 自己决定「我要变成 `ApprovedState`」。调用方只发了「审批通过」这个事件，它不知道也不该知道下一个状态是什么。

**结构上的证据（面试加分点）：**

- **策略的方法签名是纯入参出参**：`(data) => result`，它**根本不需要认识 Context**，因为它的职责只是「算出一个结果」。
- **状态的方法签名通常带 Context**：`handle(ctx)` 或 `approve(order)`。为什么要传 Context？**因为状态需要发起迁移**——不拿到 Context，它就没法 `setState`。**这个参数本身就是「我要改变宿主」的声明。**

一个具体的判断练习：

> 「药品搜索有 5 种排序算法（价格、销量、评分、距离、综合）」——用什么？
>
> 答：策略。切换权在用户手里，排序算法之间平等、互不认识、不互相迁移。

> 「订单状态流转（待审核 → 已通过 → 已发药）」——用什么？
>
> 答：状态。切换权在业务规则手里，「待审核」知道「审批通过后要去已通过」，状态之间存在迁移图。

> 「一个上传器有 idle / uploading / paused / error / done」——用什么？
>
> 答：状态。暂停只能从 uploading 进、恢复只能从 paused 进，这些规则是内生的。

**最容易答错的一种问法**：「如果我把策略也写成能自己切换的，那它是不是就是状态模式了？」

答：**结构一样，意图不同，这时候应该看「命名由哪边驱动」**。如果这个对象的本质是「在同一维度上的多种可替换实现」，即使用上了自动切换，也应叫策略（比如自适应排序）；如果它的本质是「一个实体在不同阶段有不同能力和去向」，就叫状态。**当能力完全重叠时，模式的名称应该由它解决的问题决定，而不是由它的代码形状决定。**

### 辨析二：状态 vs 有限状态机（FSM）

这一组在本系列里是「实现方式 vs 数学模型」的关系，而不是两个对立的模式。

**关系定义**：

- **FSM 是模型**：三个要素——状态集合、事件集合、迁移规则。它是一张表，与代码无关。
- **状态模式是 FSM 的一种面向对象实现**：用「Context 持有 State 接口」把这张表落到代码里，靠多态分派。

所以严格说，**状态模式 ⊂ FSM 的一种实现方式**，它们不是并列关系。面试时说「它们是不同层次的东西」比说「它们是两种模式」准确得多。

**那为什么还要辨析？** 因为它们的**工程属性**差别很大：

| 维度 | 手写状态模式 | 显式迁移表（FSM） |
|------|-------------|------------------|
| 迁移规则在哪 | 分散在各状态类里 | 集中在一张表里 |
| 能否查询「现在能做什么」 | 需要额外实现 `can()` | 天然可查 |
| 能否静态检查 | 很难（要读所有类） | 可以（不可达态、死状态可检测） |
| 新增一个状态 | 加一个类 + 改若干状态的迁移 | 加表里的几行 |
| 每个状态的复杂逻辑 | 有天然归属（就在那个类里） | 要挂进 `action` / `onEnter` |
| 给非技术方展示 | 要画图 | 表可直接图化 |

**一句话判据**：**规则是核心资产（需要查询、校验、共享、画图）→ 用迁移表；每个状态的行为逻辑很重（要调不同接口、有不同校验）→ 用状态模式。** 而实际上，成熟项目常常是**两者合体**：迁移表管规则，`onEnter` / `action` 里挂状态专属逻辑。

这也是第三章那个迷你状态机存在的意义——它就是「迁移表 + 钩子」的最小合体形态。

### 辨析三：模板方法 vs 策略——继承 vs 组合

这一组的正确表述是：**它们解决的是同一类问题（把变化点隔离出来），但用了相反的机制。**

- **模板方法**：用**继承**固定骨架（编译期确定）。变化的粒度是「一整个类」，扩展方式是「写子类」。
- **策略**：用**组合**替换算法（运行期可换）。变化的粒度是「一个函数/对象」，扩展方式是「传一个参数」。

三条决定性差异：

**差异一：变化发生在什么时候。**

模板方法的骨架在**类定义时**就固定了，运行时无法替换某个步骤的实现——一个 `PhoneConsultFlow` 实例永远只能跑电话问诊的流程。策略则可以在运行时换：同一个排序器，用户可以随时从价格排序切换到销量排序。

**差异二：谁控制流程。**

模板方法里**父类控制流程**（好莱坞原则）。策略里**调用方控制流程**——策略只负责「被调用时算出结果」，它不知道自己在流程的哪一步。

**差异三：变化点的数量。**

模板方法适合「**一个流程，多个步骤各自可能不同**」（三种问诊的五个步骤，差异在接诊那一步）。策略适合「**一个位置，多种实现**」（排序函数的 5 种算法）。**前者是横向切分，后者是纵向替换。**

**一条实用的选择流程**，三个问题按顺序问下去：

- **第一问：差异点是「整个流程中的某些步骤」，还是仅仅是「算出一个不同结果」？** 如果只是后者，那就是策略，到此为止。
- **第二问：差异步骤之间有固定顺序、需要共享中间状态吗？** 如果有，走模板方法。
- **第三问：差异是一个函数，还是一组有内在关联的步骤？** 一个函数，用「模板函数 + 回调」的组合形态；一组步骤，用继承式的抽象基类。

走完这三问，基本不会选错。

**注意「模板方法 vs 组合式模板方法」的区别**：现代前端更常见的是「用一个函数固定骨架，把差异步骤作为参数传入」（就是 `useAsync` 那种形态）。它保留了好莱坞原则（骨架控制调用时机），但放弃了继承。**面试时能说出「模板方法的本质是控制反转，继承只是它的一种实现手段」，是明显的加分项。**

### 辨析四：模板方法 vs 装饰器

这一组容易被混，因为两者都涉及「在原有逻辑上加东西」。

**一句话差异：装饰器是「外面包一层」，模板方法是「父类调度子类」。**

- **装饰器**（第 07 篇）：装饰者和被装饰者**实现同一接口**，调用方看到的是同一个方法名，但执行时是「先进装饰器，再转发给被装饰者」。方向是**由外向内**，可以任意嵌套多层。
- **模板方法**：子类**不是包在父类外面**，而是父类在骨架里**主动调用子类的步骤**。方向是**从上往下**，层级只有一层（父类 + 子类）。

结构上的区分点很明确：

| 维度 | 装饰器 | 模板方法 |
|------|--------|---------|
| 两者关系 | 同接口，横向包装 | 父子继承，纵向调度 |
| 能否嵌套多层 | 可以，任意层 | 只有一层父子关系 |
| 谁在调用 | 装饰器转发给被装饰者 | 父类调用子类 |
| 扩展什么 | 在方法前后加行为 | 替换某个步骤的实现 |

**一个具体的例子区分**：给请求加日志和重试。

- 用**装饰器**：`withLog(withRetry(fetchDrug))`——每次都包一层，可以自由组合、随意叠加。
- 用**模板方法**：`ApiCall` 基类里 `onError` 钩子做重试、`onStart` 钩子做日志——重试和日志变成骨架的固定环节，所有子类自动拥有，不能选择性去掉。

**判据**：**「这个增强是所有实现都必须有的」→ 模板方法（做成骨架环节）；「这个增强是可选、可叠加的」→ 装饰器。**

### 追加一组：状态 vs 命令——审批流里的合体

这一组是从第 14 篇接过来的，因为处方审核这个场景里两个模式经常同时出现，而很多人只会用其中一个。

**一句话差异**：**状态管「我现在在哪、能去哪」，命令管「谁在什么时候改了什么」。**

- **状态模式**回答：「这单现在是什么状态？现在能做哪些操作？」
- **命令模式**回答：「这次审核是谁做的、改前是什么、改后是什么、能不能撤销？」

真实审批流通常需要**两者同时在场**：

```typescript
// 状态回答「能不能做」——非法操作在状态层就被拦住
if (!order.state.can('approve')) throw new BizError('当前状态不允许审核');

// 命令负责「做了什么」——把这次变更变成可审计、可撤销的对象
history.execute(
  new ApproveCommand(order, {
    operator: currentUser.id,
    from: order.currentStateName,
    to: 'approved',
    reason: form.reason,
    timestamp: Date.now(),
  }),
);
```

两个模式职责不重叠：**状态是「规则引擎」，命令是「变更日志」**。只用状态，你得不到审计记录和撤销能力；只用命令，你拦不住非法状态跳转（命令可以无脑执行，它不知道当前状态允不允许）。

**这也是「医疗、金融这类强监管行业里两个模式都必须上」的原因**：合规要求既能拦住非法操作（状态），又能追溯每一次变更（命令）。

### 五组辨析速查

| 辨析 | 核心区分点 | 一句话记法 |
|------|-----------|-----------|
| 状态 vs 策略 | 谁决定切换、是否自主迁移 | 策略由外部塞，状态自己换 |
| 状态 vs FSM | 实现方式 vs 数学模型，规则隐式 vs 显式 | 规则要查询校验就上迁移表 |
| 模板方法 vs 策略 | 继承固定骨架 vs 组合替换算法 | 流程复用走继承，算法替换走组合 |
| 模板方法 vs 装饰器 | 纵向调度 vs 横向包装 | 必须有的走骨架，可选的走包装 |
| 状态 vs 命令 | 规则引擎 vs 变更日志 | 能不能做归状态，谁改了什么归命令 |

---

## 八、前端工程落地：六种结构与一张选型表

这一章把两个模式落到真实的前端工程里。原则是：**只讲判断，不讲模板**——代码模板第六章已经给过了，这里给的是「什么时候该想起它们」。

### 状态模式在真实项目里的四个位置

**位置一：任何带「审批」的流程。** 处方审核、退款审核、商家资质审核、药品上架审核。判断信号：有一个 `status` 字段，并且有一组按钮要根据它决定显示或禁用。

**位置二：上传器 / 下载器。** `idle → uploading → paused → error → done` 是标准五态。它的价值在于：**暂停只能从 uploading 进、恢复只能从 paused 进、error 下只能重试或取消**。写成 if-else 一定漏，写成状态机一定不漏。

```typescript
const uploader = new MiniStateMachine({
  init: 'idle',
  transitions: [
    { name: 'start',  from: 'idle',      to: 'uploading' },
    { name: 'pause',  from: 'uploading', to: 'paused'    },
    { name: 'resume', from: 'paused',    to: 'uploading' },
    { name: 'fail',   from: 'uploading', to: 'error'     },
    { name: 'retry',  from: 'error',     to: 'uploading' },
    { name: 'finish', from: 'uploading', to: 'done'      },
    { name: 'cancel', from: ['idle', 'uploading', 'paused', 'error'], to: 'cancelled' },
  ],
});
```

这张表一写出来，**产品问「能不能在上传完成后再暂停」，你就能在 30 秒内回答「不能，done 是终态」**——不用读代码。

**位置三：播放器 / 音视频通话。** 只要涉及「播放 / 暂停 / 缓冲 / 结束 / 错误」和「呼叫中 / 接通 / 挂断」，就是状态机的地盘。WebRTC 的通话状态尤其典型——信令是异步的，非法状态跳转会导致「已挂断还在推流」这类诡异 bug。

**位置四：多步表单 / 向导。** `step1 → step2 → step3 → submitted`，每一步的校验规则和「下一步去哪」都不同。用状态机管「下一步去哪」，比一堆 `if (currentStep === 2)` 清楚得多。

**统一判断信号**：**当你在写「这个按钮为什么是灰的」这个问题的答案时，如果答案是「因为状态是 X」而不是「因为某个字段为真」，就该考虑状态机了。**

### 模板方法在真实项目里的四个位置

**位置一：任何「有固定前置和后置」的横切逻辑。** 请求封装（loading / 错误 / 埋点）、数据上报（补字段 / 分批 / 重试）、文件处理（校验 / 解析 / 入库 / 清理）。

**位置二：SDK 与基类。** 埋点 SDK、监控 SDK、编辑器插件基类、CLI 命令基类。判断信号：**你在写「所有实现都必须先做 X 再做 Y」的文档说明**——这段说明就该变成模板方法。

**位置三：测试基类。** 数据库测试（事务 + 回滚）、组件测试（挂载 + 清理）、E2E（登录态准备 + 恢复）。这个位置特别值得用，因为**它让「忘记清理」变得不可能**。

**位置四：小程序 / 框架的生命周期。** `onLoad → onShow → onReady`、Vue 的 `created → mounted → updated`、React 的类组件生命周期——**它们全都是模板方法**。理解这一点之后，你就不会再问「为什么我不能在 render 里 setState」（因为顺序的所有权不在你）。

### 六个候选，一张选型表

同一个「模式病」（分支膨胀 / 重复），有六种解法。这张表是本篇最实用的东西：

| 方案 | 什么时候选它 | 什么时候别选 |
|------|-------------|-------------|
| **if-else** | 分支 ≤3、稳定、一眼能读完 | 状态/类型会增加，或分支里逻辑超过 3 行 |
| **策略** | 同一位置多种算法，由外部选择 | 算法之间需要共享状态或互相迁移 |
| **状态（类）** | 状态有限、每状态行为复杂、迁移内生 | 状态 >6 且规则本身是关键资产 |
| **状态机（迁移表）** | 规则需查询/校验/共享/可视化 | 每个状态都有大量复杂专属逻辑 |
| **模板方法** | 流程骨架固定，差异在少数步骤 | 差异步骤超过一半，或需要运行期换骨架 |
| **组合 + 回调** | 差异只是一个函数，或需要任意组合 | 差异是一组有内在关联的步骤 |

**再补三条「什么时候该上 XState」的硬信号**：

- 状态数超过 6-7 个，且互相之间的合法迁移已经需要画图才能说清
- 出现了**嵌套状态**（「审核中」内部还有「初审 / 复审」）
- 出现了**并发状态**（「支付状态」和「履约状态」互相独立，不能用一个 `status` 字符串表示）
- 需要**历史态**（记住上次停在哪个子状态）
- 需要**和后端共用同一份状态机定义**（这时状态机定义本身成了一份契约文件）

最后一条在医疗、金融行业特别重要：**当状态机定义变成前后端共享的契约，它就从「实现细节」升级成了「业务资产」**，这时候引入库、甚至把它抽成独立的包都是划算的。

### 一个反例：不该用模式的时候

为了不让第八章变成「模式推销」，给一个真实的反例。

🔧 **真实场景**：一个药品列表页有 3 种筛选（全部 / 处方药 / OTC），团队按「最佳实践」把它做成了`FilterStrategy` 接口 + 三个 `ConcreteFilterStrategy` 类 + 一个 `FilterContext` 工厂。结果是：**新增一个筛选条件要改 4 个文件，而实际逻辑只是 `list.filter(x => x.type === 'rx')` 这一行。**

半年后重构回一个 `Record<string, (list) => list>` 的对象字面量，代码从 90 行降到 12 行，还顺手修了一个 bug（三个策略类里有一个的过滤条件写错了，因为复制粘贴时没改）。

**这个反例的教训**：**模式的成本是「文件数 × 抽象层数」，收益是「变更成本」。当变更频率低、逻辑极简时，成本永远大于收益。** 三个筛选条件、每个一行代码，这个场景的最优解就是对象字面量，甚至就是一个 `switch`。

---

## 九、面试高频问：三组问题与追问链

前面各章的面试视角是零散穿插的，这一章按「一个主问 + 两三个追问」的结构收口。**面试的真实难度从来不在第一问，在追问。**

### 第一组：状态模式和策略模式的区别

**一问（标准答案）**：切换权在谁手里。策略由外部调用方选择并注入，策略之间平等、互不认识、不互相迁移；状态由对象根据当前状态和事件自主迁移，状态之间构成一张迁移图，状态对象通常要持有 Context 引用才能触发迁移。结构上的证据是方法签名——策略是纯入参出参 `(data) => result`，状态是 `handle(ctx)`。

**追问一：如果策略也实现了自动切换，还有区别吗？**

答：结构区别消失，只剩意图区别。此时应该看「这个对象本质上是同一维度上的多种可替换实现，还是一个实体在不同阶段有不同能力和去向」。**命名由问题决定，不由代码形状决定。** 另外可以补一条更硬的判据：状态通常有「终态」概念（已拒绝、已完成），策略没有。

**追问二：为什么这个区分在实际工程里重要？**

答：因为它决定「扩展点在哪」。新增一种策略，你只需要在选择表里加一行，流程一行不动；新增一种状态，你要同时想清楚「谁能进入它」「从它能去哪」「它的每个动作是什么」——**误把状态当策略写，会在第一次加流转需求时全面返工**，因为那些策略对象里既没有 Context 引用，也没有「接下来去哪」的概念。

**追问三：那 Redux 的 reducer 里的 switch 算什么？**

答：那是**状态机 + 命令执行器**的组合（第 14 篇讲过）。`action.type` 是事件，`switch` 是迁移分派，state 是当前状态。它不是策略，因为调用方不是在「选一个算法」，而是在「报告发生了什么」。

### 第二组：状态模式和有限状态机的关系

**一问（标准答案）**：状态模式是 FSM 的一种面向对象实现方式。FSM 是更抽象的数学模型，三要素是状态集合、事件集合、迁移规则；状态模式用「Context 持有 State 接口，每个具体状态一个类」把这个模型落到代码里，靠多态完成行为分派。区别在于**迁移规则是隐式还是显式**——状态模式里规则藏在各状态类的 `setState` 调用里，FSM 里规则是一张表。

**追问一：那什么时候该用状态模式，什么时候该用状态机？**

答：看「规则本身是不是核心资产」。如果每个状态都有自己的复杂逻辑（要调不同接口、有不同校验、有不同的超时策略），状态模式更合适，因为这些逻辑天然属于那个状态类；如果规则需要被查询（UI 判断按钮可用性）、被校验（静态检查不可达态）、被共享（前后端同一份定义）、被展示（画图给产品看），那就该用显式迁移表。

**追问二：手写一个状态机，你会怎么写？**

答：三步。第一，把迁移定义成 `{name, from, to}` 的数组，`from` 支持数组以便多个状态执行同一迁移；第二，遍历数组为每个迁移名动态挂方法，方法里先校验 `from` 是否匹配当前状态，匹配则更新 `state` 并依次触发 `before` / `onEnter` / `after` 钩子；第三，暴露 `can(name)` / `transitionsFromHere()` 给 UI，让按钮的可用性只有一个来源。

**评分点（面试官真正在看的三件事）**：

- 非法迁移要**抛错**，而不是静默通过——静默通过等于没有状态机
- 错误信息里要**列出当前可执行的动作**——否则线上排查只能靠猜
- 未知事件名要**明确报错**——否则拼错迁移名会变成幽灵 bug

**追问三：那什么时候不该手写、该上 XState？**

答：出现嵌套状态、并发状态、历史态，或者状态数超过 6-7 个、需要可视化时。手写的迁移表在「一层平铺」时很舒服，一旦状态开始嵌套（「审核中」里有「初审 / 复审」），字符串就表达不了了，必须引入层级结构，这时候手写成本会指数上升。

### 第三组：模板方法模式如何体现好莱坞原则

**一问（标准答案）**：好莱坞原则是「别调用我们，我们会调用你」——控制权反转。普通继承里子类是主动方，它决定何时调 `super.xxx()`；模板方法里子类只提供 `buy`/`cook`/`eat` 的实现，调用时机与顺序由父类的 `dinner()` 决定。子类从调用者变成被调用者，因此无法改变流程。同族结构还有回调（函数级）和发布订阅（模块级）。

**追问一：TypeScript 没有 abstract 的强制力（也没有 final），怎么保证骨架不被改？**

答：三层。访问控制（骨架步骤全部 `private` 或用 `#` 私有）、命名与文档约定（`run`/`execute` 这类入口语义名 + 明确注释）、测试保护（用 spy 验证步骤调用顺序）。其中 `#` 是唯一真正的运行时私有——`private` 只做编译期检查，`(obj as any).x()` 照样能调。

**追问二：自定义 Hook 算不算模板方法？**

答：算，但它是**组合式**的模板方法。`useAsync` 固定了「loading → 请求 → 成功/失败」的骨架，把差异（请求什么）作为函数参数传入。它保留了模板方法的核心价值——**控制反转 + 流程一致性**，但放弃了继承，因此没有单继承限制、可以自由组合多个 Hook。**能说出「模式没变，实现范式从继承转向了组合」，比背「Hook 是模板方法」有价值得多。**

**追问三：那什么时候还是该用继承式的模板方法？**

答：当差异是一整套「有内在关联的步骤」时。比如三种问诊：差异不只是「怎么接诊」，还包括接诊前后的状态流转、超时处理、断线重连，这些逻辑互相依赖、需要共享中间状态。这时候把它们散进多个回调参数会让调用方极其难读，一个 `PhoneConsultFlow` 类反而是更清晰的表达。**判据是「差异是一个函数还是一组步骤」**。

**追问四：继承式模板方法有什么代价？**

答：三个。第一，**单继承限制**——一个类只能有一个父类，想同时复用两套骨架做不到；第二，**编译期绑定**——骨架在类定义时就固定，运行时无法替换；第三，**脆弱基类问题**——父类改动可能破坏所有子类（尤其当子类依赖了父类的实现细节，比如那个 `removeChild` 的例子）。这也是为什么现代前端更倾向「模板函数 + 回调」和 Hook。

> 💬 **面试官**：你说模板方法用继承、Hook 用组合，那是不是说继承式模板方法已经过时了？
>
> ✅ 标准答案：不是过时，是适用范围收窄了。继承式模板方法仍然适合「差异是一组有内在关联的步骤、需要共享中间状态、且实现方是可控的子类」的场景——比如框架内部的基类、SDK 的扩展点、测试基类。这些场景里，继承带来的「强约束」恰恰是优点：**它让扩展者不可能漏掉某一步**。而在业务代码里，差异通常只是「换个数据源」或「换个渲染」，组合更轻。
>
> 🎁 加分答案：能补一句「React 自己就在两种都用」——类组件的生命周期是继承式模板方法，而 Hook 是组合式；React 并没有废掉类组件，只是把新代码的默认选择改成了组合。再补一句判断依据：**「扩展者是不是我控制不了的第三方」**——如果是（开源库、SDK），强约束更重要，用继承式；如果是自己团队的业务代码，灵活性更重要，用组合。

---

## 💡 一张图总结（面试速记表）

| 要点 | 一句话内核 | 考察频率 |
|------|-----------|---------|
| 状态模式的本质 | 把「状态」从字段值升格成能做事、能决定去向的对象 | ⭐⭐⭐ 必考 |
| 状态 vs 策略 | 谁决定切换、是否自主迁移；签名 `handle(ctx)` vs `(data)=>R` | ⭐⭐⭐ 必考 |
| 状态 vs FSM | 前者是 OO 实现，后者是数学模型；规则隐式 vs 显式 | ⭐⭐⭐ 必考 |
| 非法迁移必须抛错 | 静默通过 = 没有状态机；错误信息要列出可用动作 | ⭐⭐⭐ 必考 |
| `can()` 是 UI 唯一来源 | 按钮禁用逻辑不许在组件里再写一份规则 | ⭐⭐ 高频 |
| 状态迁移只有一个入口 | 审计、持久化、埋点都挂在 `transitionTo` 上 | ⭐⭐ 高频 |
| Promise 是 FSM 不是状态模式 | 没有多态状态对象，只有枚举 + 守卫 | ⭐⭐ 高频 |
| 模板方法的本质 | 骨架在父类、实现开成受控扩展点；控制反转 | ⭐⭐⭐ 必考 |
| 好莱坞原则 | 别调用我们，我们会调用你；回调/发布订阅/模板方法是三个尺度 | ⭐⭐⭐ 必考 |
| 钩子 vs 抽象方法 | 必须做的用 abstract，可以这样的用 hook，固定的用 private | ⭐⭐ 高频 |
| 模板方法 vs 策略 | 继承固定骨架 vs 组合替换算法；流程复用 vs 算法替换 | ⭐⭐⭐ 必考 |
| 差异是「钩子返回值」不是「事后修补」 | Modal 那个 `removeChild` 就是反面教材 | ⭐ 中频 |
| 何时不该用模式 | 分支 ≤3 且稳定、逻辑只有一行时，模式成本永远大于收益 | ⭐⭐ 高频 |

> 💡 记住这条主线：**状态模式把「变化」散成对象，让每个状态自己管自己能做什么；模板方法把「不变」收进父类，只给差异开一个口子。** 一个向外分，一个向内聚——它们治的是同一种病：**用条件判断承载本该由结构承载的知识。**

---

## 📝 留个问题

打开你手头项目里任意一个带「状态」的模块，做两件事：

**第一，把它的状态画成一张迁移表。** 行是状态，列是动作，格子里写「允许，去哪个状态」或「拒绝」。画的过程中你会遇到至少一个格子填不出来——那个格子就是现在代码里漏掉的校验。

**第二，数一数「这个按钮为什么是灰的」这个规则在项目里出现了几次。** 如果 UI 层有一份、业务层有一份、后端还有一份，那它们迟早会不一致。不一致的那一天，用户就会看到一个能点但点了报错的按钮。

把你这张迁移表贴出来，我们一起看看有多少人的项目里存在「代码允许、业务不允许」的跳转 👇

---

## 参考资料

https://refactoring.guru/design-patterns/state （状态模式图解，含结构图、真实案例与多语言示例）

https://refactoring.guru/design-patterns/template-method （模板方法图解，含钩子方法与真实案例）

https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Promise （MDN Promise，三态模型与 thenable 行为）

https://www.typescriptlang.org/docs/handbook/2/classes.html （TypeScript 类，`private` / `protected` / `abstract` 与 `#` 私有字段的区别）

https://stately.ai/docs （XState 官方文档，状态机与状态图，注意 v5 的 `createMachine` / `createActor` 与 v4 命名不同）

https://www.npmjs.com/package/javascript-state-machine （笔记中引用的状态机库，`can` / `transitions` / 生命周期钩子的源头）

《设计模式：可复用面向对象软件的基础》 Erich Gamma 等四人组著，1994（GoF 23 种模式的权威出处）

《JavaScript 设计模式与开发实践》 曾探 著（前端场景化讲解，中文资料首选）

《Head First 设计模式》 Freeman 等著（状态模式一章用糖果机做类比，模板方法一章用咖啡与茶做类比，入门极友好）

> 推荐搜索关键词：「状态模式 策略模式 区别」「状态模式 有限状态机 关系」「javascript 手写状态机」「XState v5 createMachine 教程」「模板方法 好莱坞原则」「React 生命周期 模板方法」「自定义 Hook 模板方法」。

---

> 🔖 这是「前端设计模式」系列第 15 篇。上一篇《命令模式：撤销重做、任务队列与 Redux Action》；下一篇预告：《迭代器模式：Iterator 协议、Generator 与惰性遍历》——聊一个你每天都在用、却可能从没意识到它是设计模式的协议，以及 `for...of` 到底在背后做了什么。
