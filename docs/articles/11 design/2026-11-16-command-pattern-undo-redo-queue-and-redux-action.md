# 命令模式：撤销重做、任务队列与 Redux Action（面试收藏级）

> **副标题**：把「请求」本身封装成对象，才能存储、排队、回放、撤销它

> 面试官问：「你做过带 Ctrl+Z 的编辑器吗？」
>
> 候选人答得挺自信：「做过，存了一个数组，每改一次 push 一份内容，撤销就 pop 出来恢复。」
>
> 面试官点点头，问了三个问题：
>
> 「那 Ctrl+Y 重做呢？」
>
> 「撤销到第 3 步之后，用户又输入了新内容，原来的第 4、5 步还算不算数？」
>
> 「用户连续敲了 20 个字，点一次撤销是全撤掉，还是只撤一个字？」
>
> 候选人沉默了一会儿，说：「这几种情况……当时好像都有点问题。」
>
> 这一篇要补的，就是这段沉默。**那个数组里存的根本不是「命令」，只是一堆快照**——而快照不知道自己是怎么来的，也就没法重做、没法合并、没法重放。

---

## 🎯 这篇文章解决什么问题

命令模式是 GoF 23 种里**最容易被误认为「我已经会了」**的一个。原因很好理解：它的结构太简单了——不过是一个接口、几个实现类、一个数组。很多人看一眼就说「这不就是把函数存进数组吗」。

确实是。但「把函数存进数组」只是它的形，**它的神是一个判断：你到底要存「状态」，还是要存「动作」**。

这个判断一旦做错，代价在需求变更时才爆发：

- 想要 Ctrl+Y 重做 → 存快照的版本得再造一个栈，还要处理分支覆盖
- 想要连续输入合并成一次撤销 → 快照根本不知道两次操作是不是「同类」
- 想要把用户的操作上传给后端做审计 → 快照是本地的，服务端只看到一堆全文
- 想要批量提交 50 条库存修改、失败整体回滚 → 手里只有数据，没有一个「可执行单元」可以按顺序跑、按逆序退

这篇文章做三件事：

- **讲透那个判断**：「存状态」和「存动作」在真实代码里怎么分叉，各自会崩在哪里
- **把 undo/redo 写对**：从笔记里三段递进的 HTML 示例出发，逐行拆，把三个真实的坑指出来（你会发现「多步撤销重做」那段看着能跑，实际有 3 个 bug）
- **接上工程**：Redux action、Immer 的 patch、DevTools 的 time travel、批量提交回滚——它们全都是同一个结构的变体

读完你手上会有两样东西：一个能直接放进项目的 `CommandHistory`（含合并、上限、失败不入栈），一张「命令 vs 策略 / 职责链 / 备忘录 / 观察者 / 闭包 / 事务」的辨析表。

**全篇只有一条主线**：命令模式的全部价值，来自「动作被抽离成对象」这一件事。抽离之后它才有身份、有历史、能排队、能重放。所有玩法都是这一个属性的延伸。

---

## 一、场景切入：病历编辑器的一把 Ctrl+Z

### 两个场景，一个病根

先看两个看起来毫不相关的需求。

**场景 A：病历编辑器**。医疗后台的病历编辑器，医生写病程记录时要能 Ctrl+Z 撤销、Ctrl+Y 重做。要求很具体：**一次撤销要撤掉「一个字」或者「一次粘贴」，而不是一次撤掉整页**。

**场景 B：药品库存盘点**。库管盘点完，审核员核对这 50 条库存修改，点「确认提交」。要求也很具体：**如果第 37 条提交失败（比如药品已下架），前面 36 条要一起撤回**，不能留下「改了一半」的脏数据。

一个在浏览器里管文本，一个在表单里管数据提交。但它们的朴素实现会撞上同一堵墙。

### 朴素写法：存一份历史数组

先看场景 A 最直接的实现：

```typescript
class MedicalEditor {
  private content = '';
  private history: string[] = []; // 👈 每改一次，存一份全文

  edit(next: string) {
    this.history.push(this.content);
    this.content = next;
    render(this.content);
  }

  undo() {
    const prev = this.history.pop();
    if (prev !== undefined) {
      this.content = prev;
      render(this.content);
    }
  }
}
```

这段代码能跑，而且绝大多数人第一次写编辑器就是这么写的。**它不叫命令模式**，它叫「快照栈」。区别在哪？

### 病灶在哪

把这段代码摊开，五个问题会依次浮现。注意每一条都不是「代码写得不好」，而是「结构本身不支持」：

| 症状 | 具体表现 | 根源 |
|------|---------|------|
| 内存爆炸 | 10 万字病历，用户敲了 5000 个字，历史里躺着 5000 份接近 10 万字的字符串 | 每步存的是**完整状态**，不是**变化量** |
| 撤销粒度失控 | 连续输入 20 个字，撤销 20 次才能回到上一个语义单元 | 快照不知道两次操作是否「同类」 |
| 无重做 | 想加 Ctrl+Y，得再造一个 redo 栈，还要处理「撤销后编辑」的分支覆盖 | 快照只记录「曾经是什么」，不记录「做了什么」 |
| 无法重放 | 想让同事复现这个 bug，你得把整个历史数组传给他 | 快照是结果，缺少「如何产生」 |
| 无法审计 | 后端问「这个医生改了什么」，你只能交一堆全文文本 | 快照不是可描述的操作 |

再往下追一层，病根只有一句话：

**存的是「状态」，丢的是「动作」。**

「把内容从 A 改成 B」这件事本身，在这段代码里从来没有被表示出来过。它只留下了两个状态点。而这两个状态点之间发生了什么——是输入了一个字、还是删掉了一段、还是粘贴了一整块——信息已经永久丢失了。

### 命令模式接管之后

同样的需求，换一个存法：**每一次编辑，封装成一个对象，这个对象自己知道自己要做什么、也知道怎么撤回**。

```typescript
editor.execute(new InsertTextCommand(patientId, 12, '胸')); // 在第 12 位插入一个字
editor.undo(); // 👈 撤掉那一个字，不是撤掉整份病历
```

这个「封装成对象」的小动作，会一次性带来四样东西：

- 撤销只需要调 `cmd.undo()`，**不需要另一个栈**
- 判断「能不能合并」只需要看两个命令是不是同类，**不需要猜**
- 想把操作发给后端做审计，**直接 JSON 序列化发出去**
- 想把 50 条库存修改按顺序跑、失败按逆序退，**手里有一串可执行单元**

下面这张图是命令模式的日常隐喻——把「请求」交到一个中间人手里，中间人不需要知道请求的内容，只需要知道怎么把它递出去：

![命令模式的日常隐喻，把执行请求的对象与真正干活的对象通过一个命令对象隔开，调用方只负责递出命令，不关心接收者是谁](https://refactoring.guru/images/patterns/content/command/command-comic-1.png)

图上那个中间人就是 Invoker（调用者），真正干活的是 Receiver（接收者），两者之间隔着的那个「请求本身」，就是这一整篇要讲的东西。

> 💬 **面试官**：你说你用过命令模式实现撤销，那你能不能说一下，什么情况下「存历史快照」就够了，什么情况下必须上命令对象？
>
> ✅ 标准答案：判断标准是「你需要的是结果还是过程」。如果需求只有「回到上一步」，而且状态很小（比如一个数字、一个短表单），存快照最简单、最不容易出错，没必要上命令。一旦出现以下任一需求，就必须存动作：需要重做（要能正向重放）、需要控制撤销粒度（要能识别操作类型并合并）、需要把操作同步到别处（审计日志、协同编辑、跨端回放）、需要批量执行并回滚（要有个可执行单元）。这四类需求共同的本质是——**你必须能描述「做了什么」，而不只是「变成了什么」**。
>
> 🎁 加分答案：能补一个反向的坑——很多人以为「命令对象一定比快照省内存」，这是错的。如果命令的 `undo` 用「构造时备份完整状态」的方式实现（第四章会讲），那它和快照的内存开销几乎一样，只是把快照挂在了每个命令上。**命令模式真正给的是一致性和可扩展性，不是内存优势**；要省内存，得让命令保存「变化量」而不是「全量备份」。能说清这一点的候选人，说明他真的写过，而不是背过。

---

## 二、意图与本质：请求怎么变成一等公民

### GoF 的原话

《设计模式》对命令模式的意图描述是：

> 将一个请求封装为一个对象，从而使你可用不同的请求对客户进行参数化；对请求排队或记录请求日志，以及支持可撤销的操作。

这句话信息密度极高，几乎每个分句后面都跟着一整个工程场景。拆开看，它说了四件事：

**「封装为一个对象」**——这是前提，也是全部价值来源。不是封装成一个函数、一个字符串、一个配置项，而是一个**对象**。对象意味着它有类型、有字段、可以被存储、可以被传递、可以被检查。

**「用不同的请求对客户进行参数化」**——客户（调用方）不再写死「我要做饭」，而是持有一个「命令」字段。给按钮塞 `CookCommand` 它就去做饭，塞 `CleanCommand` 它就去打扫。按钮代码一个字不用改。

**「对请求排队或记录请求日志」**——请求变成对象之后，就进了「可存储」的世界。既然能存，就能排队（先攒着，稍后一起执行）、能记录（写进日志、写进数据库）。

**「以及支持可撤销的操作」**——这是命令模式在业务代码里最出名的用途，但请记住：它是四项能力里的**第四项**，不是唯一一项。很多团队上命令模式，恰恰是为了前三项（尤其是审计日志和批量执行）。

### 一句话本质

把上面的话压成一句：

**命令模式把「动作」从「执行者」手里摘出来，让它成为一个独立存在的东西。**

在不用命令模式的代码里，「谁想让这件事发生」和「谁真正做这件事」被一次函数调用绑在同一个调用栈上——调用返回，这段关系就消失了，什么都没留下。

命令模式把这次函数调用替换成一次**对象传递**。对象交出去之后，调用方和执行方可以完全不在同一个时间、同一个线程、甚至同一台机器上。

### 四个能力，四次兑现

命令对象天生具备的能力，正好是四样。全文后面每一章，都在兑现其中之一：

| 能力 | 由什么属性支撑 | 对应场景 | 本篇兑现章节 |
|------|---------------|---------|-------------|
| 参数化客户端 | 同一接口、不同实现 | 一个按钮装不同命令 | 第三章 |
| 排队 / 批处理 | 对象可入数组、可延迟执行 | 库存盘点 50 条 | 第七章 |
| 记录 / 回放 | 对象可序列化 | 审计日志、DevTools time travel | 第七章 |
| 撤销 / 重做 | 命令自带反向逻辑或自带快照 | 编辑器 Ctrl+Z | 第四、五章 |

这四行表，就是命令模式全部内容的目录。**面试里被问「命令模式有什么用」，能答出前两条的是背过书，能答出后两条的是想过场景。**

### 结构在变，那个「对象」不变

这里要先打一个预防针，否则后面看代码容易困惑。

GoF 那个年代，命令模式长这样：一个抽象类 `Command`，一堆 `CookCommand`/`CleanCommand` 继承它，每个类里持有一个 Receiver。这是教科书写法。

到了现代前端，你会看到三种完全不同的长相：

- **教科书形态**：`abstract class Command` + 继承
- **现代化形态**：`interface Command { execute(); undo(); canMergeWith(other): boolean }` + 实现类
- **简化形态**：干脆不要类，直接一个对象字面量 `{ execute() {}, undo() {} }`

它们的差别很大，但**核心没变**：都是「一个带有执行能力的对象被传递出去」。判断一段代码是不是命令模式，看的不是有没有 class，而是——**这里有没有一个东西，它代表「一次请求」，并且能被存下来**。

### 为什么前端特别容易把它想简单

因为 JavaScript 里函数是一等公民。`const actions = [() => doX()]`——这不就是「把动作存起来」吗？看起来命令模式的所有能力都免费到手了。

这个直觉有一半是对的，另一半是致命的。**函数确实能执行，但它没有身份。** 你没法问一个闭包「你是什么操作」，没法把它变成 JSON 发给后端，没法判断「这个闭包和上一个是不是同一类操作，能不能合并」。

这个区别在第六章「命令 vs 闭包回调」会专门展开。这里先埋一个钩子：**命令模式在 JS 里最常被函数替代，而替代失效的那一刻，就是你开始需要审计日志、协同编辑或跨端回放的那一刻。**

> 💬 **面试官**：为什么命令模式一定要封装成「对象」，封装成函数不行吗？JavaScript 里函数也是对象啊。
>
> ✅ 标准答案：JavaScript 里函数确实是对象，所以「封装成函数」在能力上可以覆盖一部分命令模式的用途——比如一个按钮绑一个回调。但函数作为「命令」有三个硬伤：第一，**不可序列化**，闭包里捕获的上下文无法转成 JSON，所以做不了落库日志、跨端重放、协同编辑；第二，**没有可辨识的类型**，你拿到一个函数无法判断它是「插入文本」还是「删除文本」，也就无法实现「同类操作合并撤销」这种粒度控制；第三，**不可被中间层加工**，队列要在执行前做权限校验、限流、重试，都需要能读出这个请求的元数据。所以准确的答案是：**函数能承担「执行」，承担不了「被管理」**。
>
> 🎁 加分答案：能补一句工程上的折中——很多真实项目是混合的：`Command` 接口定义 `execute()`，里面调用一个闭包；同时额外挂上 `type`、`payload` 这类可序列化字段。这样既保留了函数的简洁，又让命令可辨识、可记录。**纯 class 和纯闭包都不是最佳答案，「带元数据的命令对象」才是。**

---

## 三、结构与角色：四个角色，一条单向的调用链

### 先看笔记里那个最朴素的版本

笔记里给了一个「做饭 / 打扫」的经典例子。它没有 undo，也没有历史栈，纯粹用来展示角色分工——但这个版本非常有价值，因为它把四个角色摆得最清楚。

Receiver 是两个真正干活的对象：

```typescript
class Cooker {
  cook() {
    console.log('cook');
  }
}

class Cleaner{
  clean() {
    console.log('clean');
  }
}
```

注意这两个类的特点：**它们完全不知道自己被谁调用，也不知道自己被封装进了命令**。`cook()` 就是一个普通方法，和命令模式没有任何耦合。这是命令模式最舒服的一点——**Receiver 往往是项目里已有的、无辜的业务类，改造时一行都不用动**。

接下来是命令接口和两个具体命令：

```typescript
abstract class Command {
  abstract execute(): void;
}

class CookCommand extends Command{
  private cooker: Cooker;
  constructor(receiver: Cooker) {
    super();
    this.cooker = receiver;
  }
  execute() {
    this.cooker.cook();
  }
}

class CleanCommand extends Command{
  private cleaner: Cleaner;
  constructor(receiver: Cleaner) {
    super();
    this.cleaner = receiver;
  }
  execute() {
    this.cleaner.clean();
  }
}
```

具体命令做的事只有一件：**持有接收者，把 `execute()` 转成接收者的一次方法调用**。就这么简单，简单到很多人第一次看会问「这不是多写了一层吗」。

是。而且这一层要是写不好，就真的只是「多写了一层」。

然后是调用者：

```typescript
class Customer{
  private command: Command;
  constructor(command: Command) {
    this.command = command;
  }
  setCommand(command: Command) {
    this.command = command;
  }
  cook() {
    this.command.execute();
  }
  clean() {
    this.command.execute();
  }
}
```

最后是组装和调用：

```typescript
const cooker = new Cooker();
const cleaner = new Cleaner();
const cookCommand = new CookCommand(cooker);
const cleanCommand = new CleanCommand(cleaner);
const c = new Customer(cookCommand);
c.cook();
c.setCommand(cleanCommand);
c.clean();
```

跑一遍，输出是 `cook` 然后 `clean`。功能上，这段代码和直接调用 `cooker.cook(); cleaner.clean();` 没有任何区别。

**区别在结构上，而且只在结构上。** 这里是笔记里的那张类图：

![笔记中的命令模式类图，Customer 持有 Command 接口并调用 execute，CookCommand 与 CleanCommand 各自持有对应的 Receiver](https://cdn.nlark.com/yuque/0/2021/png/738210/1639532894574-96760f88-3334-4e76-859c-5c40db9553de.png)

图上有一个很重要的细节值得点出来：**`Customer` 的出边指向 `Command`，不指向 `Cooker` 或 `Cleaner`**。这意味着 `Customer` 在编译期根本不知道世界上存在 `Cooker` 这个类。你明天把做饭改成「用微波炉加热」，只需要换一个 Command 实现，`Customer` 一个字符都不用改。

这就是第一项能力——**参数化客户端**。

### 标准的四个角色

把上面的例子抽象成角色，就是命令模式的标准结构：

![命令模式的标准结构图，Invoker 只持有 Command 接口，ConcreteCommand 同时持有 Receiver 引用与执行参数，Receiver 是真正执行业务的对象](https://refactoring.guru/images/patterns/diagrams/command/structure.png)

| 角色 | 职责 | 在笔记例子里是谁 |
|------|------|----------------|
| **Command** | 声明执行接口，通常还声明撤销接口 | `abstract class Command` |
| **ConcreteCommand** | 持有 Receiver 引用和执行所需的参数，`execute()` 里转成 Receiver 的一次调用 | `CookCommand`、`CleanCommand` |
| **Invoker** | 持有 Command，在某个时机触发 `execute()`。**它只认识 Command 接口** | `Customer` |
| **Receiver** | 真正实现业务逻辑的对象，对命令模式一无所知 | `Cooker`、`Cleaner` |

四句话记住这套结构：

- **Invoker 管「什么时候执行」**
- **Command 管「执行什么」**
- **Receiver 管「怎么执行」**
- **Client 管「把谁和谁接起来」**

### 两个硬约束，很多人写的时候会破

结构背下来不难，难的是写的时候守住两条线。这两条线一破，模式就退化成「多写一层」。

**约束一：Invoker 里不允许出现具体命令类的名字。**

看笔记里 `Customer` 的写法，有个地方值得注意：

```typescript
  cook() {
    this.command.execute();
  }
  clean() {
    this.command.execute();
  }
```

这两个方法的**方法体完全一样**，区别只在于名字。它暗示了一种危险的理解：「我持有一个命令字段，然后我需要为每种命令各开一个方法」。

这个写法如果发展下去，就会变成这样：

```typescript
class Customer {
  run() {
    if (this.command instanceof CookCommand) {
      this.command.execute();
    } else if (this.command instanceof CleanCommand) {
      this.command.execute();
    }
  }
}
```

**一旦你开始 `instanceof`，模式就废了。** 因为 Invoker 又重新知道了具体命令的存在——你新增一种命令，还是得回来改 Invoker。这就是把命令模式辛苦解开的耦合又焊了回去。

正确的写法只有一个方法：

```typescript
class Customer {
  constructor(private command: Command) {}
  setCommand(command: Command) {
    this.command = command;
  }
  run() {
    this.command.execute(); // 👈 不管什么命令，都是这一句
  }
}
```

`cook()` / `clean()` 这种按业务命名的方法，应该属于 `Cooker` / `Cleaner`（Receiver），不属于 Invoker。**Invoker 唯一知道的事是「我有一个命令，我要执行它」**，它连「做饭」这个词都不该出现。

**约束二：ConcreteCommand 里不允许出现业务决策。**

再看 `CookCommand` 的 `execute()`：

```typescript
  execute() {
    this.cooker.cook();
  }
```

干净、无脑、只做转发。这是对的。

但很多人会在这里塞逻辑：

```typescript
  execute() {
    if (this.cooker.isBusy()) {   // 👈 业务决策跑进来了
      throw new Error('厨师在忙');
    }
    this.cooker.cook();
  }
```

这个写法短期看没毛病，长期会变成灾难：**同一个「能不能做饭」的判断，散落在 `CookCommand`、`CleanCommand`、以及将来每一个命令里**。而且一旦要加 undo，你更难判断「这次执行到底改了什么」。

判断该放在哪里的标准很简单：**如果这段逻辑在「不用命令模式」的写法里属于 Receiver，那它现在仍然属于 Receiver。** 命令只负责「转达」，不负责「决策」。

**🔧 场景**：处方审核后台有个「批量通过」的需求——审核员勾选 30 张处方，点一次按钮全部通过。第一版实现是这样的：

```typescript
class ApproveCommand implements Command {
  constructor(private rx: Prescription) {}
  execute() {
    if (this.rx.status !== 'pending') return;  // 👈 业务决策混进命令
    this.rx.status = 'approved';
    this.rx.approvedAt = Date.now();
    auditLog.write('approve', this.rx.id);      // 👈 副作用混进命令
  }
}
```

上线后崩在两件事上：①「已通过的处方」被静默跳过了，但批量操作返回的是「30 条全部成功」，审核员以为全都过了；② `auditLog.write` 放在 `execute()` 里，撤销时它不会回退，日志里留下一条「已通过」记录，而实际状态又变回了待审核——**审计系统给出了一个假的事实**。

正确的切法是：`execute()` 只做 `this.rx.approve()`，把状态判断交给 `Prescription.approve()` 自己（它本来就该拒绝非法状态迁移），把审计放到命令的外层（一个装饰器命令，或者 `CommandHistory` 的回调里）。**一句话：命令是「转达 + 可记录」，不是「校验 + 副作用」。**

### 三种形态：从教科书到现代前端

有了角色和约束，再看形态就清楚了。同一个模式，在 TS 里有三种常见长相：

| 形态 | 长什么样 | 优点 | 什么时候用 |
|------|---------|------|-----------|
| **教科书形态**（笔记版） | `abstract class Command` + 继承 + 只声明 `execute()` | 概念最清晰，适合讲解 | 教学、需要严格类型层次时 |
| **现代化形态** | `interface Command { execute(); undo(); canMergeWith?(o): boolean }` | 结构松、易 mock、易组合 | 真实业务（编辑器、队列） |
| **解析形态** | `{ type: string; payload: unknown }` + 一个中心 `dispatch` | 完全可序列化，天然适合日志/网络 | Redux、事件溯源、多人协同 |

这三种形态的上限依次升高，代价也依次升高：

- 教科书形态**能做 undo**（只要在接口上加 `undo()`），但不能跨进程
- 现代化形态**能做 undo + 合并 + 队列**，仍然不能序列化（方法不是数据）
- 解析形态**能做 undo + 合并 + 队列 + 跨端重放**，但把「命令类」换成了「类型字符串 + 处理表」，丢掉了编译期的类型收窄

前面那个 `class Customer` 需要按业务开方法的写法，本质上是「教科书形态 + 没有 undo」的产物。一旦加上 undo 和历史栈，Invoker 自然就收敛成「一个 `run()` + 一个栈」了——**因为那一刻 Invoker 根本不需要知道自己在执行什么**。

> 💬 **面试官**：命令模式里 Invoker 到底该干什么？我见过有人把权限校验写在 Invoker 里，有人写在 Command 里，哪种对？
>
> ✅ 标准答案：Invoker 的职责是**决定时机**（什么时候执行、执行几次、要不要入队），Command 的职责是**描述请求**（做什么、对谁做、怎么撤回），Receiver 的职责是**实现业务**。权限校验属于「要不要让这个请求发生」，本质上是**准入控制**，应该放在 Invoker 那一层（或者一个专门的中间层），因为它对「所有命令」都生效；如果写在每个 Command 里，就变成了「每个命令各写一遍」，重复且容易漏。**通用的、跨命令的横切关注点放 Invoker / 中间层，命令特有的参数和语义放 Command，业务实现放 Receiver。**
>
> 🎁 加分答案：能补出「这条判断标准其实和第三章那两个约束同源」——判断一段逻辑该放哪，问一句「我新增一种命令时，这段代码要不要改」。要改的，就不该在 Command 里（说明它是通用的）；不用的，可能是命令的特有语义。这个「新增一种实现时改哪里」的问法，是 SOLID 里开闭原则最实用的检验方式。

---

## 四、核心实现：一个能上生产的 Command 接口

上一章的例子没有 undo。这一章把它补上，并且把 undo 的实现方式讲透——**这是命令模式的全部技术难点所在**，其余部分都只是组织代码。

### 最小可用版：命令 + 历史栈

先看一份能跑的最小实现。医疗场景，编辑病历正文：

```typescript
interface Command {
  execute(): void;
  undo(): void;
}

class EditRecordCommand implements Command {
  private backup: string;
  constructor(private record: MedicalRecord, private newContent: string) {
    this.backup = record.content; // 👈 构造时就备份，这是 undo 的全部依据
  }
  execute() {
    this.record.content = this.newContent;
  }
  undo() {
    this.record.content = this.backup;
  }
}

class CommandHistory {
  private stack: Command[] = [];
  execute(cmd: Command) {
    cmd.execute();
    this.stack.push(cmd); // 👈 执行成功才入栈
  }
  undo() {
    this.stack.pop()?.undo();
  }
}
```

这段代码只有二十来行，但它已经把命令模式的三个关键点都占了：

- **备份发生在构造时，不是执行时**——因为命令对象创建后可能被延迟执行（入队），执行那一刻的状态未必还是创建那一刻的状态
- **先 `execute()` 再 `push()`**——执行抛错就不入栈，否则会出现「撤销一个从未发生过的操作」
- **`undo()` 用可选链**——空栈撤销是常态（用户狂按 Ctrl+Z），不该抛异常

这里有个值得停下来想的细节：`private record: MedicalRecord` 用的是 TS 的参数属性简写，等价于「声明字段 + 构造函数里赋值」。**`record` 是引用传递，不是拷贝**——所以 `execute()` 和 `undo()` 改的是同一个对象。这是有意的（Receiver 是共享的），也是容易出 bug 的地方：如果两个命令同时对同一份 record 操作，`backup` 的时序会打架，第六章辨析「命令 vs 备忘录」时会展开。

### 撤销的三种实现策略

上面这个 `EditRecordCommand` 用的是**快照式**：构造时把整个 `content` 抄一份。这是最简单的方式，但不是唯一的方式，也不总是对的方式。

**策略一：快照式（Memento 思路）**

命令在构造时保存「操作前的完整状态」，`undo()` 时整体恢复。

```typescript
class SetPriceCommand implements Command {
  private backup: number;
  constructor(private drug: Drug, private newPrice: number) {
    this.backup = drug.price;
  }
  execute() { this.drug.price = this.newPrice; }
  undo() { this.drug.price = this.backup; }
}
```

优点很实在：**实现简单，所有命令长得一样，`undo()` 天然正确**。无论是改价格、改状态、改库存，`undo()` 都是「恢复那个字段」，没有出错空间。

代价也很实在：**每条命令都拷一份完整状态**。如果状态是一个字段（价格是 number），开销可以忽略；如果状态是 10 万字的病历全文，那每条命令都是 100KB，用户编辑 500 次就是 50MB。

**策略二：逆操作式**

命令不存状态，而是存「怎么反向操作」，`undo()` 时执行逆运算。

```typescript
class AddStockCommand implements Command {
  constructor(private drug: Drug, private amount: number) {}
  execute() { this.drug.stock += this.amount; }
  undo()    { this.drug.stock -= this.amount; } // 👈 逆操作：加变成减
}
```

内存开销是 O(1)——只存一个数字。但它把风险转移到了「逆操作必须写对」上。

举个例子，这个写法看起来没问题，其实有坑：

```typescript
class ApplyDiscountCommand implements Command {
  constructor(private drug: Drug, private rate: number) {}
  execute() { this.drug.price = this.drug.price * this.rate; }
  undo()    { this.drug.price = this.drug.price / this.rate; } // 👈 看似正确，实则危险
}
```

`x * 0.85 / 0.85` 在浮点数下不一定等于 `x`。价格本来 12.34，打完折 10.489，再除回去 12.340000000000002。**撤销几十次之后，价格会飘。** 这类 bug 在开发时几乎发现不了，在用户撤销十几次后才暴露。

**策略三：增量补丁（生产环境的主流）**

不存全量快照，也不自己写逆操作，而是让工具自动算出「最小变更集」和它的逆集。这是 Immer 的 `produceWithPatches` 做的事情（第七章会详细讲）。

```typescript
import { produceWithPatches, applyPatches, type Patch, type Draft } from 'immer';

class ApplyPatchCommand implements Command {
  private inverse: Patch[] = [];
  constructor(
    private target: { current: MedicalRecord },              // 👈 用容器持有「当前值」，方便整体替换
    private recipe: (draft: Draft<MedicalRecord>) => void,
  ) {}
  execute() {
    const [next, , inverse] = produceWithPatches(this.target.current, this.recipe);
    this.inverse = inverse;                                   // 👈 immer 自动算出的逆补丁
    this.target.current = next;
  }
  undo() {
    this.target.current = applyPatches(this.target.current, this.inverse);
  }
}
```

它把「省内存」和「不容易写错」两个优势同时拿到了——代价是多一个依赖，以及补丁本身的可读性差（调试时看不出补丁在干什么）。

### 三种策略怎么选

把三种策略摆在表里对比，选择就清楚了：

| 维度 | 快照式 | 逆操作式 | 增量补丁 |
|------|-------|---------|---------|
| 内存开销 | O(状态大小) × 命令数 | O(1) | O(变化量) |
| 实现难度 | 最低 | 中（每个逆操作都要想对） | 依赖库，业务侧最低 |
| 出错风险 | 低 | **高**（浮点、幂等、顺序依赖） | 低（库保证） |
| 能否处理不可逆操作 | 能（状态本身可恢复） | **不能** | 部分能（仅限状态内变更） |
| 典型场景 | 表单字段、小对象、状态机 | 数值增减、列表增删 | 富文本编辑器、复杂对象树 |

给一张决策流程，遇到需求时照着走：

- 状态小（一个数字、几个字段）→ **快照式**，别犹豫，最简单
- 状态大，但操作天然有逆运算（加减、插入/删除、加锁/解锁）→ **逆操作式**
- 状态大，操作复杂（富文本格式、嵌套对象树）→ **增量补丁**
- 操作不可逆（发短信、扣款、调第三方接口）→ **根本不该靠 undo 解决**，得靠补偿事务或快照回滚，这是另一个话题

### 那两个一行代码的坑

`CommandHistory` 看似简单，但有两个地方，我见过不止一次被写错。

**坑一：失败也入栈**

```typescript
// ❌ 错误写法
execute(cmd: Command) {
  this.stack.push(cmd);   // 先入栈
  cmd.execute();          // 再执行——抛错了，栈里多了一条幽灵命令
}
```

后果是：用户点了一次「保存」，接口报错，内容没变。用户按 Ctrl+Z，`undo()` 把内容「恢复」到操作前——**看起来什么都没发生，但用户的编辑光标和选区跳了，而且再按一次 Ctrl+Z 会撤掉上一个真实操作**。这类 bug 极难复现，因为它只在网络失败时出现。

正确写法就是先执行后入栈（上一节的 `CommandHistory` 已经这么写），并且**明确处理异步执行的失败**：

```typescript
async execute(cmd: AsyncCommand) {
  await cmd.execute();  // 👈 await 之后再入栈
  this.stack.push(cmd);
}
```

**坑二：执行新命令时不清空 redo 栈**

这是第五章的核心话题，先在概念上点破：用户撤销了 3 步，回头看第 1 步挺好，就在那里编辑了新内容。**原来被撤销的那 3 步，现在还有意义吗？**

没有。那条时间线已经被覆盖了，用户已经用行动表示「我不要那 3 步了」。所以执行新命令时，必须把「未来」清空。不清空的后果：用户一通操作后按重做，界面跳到一份早已被抛弃的历史，用户当场懵掉。

### 宏命令：把一串命令当成一个

批量场景（第一章的场景 B）需要「50 条修改一起执行、失败一起撤」。最直接的实现就是宏命令：

```typescript
class MacroCommand implements Command {
  private executed: Command[] = [];
  constructor(private commands: Command[]) {}

  execute() {
    for (const cmd of this.commands) {
      try {
        cmd.execute();
        this.executed.push(cmd); // 👈 记下成功的，供回滚用
      } catch (e) {
        this.rollback();          // 👈 中途失败，把已执行的退回去
        throw e;
      }
    }
  }

  private rollback() {
    for (const cmd of [...this.executed].reverse()) { // 👈 逆序退回
      cmd.undo();
    }
    this.executed = [];
  }

  undo() {
    for (const cmd of [...this.commands].reverse()) { // 👈 逆序撤销
      cmd.undo();
    }
  }
}
```

这段代码里有两个 **逆序**，都必不可少，而且原因不同：

- **`rollback()` 里的逆序**：因为命令之间有依赖。比如「先锁定库存」再「生成出库单」，如果正序撤销，会先把出库单撤了（但那时库存还锁着），逻辑就乱了。**逆序撤销是栈的本质要求，就像函数调用要后进先出。**
- **`undo()` 里的 `[...this.commands].reverse()`**：注意这里用了 `[...]` 拷贝再反转，而不是 `this.commands.reverse()`——后者会**原地修改数组**，导致第二次 `undo()` 时顺序又反回去了。这个 bug 只在「撤销后重做再撤销」时暴露。

宏命令有个值得点出的身份：**它就是组合模式在命令上的应用**。`MacroCommand` 和普通 `Command` 实现同一个接口，`MacroCommand` 内部持有一组 `Command` ——这和第 08 篇组合模式的「容器节点与叶子节点接口一致」是同一个结构。这也是为什么设计模式经常被说成「互相嵌套」：一个模式解决不了的问题，往往要靠另一个模式来补。

> 💬 **面试官**：你这个 `MacroCommand` 在 `execute()` 失败时会 `rollback()`，那如果 `rollback()` 里的某一条 `undo()` 也失败了，怎么办？
>
> ✅ 标准答案：这是**补偿事务的经典困境**——补偿本身可能失败，而失败之后已经没有任何可靠的手段回到一致状态。工程上分三层处理：① **`rollback` 里对每条 `undo()` 单独 `try/catch`，一条失败不中断其余的回滚**（否则前面成功的补偿也白做，状态会更乱）；② **把失败的那些命令记下来上报**，给用户一个明确的「这几条需要人工处理」清单，而不是假装成功；③ **在设计上避免出现需要补偿的情况**——把不可逆操作推到宏命令的最后一步，或者干脆改成「先只读校验全部通过，再一次性提交」的两阶段设计。
>
> 🎁 加分答案：能补一句「所以前端不该承诺原子性」——`MacroCommand` 能保证的是「尽力回滚 + 可见的失败清单」，真正的原子性必须由服务端事务给。分不清这条边界，就会写出「前端显示回滚成功、后端其实改了一半」的事故。**能主动划出能力边界，比能写出回滚代码更值钱。**

### 生产版 CommandHistory

把上面所有细节收拢，一个能直接用的 `CommandHistory` 长这样：

```typescript
interface Mergeable {
  canMergeWith(other: Command): boolean;
  mergeWith(other: Command): void;   // 👈 把 other 合并进自己
}

class CommandHistory {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  constructor(private limit = 100) {}

  execute(cmd: Command) {
    cmd.execute();                                  // ① 先执行，失败则不入栈
    this.redoStack = [];                            // ② 新命令清空「未来」
    const top = this.undoStack.at(-1);
    if (top && this.isMergeable(top) && this.isMergeable(cmd) && top.canMergeWith(cmd)) {
      top.mergeWith(cmd);                           // ③ 同类操作合并，不新增一条
      return;
    }
    this.undoStack.push(cmd);
    if (this.undoStack.length > this.limit) {       // ④ 超出上限，丢掉最老的
      this.undoStack.shift();
    }
  }

  undo(): boolean {
    const cmd = this.undoStack.pop();
    if (!cmd) return false;
    cmd.undo();
    this.redoStack.push(cmd);
    return true;
  }

  redo(): boolean {
    const cmd = this.redoStack.pop();
    if (!cmd) return false;
    cmd.execute();                                  // 👈 重做 = 重新执行一次
    this.undoStack.push(cmd);
    return true;
  }

  private isMergeable(cmd: Command): cmd is Command & Mergeable {
    return typeof (cmd as Partial<Mergeable>).canMergeWith === 'function';
  }
}
```

四个编号对应四个工程约束，每个都有具体的失败场景：

- **① 先执行再入栈**：失败不污染历史
- **② 清空 redo 栈**：新分支产生时，旧未来作废
- **③ 合并**：连续输入合成一次撤销，`limit` 才有意义
- **④ 上限截断**：不加 `limit`，一个长会话能攒出上千条命令，内存和「撤销到底多深才合理」都会失控

> 💬 **面试官**：如果要实现「Ctrl+Z 一次撤销一个字」，但用户快速输入时又希望 500ms 内的连续输入合成一次撤销，你会怎么做？
>
> ✅ 标准答案：这在命令模式里叫**命令合并（command merging）**。给 `Command` 加可选的 `canMergeWith(other)` 和 `mergeWith(other)` 两个方法。`canMergeWith` 判断三个条件：类型相同（都是「插入文本」）、目标是同一个、位置相邻、时间差在阈值内（比如 500ms）。条件都满足时，不往栈里 push 新命令，而是调 `top.mergeWith(newCmd)`，把两次输入合并成一个「插入两个字符」的命令。用户看到的行为是：快速连打字只产生一条撤销记录，停下来超过 500ms 再打，就产生新的一条。
>
> 🎁 加分答案：能补两个真实细节——① 合并**不能只按时间判断**，还必须判断位置是否连续，否则用户在文档两端各输入一个字，也会被错误合并成一条；② 合并还有反向问题：撤销后再重做，合并过的命令无法拆开，所以如果产品需要「撤销一个字」的精细粒度，就得在合并时保留原始子命令列表（`mergeWith` 里 push 到数组，`undo` 时逐个退）。能想到「合并会丢失信息」这一层，说明你真的实现过。

---

## 五、从零到生产：三段递进把 undo/redo 写对

前面两章讲的是「应该怎么设计」。这一章换个角度，**从笔记里三段可运行的 HTML 示例出发，一段一段往上垒**，看每一段解决了什么、在哪一步会崩。

为什么用 HTML？因为这三段代码是可以直接双击打开的——你改一行、点一下按钮，立刻看到结果。理解 undo/redo 最有效的方式就是亲手把那个「差一位」的 bug 调出来一次。

### 第一段：计数器，只有 execute

第一段代码连 undo 都没有，它只想证明一件事：**Invoker 只认识 `execute()`**。

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>命令模式</title>
</head>
<body>
  <p id="number">0</p>
  <button id="addBtn">+</button>
  <script>
    const worker = {
      add() {
        number.innerHTML = parseInt(number.innerHTML) + 1;
      }
    }
    class AddCommand{
      constructor(receiver) {
        this.receiver = receiver;
      }
      execute() {
        this.receiver.add();
      }
    }
    const addCommand = new AddCommand(worker);
    addBtn.addEventListener('click', () => addCommand.execute());
  </script>
</body>
</html>
```

四个角色在这段代码里一一对得上：

- `worker` 是 **Receiver**，它只会 `add()`，不知道有命令这回事
- `AddCommand` 是 **ConcreteCommand**，持有一个 receiver，`execute()` 里做转达
- `addBtn` 的事件监听是 **Invoker**——严格说是「事件系统 + 箭头函数」共同担任，它只知道「点了就 `execute()`」
- 最后的 `new AddCommand(worker)` 是 **Client**，负责把命令和接收者接起来

而这一段的价值恰恰在于它「什么都没多做」。你可以把它和直接写 `addBtn.onclick = () => worker.add()` 对比——功能完全一样，多的只是一个对象。

**这个对象在什么时候开始回本？** 在你想给这个按钮加第二件事的时候：加个日志、加个撤销、加个「连续点击 5 次算一次操作」。直接写法要在事件回调里堆代码，命令写法是往那个对象上加东西。这就是第一章说的「存动作」的价值开始兑现的地方。

### 第二段：单步撤销，状态存在 Receiver 上

第二段加上 undo。注意它加在哪——

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>命令模式</title>
</head>
<body>
  <p id="number">0</p>
  <button id="addBtn">+</button>
  <button id="undo">undo</button>
  <script>
    const worker = {
      oldValue: 0,
      add() {
        this.oldValue = parseInt(number.innerHTML)
        number.innerHTML = this.oldValue + 1;
      },
      undo() {
        number.innerHTML = this.oldValue;
      }
    }
    class AddCommand{
      constructor(receiver) {
        this.receiver = receiver;
      }
      execute() {
        this.receiver.add();
      }
    }
    class UndoCommand{
      constructor(receiver) {
        this.receiver = receiver;
      }
      execute() {
        this.receiver.undo();
      }
    }
    const addCommand = new AddCommand(worker);
    const undoCommand = new UndoCommand(worker);
    addBtn.addEventListener('click', () => addCommand.execute());
    undo.addEventListener('click', () => undoCommand.execute());
  </script>
</body>
</html>
```

这段代码的写法有一个非常重要的选择：**`oldValue` 存在 `worker`（Receiver）身上，没有存在 `AddCommand` 身上**。

这个选择让它能跑，也埋了它的天花板。先看它能跑的部分：点一次 `+`，`oldValue = 0`、显示 1；点 undo，显示回 0。对。

再看它为什么只能「单步」：**`worker.oldValue` 只有一个格子**。点两次 `+`，第二次会覆盖第一次备份的值（变成 1）；此时点 undo 显示 1——看起来也对。但点第三次 `+` 之后，你只能回到 2，**回不到 1，更回不到 0**。

这就是「状态存在 Receiver 上」的直接后果：**Receiver 只知道「我上一刻是什么」，不知道「我曾经是什么」**。它没有历史，只有一个当前值和一个上一次的值。

这里值得停一下，回答一个常见的困惑：**那 undo 命令本身为什么不能存 oldValue？**

因为 `UndoCommand` 是**一个对象，被复用了**。代码里只 `new` 了一次 `undoCommand`，然后每次点 undo 按钮都执行同一个对象的 `execute()`。如果它自己存 `oldValue`，它也只能存一个值——和存在 worker 上效果一样，只是换了个地方。**要记多个状态，必须有「多个对象」或者「一个可以增长的结构」**，这是下一段要解决的问题。

顺带点一个设计上的问题：`UndoCommand` 其实是一个**很别扭的抽象**。它的 `execute()` 里调的是 `receiver.undo()`——也就是说，这个「命令」的名字叫「撤销」，但它做的事是「让接收者撤销」。这在语义上把「撤销」这个**元操作**当成了普通命令。结果就是：点 undo 按钮产生的那次调用，**也是一个命令，但它不该被记入历史**（否则你撤销一次撤销，逻辑会绕晕）。这个别扭，是「状态存在 Receiver 上」这个选择的连带产物。

### 第三段：多步撤销重做，指针法

第三段是笔记里最完整的一版，用 `history` 数组 + `index` 指针实现多步：

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>命令模式</title>
</head>
<body>
  <p id="number">0</p>
  <button id="addBtn">+</button>
  <button id="undo">undo</button>
  <button id="redo">redo</button>
  <script>
    const worker = {
      history: [],
      index: -1, // 指针
      add() {
        const oldValue = parseInt(number.innerHTML);
        const newValue = oldValue + 1;
        this.history.push(newValue);
        this.index = this.history.length - 1;
        number.innerHTML = newValue;
      },
      undo() {
        number.innerHTML = this.index > 0 ? this.history[--this.index] : 0;
      },
      redo() {
        const len = this.history.length - 1;
        number.innerHTML = this.index < len ? this.history[this.index++] : this.history[len];
      }
    }
    class AddCommand{
      constructor(receiver) {
        this.receiver = receiver;
      }
      execute() {
        this.receiver.add();
      }
    }
    class UndoCommand{
      constructor(receiver) {
        this.receiver = receiver;
      }
      execute() {
        this.receiver.undo();
      }
    }
    class RedoCommand{
      constructor(receiver) {
        this.receiver = receiver;
      }
      execute() {
        this.receiver.redo();
      }
    }
    const addCommand = new AddCommand(worker);
    const undoCommand = new UndoCommand(worker);
    const redoCommand = new RedoCommand(worker);
    addBtn.addEventListener('click', () => addCommand.execute());
    undo.addEventListener('click', () => undoCommand.execute());
    redo.addEventListener('click', () => redoCommand.execute());
  </script>
</body>
</html>
```

这一版已经摸到了 undo/redo 的核心结构：**一个数组存历史，一个指针指当前**。`index` 之前的都是「过去」，`index` 之后的都是「未来」。撤销=指针左移，重做=指针右移。

这个思路是对的。但**具体这三个方法里，有三处会出错**，而且每一处都不是「写错了一个符号」，是对边界的理解差了一点。

### 三个真实的 bug，逐个推演

**Bug 1：`undo()` 的边界差一位**

```javascript
undo() {
  number.innerHTML = this.index > 0 ? this.history[--this.index] : 0;
}
```

`index > 0 ?` 这个判断的意思是「还有更早的历史可退吗」。但它错了：**`index === 0` 时，`history[0]` 是第一次点击后的值（也就是 1），它本身就是一个可退的目标**。

`index > 0` 在 `index === 0` 时走了 `: 0` 分支，直接显示 0。这个结果**看起来是对的**——因为 0 恰好就是 demo 的初始值。换一个初始值 37（比如从数据库加载的已有值），问题立刻暴露。设初始显示 37，点两次 `+`：

- 第一次 `+`：`history = [38]`，`index = 0`，显示 38
- 第二次 `+`：`history = [38, 39]`，`index = 1`，显示 39
- 第一次 `undo`：`index > 0` 成立，`--index` 得 0，显示 `history[0] = 38` —— 对
- 第二次 `undo`：此时 `index === 0`，走了 `: 0` 分支，**显示 0，而正确答案是 37**

**用户按两次撤销，值从 39 掉到 0，中间那个 37 被吞了。** 这类 bug 在 demo 里发现不了，因为 demo 的初始值恰好是 0，而 `: 0` 这个错误的分支刚好给出了正确的巧合。

正确的边界应该是：**把「初始状态」当成一条历史存起来**（`history[0] = 37`），`index` 从 0 开始，`undo` 时统一判断 `index > 0` 再减。这样「回到初始值」和其他撤销走的是同一条路径，不会再有第二套特殊逻辑。

**Bug 2：`redo()` 的 `index++` 是后置自增**

```javascript
redo() {
  const len = this.history.length - 1;
  number.innerHTML = this.index < len ? this.history[this.index++] : this.history[len];
}
```

`this.history[this.index++]` 取的是 **`index` 的旧值**，取完之后才自增。

推演一遍：假设 `history = [1, 2, 3]`，用户撤销两次，此时 `index` 是多少？

- `add` 三次后：`index = 2`（指向 3）
- 第一次 `undo`：`--this.index` → `index = 1`，显示 `history[1] = 2`
- 第二次 `undo`：`--this.index` → `index = 0`，显示 `history[0] = 1`
- 第一次 `redo`：`history[this.index++]` → 取 `history[0] = 1`，然后 `index` 变 1，**显示 1（没变！）**
- 第二次 `redo`：取 `history[1] = 2`，`index` 变 2，显示 2

**用户第一次点重做，屏幕纹丝不动。** 这是最典型的「后置自增」误解——`arr[i++]` 里 `i` 是「先读后加」，而「重做」想要的是「先移动指针，再取新位置」。应该写成 `history[++this.index]`，或者更清楚地拆成两行。

这个 bug 的坏处不只是「第一次没反应」，而是它把 `index` 的语义弄乱了：`redo` 之后 `index` 指向的是「刚刚显示的那个值的**下一个位置**」，而 `undo` 之后 `index` 指向的是「刚刚显示的那个值」。**两个方法对 `index` 的语义约定不一致**，此后所有逻辑都不可靠。

**Bug 3：撤销后再编辑，旧分支没有截断**

这一处最隐蔽，因为代码里根本没有「分支」这个概念。

场景：用户点击 3 次（history = [1,2,3]，index = 2），撤销 2 次（index = 0，显示 1），然后**又点了一次 `+`**。

看 `add()` 干了什么：

```javascript
add() {
  const oldValue = parseInt(number.innerHTML); // 1
  const newValue = oldValue + 1;               // 2
  this.history.push(newValue);                 // 👈 history 变成 [1,2,3,2]
  this.index = this.history.length - 1;        // index = 3
  number.innerHTML = newValue;
}
```

它 `push` 了，把 `2` 追加到了 `[1,2,3]` 的末尾，变成 `[1,2,3,2]`。**但 `history[1]` 和 `history[2]` 那两条（2 和 3）本来应该被丢弃的**——用户已经用「在 index=0 之后编辑」这个行为，表明他不要那两条了。

现在历史里躺着 `[1, 2, 3, 2]`，指针在末尾。用户按 undo：显示 `history[2] = 3`。**屏幕上出现了一个用户从来没有在这个时间线上到达过的值。** 用户会觉得「撤销了但它跳到了一个奇怪的数字」。

**正确做法只有一行：新命令入栈前，把指针之后的内容截断。**

```javascript
this.history.length = this.index + 1;  // 👈 丢掉「未来」
this.history.push(newValue);
this.index = this.history.length - 1;
```

### 修正版：命令对象 + cursor

把上面三个 bug 修掉，同时把「值数组」换成「命令数组」——这才是命令模式的写法。因为一旦你把值换成命令，重做就变成了「重新执行」，不需要在值数组里找位置：

```typescript
class CounterHistory {
  private commands: Command[] = [];
  private cursor = -1;

  execute(cmd: Command) {
    cmd.execute();
    this.commands.length = this.cursor + 1; // 👈 截断未来：修掉 Bug 3
    this.commands.push(cmd);
    this.cursor = this.commands.length - 1;
  }

  undo() {
    if (this.cursor < 0) return;            // 👈 边界：没有命令可退
    this.commands[this.cursor].undo();      // 👈 执行命令自己的逆操作（而不是找一个值）
    this.cursor -= 1;
  }

  redo() {
    if (this.cursor >= this.commands.length - 1) return;
    this.cursor += 1;                       // 👈 先移指针，再执行（修掉 Bug 2）
    this.commands[this.cursor].execute();   // 👈 重做 = 重新执行一次
  }
}
```

对比一下修正版和原版，三个 bug 各自去了哪里：

| 原 bug | 修正版怎么没了 |
|--------|---------------|
| undo 边界差一位 | 不再需要「初始值」这个概念——第 0 条命令自己知道怎么退回原状 |
| redo 后置自增 | 指针先加再执行，语义统一为「cursor 指向当前已执行到的命令」 |
| 旧分支未截断 | `commands.length = cursor + 1`，一行打包 |

**这里藏着命令模式最大的红利**：因为每个命令自带 `undo()`，「撤销」这件事根本不需要回退到某个「值」——它只需要问那个命令「你撤回一下」。这就是为什么命令对象能统一处理各种不同类型的操作，而值数组做不到（一个数字数组能撤销「加一」，但撤销不了「插入一段文字」）。

> 💬 **面试官**：你上面说「值数组撤销不了插入文字」，可我觉得存文本快照也能撤销插入啊，只是费内存而已。这个说法是不是有问题？
>
> ✅ 标准答案：这是两个不同层面的问题，得拆开说。**「撤销一种操作」和「撤销任意多种混合操作」是两件事。** 如果整个应用只有「加一」这一种操作，值数组完全够用，我上面的说法确实不成立。问题出在真实编辑器里——用户的编辑是「插字 + 删字 + 改格式 + 粘贴 + 拖拽」的混合序列，值数组只能告诉你「上一个完整状态是什么」，它无法回答「这一步是什么操作」。而命令栈里每个对象自带 `undo()`，撤销时不需要知道「这是第几步、值应该变成什么」，只需要说「你自己撤回」。**所以准确的表述是：值数组能撤销「单一类型的值变更」，撤销不了「异构操作的混合历史」。**
>
> 🎁 加分答案：能补一句「这也是为什么很多编辑器宁可用 patch 也不用快照」——patch 同样是「值」的一种，但它是「带类型的变更描述」（`{op:'replace', path, value}`），本质上已经把「动作」编码进数据结构了。**当「值」被设计成能表达「变化」时，值数组和命令栈的差距就消失了**——这正是 Immer、ProseMirror 这些库走的路。

### 从 HTML 到工程的三级跃迁

把三段示例和最终形态放在一张表里，路径就清楚了：

| 层级 | 存什么 | 能撤销什么 | 什么时候够用 |
|------|-------|-----------|-------------|
| 计数器 | 什么都不存 | 不能撤销 | 只演示转发 |
| 单步 undo | Receiver 上的一个 `oldValue` | 只能撤最后一步 | 单命令、单对象、不值钱的场景 |
| 多步（指针法） | 值数组 + 指针 | 任意步 | 单一数值、短文本、无分支需求 |
| **命令栈（本篇）** | 命令对象数组 + 指针 | 任意步，且可重放、可合并、可序列化 | 真实编辑器、可回滚的批量操作 |

有意思的是，越往上走，**存的东西越「像动作」而不是「像结果」**。这就是第一章那个判断在代码层面的展开。

### 编辑器真正要的两个能力

如果只做到「命令栈」，还不能叫「可编辑的病历编辑器」。真实编辑器还缺两样东西：

**能力一：命令合并（merge）**

用户连续输入「胸痛三天」，如果每个字都是一条命令，那 Ctrl+Z 一次只撤一个字，用户会疯。但也不能把所有输入合成一条，否则用户想撤掉最后半句话就做不到。

解法是第四章讲的 `canMergeWith` / `mergeWith`：判定「同类 + 相邻位置 + 500ms 内」，就合并进上一条。业界做法大致有三种参数：

| 策略 | 合并窗口 | 用户感受 |
|------|---------|---------|
| 不合并 | — | 每敲一个字都能单独撤销，精细但繁琐 |
| 按时间窗口 | 500ms ~ 1s | 连续打字算一次，停顿即分段，绝大多数编辑器用这个 |
| 按输入法上屏 | IME 上屏一次算一次 | 中文输入体验最好，实现最复杂（要处理 composition 事件） |

**能力二：事务命令（一次操作算一条）**

粘贴一大段、加粗一整句、拖动排序——这些在底层可能产生几十次细粒度修改，但在用户心里是「一件事」。做法是把它们包进一个 `MacroCommand`（第四章），对外只有一条记录。

**🔧 场景**：病历编辑器上线第一周，医务科反馈了一个哭笑不得的问题——「医生点了三次撤销，只把一句话撤没了一半」。排查发现：用户用拼音输入法打「胸痛三天」，「胸痛」是要提交候选词的，而页面在**每个按键**上都创建了一条命令，包括还处在拼音阶段的字母。最后定位到的长度是：四个字产生了 19 条命令，撤销三次只退了 3 个字母的状态。

正确的处理是在 `compositionstart` / `compositionend` 事件之间**攒批**：composition 期间所有输入先记在一个临时数组里，`compositionend` 时把它们包成一个 `MacroCommand` 入栈。这样中英文输入都变成「一次上屏算一条」，撤销粒度才和用户的心智一致。**这个 bug 只在中文环境下出现**，用英文测试的团队很难发现。

这两个能力合起来解决的是同一个问题：**撤销的「一条」，应该对应到用户心里的「一次操作」，而不是代码里的「一次赋值」**。这件事没法靠底层自动完成，必须由业务在命令层面显式表达——这也是为什么编辑器的 undo 永远是自研的重灾区。

> 💬 **面试官**：你说命令对象每一条都自带 undo，那如果我有一个「发送短信通知患者」的命令，它的 undo 是什么？
>
> ✅ 标准答案：**没有正确的 undo，这是命令模式的一个真实边界。** 对外部世界产生影响的操作（发短信、扣款、调第三方接口）本质上不可逆——你没法「不发」一条已经发出去的短信。工程上的处理有三种：① 干脆不把它放进 undo 栈（只记录不撤销），② 用**补偿操作**（发送「撤销通知」短信，而不是撤回原短信），③ 用**状态机 + 快照回滚**（这条命令本身不改状态，状态由服务端管，撤销时回滚服务端状态，然后接受「副作用已经发生」这个事实）。**关键认知是：undo 只在「状态可表示、可恢复」的世界里成立；越过这个边界，就该换成补偿事务的思维。**
>
> 🎁 加分答案：能补一句「所以设计命令接口时，`undo()` 应该是可选能力，而不是强制」——强制每个命令都实现 `undo()` 会诱导开发者写出假的实现（比如给「发短信」写个 `undo() {}` 空方法），空实现比没有实现更危险，因为它让调用方误以为可撤销。更成熟的做法是接口分两层：`Command { execute() }` 和 `UndoableCommand extends Command { undo() }`，栈里只放后者。这个思路和「不可变数据结构 + 事件溯源」是一致的。

---

## 六、易混淆辨析：六组必考对比

命令模式的结构太简单，所以它和几乎所有「传递一个东西去执行」的模式都长得像。这一章把六组最常被问的对比摆开，每组给一句话差异、一张判断表、一个前端例子。

### 命令 vs 策略

这是大纲里点名要求讲的一组，也是面试出现频率最高的一组。

**一句话差异**：命令封装的是「**请求**」，策略封装的是「**算法**」。

两者的结构几乎一模一样：都是一个接口、几个实现、一个持有它的上下文。区别全在语义和附加能力上：

| 判断维度 | 命令模式 | 策略模式 |
|---------|---------|---------|
| 封装的对象 | 一次请求（做某件事） | 一种算法（怎么算这件事） |
| 有无 Receiver | **有**，命令把执行转交给接收者 | 无，策略自己就是算法 |
| 有无历史 | **有**，命令可入栈、可撤销、可重放 | 无，算完就完了 |
| 谁决定用哪个 | Invoker 在运行时接到什么就执行什么 | Context 通常由外部注入策略 |
| 典型接口 | `execute()` / `undo()` | `algorithm()` |
| 是否关心「次数」 | 关心（撤销几次、重做几次） | 不关心（换算法不是换历史） |

前端例子最能说明问题。**表单校验规则**是策略：普通处方、麻醉处方各有校验算法，用户在提交时选中一套来跑，跑完就完事，你不会想「撤销上一次校验」。**提交表单这个动作**是命令：要能排队（网络好时批量发）、要能记录（审计日志）、要能取消（提交前后悔）。

再补一个反直觉的情况，也就是大纲里那个追问的方向：**如果一个策略也实现了 `undo()`，两者还有区别吗？**

有，但区别退化了。此时结构上已经无法区分，你只能从意图判断：这个东西**有接收者、代表一次请求、需要被存下来**，那就是命令；它**只是在同一维度上替换算法**，那就是带撤销能力的策略。**面试时这么答，比硬编区别更能体现理解。**

> 💬 **面试官**：命令模式和策略模式结构几乎一样，你觉得它们本质上是同一个模式吗？
>
> ✅ 标准答案：不是，但它们的关系比大多数教材说的更近。从结构看，两者都是「面向接口 + 组合 + 运行时替换」，这一点确实同源。真正的分野在**封装意图**：策略抽象的是「同一件事的不同做法」，所以调用方在同一个位置，按条件换一个策略；命令抽象的是「一件要被记住的事」，所以它必须携带接收者、必须能入栈、必须能被重放。用一个检验问题就能区分：**「这个对象你需不需要存起来、事后再拿回来？」** 需要的是命令，不需要的是策略。
>
> 🎁 加分答案：能补出「两者常常叠在一起用」——真实架构里，一个命令对象内部可能持有多个策略（比如「提交处方」命令，内部用策略选择校验规则），一个策略也可能由命令来触发（用户点击时创建一个命令，命令里调策略）。**模式是识别工具，不是分类标签，同一个代码块里两个模式共存是最正常的状态。**

### 命令 vs 职责链

这一组是承接上一篇的钩子。第 13 篇辨析章留了一句「职责链、策略、命令都能解耦请求处理」，这里把它讲完。

**一句话差异**：职责链管「**谁**来处理」，命令管「**处理这件事本身**怎么被保存」。

| 判断维度 | 职责链 | 命令 |
|---------|-------|------|
| 核心动作 | 沿链传递，每一环决定处理或放行 | 打包成一个对象，交给 Invoker 执行 |
| 处理者数量 | 多个，链式 | 一个（或者一个宏命令内含多个） |
| 是否保存历史 | 不保存 | 保存（这正是它的意义） |
| 能否撤销 | 不能（链跑完就散了） | 能 |
| 前端代表 | Koa 中间件、axios 拦截器、DOM 事件冒泡 | Redux action、编辑器 undo |

最值得记的一点，是**Redux 同时用了这两个模式**：

- `dispatch({ type, payload })` → 一个可存储、可回放的动作 → **命令**
- middleware 链 → 一个请求沿链依次经过多环，可短路 → **职责链**

所以面试时如果被问「Redux 用了什么设计模式」，答「action 是命令模式，middleware 是职责链」是最完整的答案。**一个架构里多个模式共存是常态，硬要贴一个唯一标签反而是减分项。**

### 命令 vs 备忘录

这一组是「结构不同但目标相近」的典型。

**一句话差异**：备忘录只管「**怎么存、怎么取**快照」，命令管「**什么时候存、什么时候恢复**」。

| 判断维度 | 备忘录 | 命令 |
|---------|-------|------|
| 关注点 | 状态快照的封装与存取 | 请求的封装与执行时机 |
| 有无 Receiver | 无（它不执行任何业务） | 有 |
| 有无 execute | 无 | 有 |
| 关系 | 命令的「快照式 undo」**内部就是备忘录** | 备忘录常被命令用来实现 `undo()` |

看第四章那个 `EditRecordCommand`，它 `private backup: string` 那一行——**`backup` 就是一个极简的备忘录**。它把「操作前状态」封装起来，`undo()` 时恢复。所以更准确的说法是：**这两者不是竞争关系，是配合关系。**

回忆一下大纲里的场景：病历编辑器的「保存历史快照」能力与 undo 栈配合——备忘录负责「存什么、怎么存」，命令负责「什么时候存、什么时候恢复」。第 16 篇讲备忘录时会再回扣这一段。

### 命令 vs 观察者 / 事件总线

这一组容易混，因为表面都是「有一个东西被传出去」。

**一句话差异**：事件是**广播、无接收者、无历史**；命令是**定向、有接收者、有历史**。

| 判断维度 | 事件（观察者 / EventBus） | 命令 |
|---------|------------------------|------|
| 接收方数量 | 0 到 N 个订阅者 | 恰好一个 Receiver |
| 发送方是否知道谁接收 | 不知道 | 知道（命令里持有 receiver） |
| 有没有历史 | 没有（emit 完就散了） | 有 |
| 能否撤销 | 不能 | 能 |
| 返回结果 | 不返回 | 可以返回（execute 的返回值） |
| 前端代表 | `addEventListener`、`EventBus.emit` | Redux action、编辑器命令 |

看两个调用，差别一眼就懂：

```typescript
bus.emit('save');                    // 谁在听？不知道。存了什么？什么都没存。
history.execute(new SaveCommand());  // 谁执行？驱动层。执行了什么？一条可回放的记录。
```

模块之间没有依赖关系、只想「通知一声」时，用事件；需要一个明确的动作要被记住、被撤回、被重放时，用命令。

### 命令 vs 闭包回调：最像、也最要命的一组

这一组是 JS 特有的，也是最容易被面试官拿来做「你到底懂不懂」的试探。

```typescript
// 闭包版
const actions: Array<() => void> = [];
actions.push(() => { record.content = '新的内容'; });
actions.pop()?.();
```

**这算不算命令模式？**

准确答案分两层：

- **结构上不算**：这里没有 Command 接口，没有 Receiver 的显式引用，没有 `undo()` 契约。你只是存了一串函数。
- **能力上够用**：如果需求只是「执行一下」，它完全够，而且更简洁。

**什么时候会不够用？** 四个场景，对应四个硬伤：

| 需求 | 闭包为什么不行 | 命令为什么行 |
|------|--------------|-------------|
| 审计日志 / 落库 | 闭包捕获的上下文无法 JSON 序列化 | 命令的字段可以 |
| 跨端重放 / 协同编辑 | 闭包传不到服务端 | 命令可以转成 `{type, payload}` 发过去 |
| 同类操作合并撤销 | 拿到一个函数无法判断「它和上一个是同类吗」 | `canMergeWith` 直接比类型和参数 |
| 中间层加工（权限/限流/重试） | 闭包没有元数据可读 | 命令有 `type`、`target` 等字段 |

所以一句收尾很重要：

**命令模式在 JS 里经常被函数一等公民替代，这不是错。判断标准是「你要不要这个对象的身份」，而不是「你有没有写 class」。**

一个折中的写法，很多真实项目在用：

```typescript
interface AppCommand {
  type: string;                          // 👈 可序列化、可判断同类
  payload: unknown;                      // 👈 可审计、可重放
  execute(): void;                       // 👈 执行，内部可以用闭包
  undo(): void;
}
```

它同时拿到了「函数的简洁」和「对象的可管理性」。**这才是 JS 里命令模式最实用的形态**，教科书那种纯 class 写法在前端反而不常见。

### 追加一组：命令 vs 事务

批量提交（第一章场景 B）时，命令队列和数据库事务看起来在做同一件事。

**一句话差异**：**事务是「要么全成」的保证，命令队列只是「能一个个退」的能力。**

| 判断维度 | 命令队列 + MacroCommand | 数据库事务 |
|---------|----------------------|-----------|
| 谁保证原子性 | **没人保证**，靠你自己按逆序补偿 | 数据库引擎保证 |
| 中途失败的表现 | 已执行的被 `undo()` 补偿，但**补偿本身可能失败** | 回滚，且回滚是引擎级保证 |
| 副作用 | 补偿不是撤销（发出去的短信发不回来） | 不存在这个问题 |
| 适用边界 | 前端状态、可逆的本地操作 | 服务端持久化 |

所以那个「50 条库存修改失败整体回滚」的需求，**前端能做的只是「尽量补偿」，真正的原子性必须由后端事务给**。前端命令队列的价值在于「让失败时的用户可见状态回到干净状态」，而不是「保证数据一致」。这个边界分不清，就会写出「前端以为回滚成功了，后端其实已经改了一半」的线上事故。

> 💬 **面试官**：你觉得在 JavaScript 里实现命令模式，用函数还是用类？
>
> ✅ 标准答案：看你要不要「身份」。如果这个动作只需要被执行一次、不需要记录、不需要撤销、不需要同步到别处，用函数最干净——`const save = () => api.save()` 就是最好的实现。一旦需要入栈、需要判断同类操作、需要序列化上传、需要中间层根据类型做处理，就必须给它身份：至少是一个带 `type` 和 `payload` 的普通对象，而不是裸闭包。**类不是必须的，身份才是必须的。**
>
> 🎁 加分答案：能补一句「这也是为什么 Redux 选择 action 是纯数据对象而不是函数」——因为纯数据可以被 DevTools 记录、被 middleware 读取、被发送到服务端。函数式 Redux 生态里虽有 thunk（函数），但 thunk 恰恰是「逃出」time travel 能力的部分：DevTools 里 thunk 只能显示成一个不透明名字，无法重放内部逻辑。**能说出这个取舍，说明你既懂模式又懂它落地的代价。**

---

## 七、前端工程落地：五个真实形态

命令模式在前端的出现频率比很多人想的高——只是它们大多不叫这个名字。

### Redux action：被封装成数据的命令

先看 Redux 的官方数据流：

![Redux 官方数据流图，View 触发 dispatch，dispatch 把 action 送到 store，reducer 根据 action 计算新状态，新状态再驱动 View 更新](https://redux.js.org/assets/images/ReduxDataFlowDiagram-49fa8c3968371d9ef6f2a1486bd40a26.gif)

对着命令模式的四个角色，一一映射：

| 命令模式 | Redux | 说明 |
|---------|-------|------|
| Invoker | `dispatch(action)` | 只负责把命令送出去，不知道谁会处理 |
| Command | `{ type: 'ADD_DRUG', payload }` | 一次请求的完整描述 |
| ConcreteCommand → Receiver 的转发 | reducer | 按 `type` 分派到具体逻辑，计算新状态 |
| Receiver | store / state | 真正被改变的东西 |
| CommandHistory | DevTools 的 actions 列表 | 完整的命令序列 |

`dispatch({ type: 'ADD_TO_CART', payload: drug })` 和 `history.execute(new AddToCartCommand(drug))`，在结构上是一回事：**都是一个可存储的请求对象，被交给一个不知道具体实现的执行者。**

**Redux DevTools 的 time travel，就是命令栈的 redo/undo。** 这个类比值得讲透，因为它解释了 DevTools 为什么能「跳回任意一步」：

- DevTools 记录了**每一个 action**（不是每一次 state）
- 拖动时间滑块时，它不是「恢复某个 state 快照」，而是**从初始 state 开始，把 action 从头 replay 到目标位置**
- 所以 Redux 要求 reducer 必须是**纯函数**——纯函数意味着「同样的 action 序列一定产生同样的 state」，重放才可靠

这个要求反过来印证了第二章那句话：**存的是动作，不是状态。** 如果 Redux 存的是 state 快照，DevTools 根本不需要要求纯函数 reducer。

但这里必须说清一个「轻量变体」的问题，这是面试的加分点：

**Redux 的 action 没有 `undo()` 方法。** 它只是一个数据描述（`{type, payload}`），撤销是通过「重放前面所有 action」或「由某个 reducer 处理一个 `UNDO` 类型」实现的，而不是调用命令自己的逆操作。

所以严格说：**Redux 是「命令模式的数据化变体」**——它保留了「请求封装成对象 + 排队 + 记录 + 重放」的全部能力，但放弃了「每个命令自带逆操作」这一条，改用「纯函数 + 重放」来达到同样的效果。

这两种路线的取舍值得记：

| 路线 | 撤销怎么实现 | 优点 | 代价 |
|------|------------|------|------|
| 命令自带 undo | 调 `cmd.undo()` | O(1) 撤销，不需要重放 | 每个命令都要写对逆操作 |
| 动作日志 + 重放（Redux） | 从头 replay | 只需纯函数，逻辑单一 | 撤销代价 O(n)，需要保证可重放 |

### Immer 的补丁：命令模式最实用的加速器

Immer 官方那张图讲的是它的核心价值：

![Immer 工作原理图，基于当前状态和修改函数生成新状态，原状态保持不变，因此可以安全地用于撤销和状态比较](https://immerjs.github.io/immer/img/immer.png)

Immer 最被低估的能力是 `produceWithPatches`：它不只返回新 state，还返回**这次变更的 patch 列表**和**对应的逆 patch 列表**。

```typescript
import { produceWithPatches, applyPatches } from 'immer';

const record: MedicalRecord = { content: '患者诉头痛' };

const [next, patches, inversePatches] = produceWithPatches(record, (d) => {
  d.content = '患者诉胸痛三天';
});

// patches 是「怎么变过去」： [{op:'replace', path:['content'], value:'患者诉胸痛三天'}]
// inversePatches 是「怎么变回来」，直接可以当命令的 undo 用
const reverted = applyPatches(next, inversePatches);  // 👈 回到 '患者诉头痛'
```

用它实现命令，第四章那个 `ApplyPatchCommand` 就是最小版。这里补上它的实际收益和代价：

**收益**：

- 不用自己写逆操作，**浮点、嵌套结构、数组增删全部自动正确**
- patch 是结构化数据（`{ op: 'replace', path: ['content'], value: ... }`），**可序列化、可传输、可合并**
- 天然支持「细粒度撤销」——一次 recipe 可以产生多个 patch，也可以只应用部分 patch

**代价**：

- 引入依赖，而且 Immer 的 draft 机制有自己的学习成本（比如不能返回 undefined、不能同时修改和返回）
- patch 的可读性差——日志里看到一堆 `{op:'replace', path:['items',3,'price']}`，排查问题时不如一句人话
- 如果状态本身不满足「可结构化克隆」（含 Map/Set/类实例），patch 会退化或报错

**🔧 场景**：医疗后台的病历编辑器，正文是一棵复杂的富文本节点树。早期版本用「每次变更保存全文 HTML」做撤销，一个 5000 字的病程记录，医生写 20 分钟能攒下上千份快照，标签页内存直接冲到 1GB。改用 Immer 的 patch 之后，一次输入只产生 2-3 个 patch（插入文本 + 更新字符计数），内存开销降到原来的千分之一，且撤销十几次也不会出现「格式错乱」——因为逆 patch 是库算的，不是我手写的。

### 编辑器框架的 transaction 体系

主流富文本框架都把命令模式做成了核心抽象，只是名字不同：

| 框架 | 命令叫什么 | 撤销怎么实现 |
|------|----------|------------|
| ProseMirror | `Transaction` | 每个 transaction 带 `steps` 和 `inverse steps` |
| CodeMirror 6 | `ChangeSet` | changeset 自带 `invert` |
| Lexical | `Command` + `HistoryPlugin` | HistoryPlugin 维护 undo/redo 栈 |
| Slate | `Operation` | 每个 operation 带 `inverse` |

它们的共同骨架，就是本文第三章到第五章讲的这套：**动作被表示成结构化对象 → 对象可入栈 → 对象自带逆向信息 → 撤销就是倒着跑**。

差别在「逆向信息怎么来」：ProseMirror 和 Immer 一样是**自动计算逆操作**（更可靠），Lexical 的部分命令需要**手写 undo**（更灵活）。选型时可以拿这条当判断依据：如果你的编辑器操作类型非常多且互相影响，自动算逆操作更安全；如果操作类型少但要精细控制，手写更可控。

### 批量提交与整体回滚

回到第一章的场景 B：50 条库存修改，失败整体回滚。

用第四章的 `MacroCommand`，实现是这样的：

```typescript
async function submitInventoryAudit(items: StockAdjustment[]) {
  const cmds = items.map(
    (it) => new AdjustStockCommand(drugRepo.get(it.drugId), it.delta),
  );
  const macro = new MacroCommand(cmds);
  try {
    macro.execute();                 // 顺序执行，内部失败会自动逆序回滚
    await api.commitStockAdjustments(items);
  } catch (e) {
    macro.undo();                    // 👈 接口失败，也要把本地已改的退回去
    throw new BizError(`盘点提交失败，已回滚全部 ${items.length} 条修改`);
  }
}
```

这段代码有两个容易忽略的点：

- **`macro.execute()` 内部已经回滚过一次了**（某条命令执行失败时），外面的 `catch` 里的 `undo()` 是为了处理「全部本地执行成功，但接口调用失败」的情况。**两处都要有，缺一不可。**
- **`undo()` 必须能重复调用而不出错**（幂等），因为用户看到报错后可能再点一次「提交」，此时旧命令对象可能被复用。

更进一步的工程细节：如果某些命令不可逆（比如「已通知仓库发货」），那它不能进这个 `MacroCommand`——应该拆成「先全部校验（只读）+ 再一次性提交」，把不可逆操作放到最后且只有一个。**这个「把不可逆动作往后推、只保留一个」的技巧，是批量操作设计的通用原则。**

### 一个最划算的用法：一份命令，两个消费者

最后讲一个真实场景，它展示了命令模式最有性价比的地方。

**🔧 场景**：病历编辑器需要两个看起来无关的需求——① 医生要能撤销自己刚才的编辑；② 医务科要能审计「这个医生改了哪些字段、什么时候改的」。

如果用「存快照」的方案，这两件事得分别做：快照给 undo，另写一套 diff 逻辑给审计。两套代码，两份内存，还要保证它们不打架。

用命令对象的方案，一个对象同时服务两个消费者：

- **UI 层**：把命令推进 `CommandHistory`，Ctrl+Z 时调 `cmd.undo()`
- **上报层**：把命令序列化成 `{ type, target, before, after, timestamp }`，攒批上传给审计服务

同一份数据，两种用途。而且副作用是——**审计日志天然完整**，因为每一处改动都必须通过命令，不可能有「偷偷改了但没记录」的路径。

这也解释了为什么命令模式在**强监管行业**（医疗、金融）比在普通业务里更常见：**它不是让你多写代码，而是让你必须为每一个变更建立一条可追溯的记录**。这个约束本身就是价值。

> 💬 **面试官**：如果让你在现有项目里引入命令模式，你会从哪里开始？
>
> ✅ 标准答案：从「变更最频繁、最容易出事的那个入口」开始，而不是从架构图开始。具体做法是：找到所有「会修改同一份关键状态」的代码路径，把它们收拢成一个入口函数，入口里只负责创建命令对象并入栈，具体逻辑仍然是原来那些代码（只是搬进了 Command 的 `execute()`）。**第一次改造的目标不是「优雅」，而是「拿到一份能回溯的动作日志」**——这份日志一上线，你就能回答「这个字段到底是谁在什么时候改的」这类以前只能靠猜的问题，改造的正当性自然就有了。
>
> 🎁 加分答案：能补出「要留退路」——命令模式最大的落地风险不是写不出来，是**可能漏掉某条修改路径**（某个地方用了直接赋值，没走命令），导致 undo 之后状态不一致。所以第一步改造应该只覆盖一个模块，并且在开发环境加一个断言：关键状态被修改后，检查栈顶命令的 after 值是否与当前状态一致，不一致就报警。**有了这个守卫，你可以安全地逐步扩大覆盖范围**，而不是一次性重构整个数据层。

---

## 八、面试高频问：三个主问题 + 追问链

前面各章的面试视角是零散穿插的，这一章把最常被问的三个问题集中拆开。**面试的真实难度不在第一问，在追问。**

### 命令模式和策略模式的区别是什么

**一问**（标准答案）：命令封装的是「请求」——有接收者、可入栈、可撤销、可重放；策略封装的是「算法」——无接收者、无历史、只负责在同一维度上替换实现。结构上两者都是「接口 + 实现 + 组合」，所以真正区分它们的是意图：**这个对象你需不需要存起来、事后再拿回来。**

**追问一：那如果策略也实现了 undo，还有区别吗？**

答：结构上的区别消失了，只剩意图区别。此时可以进一步看「有没有 Receiver」——命令通常把执行转交给一个独立的业务对象（Receiver），策略自己就是算法本体。但更诚实的答案是：**当两者的能力完全重叠时，命名应该由它要解决的问题决定，而不是由模式定义决定。**

**追问二：为什么这个区分在实际工程里重要？**

答：因为它决定了「扩展点在哪」。新增一种策略，只在 Context 的选择表里加一行；新增一种命令，要同时想清它的 `undo()`、要不要合并、要不要记录。**误把命令当策略写，会在第一次加撤销需求时全面返工**——因为那些命令对象里没有 receiver 引用、没有备份，全都得重写。

**加分点**：能说出「Redux reducer 里的 switch，看起来像策略表，实际在承担命令执行器的职责」——因为它的输入是 action（命令），不是「让调用方选一个算法」。

### Redux 的 action/reducer 架构体现了哪种设计模式

**一问**（标准答案）：命令模式。`dispatch(action)` 是把一次请求封装成可存储、可排队、可回放的对象，reducer 是按 `type` 分派的执行器，store 是被改变的状态。DevTools 的 time travel 就是这个命令栈的重放能力。

**追问一：为什么说它不是「严格的」命令模式？**

答：因为 action 是**纯数据**，没有 `execute()` / `undo()`。撤销靠的是「用纯函数 reducer 重放 action 序列」，而不是调命令自己的逆操作。这是有意的取舍：放弃 O(1) 的撤销，换来「完全可序列化」和「状态变更逻辑集中在一处」。

**追问二：那 middleware 是什么模式？**

答：职责链的洋葱变体（第 13 篇）。`store => next => action => {}` 这个三层函数，本质是「每个 middleware 可以在 `next(action)` 前后各做一段处理」，而且可以选择不调 `next` 来短路。所以一个 Redux 架构里同时住着两个模式：**action 是命令，middleware 是职责链，reducer 是命令的执行器。**

**追问三：time travel 具体怎么实现的？**

答：DevTools 记录的是 action 序列，不是 state 快照。跳转到某一步时，它从 `initialState` 开始，把前 N 个 action 依次喂给 reducer 重放。这解释了两个现象：为什么 Redux 要求 reducer 必须纯（否则重放结果不一致）、为什么 action 数量多时 DevTools 会卡（重放是 O(n)）。**理解这一点，就理解了「为什么 reducer 里写 Math.random() 或 Date.now() 是严重 bug」**——它会让重放失效。

**加分点**：能补一句「Redux Toolkit 的 `createSlice` 没有改变本质，只是把 reducer 和 action creator 生成自动化了，模式没变」。

### 撤销操作的实现方式各有什么优缺点

**一问**（标准答案）：快照式在构造时备份完整状态，`undo()` 整体恢复——实现简单、无出错空间，但内存是 O(状态大小 × 命令数)。逆操作式存「怎么反着做」，`undo()` 里执行反向逻辑——内存 O(1)，但每个逆操作都要写对，且遇到浮点、不可逆操作就失效。工业界还有第三条路：增量补丁，由工具自动算出最小变更集和它的逆集（如 Immer 的 `produceWithPatches`），兼顾省内存和不易出错，代价是多一个依赖。

**追问一：不可逆操作怎么撤销？**

答：**不能撤销，这是命令模式的边界，必须承认。** 发短信、扣款、调第三方接口这类对外副作用，正确的处理是：① 不进撤销栈（只记录不撤销）；② 用补偿操作（发「撤销通知」而不是撤回）；③ 用状态机 + 服务端事务兜底，接受「副作用已发生」的事实。**面试时最忌硬编一个「能撤销」的答案**——面试官问这个问题，就是在看你会不会区分「状态可恢复」和「副作用不可恢复」。

**追问二：撤销粒度怎么控制？**

答：命令合并。给 Command 加 `canMergeWith` / `mergeWith`，判定「同类型 + 同目标 + 位置相邻 + 时间窗口内」就合并进上一条，而不是新增。这样连续输入只产生一条撤销记录，停顿超过阈值就分段。中文输入场景还要额外考虑 IME 的 composition 事件——一次上屏算一次。

**追问三：10 万字文档、每条命令存全文快照，内存怎么爆的、怎么优化？**

答：爆的过程是——10 万字约 200KB，编辑 500 次就有 100MB，且这些字符串还带着 V8 内部的副本和碎片。优化路径有三条：① 改存逆操作（插入文本的逆操作是删除，只需记录位置和长度）；② 用 patch（Immer 的 `produceWithPatches` 自动算出最小变更集）；③ 加 `limit` 上限，并配合命令合并把条目数压下来。**最实用的是 ③ + ②**：合并减少条目数，patch 减少每条的体积，两个数量级叠加，通常能把内存压到原来的千分之一。

**加分点**：能补一句「还要监控一个隐性成本：撤销栈里的命令持有 receiver 引用，如果 receiver 是被销毁的组件或大对象，会阻止 GC」——这是真实项目里内存泄漏的常见来源，靠 `limit` 和「页面卸载时清空历史」解决。

### 追加实战题：手写一个支持 undo/redo 的 CommandHistory

```typescript
class CommandHistory {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  constructor(private limit = 100) {}

  execute(cmd: Command) {
    cmd.execute();
    this.redoStack = [];
    this.undoStack.push(cmd);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
  }

  undo() {
    const cmd = this.undoStack.pop();
    if (!cmd) return false;
    cmd.undo();
    this.redoStack.push(cmd);
    return true;
  }

  redo() {
    const cmd = this.redoStack.pop();
    if (!cmd) return false;
    cmd.execute();
    this.undoStack.push(cmd);
    return true;
  }
}
```

**评分点**（面试官真正在看的三件事）：

- `execute` 里有没有先执行再入栈——反过来写，失败的操作会变成幽灵命令，撤销时把从没发生的改动「撤」一遍
- `execute` 里有没有清空 `redoStack`——不清空，撤销后编辑再重做会跳回被抛弃的历史分支
- `undo` / `redo` 有没有空栈保护并返回布尔值——空栈撤销是常态（用户狂按 Ctrl+Z），抛异常或静默失败都会让 UI 层的禁用状态无从判断

**加分点**：主动说「我会额外加一个 `canUndo` / `canRedo` 给 UI 用，并在入栈前做 `limit` 截断」——这两个细节直接体现你考虑过真实交互，而不是只实现了数据结构。

> 💬 **面试官**：你上面说 `undo()` 应该是可选能力，可你手写的这个 `CommandHistory` 又强制 `Command` 有 `undo()`，这不矛盾吗？
>
> ✅ 标准答案：不矛盾，但要分两层看。**接口的可选性和容器的约束是两件事**：`Command` 基础接口只要求 `execute()`，`UndoableCommand` 才加 `undo()`；而 `CommandHistory` 这个容器**只接受 `UndoableCommand`**——因为它的存在意义就是撤销。真正的做法是让类型系统表达这件事：`class CommandHistory { execute(cmd: UndoableCommand) }`。这样「发短信」这类不可逆命令根本进不来，编译期就挡住了，而不是靠运行时的 `if (cmd.undo) cmd.undo()`。
>
> 🎁 加分答案：能补出「那不可逆命令的日志怎么记」——不进 undo 栈，但进另一个「仅记录」的队列（`ActionLog`），它只序列化、不撤销。**同一个动作可以同时进两个不同的容器，按能力分流**，这是「接口按能力切分」的实战价值，也就是 SOLID 里接口隔离原则（ISP）的落地。

**🔧 场景**：我们把这段代码放进病历编辑器后遇到过一个有意思的问题——用户在主编辑器里撤销了三次，但旁边的「病历摘要预览」没有跟着变。原因是预览组件订阅的是 `record.content`，而命令的 `undo()` 是**同步修改对象**，没有触发 React 的重新渲染。最后的解法是在 `CommandHistory` 上加一个 `subscribe`，每次 execute/undo/redo 后通知 UI 层重读。**这就是命令模式和观察者模式配合的典型场景**：命令负责「改什么」，观察者负责「改完通知谁」。

---

## 💡 一张图总结（面试速记表）

| 要点 | 一句话内核 | 考察频率 |
|------|-----------|---------|
| 命令模式的本质 | 把「动作」从执行者手里摘出来，成为一个独立对象 | ⭐⭐⭐ 必考 |
| 存动作 vs 存状态 | 需要重做、合并、审计、回放 → 必须存动作 | ⭐⭐⭐ 必考 |
| 四个角色的分工 | Invoker 管时机、Command 管请求、Receiver 管实现 | ⭐⭐⭐ 必考 |
| 两条硬约束 | Invoker 不出现具体命令类，Command 不做业务决策 | ⭐⭐ 高频 |
| 撤销的三种实现 | 快照式简单但费内存、逆操作省内存但易错、patch 兼顾 | ⭐⭐⭐ 必考 |
| 失败不入栈 | 先 execute 再 push，否则撤销一个从没发生的操作 | ⭐⭐⭐ 必考 |
| redo 栈要清空 | 撤销后编辑，旧「未来」必须作废 | ⭐⭐⭐ 必考 |
| 宏命令的两个逆序 | 回滚逆序、撤销逆序，且要用拷贝反转避免原地修改 | ⭐⭐ 高频 |
| 命令 vs 策略 | 请求 vs 算法；看「要不要存起来」 | ⭐⭐⭐ 必考 |
| 命令 vs 职责链 | 打包请求 vs 沿链找处理者；Redux 里两者共存 | ⭐⭐ 高频 |
| Redux 是轻量变体 | action 是纯数据，撤销靠重放而非自带 undo | ⭐⭐ 高频 |
| 不可逆操作的边界 | 只能补偿，不能撤销；undo 应该是可选能力 | ⭐⭐ 高频 |
| 函数 vs 类 | 类不是必须的，「身份」才是必须的 | ⭐ 中频 |

> 💡 记住这条主线：**命令模式不是「把函数存进数组」，而是「给动作一个身份」。** 有了身份，它才能被排队、被记录、被重放、被撤销。判断要不要上它，只需要问一句——**你需要的到底是「变成了什么」，还是「做了什么」？**

---

## 📝 留个问题

打开你手头项目里任意一个「批量操作」或「表单提交」的入口，问自己两个问题：

**第一，如果这一步执行到一半失败了，我能把已经改掉的本地状态干净地退回去吗？**

**第二，如果产品明天说要加一个「操作审计日志」，我现在手里有可上报的东西吗？**

如果两个答案都是「得重做一遍」，那你找到的就不是一个 bug，而是一个**结构性的缺失**——那些修改只留下了结果，没有留下动作。

有意思的是，绝大多数团队不会为此重构整个数据层。更常见的做法是：先在**最容易出事的那一个入口**上试一下命令对象，拿到一份可回溯的日志，然后你会发现，撤销、重试、批量、审计这些需求，忽然都变得便宜了。

把你项目里最想改造的那个入口写在评论区，我们一起看看有没有共性 👇

---

## 参考资料

https://refactoring.guru/design-patterns/command （命令模式图解，含 UML 结构、真实案例与多语言示例）

https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow （Redux 官方数据流讲解，action / dispatch / reducer 的定位）

https://redux.js.org/usage/writing-logic-thunks （Redux 异步逻辑与 middleware，与职责链的关系）

https://immerjs.github.io/immer/patches （Immer 的 patch 与 inverse patch 文档，命令模式「逆操作式 undo」的工业实现）

https://prosemirror.net/docs/guide/ （ProseMirror 指南，transaction 与 steps 的设计，富文本命令栈的权威参考）

https://developer.mozilla.org/zh-CN/docs/Web/API/InputMethodEvent （MDN 输入法事件，命令合并判断中文输入上屏的参考）

《设计模式：可复用面向对象软件的基础》 Erich Gamma 等四人组著，1994（GoF 23 种模式的权威出处）

《JavaScript 设计模式与开发实践》 曾探 著（前端场景化讲解，中文资料首选）

《Head First 设计模式》 Freeman 等著（命令模式一章用餐厅点单做类比，入门友好）

> 推荐搜索关键词：「命令模式 撤销重做 实现」「命令模式 策略模式 区别」「Redux action 命令模式 time travel」「Immer produceWithPatches 逆补丁」「命令合并 command merge undo」「富文本编辑器 undo redo 实现原理」。

---

> 🔖 这是「前端设计模式」系列第 14 篇。上一篇《职责链模式：中间件、拦截器与事件冒泡的本质》；下一篇预告：《状态与模板方法模式：用结构取代 if-else 与流程复用》——聊另一组「都用 if-else 能凑合、都不该用 if-else 收场」的模式，以及「谁决定切换」这个和命令模式只差一步的判断题。

