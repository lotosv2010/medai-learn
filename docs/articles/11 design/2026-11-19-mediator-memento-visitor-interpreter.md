# 中介者、备忘录、访问者与解释器模式：低频四模式的典型场景速通（面试收藏级）

> **副标题**：GoF 23 种模式的收官篇。四个低频模式各自被什么吸收了，以及它们在前端真实代码里长什么样。

面试官在白板上画了七个互相牵连的表单字段，然后问你：「处方开具页面里，药品来源、医保类型、处方类型这些字段互相影响，你会怎么解耦？」

很多人会先想到「状态提升」，再想到「观察者」，最后才想起「中介者」。这一问看似简单，其实同时考察了三件事：你能不能说清 N×N 的耦合从哪来，你知不知道中介者和外观、观察者的边界，以及你能不能把这个模式落到代码里。

这一篇是「前端设计模式」系列的最后一篇。前 16 篇覆盖了 SOLID、创建型、结构型和大部分行为型模式，本篇收掉剩下的四个低频模式：中介者（Mediator）、备忘录（Memento）、访问者（Visitor）和解释器（Interpreter）。

## 🎯 这篇文章解决什么问题

这四个模式在前端「几乎见不到」，但原因各不相同：

- **中介者**被框架的状态管理和事件总线吸收了，你每天用的 Redux、EventBus 其实就是它的变体
- **备忘录**被不可变数据（Immer）和时间旅行调试工具吸收了，你很少手写「快照类」
- **访问者**被 Babel、ESLint、PostCSS 的 visitor 协议吸收了，你写插件时用的是它，但很少意识到
- **解释器**被表达式引擎和规则引擎吸收了，绝大多数团队不会手写一个解释器

所以本篇的读法是：每个模式一条主线，按「场景 → 意图 → 结构 → 实现 → 形态 → 坑 → 辨析 → 面试链」走完。

**全篇的主线只有一句话**：这四个模式的共同点是「出现频率低」，但低的原因不一样。分不清原因，就分不清什么时候该想起它。

## 一、先给四张识别卡，再动手写代码

在进入任何一个模式之前，先用一张表把它们压成四行。后面四章都是在给这张表装「细节」。

| 模式 | 它解决的问题形状 | 一句话识别信号 | 前端最像它的东西 |
|------|-----------------|---------------|-----------------|
| 中介者 | 多对象之间网状互相引用 | 「改 A 要顺带改 B、C、D，而 B 又反过来改 A」 | Redux store、EventBus、表单联动控制器 |
| 备忘录 | 需要把对象状态保存下来，之后原样恢复 | 「用户要撤销，而且不能让外部看到内部字段」 | 编辑器历史栈、Immer patches、redux-devtools |
| 访问者 | 结构稳定、操作频繁增加，每种操作要遍历结构 | 「同一棵树要导出 HTML、统计字数、做敏感词检查」 | Babel `traverse`、ESLint `create()`、PostCSS 插件 |
| 解释器 | 一类规则要用一门小语言描述，并能被反复执行 | 「运营每周改促销规则，每次都要发版」 | 表达式引擎、规则引擎、CSS `calc()` |

这四张卡背后有四个关键判断，记住它们，比记住类图更重要：

- **中介者**解决的是**网状耦合**。同事之间两两互相引用，边数是 N×(N-1)，中介者把它压成 N 条。
- **备忘录**解决的是**状态回滚**。它的难点不在「存」，而在「存什么」和「谁有权读取内部」。
- **访问者**解决的是**操作维度爆炸**。结构不变、操作一直加，访问者让操作可以独立增长。
- **解释器**解决的是**规则要能被业务自己改**。它把规则从代码提升成数据，再用一个通用的执行器去跑。

## 二、中介者模式：把 N×N 的网状调用收成一个中心

### 2.1 场景切入：处方开具表单的七个字段

某互联网医院的处方开具页面有七个字段，它们之间互相牵连：

- 处方类型为「急诊处方」，用药说明必填
- 药品来源为「进口」，海关备案号必填并启用
- 医保类型为「自费」，自费金额必填
- 剂型变化会影响单位和用法的提示
- 等等

朴素写法是每个字段的 `onChange` 里直接操作其余字段：

```typescript
// 朴素写法：每个字段直接认识其它字段
drugSourceSelect.onChange = (value: string) => {
  customsNoInput.enabled = value === 'IMPORT';   // 👈 直接操作别人
  customsNoInput.required = value === 'IMPORT';
  if (value !== 'IMPORT') customsNoInput.value = ''; // 👈 清空别人的值
  insuranceSelect.refreshOptions(value);           // 👈 又去调用另一个字段
};
```

这段代码的问题不是「难看」，而是**依赖边数量**。七个字段两两可能互相影响，潜在的依赖边接近 7×6=42 条。每新增一个字段，都要回到所有已有字段的回调里补一段逻辑。调试时你会发现：改了一个字段，另一个字段在某个回调里又被改回去了，而你根本不知道是谁改的。

> 🔧 **真实场景**：我们在处方页最初的版本里，药品来源和医保类型之间有三条互相调用的回调，其中一条在特定路径下会形成死循环。定位用了将近半天，最后发现是两个字段的 `onChange` 各自触发了对方的 `refreshOptions`。重构成中介者之后，这三条回调被删除，联动规则集中到一张表里，代码量从约 120 行降到约 60 行。

### 2.2 意图与本质：拆解 GoF 的原话

GoF 对中介者的定义是：

> 用一个中介对象来封装一系列的对象交互。中介者使各对象不需要显式地相互引用，从而使其耦合松散，而且可以独立地改变它们之间的交互。

逐句拆开看：

- **「封装一系列的对象交互」**：交互本身成为一个被封装的对象，不再散落在各个同事的方法里
- **「不需要显式地相互引用」**：同事只认识中介者，彼此不再持有对方的引用
- **「松耦合」**：同事的变化不再需要通知其它同事
- **「可以独立地改变它们之间的交互」**：联动规则换了，只改中介者，同事一行不动

一句话本质：**把「谁通知谁」从同事对象里搬到一个中心，同事只认识中心。**

### 2.3 结构与角色

中介者模式有三个角色：

- **Mediator**：中介者接口，定义同事通知它的入口
- **ConcreteMediator**：具体中介者，持有所有同事的引用，并实现交互逻辑
- **Colleague**：同事对象，只持有中介者的引用，变化时上报，被要求时响应

这里有一个关键点：**中介者是双向的**。同事向中介者上报变化（Colleague → Mediator），中介者再向其它同事下发指令（Mediator → Colleague）。这一点正是它和外观模式最大的分界线，本篇第二节末尾会专门辨析。

![中介者模式的结构图：多个同事对象都只与中心的中介者通信，中介者负责把变化分发给其它同事](https://refactoring.guru/images/patterns/diagrams/mediator/structure.png)

上图画的是中介者的标准结构：左侧多个同事对象，中间是中介者，同事之间没有直接连线。读者该看的是「同事之间没有任何线」这一点，它就是 N×N 被压成 N 的视觉证据。

### 2.4 核心实现：把联动规则写成数据

先定义同事——`Field`。它只管自己的值和状态，变化时上报中介者：

```typescript
type FieldName =
  | 'prescriptionType' | 'drugSource' | 'insuranceType'
  | 'dosageForm' | 'instruction' | 'customsNo' | 'selfPayAmount';

interface Mediator {
  notify(source: Field): void;
}

class Field {
  value = '';
  enabled = true;
  required = false;
  private mediator?: Mediator;

  constructor(readonly name: FieldName) {}

  setMediator(m: Mediator) {
    this.mediator = m;
  }

  // 用户输入只上报，不关心谁会受影响
  userInput(value: string) {
    this.value = value;
    this.mediator?.notify(this);
  }
}
```

再定义中介者需要的规则结构。规则用**数据**描述，而不是写死在 `if` 里：

```typescript
type FormFields = Record<FieldName, Field>;

// 📚 知识点：规则是数据，中介者是通用执行器
// 新增联动只需要往 RULES 里加一项，不需要改中介者本身
interface Rule {
  trigger: FieldName;               // 哪个字段变化时触发
  effect: (f: FormFields) => void;  // 对其它字段做什么
}
```

然后是具体的联动规则表，以及中介者本身：

```typescript
const RULES: Rule[] = [
  {
    trigger: 'prescriptionType',
    effect: f => {
      f.instruction.required = f.prescriptionType.value === 'URGENT';
    },
  },
  {
    trigger: 'drugSource',
    effect: f => {
      const isImport = f.drugSource.value === 'IMPORT';
      f.customsNo.enabled = isImport;   // 👈 进口才启用备案号
      f.customsNo.required = isImport;
    },
  },
  {
    trigger: 'insuranceType',
    effect: f => {
      f.selfPayAmount.required = f.insuranceType.value === 'SELF_PAY';
    },
  },
];
```

中介者的实现非常短，核心只有一个分发循环：

```typescript
class PrescriptionFormMediator implements Mediator {
  private busy = false;

  constructor(private fields: FormFields, private rules: Rule[]) {
    Object.values(fields).forEach(field => field.setMediator(this));
  }

  notify(source: Field) {
    if (this.busy) return; // 👈 重入保护，见本节「坑」
    this.busy = true;
    try {
      for (const rule of this.rules) {
        if (rule.trigger === source.name) rule.effect(this.fields);
      }
    } finally {
      this.busy = false;
    }
  }
}
```

调用方只需要把字段和规则交给中介者：

```typescript
const fields = {} as FormFields;
const names: FieldName[] = [
  'prescriptionType', 'drugSource', 'insuranceType',
  'dosageForm', 'instruction', 'customsNo', 'selfPayAmount',
];
names.forEach(name => (fields[name] = new Field(name)));

new PrescriptionFormMediator(fields, RULES);
fields.drugSource.userInput('IMPORT');
// customsNo 自动变为 enabled + required，调用方不需要知道这件事
```

这段代码的价值不在于行数，而在于**依赖关系的形状变了**：同事之间的边全部消失，只剩下「字段 → 中介者 → 规则表」这一条线。

### 2.5 延伸形态：中介者的四种面孔

GoF 的经典例子是聊天室，但前端里中介者的形态更多。下面四种都是真实存在的，区别在于「中介者知不知道业务」。

**形态一：无业务的中介——Node `EventEmitter` 与 `mitt`**

`EventEmitter` 和 `mitt` 本质是一个中介者，但它**不认识任何同事的业务**，只负责转发。它更接近下一节要辨析的观察者/发布订阅。

**形态二：有业务编排的中介——Redux store**

组件之间不互相引用，它们只 `dispatch` 动作、订阅状态。store 就是中介者，reducer 就是联动规则。这也是为什么 Redux 的组件之间不需要互相 `import` 对方。

**形态三：GoF 原始的聊天室**

用户对象只认识聊天室，聊天室负责把消息转发给其它用户。这个例子最直观，但在前端业务里很少直接出现，你更常见的是「一个表单控制器」或「一个播放器控制器」。

**形态四：微前端的 `postMessage` hub**

主应用作为中介者，子应用之间不直接通信，而是通过主应用转发事件。这样子应用可以独立升级，不需要知道彼此存在。

> 🔧 **真实场景**：在医疗电商的后台里，我们把「商品编辑页」里的价格、库存、处方属性三块拆成三个独立组件，由一个页面级 controller 负责联动。拆分之后，新增一个「医保限价」字段只改了 controller 和一个新组件，两个老组件一行没动。

### 2.6 四个坑

**坑一：中介者膨胀成上帝对象。** 这是中介者最常见的失败方式。所有逻辑都往中介者里塞，最后它比同事还大。解法是把规则拆成数据（如上面的 `RULES`），或者按业务切成多个中介者，每个只管一块。

**坑二：A → B → A 的循环触发。** 规则 A 修改了字段 B，字段 B 的变化又触发规则 A。上面的 `busy` 标志就是为这个准备的。注意它只是**兜底**，真正的解法是让规则只修改「派生状态」，而不是去触发其它字段的上报。

**坑三：中介者强引用所有同事，导致组件无法释放。** 同事持有中介者、中介者持有同事，形成引用环。在 SPA 里，组件卸载时如果没有调用注销，这些对象会一直留在内存里。注册和销毁必须配对。

**坑四：同步联动与 React 受控组件的时序冲突。** 中介者在 `notify` 里直接改 `field.enabled`，而 React 的渲染是异步批量的，UI 可能停在旧状态。正确做法是把中介者的输出落到 state 上，让渲染由 state 驱动，而不是直接操作 DOM。

### 2.7 易混淆辨析

**中介者 vs 外观（Facade）**

这是最常被混淆的一对。外观是**单向简化**：它给一个复杂子系统提供一个简单入口，但子系统内部的类之间的耦合保持原样。中介者是**双向协调**：它要求同事之间的交互本身被接管。

判断方法：如果子系统内部的类之间仍然互相引用，那是外观；如果它们互相引用的关系被拿掉了，改由中介者转发，那是中介者。

**中介者 vs 观察者 / 发布订阅**

观察者（和 EventBus）的主体**不认识订阅者**，它只负责广播。中介者**认识同事**，并且掌握业务编排：它知道什么时候该通知谁、通知之前要不要先改别人的值。

**中介者 vs 适配器**

适配器解决的是**接口不匹配**，它把 A 的接口翻译成 B 的接口。中介者解决的是**交互拓扑**，它不翻译接口，而是改变谁和谁说话。

> 💬 **面试官**：处方表单的几个字段互相联动，你为什么不直接用状态提升？
>
> ✅ **标准答案**：状态提升解决的是父子之间的数据共享。兄弟组件之间有多条联动规则、而且会增长时，提升到公共父组件会让父组件变成中介者，只是没有命名。把它显式抽出来，规则才能独立测试和复用。
>
> 🎁 **加分答案**：中介者要防的是「上帝对象」，所以要把规则做成数据，并且按业务切分多个中介者，而不是一个中介者管全部。

### 2.8 面试追问链

- **为什么不直接用「状态提升 + 受控组件」，而要引入中介者？** 状态提升适合父子之间的关系。当多个兄弟组件互相有联动、而且联动规则会增长时，提升到最近公共父组件会让父组件变成中介者，只是没有命名而已。把它显式抽出来，是为了让规则可以独立测试和复用。
- **中介者会不会退化成上帝对象？怎么破？** 会。破法是规则数据化、按业务切分多个中介者、让中介者只做分发不做计算。
- **EventEmitter 算不算中介者？** 取决于它有没有业务。纯转发的 EventEmitter 更接近发布订阅；如果你在 `on('change')` 里写了一堆跨组件的联动判断，那它就成了中介者。

## 三、备忘录模式：快照、撤销，与「存什么」的三种答案

### 3.1 场景切入：结构化病历编辑器

假设你在做一个结构化病历编辑器，病历分成几个 section：主诉、现病史、既往史、查体。编辑器要满足两个需求：每 3 秒自动保存一份快照，用户按 Ctrl+Z 可以回退。

最朴素的写法是每个字段各自维护一份历史数组：

```typescript
// 朴素写法：每个字段各存一份历史
const chiefComplaintHistory: string[] = [];
const presentIllnessHistory: string[] = [];
const pastHistoryHistory: string[] = [];
// 👈 回滚时，三个数组的时间点对不齐：有的字段改过，有的没改
```

问题在于**时间点对不齐**。用户一次「保存」可能同时改了主诉和现病史，但你的三个数组各自记录，回滚一步时你不知道该把哪几个字段一起撤回。字段越多，这个问题越严重。

> 🔧 **真实场景**：我们早期的病历草稿功能就是这样实现的，每个 section 独立 undo。测试同学发现：修改「既往史」后按撤销，「现病史」被莫名回退了一步。根因是两个 section 各自的历史长度不同，撤销时按数组下标取值，错位了。改成整体快照之后，这类错位从根源上消失，相关代码约 90 行被替换为一个 40 行左右的历史管理器。

### 3.2 意图与本质：「不破坏封装性」这半句最关键

GoF 对备忘录的定义是：

> 在不破坏封装性的前提下，捕获一个对象的内部状态，并在该对象之外保存这个状态。这样以后就可将该对象恢复到原先保存的状态。

很多人只记住了前半句「捕获并保存状态」，但真正的难点在后半句「不破坏封装性」。

假设你为了实现撤销，直接把病历对象的所有字段都暴露出来，让外部代码 `save()` 和 `load()`。这样做的问题是：**任何外部代码都能读写病历的内部字段**，封装被打穿，以后你想改字段结构时，所有读写它的地方都要跟着改。

备忘录的设计就是要解决这个矛盾：**状态的读取权限只留给发起人（Originator），保存和管理的权限交给管理者（Caretaker）**。管理者能存、能取出来，但它不能看懂快照里有什么。

一句话本质：**把「怎么取出内部状态」的权限只留给发起人，把「存到哪、存多久」的权限交给管理者。**

### 3.3 结构与角色

备忘录模式的三个角色：

- **Originator（发起人）**：拥有内部状态，负责创建备忘录 `createMemento()`，并从备忘录恢复 `restore(m)`
- **Memento（备忘录）**：保存的快照。对外是一个窄接口，外部只能拿到它、不能读它的内容
- **Caretaker（管理者）**：保存备忘录的栈或缓冲区，只存不读，决定何时存、存多少

![备忘录模式的结构图：发起人创建备忘录交给管理者保存，恢复时管理者把备忘录还给发起人](https://refactoring.guru/images/patterns/diagrams/memento/structure1.png)

上图画的是备忘录的标准流程。读者该看的是箭头方向：发起人把快照交出去，管理者只负责保存，恢复时再把快照原样还回来。管理者从头到尾都没有读过快照的内容。

第二张结构图展示了另一种视角，它强调备忘录本身的「窄接口」：

![备忘录模式的第二张结构图：备忘录对外只暴露窄接口，内部字段只有发起人可见](https://refactoring.guru/images/patterns/diagrams/memento/structure2.png)

这张图里要看的是备忘录与发起人之间的可见性边界。外部看到的只是一个不透明的对象，只有发起人能解释它。

### 3.4 一个 TypeScript 的难点：没有「友元」怎么办

在 C++ 或 Java 里，备忘录的封装可以用「友元类」或「包内可见」来实现，发起人能读备忘录，其它类不能。TypeScript 没有这些机制，所以需要换一种手段。

常见的做法有三种：

- **构造函数私有化 + 类型收口**：备忘录的字段用 `#private` 声明，只通过发起人内部的一个函数来创建和读取。外部拿到的是 `Memento` 接口类型，无法读取字段。
- **`symbol` 键**：快照内部字段用一个只有发起人持有的 `symbol` 作为键，外部即使拿到对象，也无法用普通属性访问。
- **闭包**：发起人在 `createMemento` 里返回一个闭包，闭包内捕获状态，外部只能调用闭包暴露的恢复函数。

下面的实现采用第一种，它最符合 TypeScript 的习惯，也最容易读懂：

```typescript
// 📚 知识点：备忘录对外是「不透明」的，只有发起人能解释它
interface Memento {
  readonly createdAt: number; // 管理者可以看时间，用于排序和节流
}

interface PatientRecordSnapshot extends Memento {
  readonly sections: Readonly<Record<SectionName, string>>;
}

type SectionName = 'chiefComplaint' | 'presentIllness' | 'pastHistory' | 'examination';
```

注意这里的 `PatientRecordSnapshot` 对外暴露了 `sections`，这是为了让示例可以读懂。在真实项目里，你应该把快照的具体结构收进发起人内部，只通过 `Memento` 接口交换。下一节的示例为了便于阅读，仍然直接使用这个快照类型。

### 3.5 核心实现：结构化病历编辑器

发起人负责真正的状态。它有一个 `createMemento` 用于保存，一个 `restore` 用于恢复：

```typescript
class PatientRecordEditor {
  private sections: Record<SectionName, string> = {
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    examination: '',
  };

  edit(name: SectionName, text: string) {
    this.sections[name] = text;
  }

  createMemento(): PatientRecordSnapshot {
    return {
      createdAt: Date.now(),
      // 👈 必须整体拷贝，否则快照会被后续 edit 污染
      sections: { ...this.sections },
    };
  }

  restore(snapshot: PatientRecordSnapshot) {
    this.sections = { ...snapshot.sections }; // 👈 恢复时也要拷贝，不能共享引用
  }
}
```

管理者只做一件事：**保存栈，并按需弹出**。它不关心快照内容，所以它的实现非常简单：

```typescript
class HistoryCaretaker {
  private stack: PatientRecordSnapshot[] = [];

  save(snapshot: PatientRecordSnapshot) {
    this.stack.push(snapshot);
  }

  undo(): PatientRecordSnapshot | undefined {
    return this.stack.pop(); // 👈 管理者只弹出，不解释内容
  }
}
```

调用方把两者串起来：编辑前保存快照，撤销时取出快照恢复。

```typescript
const editor = new PatientRecordEditor();
const history = new HistoryCaretaker();

history.save(editor.createMemento());        // 编辑前先存一份
editor.edit('chiefComplaint', '咳嗽三天，伴低热');

const prev = history.undo();
if (prev) editor.restore(prev);              // 撤销回到编辑前的状态
```

这段代码看起来平淡，但它藏着一个真正的陷阱：**浅拷贝**。如果把 `createMemento` 写成 `return { createdAt: Date.now(), sections: this.sections }`，那么快照和编辑器共享同一个 `sections` 对象。之后的每一次 `edit` 都会同时改掉快照里的内容，所谓「撤销」其实什么都没撤回。

这里的 `{ ...this.sections }` 只拷贝了第一层。因为 `sections` 的值全是字符串，一层拷贝已经足够。如果你的状态里有数组或嵌套对象，就必须递归拷贝，或者改用下一节会讲的不可变数据。

### 3.6 深挖：undo 的三种实现与选型矩阵

这是本篇最硬的一节。备忘录模式只是 undo 的一种实现，业界至少有三种做法，区别在于**存的是什么**。

**方式一：逆操作（命令式 undo）**

每次编辑时，记录一个「怎么撤回这次编辑」的函数。撤销时执行这个函数。

```typescript
// 📚 知识点：逆操作存的是「如何撤回」，不是「存了什么」
interface Undoable {
  apply(): void;
  revert(): void;
}

class EditSection implements Undoable {
  constructor(
    private editor: PatientRecordEditor,
    private name: SectionName,
    private before: string, // 👈 编辑前的旧值，由调用方在编辑前读出
    private after: string,
  ) {}
  apply() { this.editor.edit(this.name, this.after); }
  revert() { this.editor.edit(this.name, this.before); }
}
```

这种做法省内存，一次编辑只存一个旧值。但代价是：**每一种操作都要手写它的反函数**。如果操作之间有依赖，或者两个操作要合并，逆操作的组合会迅速变得复杂。

**方式二：快照（备忘录式）**

这就是上一节的实现。每次编辑前保存整个状态。

实现最简单，正确性最容易保证。但内存是 O(n × 状态大小)。如果病历有几十个 section、每个几千字，历史栈会很快膨胀。

**方式三：不可变数据 + 结构共享**

Immer 的做法是：状态树是不可变的，每次修改只复制变化的路径，没变的部分直接复用。它还能自动生成 **patches**（修改的描述）和 **inverse patches**（逆向修改的描述）。

```typescript
import { produce, applyPatches, enablePatches, type Patch } from 'immer';
enablePatches(); // 👈 启用 patches 功能，默认关闭

let inversePatches: Patch[] = [];
const next = produce(
  state,
  draft => { draft.sections.chiefComplaint = '咳嗽三天'; },
  (patches, inverse) => { inversePatches = inverse; }, // 👈 拿到逆向 patch
);

// 撤销：把逆向 patch 应用到当前状态
const undone = applyPatches(next, inversePatches);
```

这种做法的本质是**自动生成的逆操作**，它落在逆操作和快照之间：不用手写反函数，又不需要整份快照。它的内存占用接近逆操作，实现成本接近快照。

**三者的对比**

以同一个病历编辑器为例，假设 20 个 section，每个平均 2000 字，每天编辑 300 次：

| 方式 | 内存占用 | 实现成本 | 操作合并的难度 |
|------|---------|---------|---------------|
| 逆操作 | 最低，每次只存一个旧值 | 高，每种操作手写反函数 | 高，合并要重新算逆操作 |
| 快照 | 最高，每次存整份状态 | 低，几乎无需额外逻辑 | 低，直接替换整份快照 |
| 不可变 + patches | 居中，只存变化路径 | 中，依赖库的 API | 中，patch 可以合并 |

这张表不是为了说明「哪种最好」，而是为了说明**选型取决于你的瓶颈**：如果内存紧张，就选逆操作或 patches；如果操作种类多、实现要快，就选快照；如果状态树很大、又要自动撤销，就选不可变数据。

这里有一个关键区分，很多文章会混淆：**命令模式定「何时存、何时恢复」，备忘录模式定「存什么、怎么存」**。命令模式的 undo 栈里放的是命令对象，每个命令可以用逆操作或快照实现撤销；备忘录模式则专注于快照本身的结构和读取权限。两者经常一起用，但讨论的不是同一件事。

> 🔧 **真实场景**：病历编辑器的历史栈最初用快照实现，单个会话的内存峰值超过 200MB，在低端设备上会卡顿。我们把「每个字段的修改」改成 patches 记录，同样的功能内存峰值降到约 20MB。代价是实现多了约 150 行的 patch 适配代码，以及对 Immer 版本升级的依赖。

### 3.7 延伸形态：四种常见的备忘录

**形态一：`redux-devtools` 的时间旅行**

Redux 的 reducer 是纯函数，每次 action 之后的状态都是一个新对象。devtools 把每一步状态存下来，就是一个天然的备忘录栈。它的前提是状态可序列化、reducer 没有副作用。

**形态二：表单草稿的 `localStorage` 版本**

用户写了一半的问诊表单，每隔几秒序列化一份存进 `localStorage`，刷新页面后恢复。这是备忘录，但要注意它和序列化的边界：备忘录关心的是「这份状态能不能原样恢复」，序列化只是存储手段。

**形态三：数据库的 `SAVEPOINT`**

数据库事务里的 `SAVEPOINT` 允许你回退到事务中的某一点，而不是整个事务。它本质是备忘录：保存点是快照，回滚是恢复。这个类比在理解「部分回滚」时很有用。

**形态四：Canvas 绘图的历史栈**

绘图应用的撤销，有两种做法：存每一笔的操作（逆操作），或者存整张画布的 `ImageData`（快照）。后者在画布很大时内存消耗惊人，所以成熟的绘图工具通常用操作记录加少量关键帧。

### 3.8 四个坑

**坑一：浅克隆导致快照被污染。** 这是最常见的错误，已经在 3.5 节展示过。修复方式是明确地拷贝每一层，或者使用不可变数据。

**坑二：历史无限增长。** 没有限制的历史栈会吃光内存。常见的处理有三种：设置上限的环形缓冲，把连续的小编辑合并成一次（比如 500 毫秒内的输入），或者只存结构化差异。

**坑三：快照里混入不该序列化的东西。** 如果状态里有 DOM 引用、函数、或者 token，快照拷贝会把它们一起带走，恢复时可能引发奇怪的行为。快照应该只包含纯数据。

**坑四：恢复后 UI 不刷新。** 恢复时你替换了状态对象，但外部组件仍然持有旧引用，或者 React 的依赖数组没有包含新状态，UI 就不会更新。解法是让渲染完全由状态驱动，恢复时通过 `setState` 或 store 的 `dispatch` 通知。

### 3.9 易混淆辨析

**备忘录 vs 命令模式的 undo**

命令模式的 undo 存的是「如何撤回」（逆操作），备忘录存的是「当时的状态」（快照）。两者是两种**数据形态**的选择，经常配合使用：命令对象负责调度，备忘录负责存状态。

**备忘录 vs 原型模式的 `clone`**

两者都会复制对象，但目的不同。**克隆是生产一个新对象，备忘录是把旧对象回滚到过去的状态**。克隆的结果会独立存活，备忘录的结果会替换掉当前对象的状态。

**备忘录 vs 序列化**

序列化是手段，备忘录是模式。你可以用 `JSON.stringify` 实现备忘录，但如果你只是把对象存进数据库，那只是序列化。判断的标准是：**是否在同一个对象的生命周期内，把它恢复到过去的某个时刻**。

> 💬 **面试官**：你的编辑器撤销功能是怎么实现的？内存会不会爆？
>
> ✅ **标准答案**：常见有三种：逆操作、快照、不可变数据加 patches。逆操作省内存但每种操作都要手写反函数；快照实现简单但每次存整份状态；patches 自动生成逆向修改，居中。选型取决于状态大小和操作种类。
>
> 🎁 **加分答案**：内存控制有三个手段可以组合：设置上限的环形缓冲、合并连续的小编辑、只存结构化差异。另外要注意快照必须深拷贝到需要的层级，否则撤销会失效。

### 3.10 面试追问链

- **命令模式的 undo 和备忘录的 undo 差在哪？** 命令存逆操作，备忘录存快照。前者省内存但实现成本高，后者实现简单但内存高。选择取决于状态大小和操作种类。
- **编辑器撤销栈怎么防止内存爆？** 设置上限、合并连续编辑、用 patches 替代整份快照，三者可以组合使用。
- **为什么 Immer 的 patch 既不是纯命令也不是纯备忘录？** 因为它是**自动生成的逆操作**。它不需要你手写反函数，所以有命令的内存特征；但它的使用方式是「每次修改都生成一份可回退的描述」，所以又有备忘录的语义。

## 四、访问者模式：双分发，与 AST 上的一百种操作

### 4.1 场景切入：病历文档树

假设病历文档由一棵树组成，节点类型有段落、标题、表格、药品引用、图片和处方块。现在产品需要五个操作：

- 导出 HTML，用于打印
- 导出纯文本，给全文检索用
- 统计字数
- 敏感词检查
- 抽取结构化数据，给质控报表用

五个操作，每一个都要遍历所有节点类型，而且节点类一个都不想改。如果把每个操作都写成节点类的方法，那么每加一个操作，六个节点类都要改；如果写成一个大的 `switch`，每加一种节点，五个操作都要改。

> 🔧 **真实场景**：我们的文档模块最初把「导出」和「统计」都写在节点类里，产品又加了「敏感词检查」。改完之后发现六个节点类都动了，其中两个在单元测试里出现了互相依赖的断言。后来把操作抽成访问者，节点类回到只描述数据的状态，新增操作只需要新增一个文件。

### 4.2 意图与本质

GoF 对访问者的定义是：

> 表示一个作用于某对象结构中的各元素的操作。它使你可以在不改变各元素类的前提下定义作用于这些元素的新操作。

一句话本质：**把「结构」和「操作」两个维度拆开，让操作这一维可以无限加，而不动结构。**

这句话里最需要理解的是「两个维度」。一棵树的结构是一个维度，对树做的操作是另一个维度。这两个维度的增长方向相反：结构稳定、操作多变，访问者就是为这种场景准备的。

### 4.3 深挖：为什么必须双分发

这是本篇认知门槛最高的一节。很多人读完访问者的类图，仍然不明白它为什么要 `accept` 和 `visit` 两次调用。下面一步一步来。

**第一步：单分发只能沿一个方向扩展**

假设你想给每个节点加一个导出 HTML 的能力。最直接的写法是给节点类加方法：

```typescript
// 做法 A：把操作写进节点类
class Paragraph {
  constructor(readonly text: string) {}
  toHtml() { return `<p>${this.text}</p>`; } // 👈 结构维度被操作污染
}
class Heading {
  constructor(readonly level: number, readonly text: string) {}
  toHtml() { return `<h${this.level}>${this.text}</h${this.level}>`; }
}
```

这种做法的问题是：每加一个操作（比如统计字数），节点类都要加一个方法。结构和操作搅在一起，违反开闭原则。

另一种做法是在一个函数里用 `instanceof` 分派：

```typescript
// 做法 B：操作集中，但分支散落
function toHtml(node: Paragraph | Heading | Table) {
  if (node instanceof Paragraph) return `<p>${node.text}</p>`;
  if (node instanceof Heading) return `<h${node.level}>${node.text}</h${node.level}>`;
  // 👈 每新增一种节点，所有操作函数都要加分支
  throw new Error('unknown node');
}
```

这种做法的问题反过来：每加一种节点，所有操作函数都要改。操作维度被结构污染。

两种做法各自只能沿一个方向扩展，这就是**单分发**的局限：一次分派只能根据一个维度（调用对象的类型）选择实现。

**第二步：双分发 = 两次动态绑定**

访问者的做法是：让节点把自己「交给」访问者，访问者再根据节点的类型选择对应的方法。这需要两次动态绑定：

```typescript
interface Visitor {
  visitParagraph(node: Paragraph): string;
  visitHeading(node: Heading): string;
  visitTable(node: Table): string;
}

interface Element {
  accept<T>(visitor: Visitor): T;
}

class Paragraph implements Element {
  constructor(readonly text: string) {}
  accept(visitor: Visitor) {
    return visitor.visitParagraph(this); // 👈 第二次绑定：绑到 visitor 的实际类型
  }
}

class Heading implements Element {
  constructor(readonly level: number, readonly text: string) {}
  accept(visitor: Visitor) {
    return visitor.visitHeading(this);
  }
}
```

两次绑定的顺序是这样的：

- **第一次**：`element.accept(visitor)`，调用哪个 `accept` 由 `element` 的实际类型决定。这一步是 `Paragraph` 还是 `Heading`，由运行时决定。
- **第二次**：`visitor.visitParagraph(this)`，调用哪个 `visitXxx` 由 `visitor` 的实际类型决定。这一步是 `HtmlExportVisitor` 还是 `PlainTextVisitor`，也由运行时决定。

两个维度各自开放：新增节点类型，只需要在 `Visitor` 接口里加一个 `visitXxx`，并让新节点实现 `accept`；新增操作，只需要新增一个实现 `Visitor` 的类，节点一行不动。

**第三步：用一张矩阵看清双分发买到了什么**

| 操作 \ 节点 | Paragraph | Heading | Table | 新增代价 |
|------------|-----------|---------|-------|---------|
| 导出 HTML | `visitParagraph` | `visitHeading` | `visitTable` | 加操作：加一列，只改 visitor |
| 统计字数 | `visitParagraph` | `visitHeading` | `visitTable` | 加节点：加一行，所有 visitor 都要补 |
| 敏感词检查 | `visitParagraph` | `visitHeading` | `visitTable` | 两者同时加则全部改 |

这张矩阵的价值在于：它告诉你访问者**买到了什么**（加操作很便宜），也告诉你它**付出了什么**（加节点很贵）。下一节的源码对照会发现，成熟的工具几乎都是在这个权衡上做选择。

### 4.4 结构与角色

访问者模式有四个角色：

- **Visitor**：访问者接口，每种元素类型对应一个 `visitXxx` 方法
- **ConcreteVisitor**：具体访问者，实现一种操作，比如导出 HTML
- **Element**：元素接口，只有一个 `accept(visitor)` 方法，把自己交给访问者
- **ObjectStructure**：对象结构，负责遍历所有元素（它有时是一个递归函数，有时是一个集合）

![访问者模式的结构图：元素通过 accept 把自己交给访问者，访问者为每种元素提供对应的 visit 方法](https://refactoring.guru/images/patterns/diagrams/visitor/structure-en.png)

上图画的是访问者的标准类图。读者该看的是 `accept` 和 `visit` 之间的箭头：元素调用访问者，访问者再调用回元素的类型对应的方法。这一来一回就是双分发。

![访问者模式的问题示意图：当元素类型和操作都增长时，类的数量会迅速膨胀，访问者把这种膨胀收敛到一处](https://refactoring.guru/images/patterns/diagrams/visitor/problem2-en.png)

这张图展示的是访问者要解决的问题：如果每个操作都散落在元素类里，类的数量会沿两个方向同时膨胀。访问者把其中一个方向（操作）收回到 visitor 里，结构就稳定下来了。

### 4.5 核心实现：病历文档树的三个访问者

先定义精简的文档节点。节点只描述数据，不包含任何操作：

```typescript
interface Paragraph { readonly kind: 'paragraph'; readonly text: string }
interface Heading { readonly kind: 'heading'; readonly level: number; readonly text: string }
interface DrugRef { readonly kind: 'drugRef'; readonly drugName: string; readonly dosage: string }
type DocNode = Paragraph | Heading | DrugRef;
```

注意这里用的是**判别联合**（`kind` 字段），而不是类。这是 TypeScript 里更常见的写法，它把双分发的分派交给了 `switch`。下一节会说明它和类版本的关系。

访问者接口为每种节点提供一个方法：

```typescript
interface DocVisitor<R> {
  visitParagraph(node: Paragraph): R;
  visitHeading(node: Heading): R;
  visitDrugRef(node: DrugRef): R;
}

// 📚 知识点：分派函数是双分发的「第一次绑定」
function accept<R>(node: DocNode, visitor: DocVisitor<R>): R {
  switch (node.kind) {
    case 'paragraph': return visitor.visitParagraph(node); // 👈 第二次绑定
    case 'heading':   return visitor.visitHeading(node);
    case 'drugRef':   return visitor.visitDrugRef(node);
  }
}
```

导出 HTML 的访问者：

```typescript
class HtmlExportVisitor implements DocVisitor<string> {
  visitParagraph(node: Paragraph) {
    return `<p>${node.text}</p>`;
  }
  visitHeading(node: Heading) {
    return `<h${node.level}>${node.text}</h${node.level}>`;
  }
  visitDrugRef(node: DrugRef) {
    return `<span class="drug">${node.drugName} ${node.dosage}</span>`;
  }
}
```

统计字数的访问者。它和导出 HTML 的访问者结构一样，但返回的是数字：

```typescript
class WordCountVisitor implements DocVisitor<number> {
  visitParagraph(node: Paragraph) {
    return node.text.length;
  }
  visitHeading(node: Heading) {
    return node.text.length;
  }
  visitDrugRef(node: DrugRef) {
    return node.drugName.length; // 👈 药品引用只计药名，剂量不计入正文
  }
}
```

要注意，这里的 `DocVisitor<R>` 用了泛型。不同访问者的返回值类型不同，泛型让 `accept` 的返回类型保持安全，而不需要强转。

真正的树是递归的。最后的遍历入口把节点交给访问者，并处理子节点。为了让示例简洁，我们假设 `Heading` 和 `Paragraph` 是叶子节点：

```typescript
const doc: DocNode[] = [
  { kind: 'heading', level: 2, text: '主诉' },
  { kind: 'paragraph', text: '咳嗽三天，伴低热' },
  { kind: 'drugRef', drugName: '阿莫西林', dosage: '0.5g tid' },
];

const html = doc.map(n => accept(n, new HtmlExportVisitor())).join('\n');
const words = doc.reduce((sum, n) => sum + accept(n, new WordCountVisitor()), 0);
```

调用方不需要知道每个节点是什么类型，它只需要把访问者交给遍历入口。

### 4.6 真实源码对照：Babel、ESLint 与 PostCSS 怎么做

本节是本篇最值钱的一节，它告诉你访问者模式在你每天用的工具里长什么样。

**Babel：`@babel/traverse` 的 visitor 对象**

Babel 插件导出一个对象，键是节点类型，值是处理函数：

```typescript
import type { PluginObj } from '@babel/core';

export default function removeConsole(): PluginObj {
  return {
    visitor: {
      // 👈 键是节点的 type 字符串，不是 class 名
      CallExpression(path) {
        const callee = path.node.callee;
        if (
          callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          callee.object.name === 'console'
        ) {
          path.remove();
        }
      },
    },
  };
}
```

注意 Babel 的做法：它没有 `accept` 方法，AST 节点只是普通对象，有一个 `type` 字段。分派是通过 `path.node.type` 查表完成的。

**ESLint：规则的 `create(context)`**

ESLint 规则返回的也是一个 visitor 对象，键是 AST 节点类型：

```typescript
// 📚 知识点：create 返回的对象就是 visitor
export const noDrugNameInComment = {
  create(context: Rule.RuleContext) {
    return {
      // 👈 只关心 Literal 类型的节点，其它节点类型不会被调用
      Literal(node: any) {
        if (typeof node.value === 'string' && node.value.includes('阿莫西林')) {
          context.report({ node, message: '请不要在代码里硬编码药品名' });
        }
      },
    };
  },
};
```

**PostCSS 插件**

PostCSS 的插件也是 visitor，键是 CSS 节点类型，比如 `rule`、`decl`、`atrule`。

**统一的结论**

这些工具都用一个**字符串 `type` 字段加查表**替代了 class 版的双分发。协议没变：节点告诉访问者「我是什么」，访问者决定做什么。只是分发的机制从虚函数表换成了 Map 或 `switch`。

这也解释了为什么 Babel 和 ESLint 的 visitor 对象可以随意组合：它们把每个插件的访问者合并成一张大表，遍历时只调用一次查表。

**unist 生态**

Markdown 和 HTML 的 AST（unified、remark、rehype）用的是 `unist-util-visit`。它的接口是 `visit(tree, 'heading', node => {...})`，第二个参数是节点类型的过滤器。这和 `accept` 的思路是一致的，只是把「访问哪些节点」从访问者里提了出来，让调用方直接指定。

### 4.7 四个坑

**坑一：新增节点类型，要改所有访问者。** 这是双分发的固有代价，也是它和「新增操作」正好相反的一面。在 4.3 节的矩阵里可以看到：加一列很便宜，加一行很贵。如果你的节点类型经常变化，访问者可能不是合适的选择。

**坑二：在 `enter` 里修改树，导致遍历不稳定。** Babel 和 ESLint 都允许在访问时修改节点，但修改后的遍历顺序可能和你预期不同。原则是：访问者只读不写，修改放到单独的遍历里做。

**坑三：有状态的访问者复用时没有重置。** 比如字数统计访问者内部累计了一个 `total`，第二次使用时没有清零，结果就是累加了上一次的值。访问者最好是无状态的，或者每次遍历都创建一个新实例。

**坑四：用 `instanceof` 手写分派，失去双分发的类型安全。** 4.3 节的做法 B 就是这个坑。它能工作，但每加一种节点，编译器不会提醒你所有的操作函数都要改。判别联合 + `switch` 的写法在 TypeScript 里可以用 `never` 检查来补上这个缺口：

```typescript
function assertNever(x: never): never {
  throw new Error(`unhandled: ${JSON.stringify(x)}`);
}

// 在 accept 的 switch 末尾加 default
default: return assertNever(node); // 👈 新增节点类型时，编译器会在这里报错
```

### 4.8 易混淆辨析

**访问者 vs 策略**

策略只在**算法**这一个维度上替换，而且通常由外部选择一个算法传进去。访问者是**元素类型 × 操作类型**两个维度，每个操作要为每种元素提供一个实现。

**访问者 vs 组合**

组合模式描述的是**结构本身**，比如树的节点怎么组织。访问者是**叠加在结构上的操作**，它不改变结构，只决定怎么处理结构里的每个节点。

**访问者 vs 迭代器**

迭代器管的是**顺序**，它回答「下一个是谁」。访问者管的是**每种类型该做什么**，它回答「遇到这个节点，我该怎么处理」。两者可以配合：迭代器遍历，访问者处理。

**访问者 vs 一堆 `instanceof` 分支**

结构看起来相似，但访问者把分支收进了 visitor 里，而且每个操作可以独立分发、独立测试。`instanceof` 分支则散落在一个函数里，操作之间互相耦合。

> 💬 **面试官**：不改类的前提下给 AST 加新操作，你会怎么做？为什么要双分发？
>
> ✅ **标准答案**：用访问者。节点只负责描述数据，每种操作写成一个实现 `Visitor` 接口的类。单分发只能沿一个维度扩展，访问者用 `accept` 和 `visitXxx` 两次动态绑定，让操作维度可以独立增长。
>
> 🎁 **加分答案**：代价是加节点类型时所有访问者都要改。用判别联合加 `assertNever` 可以让编译器在漏改时报错。Babel 和 ESLint 用字符串 `type` 加查表实现了同样的协议。

### 4.9 面试追问链

- **怎么在不改类的前提下加操作？体现什么原则？** 用访问者。它体现的是开闭原则：对新增操作开放，对已有结构关闭。
- **双分发用 JS 怎么实现？没有方法重载怎么办？** JS 没有重载，但可以用 `accept` 方法加 `visitXxx` 方法名的命名约定来实现双分发，正如 4.3 节所示。或者用判别联合 + `switch`，效果等价。
- **什么情况下不该用访问者？** 节点类型经常变化、操作相对稳定的时候。这时候把操作写进节点类，或者用判别联合 + 普通函数，反而更简单。

## 五、解释器模式：从「规则写死在代码里」到「规则是一份数据」

### 5.1 场景切入：药品促销定价规则

假设某药品电商的促销规则如下：

- 购物车满 200 元减 20 元
- 会员再打 9 折
- 处方药不参与满减
- 特价药不叠加其它优惠

第一版实现是一堆嵌套的 `if`：

```typescript
// 朴素写法：规则写死在代码里
function finalPrice(cart: CartItem[], isMember: boolean): number {
  let total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const hasRx = cart.some(i => i.isPrescription);
  if (!hasRx && total >= 200) total -= 20;   // 👈 满减规则
  if (isMember) total *= 0.9;                 // 👈 会员规则
  return total;
}
```

这段代码在第一周能跑。第三周，运营要求「满减门槛改成 300」，你发版。第五周，运营要求「会员折扣只对非特价药生效」，你又发版。每次规则变化都要改代码、测试、发版，而运营其实只是在改几个数字和几个条件。

> 🔧 **真实场景**：我们的促销模块在一年里因为规则变化发版了十七次，其中十一次只是修改了数字或一个布尔条件。后来我们把规则抽成 JSON 配置，由通用的执行函数解释，发版次数降到两次，剩下的都是新增规则类型时才需要的。

### 5.2 意图与本质

GoF 对解释器的定义是：

> 给定一个语言，定义它的文法的一种表示，并定义一个解释器，该解释器使用该表示来解释语言中的句子。

一句话本质：**把「规则」从代码提升为「一门可以被数据描述的小语言」，再用一棵 AST 去执行它。**

这句话里有两个关键词：「语言」和「句子」。规则本身是一种语言，每一条具体规则是这种语言的一个句子。解释器做的就是读懂句子、执行句子。

### 5.3 先讲文法，再讲代码

在写解释器之前，你必须先定义一门语言的文法。文法用 EBNF（扩展巴科斯范式）描述。本篇的迷你语言只支持四则运算、括号和标识符，文法如下：

```text
expr   → term (('+' | '-') term)*
term   → factor (('*' | '/') factor)*
factor → NUMBER | IDENT | '(' expr ')'
```

这三行文法包含了解释器的全部骨架。理解它需要三个概念：

- **终结符（Terminal）**：文法里不能再拆分的符号，比如 `NUMBER`、`IDENT`、`+`、`(`。它们是词法分析的产物。
- **非终结符（Non-terminal）**：可以继续展开的规则，比如 `expr`、`term`、`factor`。它们对应语法树的内部节点。
- **递归下降（Recursive Descent）**：每条非终结符规则对应一个函数，函数内部调用其它规则的函数。`expr` 调用 `term`，`term` 调用 `factor`，`factor` 遇到括号时又回到 `expr`。

**这三件事是解释器的全部骨架。** 你后面读任何解释器的源码，都能在里面找到这三件事。

注意文法里的分层：`expr` 处理加减，`term` 处理乘除，`factor` 处理数字和括号。这种分层就是运算符优先级的来源。乘除优先级高，所以在更深的一层处理。

### 5.4 结构与角色

解释器模式的四个角色：

- **Context（上下文）**：保存解释过程中需要的变量，比如 `member`、`price` 等
- **AbstractExpression（抽象表达式）**：定义 `interpret(context)` 接口
- **TerminalExpression（终结符表达式）**：文法里的叶子，比如数字和变量
- **NonTerminalExpression（非终结符表达式）**：文法里的复合规则，比如加法和乘法

这里有一个重要的观察：**解释器树就是一棵组合模式的树**。每个节点都有 `interpret` 方法，复合节点递归调用子节点。第九篇的组合模式在这里被回收了：解释器的 AST 正是组合模式的一个应用。

![解释器模式的 UML 图：抽象表达式定义 interpret 接口，终结符与非终结符表达式分别实现，非终结符持有子表达式](https://www.tutorialspoint.com/design_pattern/images/interpreter_pattern_uml_diagram.jpg)

上图展示的是解释器的标准类图。读者该看的是「非终结符持有子表达式」这条线，它就是组合模式的痕迹。

### 5.5 核心实现：三步走

解释器的实现分三步：`tokenize`（词法分析）、`parse`（语法分析）、`evaluate`（求值）。

**第一步：词法分析，把字符串切成 token**

```typescript
type Token =
  | { type: 'NUMBER'; value: number }
  | { type: 'IDENT'; value: string }
  | { type: 'OP'; value: '+' | '-' | '*' | '/' | '(' | ')' };

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|([a-zA-Z_]\w*)|([+\-*/()]))/y; // 👈 y 标志：从上次位置连续匹配
  let m: RegExpExecArray | null;
  while (re.lastIndex < src.length && (m = re.exec(src))) {
    if (m[1]) tokens.push({ type: 'NUMBER', value: Number(m[1]) });
    else if (m[2]) tokens.push({ type: 'IDENT', value: m[2] });
    else tokens.push({ type: 'OP', value: m[3] as Token['value'] & string });
  }
  return tokens;
}
```

**第二步：语法分析，递归下降生成 AST**

每条文法规则对应一个函数。这里的关键是 `expr` 和 `term` 的循环写法，它天然处理了左结合：

```typescript
type Expr =
  | { kind: 'num'; value: number }
  | { kind: 'var'; name: string }
  | { kind: 'bin'; op: '+' | '-' | '*' | '/'; left: Expr; right: Expr };

class Parser {
  private pos = 0;
  constructor(private tokens: Token[]) {}

  parse(): Expr {
    return this.expr();
  }

  private expr(): Expr {
    let left = this.term();
    while (this.peekOp('+', '-')) {
      const op = this.next().value as '+' | '-';
      left = { kind: 'bin', op, left, right: this.term() }; // 👈 循环构造，天然左结合
    }
    return left;
  }

  private term(): Expr {
    let left = this.factor();
    while (this.peekOp('*', '/')) {
      const op = this.next().value as '*' | '/';
      left = { kind: 'bin', op, left, right: this.factor() };
    }
    return left;
  }

  private factor(): Expr {
    const t = this.next();
    if (t.type === 'NUMBER') return { kind: 'num', value: t.value };
    if (t.type === 'IDENT') return { kind: 'var', name: t.value };
    if (t.type === 'OP' && t.value === '(') {
      const inner = this.expr();
      this.next(); // 消费 ')'
      return inner;
    }
    throw new Error(`unexpected token: ${JSON.stringify(t)}`);
  }

  private peekOp(...ops: string[]) {
    const t = this.tokens[this.pos];
    return t?.type === 'OP' && ops.includes(t.value);
  }

  private next(): Token {
    return this.tokens[this.pos++];
  }
}
```

这里 `expr` 和 `term` 用的是 `while` 循环，而不是递归。原因是：如果写成 `expr → expr ('+' term)`，递归下降会立刻死循环，这就是「左递归」的问题，我们在本节的坑里还会讲到。

**第三步：求值，每种表达式实现 `interpret`**

```typescript
interface Context {
  vars: Record<string, number>;
}

function evaluate(e: Expr, ctx: Context): number {
  switch (e.kind) {
    case 'num': return e.value;
    case 'var': return ctx.vars[e.name] ?? 0; // 👈 未定义变量给默认值，实际业务要报错
    case 'bin': {
      const l = evaluate(e.left, ctx);
      const r = evaluate(e.right, ctx);
      if (e.op === '+') return l + r;
      if (e.op === '-') return l - r;
      if (e.op === '*') return l * r;
      return l / r;
    }
  }
}
```

调用方把三步串起来，就能跑通真实的促销规则：

```typescript
const ast = new Parser(tokenize('200 - 20 * (member ? 0.9 : 1)')).parse();
```

注意这里的示例省略了三目运算。真实规则需要条件表达式，那就要在文法里加上 `cond → expr '?' expr ':' expr`，并在 `evaluate` 里增加对应的分支。这也是解释器的扩展方式：**文法加一条，解释器加一个 `case`**。

### 5.6 工业界怎么做：绝大多数团队不手写解释器

看到这里，你可能觉得手写解释器很麻烦。事实确实如此，绝大多数团队不会手写。工业界有四条路径，各自适用不同的规模。

**路径一：规则写成 JSON，解释器只是一个普通函数**

这是 90% 的业务规则场景的选择。规则是数据，执行器是一个通用函数：

```typescript
interface PromoRule {
  type: 'threshold' | 'member' | 'exclude';
  threshold?: number;
  discount?: number;
}

function applyRules(cart: CartItem[], isMember: boolean, rules: PromoRule[]): number {
  let total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  for (const r of rules) {
    if (r.type === 'threshold' && total >= (r.threshold ?? 0)) total -= r.discount ?? 0;
    if (r.type === 'member' && isMember) total *= r.discount ?? 1; // 👈 规则是数据，解释器是循环
  }
  return total;
}
```

运营改门槛，只改 JSON 里的 `threshold`，代码一行不动。这就是「把规则提升为数据」的最小形态。

**路径二：表达式引擎**

当规则需要更灵活的表达式时，可以使用现成的表达式解析库：`jsep` 负责解析，你自己写求值；或者用 `expr-eval`、`mathjs` 这类库直接求值。

**路径三：JSONLogic 这类现成 DSL**

JSONLogic 用 JSON 描述逻辑表达式，例如 `{ "and": [ { ">=": [ {"var": "total"}, 200] }, { "!": {"var": "hasRx"} } ] }`。它把解释器做成了标准协议，前后端可以共用同一份规则。

**路径四：成熟的规则引擎**

当规则数量大、需要优先级、冲突处理和审计时，就要引入规则引擎。它们提供可视化配置、版本管理和执行日志，代价是学习成本和运行开销。

下面是四条路径的选型表：

| 路径 | 适用规模 | 规则由谁写 | 主要代价 |
|------|---------|-----------|---------|
| JSON + 通用函数 | 十条以内的规则 | 开发 | 复杂条件要自己扩展 |
| 表达式引擎 | 需要自定义公式 | 开发 | 要处理安全和性能 |
| JSONLogic 类 DSL | 前后端共享规则 | 开发或运营 | 表达能力有上限 |
| 成熟规则引擎 | 上百条、需要审计 | 运营 | 学习成本与运行开销 |

> 🔧 **真实场景**：我们的促销模块最终选择了第一条路径，规则是 JSON，执行函数大约 60 行。那次重构之后，运营改促销规则的平均等待从两天降到半小时，因为不再需要排期发版。

### 5.7 五个坑

**坑一：左递归导致死循环。** 如果文法写成 `expr → expr '+' term`，递归下降的 `expr` 会在第一行就调用自己，栈溢出。解法是消除左递归，把它改写成循环（如 5.5 节所示），或者使用优先级爬升（Pratt 解析）。

**坑二：运算符优先级与结合性。** 优先级由文法的分层决定，结合性由循环还是递归决定。`a - b - c` 必须是 `(a - b) - c`，如果写成递归，就会变成 `a - (b - c)`，结果错误。

**坑三：绝不用 `eval` 或 `new Function` 执行用户输入。** 这是最严重的坑。用户写的规则如果直接交给 `eval`，就等于让用户执行任意代码，这是表达式注入。哪怕你觉得输入是可信的，也不要这样做。解释器的价值之一就是提供安全的执行环境。

**坑四：金额必须用整数分，而不是浮点数。** `0.1 + 0.2 !== 0.3` 是 JavaScript 的基本事实。促销计算里，金额应该用整数（分）存储和计算，最后再转换为元显示。否则你会遇到「少了一分钱」的对账问题。

**坑五：短路求值与副作用。** 如果你的规则语言支持函数调用，那么 `a && f()` 中 `f` 是否执行取决于 `a`。如果 `f` 有副作用，就要确认短路行为符合预期。最稳妥的做法是规则语言中不允许副作用。

### 5.8 易混淆辨析

**解释器 vs 组合模式**

解释器的树形求值用到了组合模式，但两者关注点不同。组合只关心「树怎么组织」，解释器强调的是「**有一门语言**」，树是这门语言的句子结构。

**解释器 vs 策略模式**

策略是从一组算法中选一个执行。解释器是执行一棵语法树。前者是「选」，后者是「读懂并执行」。

**解释（interpret）vs 编译（compile）**

解释器边读边执行，每个节点直接计算结果。编译器先把 AST 转换成字节码或机器码，再执行。解释器简单，编译器快。大多数业务规则的执行频率不高，解释器完全够用。

> 💬 **面试官**：促销规则经常改，你会怎么设计，才能不每次都发版？
>
> ✅ **标准答案**：把规则做成数据，执行器做成通用函数。规则变化只体现在数据层，运营直接修改，代码只在新增规则类型时才改。这就是解释器模式的最小形态。
>
> 🎁 **加分答案**：不能用 `eval` 或 `new Function` 执行规则，否则是表达式注入。金额用整数分计算，避免浮点误差。规则复杂到需要优先级和审计时，再考虑引入成熟的规则引擎。

### 5.9 面试追问链

- **项目里见过解释器吗？** 有。规则引擎、模板引擎（如 Handlebars 的表达式）、CSS 的 `calc()`、PostCSS 的插件语法，都是解释器的应用。关键是能说出它们的文法和执行方式。
- **规则引擎怎么设计，才不用发版？** 把规则做成数据，执行器做成通用函数。规则的变化只体现在数据里，执行器只在新增规则类型时才需要改。
- **为什么业务规则更适合「数据 + 通用解释器」，而不是「一个类一个规则」？** 一个类一个规则会导致类数量随规则增长，每次规则变化都要发版。数据加通用解释器则把变化收敛到数据层，运营可以直接修改，代码保持稳定。

## 六、四个模式横向对比：一张选型表与一张辨析矩阵

### 6.1 四个模式各自被谁吸收了

回到开头的判断：这四个模式低频，是因为它们各自被更上层的东西吸收了。

- **中介者**被框架的状态管理（Redux、Zustand）和事件总线吸收。你不需要自己写中介者，但理解它能帮你判断什么时候该用哪个。
- **备忘录**被不可变数据（Immer）和时间旅行调试工具吸收。你很少手写快照类，但要理解它的内存代价。
- **访问者**被 Babel、ESLint、PostCSS 的 visitor 协议吸收。你写插件时用的是它，但不需要自己定义 `accept`。
- **解释器**被表达式引擎和规则引擎吸收。你很少手写解释器，但要理解规则为什么应该是数据。

### 6.2 横向选型表

| 模式 | 问题形状 | 识别信号 | 典型前端对应物 |
|------|---------|---------|---------------|
| 中介者 | 网状耦合 | 改 A 要顺带改 B、C、D | Redux、EventBus、表单联动控制器 |
| 备忘录 | 状态回滚 | 撤销，且不能暴露内部字段 | Immer patches、devtools 时间旅行 |
| 访问者 | 操作维度增长 | 同一棵树要做多种操作 | Babel、ESLint、PostCSS 插件 |
| 解释器 | 规则要能被业务修改 | 运营每周改规则，每次都要发版 | 表达式引擎、JSONLogic、规则引擎 |

### 6.3 跨篇辨析矩阵

本系列前面的篇目里，有几组容易混淆的模式。这里把它们收成一张表，方便你在面试前快速回顾。

| 对比 | 关键区别 | 参见篇目 |
|------|---------|---------|
| 中介者 vs 外观 | 双向协调 vs 单向简化 | 第 06 篇（结构型） |
| 中介者 vs 观察者/发布订阅 | 认识同事且有业务编排 vs 只广播不认识订阅者 | 第 11 篇（观察者） |
| 备忘录 vs 命令 undo | 存快照 vs 存逆操作，常配合使用 | 第 14 篇（命令模式） |
| 备忘录 vs 原型克隆 | 回滚旧对象 vs 生产新对象 | 第 05 篇（创建型） |
| 访问者 vs 策略 | 元素 × 操作两维 vs 单一算法维度 | 第 12 篇（策略） |
| 访问者 vs 组合 | 叠加在结构上的操作 vs 结构本身 | 第 09 篇（组合） |
| 访问者 vs 迭代器 | 每种类型该做什么 vs 下一个是谁 | 第 16 篇（迭代器） |
| 解释器 vs 组合 | 有一门语言 vs 树的组织方式 | 第 09 篇（组合） |
| 解释器 vs 策略 | 执行语法树 vs 选择一个算法 | 第 12 篇（策略） |

这张矩阵的价值在于：它把散落在十几篇里的边界问题收在一处。如果你在面试中被问到两个模式的区别，这张表能帮你快速定位它们的分界线。

## 💡 一张图总结（面试速记表）

| 模式 | 意图内核 | 最该记住的一句话 | 考察频率 |
|------|---------|----------------|---------|
| 中介者 | 把 N×N 的网状调用收成一个中心 | 同事只认识中心，不认识彼此 | 中高（常以表单联动、状态管理形式出现） |
| 备忘录 | 保存并恢复状态，不破坏封装 | 管理者存快照，但不能读快照 | 中（常以 undo 形式出现） |
| 访问者 | 结构不变，操作可独立增长 | 双分发买到「加操作便宜」，付出「加节点昂贵」 | 中高（AST 与插件开发高频） |
| 解释器 | 规则是一门小语言，用 AST 执行 | 规则应该是数据，绝不 eval 用户输入 | 中（常以规则引擎形式出现） |

## 📝 留个问题

翻出你项目里一个「三个以上对象互相通知」的模块，画成网状图，数数边数。

再想一想：如果把所有通知都收到一个中介者或事件总线里，边数能压到几条？压下来之后，哪些边是真正必要的，哪些只是历史遗留的耦合？

把你的答案写在评论区，我们一起看看。

## 参考资料

- refactoring.guru 的设计模式页面（中介者、备忘录、访问者、解释器）：https://refactoring.guru/design-patterns
- GoF 原著《设计模式：可复用面向对象软件的基础》
- Babel 插件手册与 `@babel/traverse` 文档：https://babeljs.io/docs/babel-traverse
- ESLint 自定义规则文档：https://eslint.org/docs/latest/extend/custom-rules
- Immer patches 文档：https://immerjs.github.io/immer/patches
- jsep 表达式解析库：https://github.com/EricSmekens/jsep
- JSONLogic 规范：https://jsonlogic.com

> 🔖 这是「前端设计模式」系列第 17 篇（收官）。上一篇《迭代器模式：Iterator 协议、Generator 与惰性遍历》。至此 GoF 23 种模式全部覆盖，从 SOLID 原则出发，到创建型、结构型、行为型，全部收束在这一系列里。感谢读到这里，欢迎把你在项目里遇到的设计模式案例留在评论区。
