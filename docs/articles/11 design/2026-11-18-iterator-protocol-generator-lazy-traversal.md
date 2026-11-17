# 迭代器模式：Iterator 协议、Generator 与惰性遍历（面试收藏级）

> **副标题**：JavaScript 的 `for...of`、展开运算符、解构赋值背后都是同一个迭代器协议

> 面试官递给你一个对象：「这里有一份药品清单，请让它能被 `for...of` 遍历，再让它能被 `[...list]` 展开。」你想了想，写下 `for (const x of list)`，运行报错 `list is not iterable`。面试官笑了笑：「数组可以，你的对象为什么不行？你能把它改成可以吗？如果清单是从接口分页拉取的，数据还没到齐，你又怎么办？」这一连串追问，考的都是同一件事：你是否理解**迭代器协议**，以及它为什么是一个设计模式，而不只是一个语法。这篇文章要把它讲透。

---

## 🎯 这篇文章解决什么问题

面试官问「迭代器模式」，很多人会答「用来顺序访问集合元素，不暴露内部结构」。这句话没错，但它只是 GoF 书里的定义。真正要回答的问题是另外三个：

- **协议是什么**：JavaScript 把迭代器模式写进了语言规范，规定了两个接口（可迭代协议与迭代器协议），`for...of`、展开运算符、解构赋值、`Array.from`、`new Map(arr)` 全都只认这两个接口。
- **Generator 为什么重要**：`function*` 不是一个为了偷懒而生的语法糖。它能暂停、能恢复、能接收外部传入的值，因此可以把「惰性求值」直接写进遍历过程里，无限序列、分页拉取、异步流都建立在它之上。
- **惰性为什么是性能武器**：数组方法链每一步都会生成一个完整的新数组，迭代器则是取一个算一个。当数据量大、数据来自网络、或者干脆是无限的时候，这两种走法的差距是数量级的。

全篇只有一条主线：**`for...of` 不是语法糖，它是 GoF 迭代器模式被写进语言规范之后的产物。** 读懂这句话，后面的 Generator、异步迭代和 Iterator Helpers 都只是同一套协议的不同用法。

读完之后你手上会有三样东西：一份能通过面试追问的协议清单、一个能上生产的自定义可迭代对象实现、以及一张「什么时候写迭代器、什么时候用 Generator、什么时候数组就够」的选型表。

---

## 一、场景切入：一份药品列表的三种走法

### 同一份数据，三种遍历需求

假设你负责医院药房的一个后台页面，有一份药品列表 `DrugList`，它要被以三种方式使用：

- 运营同学要**按拼音首字母**逐条检查药品名称；
- 采购同学要**按单价从低到高**看一遍，找出可替代的品种；
- 药事管理同学要**按科室分组**，把每个科室的药品依次展开看。

最直接的写法，是把三种遍历方法都写进 `DrugList` 这个类里：

```typescript
class DrugList {
  private drugs: { name: string; price: number; dept: string }[] = [];

  // 第一种走法：按拼音首字母
  eachByPinyin(callback: (drug: { name: string }) => void) {
    // 排序后逐个回调……
  }

  // 第二种走法：按单价
  eachByPrice(callback: (drug: { price: number }) => void) {
    // 排序后逐个回调……
  }

  // 第三种走法：按科室分组
  eachByDept(callback: (dept: string, drugs: unknown[]) => void) {
    // 分组后逐组回调……
  }
}
```

这段代码的问题不在于能不能跑，而在于**结构稳定与遍历方式多变，这两件事被绑死在同一个类上**。明天运营又要按「是否医保」遍历，你就要再往 `DrugList` 里加一个方法；后天集合从数组换成了 Map，三个方法全部要改。集合越改越胖，而它本来只应该负责「存」。

### 分页数据的第二个痛点

更麻烦的是数据来源。药品列表往往不是一次性全部拿到的，而是接口分页返回：每页 20 条，有一个 `hasMore` 标记。如果调用方要把全部数据遍历一遍，它就被迫同时管理三个状态：

- `pageIndex`：当前在第几页；
- `hasMore`：后面还有没有；
- `loading`：请求是否正在进行中。

这三个状态和业务逻辑毫无关系，却要散落在每一个页面组件里。调用方只想说一句「把所有药品依次给我」，实际却要写一个带状态机的循环。

### 迭代器给出的三重收益

迭代器模式处理的正是这两个痛点。它把「遍历的游标」从集合里拿出来，变成一个独立对象，带来三重收益：

- **多游标并存**：同一份数据可以同时有三个迭代器，分别走拼音、单价、科室三条路线，互不干扰；
- **集合不关心遍历方式**：`DrugList` 只负责存数据，遍历逻辑全部移到迭代器里；
- **惰性求值**：迭代器可以取一个算一个，分页数据可以边拉取边使用，甚至可以遍历一个永远不会结束的序列。

第三条收益是本篇后半段的主线。前两条在经典的 GoF 结构里就能讲清楚，第三条则需要借助 JavaScript 的 Generator 才能发挥到极致。

---

## 二、意图与本质：把「游标」从集合里搬出来

### GoF 原话逐句拆解

《设计模式》一书对迭代器模式的意图描述是：

> 提供一种方法顺序访问一个聚合对象中各个元素，而又不暴露该对象的内部表示。

这句话可以拆成三个关键词：

- **聚合对象**：持有一组元素的容器，比如数组、链表、树、Map；
- **顺序访问**：一次访问一个元素，有先后；
- **不暴露内部表示**：调用方不需要知道容器是数组还是链表，也不需要知道元素在哪里存放。

把三者合起来，就是迭代器模式的全部承诺：**调用方只需要一个能「取下一个」的东西，不需要知道容器长什么样。**

### 一句话本质

迭代器模式的本质可以用一句话概括：**游标从集合的一个字段，升格成一个独立对象。**

在朴素写法里，「当前遍历到第几个」是集合内部的一个 `index` 字段，或者是调用方自己维护的一个循环变量。迭代器模式把它抽出来，封装成一个对象，这个对象持有游标，知道如何前进，知道什么时候结束。集合本身则退回到「只负责存」的角色。

### 一个必须先回答的问题

学到这里，很多人会问：**既然 `for (let i = 0; i < arr.length; i++)` 也能遍历数组，为什么还需要迭代器？**

这是本章最重要的认知转折点。普通的索引循环确实能遍历数组，但它有三个做不到的事：

- **多游标**：索引循环的 `i` 是一个局部变量，两个循环各自有自己的 `i`，看起来是多游标，但它们依赖的是「数组可以按下标访问」这个前提。一旦容器是链表、树或者分页接口，下标就不存在了。
- **不知道内部结构**：索引循环要求调用方知道容器支持下标访问，也就是暴露了内部表示。迭代器只要求容器能「给出下一个」，不关心怎么给。
- **可以中断、可以惰性、可以异步**：索引循环是同步的、一次性的，循环体无法在中途「暂停，等数据到了再继续」。迭代器可以做到，这是 Generator 和异步迭代的基础。

简单说，索引循环解决的是「数组怎么遍历」，迭代器解决的是「任何东西怎么按统一的方式遍历」。

### 识别信号与不该用的场景

什么时候应该考虑迭代器？有三条信号：

- 同一份数据存在两种以上的遍历方式；
- 数据的底层结构可能会变（数组换链表、一次性数据换分页接口）；
- 遍历过程需要惰性、可中断，或者数据是边到边处理的。

反过来，下面这些场景不必为了模式而引入迭代器：

- 数据本来就是数组，且只有一种遍历方式，`for...of` 或数组方法就够了；
- 只是遍历一次、用完即弃的小逻辑，一层 `map` 比一个迭代器类更清晰；
- 为了「显得设计感强」而包装一层，结果调用方还要多写一行 `next()`。

---

## 三、结构与角色：笔记的朴素版与 GoF 标准版

### 笔记中的类图

笔记中的类图如下，它描述的是 GoF 标准结构：一个迭代器接口，一个具体迭代器，一个聚合接口，一个具体聚合。

![笔记中的迭代器模式类图，展示 Iterator 与 Container 两个类之间的关系](https://cdn.nlark.com/yuque/0/2021/png/738210/1639046514394-e50daf56-43eb-4224-be04-492644312053.png)

这张图的 OCR 内容是 `Iterator` 与 `Container` 两个类：`Iterator` 持有 `list`、`index`，提供 `next()` 与 `hasNext()`；`Container` 持有 `list`，提供 `getIterator()`。它就是下面代码的结构图。

### 笔记代码：朴素版的完整实现

笔记中的代码完整保留如下，它是理解模式结构最直接的起点：

```typescript
class Iterator {
  private list: Array<any>;
  private index: number;
  constructor(public container: Container) {
    this.list = container.list;
    this.index = 0;
  }
  next() {
    if (this.hasNext()) {
      return this.list[this.index++];
    }
    return null;
  }
  hasNext() {
    if (this.index >= this.list.length) {
      return false;
    }
    return true;
  }
}

class Container {
  constructor(public list: Array<any>) {}
  getIterator() {
    return new Iterator(this);
  }
}

// 测试代码
let container = new Container([1, 2, 3, 4, 5]);
let iterator = container.getIterator();
while (iterator.hasNext()) {
  console.log(iterator.next());
}
```

这段代码的结构是正确的：`Container` 负责产出迭代器，`Iterator` 持有游标，调用方通过 `hasNext()` 与 `next()` 配合完成遍历。它的价值在于把游标从容器里拿走了。

### 这里有问题

这段代码有两处与 JavaScript 迭代器协议不符，需要单独指出：

- **类名与 TS 全局类型冲突**：`class Iterator` 与 TypeScript 标准库中的全局 `Iterator` 接口同名。在项目里直接声明，会遮蔽标准库类型，之后任何使用 `Iterator<T>` 的地方都会指向你的类，类型推断会悄悄出错。
- **`next()` 返回 `null` 不符合协议**：JavaScript 的迭代器协议要求 `next()` 返回一个 `{ value, done }` 对象。这里用 `null` 表示结束，调用方既无法区分「元素本身就是 null」和「已经结束」，也无法被 `for...of` 识别。

下面是修正版：类名改为 `ListIterator`，`next()` 返回协议要求的结构。修正版与原版的游标逻辑完全一致，只是把结束信号从 `null` 改成了 `done: true`：

```typescript
// 修正版：遵循 JS 迭代器协议，返回 { value, done }
class ListIterator<T> {
  private index = 0;
  constructor(private readonly list: readonly T[]) {}

  next(): IteratorResult<T> {
    if (this.index < this.list.length) {
      return { value: this.list[this.index++], done: false };
    }
    return { value: undefined, done: true };
  }
}
```

### createIterator：迭代器不需要 class

笔记中的第二个例子用闭包实现迭代器，完整保留如下：

```typescript
function createIterator(array: any[]) {
  let index = 0;
  return {
    next() {
      return index < array.length ? {value: array[index++], done: false} : {value: undefined, done: true}
    }
  }
}
const array: any[] = [1, 2, 3];
const it: any = createIterator(array);
console.log(it.next()); // { value: 1, done: false }
console.log(it.next()); // { value: 2, done: false }
console.log(it.next()); // { value: 3, done: false }
console.log(it.next()); // { value: undefined, done: true }
```

这段代码的意义是**证明迭代器不一定需要 class**。`index` 被闭包捕获，成为迭代器的私有游标；返回的对象只暴露 `next()`。它直接给出了协议要求的 `{ value, done }` 结构，所以它其实已经是一个合格的迭代器。

> 📚 知识点：闭包版与 class 版在行为上完全等价，区别只是「游标的可见性」。class 版的 `index` 是 `private` 字段，TS 层面不可见；闭包版的 `index` 则完全不可访问。两者都满足迭代器模式的核心要求，选哪个取决于你是否需要在类型上扩展方法。

### GoF 标准版的两个硬约束

无论用 class 还是闭包，迭代器模式的正确性都依赖两个约束：

- **容器不保存游标状态**。如果容器自己记了一个 `index`，那么两个迭代器就会互相干扰，多游标就成了空话。反例：`class Bad { index = 0; next() { return this.list[this.index++]; } }`，两个调用方同时遍历它，结果会互相抢位置。
- **迭代器不持有业务数据**。迭代器只应该知道「游标在哪、怎么前进、什么时候结束」，不应该决定元素如何被过滤或转换。过滤逻辑应该作为独立的迭代器（或者 Generator）包装在外层。反例：一个迭代器在 `next()` 里直接调用 `fetchFromServer()`，它就同时承担了「遍历」和「取数」两种职责。

这两条约束是后面讲 Generator 和分页迭代器的基础。

---

## 四、JavaScript 迭代器协议：语言层面的模式标准化

本章是全文的核心。前面三章讲的是 GoF 的通用结构，这一章讲的是 JavaScript 如何把它写进语言规范，变成所有内置类型与语法的统一接口。

### 两个协议，各管一件事

JavaScript 的迭代机制由两个协议组成，理解它们的分工是理解 `for...of` 的前提。

**可迭代协议（Iterable Protocol）**：一个对象只要实现了 `[Symbol.iterator]` 方法，它就是可迭代的。这个方法被调用时，必须返回一个迭代器。

**迭代器协议（Iterator Protocol）**：一个对象只要有 `next()` 方法，并且 `next()` 返回 `{ value, done }` 结构，它就是迭代器。`done` 为 `false` 表示还有元素，`value` 是当前元素；`done` 为 `true` 表示结束，此时 `value` 通常是 `undefined`。

两个协议的关系可以这样理解：**可迭代对象负责「我能提供一个迭代器」，迭代器负责「我一个一个地给出元素」。** 前者是工厂，后者是游标。

迭代器还可以选择实现两个可选方法：

- `return()`：在遍历被提前结束时调用（比如 `break`、抛出异常），用来清理资源；
- `throw()`：允许外部向迭代器注入一个异常，由迭代器内部决定如何处理。

这两个可选方法在 Generator 的深水区会详细讲。

### for...of 到底做了什么

`for (const x of obj)` 这一行代码，背后的执行顺序如下：

```text
1. 取 obj[Symbol.iterator]，若不存在则抛出 TypeError
2. 调用它，得到迭代器 it
3. 循环：调用 it.next()
     - 若 done 为 true，结束循环
     - 否则把 value 赋给 x，执行循环体
4. 若循环因 break / return / 异常而提前结束，且 it.return 存在，则调用 it.return()
```

第 4 步是一个非常重要的细节：**提前结束时会调用 `return()`**。这一条是后文讲 `finally` 清理与取消的伏笔。很多人以为 `for...of` 只是「取值的循环」，其实它还负责在退出时通知迭代器做清理。

### 哪些内置类型实现了协议

ES6 之后，下列内置类型都实现了 `[Symbol.iterator]`：

- `Array`：遍历元素；
- `Map`：遍历时得到的是 `[key, value]` 二元组，而不是只有 key；
- `Set`：遍历元素；
- `String`：按码点遍历，因此 `[...'😀']` 得到一个元素而不是两个；
- `TypedArray`（`Uint8Array` 等）：遍历元素；
- `arguments`：函数的参数对象；
- `NodeList`：DOM 查询的结果，浏览器实现，遍历的是节点。

> 🔧 真实场景：在药品后台里，你经常要遍历 `Map<科室ID, 药品列表>`。`for (const [deptId, drugs] of map)` 直接解构出两个值，这就是 `Map` 迭代器返回二元组带来的便利。如果误以为 `Map` 的迭代器只返回 key，就会在这里写出错误的解构。

### 一个高频陷阱：普通对象为什么不能 for...of

这是面试里最常见的追问。普通对象字面量 `{ a: 1, b: 2 }` 没有 `[Symbol.iterator]` 方法，所以 `for...of` 会直接报错：

```typescript
for (const x of { a: 1, b: 2 }) {
  // TypeError: {(intermediate value)} is not iterable
}
```

原因很简单：JavaScript 规定，对象的遍历顺序与「如何遍历」是由对象自己决定的，语言没有给普通对象预设一种「顺序」。键值对没有天然的先后，所以它不被视为一个「有序集合」。如果你希望它可迭代，就必须自己实现 `[Symbol.iterator]`，明确告诉语言「我的顺序是什么」。

下面是一个能上生产的自定义可迭代对象。它按药品编码排序后遍历，同时正确处理空集合，并实现了 `return()` 用于清理：

```typescript
// 可迭代的药品目录：按编码升序遍历，遍历中断时可清理
class DrugCatalog implements Iterable<{ code: string; name: string }> {
  private readonly items: { code: string; name: string }[];

  constructor(items: { code: string; name: string }[]) {
    // 📚 知识点：构造时复制一份并排序，避免外部修改影响遍历顺序
    this.items = [...items].sort((a, b) => a.code.localeCompare(b.code));
  }

  [Symbol.iterator](): Iterator<{ code: string; name: string }> {
    // 📚 知识点：每次调用 [Symbol.iterator] 都返回新的游标，支持多次、并行遍历
    let index = 0;
    const items = this.items;
    return {
      next(): IteratorResult<{ code: string; name: string }> {
        if (index < items.length) {
          return { value: items[index++], done: false };
        }
        return { value: undefined, done: true };
      },
      return(value?: unknown): IteratorResult<{ code: string; name: string }> {
        // 📚 知识点：break 时会调用 return()，这里可以释放资源（本例无资源，留空即可）
        index = items.length;
        return { value: undefined, done: true };
      },
    };
  }
}

const catalog = new DrugCatalog([
  { code: 'D003', name: '阿莫西林' },
  { code: 'D001', name: '布洛芬' },
]);
console.log([...catalog]); // 按编码排序：D001 布洛芬，D003 阿莫西林
```

这段代码有四个值得注意的点：

- **每次调用 `[Symbol.iterator]` 都返回新游标**。这意味着同一个 `catalog` 可以被两个 `for...of` 同时遍历，互不干扰。这正是「容器不保存游标状态」的约束在代码中的体现。
- **空集合天然正确**：`items.length === 0` 时，第一次 `next()` 就返回 `done: true`，循环体一次都不执行。
- **`return()` 的存在让中断有了语义**：当调用方 `break` 时，`return()` 被调用，迭代器把游标推到末尾。在本例中它没有实际资源要释放，但在打开文件、持有数据库连接的场景里，这里就是清理的入口。
- **构造时复制数组**：`[...items]` 防止外部在遍历过程中修改原数组，导致遍历结果不可预测。

### 笔记中的 Array.prototype[Symbol.iterator] 改写版

笔记中的第三个例子，演示了如何为 `Array.prototype` 定义 `[Symbol.iterator]`，完整保留如下：

```javascript
(Array.prototype as any)[Symbol.iterator] = function() {
  let index = 0;
  return {
    next:() => {
      return index < this.length ?
        {value: this[index++], done: false} :
        {value: undefined, done: true}
    }
  }
}

const arr = [1, 2, 3];
const it = arr[Symbol.iterator]();
console.log(it.next());
console.log(it.next());
console.log(it.next());
console.log(it.next());
```

这段代码的写法在教学上有价值：它展示了 `Symbol.iterator` 作为一个普通属性，可以被替换、被定义，而数组的 `[Symbol.iterator]` 正是通过这个属性接入协议的。

> ⚠️ 这里有问题：这段代码是教学演示，**绝不能上生产**。它做了两件危险的事：
>
> - **污染内置原型**：`Array.prototype` 是全局共享的。替换 `[Symbol.iterator]` 会影响整个运行时里所有数组的遍历行为，包括第三方库的代码，它们无法预期你的改写。
> - **破坏展开、解构与 `Array.from`**：这三者都依赖 `[Symbol.iterator]`。你改写后，它们的行为取决于你的实现是否与原生完全一致。只要有一点不一致（比如忘了处理 `done`），整个应用的数组展开就会出错。
>
> 下面给出非侵入版对照：不改原型，只为特定对象定义迭代行为。这是所有生产代码都应该采用的做法：
>
> ```typescript
> // 非侵入版：只给某个对象定义迭代行为，不污染 Array.prototype
> const drugNames: string[] = ['阿莫西林', '布洛芬', '头孢克肟'];
> const reversedNames = {
>   *[Symbol.iterator]() {
>     // 📚 知识点：用 Generator 实现，代码最短，且语义清晰
>     for (let i = drugNames.length - 1; i >= 0; i--) {
>       yield drugNames[i];
>     }
>   },
> };
> console.log([...reversedNames]); // ['头孢克肟', '布洛芬', '阿莫西林']
> ```

### 面试视角：协议是什么，为什么对象不行

> 💬 **面试官**：迭代器协议是什么？
>
> ✅ **标准答案**：JavaScript 的迭代机制由可迭代协议与迭代器协议组成。可迭代协议要求对象实现 `[Symbol.iterator]()`，返回一个迭代器；迭代器协议要求对象实现 `next()`，返回 `{ value, done }`。`for...of`、展开运算符、解构赋值、`Array.from`、`new Map(arr)` 等语法都只通过这两个接口访问数据。
>
> 🎁 **加分答案**：`for...of` 在循环提前结束时还会调用迭代器的可选方法 `return()`，这让迭代器有机会释放资源。这是很多人不知道的细节，也是后面 Generator 的 `finally` 清理的基础。
>
> 💬 **面试官**：普通对象为什么不能 `for...of`？
>
> ✅ **标准答案**：普通对象没有实现 `[Symbol.iterator]`，语言不知道它的遍历顺序。如果需要可迭代，就要显式实现这个方法。
>
> 🎁 **加分答案**：`for...in` 能遍历普通对象，但它遍历的是原型链上所有可枚举的键，且不保证顺序（在某些引擎下，数字键会排在前面）。`for...of` 与 `for...in` 是两件不同的事，这一点会在第七章展开。

---

## 五、Generator：迭代器的语法糖，也是惰性求值的引擎

第四章手写迭代器时，你已经感受到了繁琐：要维护游标、要返回协议要求的结构、要处理结束状态。`function*`（Generator）就是为了消除这些样板代码而生的。但它的价值远不止于此。

### 三种状态与 next() 的推演

Generator 函数被调用时，不会立即执行函数体，而是返回一个 Generator 对象。这个对象在任意时刻处于三种状态之一：

- `suspendedStart`：刚创建，还没有执行过任何代码；
- `suspendedYield`：执行到某个 `yield`，暂停中，等待下一次 `next()`；
- `completed`：函数体已经执行完毕（遇到 `return` 或者跑到末尾），之后的 `next()` 都返回 `{ value: undefined, done: true }`。

下面用一个小例子推演每次 `next()` 的返回值：

```typescript
function* twoSteps() {
  yield 'A';
  yield 'B';
  return 'C';
}

const g = twoSteps();    // 状态：suspendedStart，函数体一行都没执行
console.log(g.next());   // { value: 'A', done: false }  执行到第一个 yield，状态变为 suspendedYield
console.log(g.next());   // { value: 'B', done: false }  从第一个 yield 恢复，执行到第二个 yield
console.log(g.next());   // { value: 'C', done: true }   执行到 return，状态变为 completed
console.log(g.next());   // { value: undefined, done: true }  已完成，之后恒为此值
```

注意第三次的返回值：`return 'C'` 中的 `'C'` 出现在 `{ value: 'C', done: true }` 里，但 `for...of` 会忽略 `done: true` 时的 `value`。这是一个容易混淆的点：**`return` 的值只能通过手动调用 `next()` 拿到，`for...of` 与展开运算符都看不到它。**

### 为什么 Generator 天然是迭代器

Generator 对象同时实现了两个协议。它既有 `next()` 方法，又有 `[Symbol.iterator]`，并且后者返回的就是它自己：

```typescript
// 📚 知识点：Generator 对象的 [Symbol.iterator] 返回 this，所以它既是可迭代的，也是迭代器
function* gen() { yield 1; }
const g = gen();
console.log(g[Symbol.iterator]() === g); // true
```

这个「自我返回」的设计意味着：你可以把 Generator 对象直接交给 `for...of`，也可以手动调用 `next()`，两者共享同一个游标。这也是为什么「对 Generator 调用了一次 `next()` 之后再 `for...of`」，`for...of` 只会拿到剩下的元素。

### 惰性求值：无限序列为什么不会 OOM

惰性求值是 Generator 最重要的特性。它的含义是：**值是在被需要的那一刻才计算出来的，而不是提前全部算好。** 无限序列之所以可行，正是因为每次只算一个。

笔记中没有给出无限序列的例子，但它是理解惰性的最好入口。下面是一个生成递增药品编号的序列，它是无限的：

```typescript
function* drugIdGenerator(prefix: string): Generator<string> {
  let id = 1;
  while (true) {
    // 📚 知识点：while (true) 在普通函数里会卡死，但在 Generator 里，每次 yield 都会暂停，
    //    所以只要调用方不再 next()，循环就停在这一行，不会占用 CPU
    yield `${prefix}-${String(id++).padStart(6, '0')}`;
  }
}

const ids = drugIdGenerator('DRUG');
console.log(ids.next().value); // DRUG-000001
console.log(ids.next().value); // DRUG-000002
console.log(ids.next().value); // DRUG-000003
```

这段代码为什么不会 OOM？因为 Generator 不会预先生成所有编号，它只在 `next()` 被调用时计算下一个值。如果你只取前三个，那么函数体就只执行到第三个 `yield` 为止。`while (true)` 的「死循环」在这里不是死循环，而是一个**等待被拉取的序列**。

对比数组方法：要得到一个「无限长」的数组，必须先在内存里一次性生成全部元素，这在实践中不可行。Generator 则是「取一个算一个」，内存占用是常数级的。

> 🔧 真实场景：药品批号生成是一个典型的惰性序列。系统不需要提前生成一亿个编号，只需要在每次入库时取下一个。这个 Generator 可以活到进程结束，而内存始终只保存一个 `id` 变量。

### yield* 委托：把遍历交给另一个可迭代对象

`yield*` 的作用是把当前 Generator 的遍历委托给另一个可迭代对象。笔记中的示例完整保留如下：

```typescript
const gen = function* () {
  yield 1;
  yield * [2, 3];
  yield 4;
}

const it = gen();
console.log(it.next())
console.log(it.next())
console.log(it.next())
console.log(it.next())
console.log(it.next())
```

这段代码的关键在于 `yield * [2, 3]`。它不是把整个数组作为一个值 yield 出去，而是**调用数组的 `[Symbol.iterator]`，逐个产出它的元素**。笔记中「`yield*` 后面跟的是一个可遍历的结构，它会调用该结构的遍历器接口」这句话，就是这个意思。

> 📚 知识点：`yield*` 不仅能委托给数组，还能委托给另一个 Generator。这就是后面遍历树时递归使用 `yield*` 的原因：每一层递归都是一个 Generator，`yield*` 把子树的产出逐层透传到最外层。

### 深水区一：next(value) 的双向通信

前面的例子里，`next()` 没有传参，`yield` 也只是把值向外吐出。但 `yield` 实际上是一个表达式，它有返回值，而这个返回值就是下一次 `next(value)` 传入的 `value`。

```typescript
function* confirmDispense(drugName: string) {
  // 📚 知识点：yield 是表达式，它的值由下一次 next(value) 决定
  const confirmed: boolean = yield `请确认是否发放 ${drugName}`;
  if (confirmed) {
    yield `已发放 ${drugName}`;
  } else {
    yield `已取消发放 ${drugName}`;
  }
}

const flow = confirmDispense('阿莫西林');
console.log(flow.next().value);      // 请确认是否发放 阿莫西林
console.log(flow.next(true).value);  // 已发放 阿莫西林
```

这段代码里，第一次 `next()` 把「请确认」问题抛给外部；外部根据界面上的用户选择，通过 `next(true)` 把答案传回 Generator；Generator 拿到答案后，继续执行后面的分支。这就是**双向通信**：数据既能从 Generator 流出，也能从外部流入。

这个能力在工程上意味着什么？它让 Generator 可以写成「一个可以暂停、等待外部输入、再继续执行」的流程。类似的场景有：多步骤的表单向导、需要人工确认的审批流、需要等待用户输入的交互。它本质上是把异步回调的「等待」，转换成了同步代码的「暂停」。

> 💬 **面试官**：`next(value)` 传参有什么用？
>
> ✅ **标准答案**：`yield` 是表达式，它的值由下一次 `next(value)` 的 `value` 决定。这让外部可以向 Generator 内部注入数据，实现双向通信。
>
> 🎁 **加分答案**：注意第一次 `next(value)` 的参数会被丢弃，因为此时还没有任何 `yield` 可以接收它。这是一个常见的追问点。

### 深水区二：return() 与 throw()，以及 break 的清理语义

Generator 对象实现了迭代器的两个可选方法：`return()` 与 `throw()`。它们的行为可以用一个例子说清：

```typescript
function* withCleanup() {
  try {
    yield '第一步';
    yield '第二步';
  } finally {
    // 📚 知识点：无论 Generator 是正常结束、被 return() 中断，还是被 throw() 注入异常，
    //    finally 都会执行。这是 Generator 做资源清理的标准位置
    console.log('清理：释放资源');
  }
}

// 场景一：for...of 中 break，会触发 return()，从而执行 finally
for (const step of withCleanup()) {
  console.log(step);
  break; // 输出：第一步，然后输出：清理：释放资源
}
```

这个例子的结果是：`break` 之后，`finally` 中的清理代码会被执行。这正是第四章讲的 `for...of` 第 4 步：提前结束时调用 `return()`，而 Generator 的 `return()` 会让函数体跳到 `finally` 中执行。

`throw()` 则用于从外部向 Generator 注入一个异常：

```typescript
function* talk() {
  const x = yield 'q1';
  console.log('收到回答', x);
  try {
    yield 'q2';
  } catch (e) {
    // 📚 知识点：throw() 注入的异常，会在 yield 处抛出，可以被 try/catch 捕获
    console.log('捕获异常', e);
    yield 'recovered';
  }
}

const t = talk();
console.log(t.next().value);            // q1
console.log(t.next('answer').value);    // 收到回答 answer，然后输出 q2
console.log(t.throw('boom').value);     // 捕获异常 boom，然后输出 recovered
```

这个例子演示了 `throw()` 的一个关键性质：异常不是直接抛出到调用方的，而是被「注入」到 Generator 的 `yield` 点。Generator 内部可以选择捕获、恢复、或者继续抛出。

> 🔧 真实场景：在药品扫码发放流程里，如果某一步的硬件通信失败，外部可以用 `throw()` 把错误注入 Generator，让流程在失败点做本地补偿，而不是整个流程崩溃。

### 笔记中的二叉树遍历

笔记中的第四个例子是二叉树的三种遍历。它用 Generator 把树的遍历写得非常简洁。下面先完整保留建树代码：

```typescript
// 树结构类
class Tree {
  constructor(public left: any, public value: any, public right: any) {}
}

// 构建树
function make(array: any[]): Tree {
  if(array.length === 1) return new Tree(null, array[0], null)
  return new Tree(make(array[0]), array[1], make(array[2]));
}

const tree = make([['D', 'B', 'E'], 'A',['F', 'C', 'G']]);

// console.log(tree);
```

`make` 函数用一个三元数组 `[左子树, 根, 右子树]` 描述二叉树，它是递归的：如果数组长度为 1，说明是叶子节点；否则，左右子树分别由递归构造。这个结构在表示上很直观，但它只是为了演示，不是生产中的树结构。

先序遍历的代码完整保留如下：

```typescript
// !先序遍历
// ['A', 'B', 'C', 'D', 'E', 'F', 'G']
function* leftOrder(tree: Tree): any {
  if(tree) {
    yield tree.value;
    yield* leftOrder(tree.left);
    yield* leftOrder(tree.right);
  }
}
// 先序遍历测试
const leftResult: any[] = [];
for (const node of leftOrder(tree)) {
  leftResult.push(node);
}
console.log(leftResult);
```

中序遍历的代码完整保留如下：

```typescript
// !中序遍历
// ['A', 'B', 'C', 'D', 'E', 'F', 'G']
function* inOrder(tree: Tree): any {
  if(tree) {
    yield* inOrder(tree.left);
    yield tree.value;
    yield* inOrder(tree.right);
  }
}
// 中序遍历测试
const inResult: any[] = [];
for (const node of inOrder(tree)) {
  inResult.push(node);
}
console.log(inResult);

```

后序遍历的代码完整保留如下：

```typescript
// !后序遍历
// ['A', 'B', 'C', 'D', 'E', 'F', 'G']
function* rightOrder(tree: Tree): any {
  if(tree) {
    yield* rightOrder(tree.left);
    yield* rightOrder(tree.right);
    yield tree.value;
  }
}
// 后序遍历测试
const rightResult: any[] = [];
for (const node of rightOrder(tree)) {
  rightResult.push(node);
}
console.log(rightResult);
```

笔记中的二叉树遍历图也保留如下，它直观展示了三种遍历的访问顺序：

![二叉树的先序、中序、后序遍历示意图，展示同一棵树在三种遍历下的访问顺序](https://cdn.nlark.com/yuque/0/2021/png/738210/1639053864848-4b25bb05-5e11-4f74-8159-6b0269904e56.png)

### 这里有问题：三处输出注释全部写错了

笔记中三个遍历函数的输出注释，全部写成了 `['A', 'B', 'C', 'D', 'E', 'F', 'G']`。这是错误的，它只是把字母按字母序排列，与三种遍历的访问顺序毫无关系。

先看这棵树的结构。`make([['D', 'B', 'E'], 'A', ['F', 'C', 'G']])` 对应的是：根节点为 `A`，左子树根为 `B`（左孩子 `D`，右孩子 `E`），右子树根为 `C`（左孩子 `F`，右孩子 `G`）。

正确的输出应该是：

- 先序（根-左-右）：`A B D E C F G`
- 中序（左-根-右）：`D B E A F C G`
- 后序（左-右-根）：`D E B F G C A`

这三个结果是笔者用笔记中的原始代码实际运行得到的，不是推算的。推演过程如下，以先序为例：

| 步骤 | 访问的节点 | 当前路径 | 说明 |
|------|-----------|---------|------|
| 1 | A | 根 | 先 yield 根 |
| 2 | B | A → 左子树 B | 再递归左子树，yield B |
| 3 | D | B → 左子树 D | 继续递归，yield D |
| 4 | E | B → 右子树 E | D 无子树，回到 B，递归右子树 E |
| 5 | C | A → 右子树 C | B 子树完成，回到 A，递归右子树 C |
| 6 | F | C → 左子树 F | yield F |
| 7 | G | C → 右子树 G | yield G |

中序与后序同理，区别只在于 `yield tree.value` 放在递归调用的哪个位置。

另外有一处命名误导需要指出：笔记中的函数名 `leftOrder` 与 `rightOrder`，实际分别对应**先序**与**后序**，而不是「左序」与「右序」。`leftOrder` 之所以叫这个名字，是因为它的 `yield` 在左子树之前；`rightOrder` 则是因为它的 `yield` 在右子树之后。这两个名字容易让人误以为是「只遍历左边」或「只遍历右边」，正确的命名应为 `preOrder` 与 `postOrder`。

修正版如下，它保留了笔记的写法，只修正了注释与命名：

```typescript
// 修正版：函数名与输出注释均已更正
// 先序：根 → 左 → 右，输出 A B D E C F G
function* preOrder(tree: Tree): Generator<string> {
  if (tree) {
    yield tree.value;
    yield* preOrder(tree.left);
    yield* preOrder(tree.right);
  }
}

// 中序：左 → 根 → 右，输出 D B E A F C G
function* inOrder(tree: Tree): Generator<string> {
  if (tree) {
    yield* inOrder(tree.left);
    yield tree.value;
    yield* inOrder(tree.right);
  }
}

// 后序：左 → 右 → 根，输出 D E B F G C A
function* postOrder(tree: Tree): Generator<string> {
  if (tree) {
    yield* postOrder(tree.left);
    yield* postOrder(tree.right);
    yield tree.value;
  }
}
```

### 性能坑：yield* 逐层委托在深树上会爆栈

上面的递归 Generator 写法很优雅，但它有一个严重的工程问题：**每一层 `yield*` 都是一次新的 Generator 调用，同时占用一层调用栈。** 树越深，嵌套的 Generator 越多，`yield` 的一个值要穿过每一层才能到达最外层的 `for...of`。

下面是一个极端的例子：构造一棵 20000 层的左斜树，然后用递归 Generator 遍历它。

```typescript
// 构造一棵 20000 层的左斜树
class Node_ {
  value: number;
  left: Node_ | null;
  constructor(value: number, left: Node_ | null = null) {
    this.value = value;
    this.left = left;
  }
}
let root: Node_ | null = null;
for (let i = 0; i < 20000; i++) root = new Node_(i, root);

// 递归 Generator 遍历
function* walk(n: Node_ | null): Generator<number> {
  if (n) {
    yield* walk(n.left);
    yield n.value;
  }
}
console.log([...walk(root)].length); // RangeError: Maximum call stack size exceeded
```

这段代码在 Node 14 下会抛出 `RangeError: Maximum call stack size exceeded`。原因是 `yield*` 的每一层都是一次嵌套的 Generator 恢复，调用栈深度与树深度成正比，而 JavaScript 引擎的栈空间是有限的。

解决方法是**用显式栈代替递归**。把递归的「调用栈」变成一个数组，遍历逻辑完全由循环驱动，栈深度就与树深度无关了：

```typescript
// 显式栈的先序遍历：树再深也不会爆调用栈
function* preOrderIterative(root: Tree | null): Generator<string> {
  const stack: Tree[] = root ? [root] : [];
  while (stack.length > 0) {
    const node = stack.pop()!; // 📚 知识点：用数组模拟调用栈，把递归转为循环
    yield node.value;
    // 先压右子树再压左子树，保证出栈时先处理左子树
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
}
```

这个写法的代价是：它不如递归直观，且中序与后序的显式栈写法更复杂。选型上的经验是：**树深度可控（比如业务上的组织架构、类目树，通常不超过几十层）时，递归 Generator 最清晰；树深度不可控（比如用户上传的任意 JSON、解析器产出的 AST）时，必须用显式栈。**

> 💬 **面试官**：递归 Generator 遍历树有什么问题？
>
> ✅ **标准答案**：每层 `yield*` 都是一次新的 Generator 调用，占用调用栈，且每个值要逐层透传。树很深时会栈溢出，性能也随深度下降。
>
> 🎁 **加分答案**：可以用显式栈（数组）把递归改写为循环，栈深度与树深度解耦。选型取决于树深度是否可控。

---

## 六、分页懒加载：把「翻页」藏进协议里

回到第一章的问题：分页数据如何变成一个「直接遍历就行」的对象？答案是把翻页逻辑封装进 Generator，调用方只看到一个连续的序列。

### 同步版：PaginatedDrugList

大纲中给定的同步分页实现完整保留如下：

```typescript
// 同步分页拉取：调用方只看到一个连续序列，翻页细节被封装在 Generator 内部
interface DrugPage {
  items: string[];
  hasMore: boolean;
}

function* PaginatedDrugList(fetchPage: (pageIndex: number) => DrugPage): Generator<string> {
  let pageIndex = 0;
  let page = fetchPage(pageIndex);
  let itemIdx = 0;
  while (true) {
    yield page.items[itemIdx++];
    if (itemIdx >= page.items.length) {
      if (!page.hasMore) return;
      page = fetchPage(++pageIndex);
      itemIdx = 0;
    }
  }
}
```

这段代码的思路清楚：`itemIdx` 是当前页内的游标，当一页用完且 `hasMore` 为真时，去拉取下一页。调用方只需要 `for (const drug of PaginatedDrugList(fetch))`，完全不用关心页码。

### 这里有问题：空页会产出一次 undefined

仔细看这段代码，会发现一个真实的 bug。如果某一页的 `items` 是空数组，但 `hasMore` 为真，那么执行流程是这样的：

1. `itemIdx` 为 0，`yield page.items[0]`，此时 `page.items` 为空，所以 `page.items[0]` 是 `undefined`，**这个 `undefined` 被 yield 给了调用方**；
2. 然后 `itemIdx` 自增到 1，判断 `1 >= 0`，翻页。

也就是说，**先 yield，再判断是否翻页**，导致空页时一定会多产出一次 `undefined`。

我们用一个最小复现验证。构造三页数据，第二页为空：

```typescript
const pages: Record<number, DrugPage> = {
  0: { items: ['阿莫西林', '布洛芬'], hasMore: true },
  1: { items: [], hasMore: true },      // 空页，但还有下一页
  2: { items: ['头孢克肟'], hasMore: false },
};
const fetchPage = (i: number) => pages[i];

console.log([...PaginatedDrugList(fetchPage)]);
// 修正前输出：['阿莫西林', '布洛芬', undefined, '头孢克肟']
```

输出里多出了一个 `undefined`。这在业务上是致命的：调用方拿到 `undefined` 后，如果直接读 `drug.name`，就会在运行时报错。这个 bug 之所以隐蔽，是因为它只在「中间页为空」时出现，而大多数测试数据都不会构造这种情况。

修正版的思路是：**先判断当前页是否还有元素，没有再翻页，有才 yield。** 把判断放在 yield 之前：

```typescript
// 修正版：先判断是否有元素，空页直接跳过，不产出 undefined
function* PaginatedDrugListFixed(fetchPage: (pageIndex: number) => DrugPage): Generator<string> {
  let pageIndex = 0;
  let page = fetchPage(pageIndex);
  let itemIdx = 0;
  while (true) {
    if (itemIdx < page.items.length) {
      yield page.items[itemIdx++];
      continue;
    }
    // 📚 知识点：只有当前页元素已经用完，才考虑翻页；空页会在这里直接进入翻页分支
    if (!page.hasMore) return;
    page = fetchPage(++pageIndex);
    itemIdx = 0;
  }
}

console.log([...PaginatedDrugListFixed(fetchPage)]);
// 修正后输出：['阿莫西林', '布洛芬', '头孢克肟']
```

这个修正的通用原则可以总结为一句话：**在 Generator 里，凡是要 yield 的值，都必须先确认它存在。** 「先 yield 后判断」是一类常见的 bug 模式，在分页、流式解析、树遍历中都会出现。

> 🔧 真实场景：药品目录接口在某些筛选条件下，中间页可能因为数据被下架而为空。如果调用方没有防御，就会把 `undefined` 当成一条药品去渲染，页面上出现「未知药品」的空白卡片。修正版就是这类问题的根本解法。

### 异步版：async function* 与 for await...of

同步分页能解决「翻页细节被隐藏」的问题，但有一个前提：`fetchPage` 必须是同步的。真实的分页接口是网络请求，是异步的。这时需要异步迭代。

异步迭代的基础是 `Symbol.asyncIterator` 协议，它与同步版的结构完全对应：

- 同步版：`[Symbol.iterator]()` 返回迭代器，迭代器的 `next()` 返回 `{ value, done }`；
- 异步版：`[Symbol.asyncIterator]()` 返回异步迭代器，异步迭代器的 `next()` 返回 **Promise** of `{ value, done }`。

而 `async function*` 是异步 Generator，它同时具备 `async` 与 `yield` 的能力：函数体里可以 `await`，也可以 `yield`。`for await...of` 则是消费它的语法。

```typescript
// 异步分页：每一页都是一次网络请求，翻页细节仍然被封装在 Generator 内部
async function* fetchDrugPages(
  fetchPage: (pageIndex: number, signal?: AbortSignal) => Promise<DrugPage>,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  let pageIndex = 0;
  while (true) {
    // 📚 知识点：await 只会暂停当前 Generator，不会阻塞事件循环
    const page = await fetchPage(pageIndex++, signal);
    for (const item of page.items) {
      yield item;
    }
    if (!page.hasMore) return;
  }
}

// 调用方：看起来和同步遍历几乎一样
async function showAllDrugs() {
  for await (const name of fetchDrugPages(mockFetch)) {
    console.log(name);
  }
}
```

注意 `for (const item of page.items)` 这个内层循环：它消除了上面同步版的空页 bug，因为空数组的 `for...of` 一次都不会执行，自然不会产出 `undefined`，也不需要手动判断 `itemIdx`。这是「用语言已有的迭代能力替代手动游标」的又一个例子。

> 💬 **面试官**：同步迭代与异步迭代有什么区别？
>
> ✅ **标准答案**：同步迭代的 `next()` 立即返回 `{ value, done }`；异步迭代的 `next()` 返回 Promise，解析后得到 `{ value, done }`。前者用 `for...of` 消费，后者用 `for await...of` 消费。
>
> 🎁 **加分答案**：`for await...of` 对同步可迭代对象也能工作，它会自动把每个值包装成 Promise 再 await。反过来，`for...of` 遇到异步迭代器会直接报错，因为它不会 await。

### 取消：break 触发 return()，finally 中断请求

分页拉取有一个常被忽视的问题：调用方中途不想要了（比如用户关掉了弹窗），但网络请求还在飞。如果不处理，请求会继续发出，结果被丢弃，浪费流量，还可能造成页面抖动。

解决方法是利用第四章讲过的机制：**`for await...of` 的 `break` 会调用 `return()`，而 Generator 的 `return()` 会执行 `finally`。** 把取消逻辑放在 `finally` 里，就能在调用方中断时自动取消请求：

```typescript
async function* cancellableDrugPages(
  fetchPage: (pageIndex: number, signal: AbortSignal) => Promise<DrugPage>,
): AsyncGenerator<string> {
  const controller = new AbortController();
  let pageIndex = 0;
  try {
    while (true) {
      const page = await fetchPage(pageIndex++, controller.signal);
      for (const item of page.items) {
        yield item;
      }
      if (!page.hasMore) return;
    }
  } finally {
    // 📚 知识点：无论是正常结束、break 中断，还是异常，finally 都会执行
    //    这里 abort 掉尚未完成的请求，避免请求泄漏
    controller.abort();
    console.log('分页拉取已结束，未完成的请求已取消');
  }
}

async function firstTwoDrugs() {
  for await (const name of cancellableDrugPages(mockFetchWithSignal)) {
    console.log(name);
    if (name === '布洛芬') break; // break 会触发 return()，进而执行 finally 中的 abort()
  }
}
```

这里有一个值得注意的细节：`finally` 在正常结束时也会执行，此时 `controller.abort()` 作用于已经完成的请求，是无害的。这让代码不需要区分「正常结束」与「中途中断」两种路径，只要把清理写在一处即可。

我们用一个不依赖网络的模拟来验证这个行为。下面的代码在 Node 中实际运行过，`break` 之后 `finally` 确实被执行，且 `signal` 被标记为已取消：

```typescript
// 可运行的验证：不依赖网络，只用定时器模拟异步页
async function* asyncPages(signal: { aborted: boolean }): AsyncGenerator<string> {
  let p = 0;
  try {
    while (true) {
      await new Promise((r) => setTimeout(r, 10));
      if (signal.aborted) return;
      yield 'page-' + p++;
    }
  } finally {
    console.log('async finally, aborted =', signal.aborted); // async finally, aborted = true
  }
}

const signal = { aborted: false };
(async () => {
  for await (const page of asyncPages(signal)) {
    console.log(page);
    if (page === 'page-1') {
      signal.aborted = true;
      break;
    }
  }
})();
// 输出：page-0 / page-1 / async finally, aborted = true
```

> 🔧 真实场景：药品搜索框里，用户快速输入「阿莫西林」，前面的搜索结果还在分页加载。如果每次输入都开始一个新的 `for await`，而旧的没有取消，结果就会乱序覆盖。把取消写进 `finally`，就能让「换一个搜索词」自动终止上一轮的拉取。

### 背压与预取：一次取一页还是预取下一页

分页迭代还有一个取舍：**什么时候发起下一页的请求。** 上面的写法是「用完当前页，再拉下一页」，这叫背压（backpressure）：消费者不取，生产者就不生产。它的好处是请求次数最少，内存占用最小。

另一种做法是预取：在用户看到当前页时，就提前拉取下一页。它的好处是翻页时没有等待，体验更流畅；代价是可能拉取了用户永远不会看的数据，增加流量和服务端压力。

选型上的经验是：**列表滚动到底部时拉取，用背压；用户明确会翻页的场景（如向导式流程），才考虑预取。** 无论选哪种，都要把预取的请求也纳入 `finally` 的取消范围，否则中断时会留下悬空的请求。

> 💬 **面试官**：`for await...of` 中途 `break`，会发生什么？
>
> ✅ **标准答案**：会调用异步迭代器的 `return()`，如果 Generator 的 `finally` 中有清理代码，它会被执行。
>
> 🎁 **加分答案**：这是取消异步迭代的标准做法。把 `AbortController.abort()` 放在 `finally` 中，可以把取消逻辑与遍历逻辑解耦，调用方不需要知道请求是怎么发出的。

---

## 七、易混淆辨析：五组对比加一组术语

迭代器相关的概念很多，且彼此之间有相似之处。下面五组辨析覆盖了面试中最常被混淆的地方，最后补一组 GoF 原书中的分类。

### 1. 迭代器 vs forEach

`forEach` 看起来也是遍历，但它与迭代器有本质区别。

- `forEach` 是**内部迭代器**：遍历的控制权交给了 `forEach`，它一口气跑完整个数组，你只能通过回调参与。
- 迭代器（`for...of` 或手动 `next()`）是**外部迭代器**：遍历的控制权留在你自己手上，你决定什么时候取下一个。

这个区别直接导致两个行为差异：

- 在 `forEach` 中 `break` 是无效的，因为它没有 `break` 语法。你只能用 `return` 退出当前这一次回调，循环并不会停止；
- 外部迭代器可以中断、可以惰性、可以异步，`forEach` 都做不到。

下面这段代码验证了 `forEach` 中 `return` 与迭代器中 `break` 的差异：

```typescript
const drugs = ['阿莫西林', '布洛芬', '头孢克肟'];

// forEach：return 只退出当前回调，循环仍会继续
drugs.forEach((name) => {
  if (name === '布洛芬') return; // 只跳过这一次，不会停止
  console.log('forEach:', name); // 会输出 阿莫西林、头孢克肟
});

// for...of：break 真正停止遍历
for (const name of drugs) {
  if (name === '布洛芬') break; // 停止整个循环
  console.log('for...of:', name); // 只输出 阿莫西林
}
```

> 📚 知识点：笔记中 `Array.prototype.forEach` 的手写版，就是一个内部迭代器。它的 `callback.call(this, value, i, this)` 把每个元素交给回调处理，遍历的节奏完全由 `forEach` 决定。

### 2. JS 迭代器协议 vs GoF 迭代器模式

这是一组容易混淆的概念。

- **GoF 迭代器模式**是一种设计思想：把游标从集合中分离出来，让调用方以统一方式遍历。
- **JS 迭代器协议**是语言层的标准化：规定了 `[Symbol.iterator]` 与 `next()` 的接口形态，让所有内置类型与语法都能统一接入。

两者的关系是：协议是模式在 JavaScript 中的一种实现形态，而且是最标准的一种。GoF 书中的 `hasNext()` 与 `next()` 两个方法，在 JS 协议里被合并成了一个 `next()`，用 `done` 字段代替了 `hasNext()`。这个变化让「判断是否结束」与「取下一个」合为一次调用，避免了两次调用之间的状态不一致。

> 💬 **面试官**：JS 迭代器协议与 GoF 迭代器模式是什么关系？
>
> ✅ **标准答案**：GoF 迭代器模式是设计思想，JS 迭代器协议是这一思想在语言层的标准实现。协议用 `done` 代替了 `hasNext()`，把两次调用合为一次。
>
> 🎁 **加分答案**：协议还引入了可选的 `return()` 与 `throw()`，这是 GoF 原书中没有的能力，它们让迭代器可以参与资源清理与异常处理。

### 3. Generator vs 手写迭代器

Generator 与手写迭代器实现的是同一个协议，区别在于写法与能力。

- **写法**：Generator 是语法糖，你只描述「要 yield 什么」，游标与状态由引擎维护；手写迭代器则要自己维护游标、返回协议结构、处理结束状态。
- **能力**：Generator 支持 `next(value)` 双向通信，手写迭代器也能做到，但需要额外设计一套参数传递机制，非常繁琐；Generator 还能被 `throw()` 注入异常，并且 `yield` 可以在 `try` 块中被捕获。

简单说：**能用 Generator 表达的，就不要手写；只有需要精确控制游标状态（比如要跨越多个不相关的数据源）时，才值得手写。**

### 4. for...of vs for...in

这两个语法名字相似，行为却完全不同。

- `for...of` 遍历的是**值**，它依赖可迭代协议，只能用于实现了 `[Symbol.iterator]` 的对象；
- `for...in` 遍历的是**键名**，它遍历对象自身及原型链上所有可枚举的字符串键，不依赖任何协议。

更重要的差异在于：

- `for...in` 对数组会遍历出字符串形式的下标，而不是元素；
- `for...in` 会遍历原型链上的可枚举属性，如果有人给 `Object.prototype` 挂了属性，它就会被遍历到；
- `for...in` 不能用于 `Map` 与 `Set`，因为它们的数据不在键上，而在迭代器里。

```typescript
const list = ['阿莫西林', '布洛芬'];
(list as any).extra = '额外属性'; // 给数组挂一个自定义属性

for (const k in list) console.log('for...in:', k); // 0, 1, extra（会遍历到自定义属性）
for (const v of list) console.log('for...of:', v); // 阿莫西林, 布洛芬（只遍历元素）
```

> 💬 **面试官**：`for...of` 与 `for...in` 的区别？
>
> ✅ **标准答案**：`for...of` 遍历值，依赖可迭代协议；`for...in` 遍历键名，包括原型链上的可枚举属性。
>
> 🎁 **加分答案**：遍历数组时优先用 `for...of`，因为 `for...in` 的键是字符串，且会遍历到非元素属性，容易出错。

### 5. 迭代器 vs 数组方法链

这组对比关系到性能与内存，是面试中最有分量的一组。

下面的代码用数组方法链处理一份药品数据：

```typescript
const drugs = Array.from({ length: 1_000_000 }, (_, i) => ({ id: i, price: i % 100 }));

// 数组方法链：每一步都生成一个完整的新数组，是急求值
const result = drugs
  .filter((d) => d.price > 50)  // 生成一个新数组（约 50 万个元素）
  .map((d) => d.id)             // 再生成一个新数组
  .slice(0, 10);                // 最后才截取 10 个
```

这段代码的问题是：`filter` 与 `map` 都会产生中间数组，而我们真正需要的只有前 10 个。也就是说，它做了大量无用功。

同样的需求用迭代器（Generator）写：

```typescript
function* filterMap<T, U>(src: Iterable<T>, pred: (t: T) => boolean, fn: (t: T) => U): Generator<U> {
  for (const item of src) {
    if (pred(item)) yield fn(item);
  }
}

// 📚 知识点：take 在产出第 n 个之后立即返回，不会多拉取上游的元素
function* take<T>(src: Iterable<T>, n: number): Generator<T> {
  if (n <= 0) return;
  let count = 0;
  for (const item of src) {
    yield item;
    if (++count >= n) return;
  }
}

// 惰性管道：只处理到取够 10 个为止，不产生中间数组
const lazy = [...take(filterMap(drugs, (d) => d.price > 50, (d) => d.id), 10)];
```

手写惰性管道需要自己写 `filterMap`、`take` 这些辅助函数，写起来已经比数组方法链繁琐得多。这恰恰说明：**惰性管道在 JavaScript 中原本是需要自己搭建的**。这也是 Iterator Helpers 新提案出现的原因，我们会在第八章看到它把这件事标准化。

> 🔧 真实场景：药品库存超过百万条，后台只需要展示前 10 条「库存告急」的药品。用数组方法链，要先把百万条全部过滤一遍；用惰性管道，找到第 10 条就停止。前者的内存峰值与耗时都随数据量线性增长，后者只与需要的数量相关。

> 💬 **面试官**：数组方法链与迭代器有什么性能差异？
>
> ✅ **标准答案**：数组方法链是急求值，每一步都生成完整的中间数组，内存峰值与数据量成正比。迭代器是惰性求值，取一个算一个，只处理需要的部分。
>
> 🎁 **加分答案**：急求值的链在数据量小、链很短时差异可忽略；惰性管道的收益在数据量大、需要提前截断、或数据来自流式源时最显著。

### 追加：内部迭代器 vs 外部迭代器

GoF 原书中有一对分类，但大多数教程都不讲：**内部迭代器**与**外部迭代器**。这组分类是理解 Iterator Helpers 为什么出现的关键。

- **内部迭代器**：遍历的节奏由迭代器本身决定，调用方只提供处理函数。`forEach`、`map`、`jQuery.each` 都是内部迭代器。它们简单，但调用方无法中途暂停、无法同时推进两个遍历。
- **外部迭代器**：遍历的节奏由调用方决定，调用方每次主动请求下一个。`for...of`、手动 `next()`、Generator 都是外部迭代器。它们可以中断、可以惰性、可以异步。

这个分类的核心判据是：**控制权在谁手上。** 内部迭代器把控制权交给了集合或库函数，外部迭代器把控制权留给调用方。

> 📚 知识点：Iterator Helpers 之所以要引入 `.map`、`.filter` 这些方法到迭代器对象上，正是因为惰性管道需要的是外部迭代器（可以惰性），但调用方又希望用内部迭代器的简洁写法。它让你同时拥有两者的优点。

---

## 八、前端工程落地：你每天都在用的形态

迭代器协议不是书本上的概念，它在你每天写的代码里无处不在。这一章把它们串起来。

### 展开、解构、Array.from 都走同一个协议

下面这张表，列出了日常代码中所有依赖迭代器协议的写法。它们表面上是不同的语法，底层都调用了 `[Symbol.iterator]`：

| 写法 | 底层行为 | 依赖的协议 |
|------|---------|-----------|
| `[...set]` | 展开运算符，逐个取值 | 可迭代协议 |
| `const [a, b] = arr` | 解构赋值，取前两个值 | 可迭代协议 |
| `Array.from(iterable)` | 把可迭代对象转为数组 | 可迭代协议 |
| `new Map(arr)` | 遍历传入的二元组 | 可迭代协议 |
| `Promise.all(iterable)` | 遍历传入的 Promise 列表 | 可迭代协议 |
| `yield* iterable` | 委托给另一个可迭代对象 | 可迭代协议 |

这意味着：**只要你的对象实现了 `[Symbol.iterator]`，上面所有写法都会自动生效。** 这也是为什么「让对象可迭代」是一个值得掌握的技能，它让你的自定义数据结构能无缝融入语言生态。

> 🔧 真实场景：药品库存用一个 `Set` 存储已经核验过的批号。`const [first] = verifiedBatches` 就能拿到第一个批号，`[...verifiedBatches]` 能转为数组送给接口，全部依赖的都是同一套协议。

### 笔记中的 forEach 与 jQuery each：两代设计

笔记中还有两个内部迭代器的例子，完整保留如下。它们代表了迭代器设计的前一个时代。

手写 `forEach` 版本：

```typescript
Array.prototype.forEach = function(callback: Function) {
  for (let i = 0; i < this.length; i++) {
    const value = this[i];
    // console.log(`callback`, value);
    callback.call(this, value, i, this);
  }
}

const array: number[] = [1, 2, 3];
array.forEach((val, i, arr) => {
  console.log(val, i, arr);
})
```

jQuery `each` 版本：

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>迭代器模式</title>
  <script src="https://cdn.staticfile.org/jquery/1.10.2/jquery.js"></script>
</head>
<body>
  <h1>迭代器模式</h1>
  <script>
    function each(array, callback) {
      for (let i = 0; i < array.length; i++) {
        const value = array[i];
        // console.log(`callback`, value);
        callback.call(array, i, value);
      }
    }
    $.each([1, 2, 3], (index, value) => {
      console.log(index, value);
    })

    each([4, 5, 6], (index, value) => {
      console.log(index, value);
    })
  </script>
</body>
</html>
```

这两个例子的共同点是：它们都是内部迭代器，遍历的节奏由函数本身决定。它们在 ES5 时代解决了「不用写索引循环」的问题，但在 ES6 引入 `for...of` 之后，「控制权留在调用方」成为了更好的选择。这就是两代设计的区别：**从「把函数交给集合」到「让集合把游标交给调用方」。**

> 📚 知识点：jQuery 的 `each` 还有一个值得注意的约定：回调返回 `false` 时会中断遍历。这是一种「用返回值模拟 break」的做法，它说明内部迭代器想要支持中断，只能借助约定，而外部迭代器则天然支持。

### DOM NodeList、arguments、ReadableStream

除了数组与 Map，前端开发中还有几类常见对象实现了迭代器协议：

- **DOM NodeList**：`document.querySelectorAll` 的返回值。它实现了 `[Symbol.iterator]`，因此可以 `for...of`，但 `HTMLCollection`（如 `getElementsByClassName` 的返回值）在旧版本浏览器中不一定支持。这是一个容易踩坑的差异。
- **arguments**：函数的参数对象，ES6 起实现了迭代器，所以 `[...arguments]` 可用。但它不是真正的数组，没有 `map` 方法。
- **ReadableStream**：`fetch` 响应体的流。它实现了 `Symbol.asyncIterator`，因此可以直接用 `for await...of` 逐块读取。这是流式渲染 AI 对话、大文件下载的基础。

```typescript
// 流式读取 fetch 响应：每个 chunk 到达时就处理，不必等待整个响应
async function readStream(url: string) {
  const res = await fetch(url);
  const reader = res.body!.getReader();
  // 📚 知识点：ReadableStream 本身不一定可 for await，这里用 reader 演示底层过程
  //    在支持的运行时中，也可以直接 for await (const chunk of res.body!)
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    // 处理 value（Uint8Array）
  }
}
```

> ⚠️ 注意：`for await (const chunk of res.body)` 在部分浏览器中尚未完全支持，上面用 `reader` 的写法更稳妥。这一点要以目标运行时的实际支持为准，不要想当然。

### Iterator Helpers 新提案：惰性管道的标准化

前面说过，手写惰性管道很繁琐。TC39 的 Iterator Helpers 提案正是为了解决这个问题：它给迭代器对象本身加上了 `.map`、`.filter`、`.take`、`.drop`、`.flatMap`、`.toArray` 等方法，让惰性管道可以像数组方法链一样书写。

```typescript
// 📚 知识点：Iterator Helpers 方法返回新的迭代器，不产生中间数组，是惰性的
// 注意：以下写法依赖 Iterator Helpers，需要运行时支持（Node 14 不支持，需要较新版本）
function* naturals() {
  let n = 1;
  while (true) yield n++;
}

const firstFiveEvens = naturals()
  .filter((n) => n % 2 === 0) // 惰性：只在被拉取时计算
  .map((n) => n * n)          // 惰性
  .take(5)                    // 取够 5 个后停止
  .toArray();                 // 此时才真正执行

console.log(firstFiveEvens); // [4, 16, 36, 64, 100]
```

这段代码与数组方法链的根本区别在于：`naturals()` 是无限的，如果 `filter` 与 `map` 是急求值的，这段代码永远不会结束。而 Iterator Helpers 的方法是惰性的，`take(5)` 之后整个管道就停止了。

> ⚠️ **注意：这是新提案，生产慎用。** 截至撰写本文时，Iterator Helpers 仍在推进中，浏览器与 Node.js 的支持并不统一。在我们的验证环境（Node 14）中，`globalThis.Iterator` 不存在，上面的代码无法运行。使用前请在目标运行时确认支持情况，必要时使用 polyfill。提案的最新状态可以查看下方参考资料中的 TC39 提案页。

### 业务取舍：什么时候写迭代器，什么时候用 Generator，什么时候数组就够

最后用一张表总结选型，它覆盖了本章讲到的所有写法：

| 场景 | 推荐写法 | 理由 |
|------|---------|------|
| 数据是数组，只有一种遍历方式，数据量小 | 数组方法（`map`、`filter`） | 最直观，可读性最好 |
| 需要惰性、可中断，数据量大或来自流 | Generator | 写法简洁，天然惰性 |
| 需要精确控制游标，跨越多个数据源 | 手写迭代器 | 游标状态完全可控 |
| 数据来自分页或网络，需要异步遍历 | `async function*` + `for await...of` | 把翻页与等待封装进协议 |
| 需要链式惰性管道，且运行时支持 | Iterator Helpers | 标准化的惰性管道 |
| 树结构深度不可控 | 显式栈 + 手写迭代器 | 避免递归栈溢出 |

这张表的核心判断是：**先问自己数据是否需要惰性或异步，再问结构是否需要精确控制。** 大多数业务场景，数组方法就够了；只有当数据量、数据来源或控制需求超过数组的能力时，才值得引入迭代器。

---

## 九、面试高频问：三组主问与追问链

迭代器相关的面试题可以分为三组，每组有一个主问和两三个追问。下面给出标准答案、追问方向与评分点。

### 第一组：协议与对象

> 💬 **面试官**：迭代器协议是什么？哪些内置类型实现了它？
>
> ✅ **标准答案**：可迭代协议要求 `[Symbol.iterator]()` 返回迭代器；迭代器协议要求 `next()` 返回 `{ value, done }`。内置类型包括 Array、Map、Set、String、TypedArray、arguments、NodeList。
>
> 追问一：Map 迭代得到的是什么？（答：`[key, value]` 二元组。）
> 追问二：String 按什么遍历？（答：按码点，所以 `[...'😀']` 是一个元素。）
> 📊 评分点：能说出两个协议的名字与职责；能列举至少五种内置类型。

> 💬 **面试官**：手写一个可迭代对象。
>
> ✅ **标准答案**：实现 `[Symbol.iterator]()`，在其中返回一个带 `next()` 的对象，`next()` 返回 `{ value, done }`。推荐用 Generator 实现，代码最短。
>
> 追问一：为什么每次调用 `[Symbol.iterator]` 都应该返回新游标？（答：支持多次、并行遍历，符合容器不保存游标的原则。）
> 追问二：如何实现 `return()`？（答：在迭代器对象上加 `return()` 方法，清理资源并返回 `{ value, done: true }`。）
> 📊 评分点：能区分可迭代协议与迭代器协议；知道游标应当属于迭代器而非容器。

> 💬 **面试官**：普通对象为什么不能 `for...of`？
>
> ✅ **标准答案**：普通对象没有实现 `[Symbol.iterator]`，语言不知道它的遍历顺序。
>
> 追问一：`for...in` 为什么能遍历它？（答：`for...in` 不依赖协议，遍历的是键名。）
> 追问二：如何让它可迭代？（答：实现 `[Symbol.iterator]`，明确顺序。）
> 📊 评分点：能说出「协议决定可迭代性」这一原则。

### 第二组：Generator 与惰性

> 💬 **面试官**：Generator 与普通迭代器是什么关系？
>
> ✅ **标准答案**：Generator 是迭代器的语法糖。Generator 对象同时实现了可迭代协议与迭代器协议，`[Symbol.iterator]` 返回自身。它用 `yield` 替代了手写的游标与状态。
>
> 追问一：Generator 有哪三种状态？（答：`suspendedStart`、`suspendedYield`、`completed`。）
> 追问二：Generator 比手写迭代器多了什么能力？（答：`next(value)` 双向通信，`throw()` 注入异常。）
> 📊 评分点：能说出 Generator 的自我返回特性；能区分语法糖与能力差异。

> 💬 **面试官**：惰性求值体现在哪里？
>
> ✅ **标准答案**：Generator 只在 `next()` 被调用时执行到下一个 `yield`，因此值是按需计算的。这让无限序列成为可能，内存占用与数据量无关。
>
> 追问一：数组方法链为什么不是惰性的？（答：每一步都生成完整的中间数组，是急求值。）
> 追问二：Iterator Helpers 的 `take` 有什么作用？（答：取够数量后停止整个管道，配合无限序列使用。）
> 📊 评分点：能用「取一个算一个」解释惰性；能举出无限序列的例子。

> 💬 **面试官**：`for...of` 里 `break` 了会发生什么？
>
> ✅ **标准答案**：会调用迭代器的 `return()`。如果是 Generator，它的 `finally` 会被执行，可以在这里做清理。
>
> 追问一：`return()` 与 `throw()` 有什么区别？（答：`return()` 正常结束遍历，`throw()` 注入异常让迭代器处理。）
> 追问二：异步迭代中 `break` 后如何取消请求？（答：把 `AbortController.abort()` 放在 `finally` 中。）
> 📊 评分点：知道 `for...of` 会调用 `return()`；能把它与 `finally` 清理联系起来。

> 💬 **面试官**：`next(value)` 传参有什么用？
>
> ✅ **标准答案**：`yield` 是表达式，它的值由下一次 `next(value)` 决定，实现外部向 Generator 内部注入数据。
>
> 追问一：第一次 `next(value)` 的参数有用吗？（答：没有，此时还没有 `yield` 可以接收它。）
> 追问二：这个能力在业务中有什么用？（答：实现需要人工确认的多步流程，把异步回调转为同步的暂停与恢复。）
> 📊 评分点：理解 `yield` 是表达式；能说出第一次参数被丢弃的细节。

### 第三组：对比与异步

> 💬 **面试官**：`for...of` 与 `forEach` 的本质区别是什么？
>
> ✅ **标准答案**：`for...of` 是外部迭代器，控制权在调用方，可以 `break`、可以 `await`；`forEach` 是内部迭代器，控制权在 `forEach`，`return` 只退出当前回调，无法中断整体遍历。
>
> 追问一：为什么 `forEach` 里不能用 `await`？（答：`forEach` 不会等待回调返回的 Promise，`await` 只能让回调暂停，循环本身不会等待。）
> 追问二：如何在 `forEach` 里实现中断？（答：改用 `for...of` 或 `some`、`every` 等可提前返回的方法。）
> 📊 评分点：能用「控制权在谁手上」解释差异；知道 `forEach` 与异步的坑。

> 💬 **面试官**：`for...of` 与 `for...in` 的区别？
>
> ✅ **标准答案**：`for...of` 遍历值，依赖可迭代协议；`for...in` 遍历键名，包括原型链上的可枚举属性，不依赖协议。
>
> 追问一：为什么不能用 `for...in` 遍历 Map？（答：Map 的数据不在键上，而在迭代器里。）
> 追问二：遍历数组应该用哪个？（答：`for...of`，因为 `for...in` 的键是字符串且会遍历到非元素属性。）
> 📊 评分点：能说出两者遍历对象的差异；能指出 `for...in` 的常见陷阱。

> 💬 **面试官**：`for await...of` 适用于什么场景？
>
> ✅ **标准答案**：适用于异步可迭代对象，比如分页拉取、流式读取（`ReadableStream`）、异步 Generator 产出的序列。它会自动 `await` 每一次 `next()`。
>
> 追问一：`for await...of` 能遍历同步可迭代对象吗？（答：能，它会自动把值包装为 Promise 再 await。）
> 追问二：如何取消一个进行中的异步迭代？（答：`break` 触发 `return()`，在 Generator 的 `finally` 中调用 `abort()`。）
> 📊 评分点：理解异步迭代的协议（`Symbol.asyncIterator`）；能说出取消的完整链路。

---

## 💡 一张图总结

| 要点 | 一句话内核 | 考察频率 |
|------|-----------|---------|
| 可迭代协议 | 对象实现 `[Symbol.iterator]`，返回迭代器 | 高 |
| 迭代器协议 | `next()` 返回 `{ value, done }` | 高 |
| for...of 语义 | 取迭代器、循环 `next()`、提前结束时调用 `return()` | 高 |
| 普通对象不可迭代 | 语言不知道它的顺序，需显式实现协议 | 中 |
| Generator 三种状态 | `suspendedStart`、`suspendedYield`、`completed` | 中 |
| Generator 惰性 | 取一个算一个，无限序列内存恒定 | 高 |
| next(value) 双向通信 | `yield` 是表达式，值由下一次 `next(value)` 决定 | 中 |
| break 与 finally | `break` 调用 `return()`，触发 `finally` 清理 | 高 |
| 递归 Generator 的坑 | `yield*` 逐层委托，深树会栈溢出，改用显式栈 | 中 |
| 分页空页 bug | 先 yield 后判断，空页会产出 `undefined` | 中 |
| 异步迭代与取消 | `for await...of` + `finally` 中 `abort()` | 中 |
| 数组链与惰性管道 | 急求值生成中间数组，惰性只处理需要的部分 | 高 |

---

## 📝 留个问题

打开你自己负责的项目，搜索 `.map(` 与 `.filter(` 连用的代码。问自己：**这段链式调用的数据量有多大？它是否只需要前几个结果？如果是，它能否改写为 Generator 或 Iterator Helpers 的惰性管道？** 找出一处，动手改写，然后用 `console.time` 对比两者的耗时与内存峰值。

---

## 参考资料

- MDN，Iterator 协议：https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Iteration_protocols
- MDN，Generator：https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/function*
- MDN，for await...of：https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/for-await...of
- ECMAScript 规范，Iterator 相关章节：https://tc39.es/ecma262/#sec-iteration
- TC39 Iterator Helpers 提案：https://github.com/tc39/proposal-iterator-helpers
- refactoring.guru，迭代器模式：https://refactoring.guru/design-patterns/iterator
- 《设计模式：可复用面向对象软件的基础》（GoF）
- 阮一峰，ES6 入门教程，Iterator 与 Generator 章节：https://es6.ruanyifeng.com/

---

> 📚 **系列导航**：本文是「前端设计模式」系列第 16 篇。上一篇是《状态与模板方法模式：用结构取代 if-else 与流程复用》；下一篇预告《中介者、备忘录、访问者与解释器模式：低频四模式的典型场景速通》。
