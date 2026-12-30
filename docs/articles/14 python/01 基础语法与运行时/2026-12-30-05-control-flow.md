# Python 基础语法：条件判断、for...in、match/case 与循环的 else（面试收藏级）

> **副标题**：Python 的 `for` 不是计数循环，是「遍历任何可迭代对象」——而循环还能带 `else`

> 面试官问：「Python 的 `for` 和 JS 的 `for` 有什么不一样？」你答「差不多」——他接着追问：「那循环里的 `else` 什么时候执行？」「`match/case` 和 `switch` 差在哪？」前端转 Python 的人，往往就卡在这几个问题上。今天把控制流一次讲清：`if / elif / else` 与真值判断、`while` / `for` / `break` / `continue` / `pass`、`enumerate` / `zip` / `range`、`match/case` 模式匹配、循环 `else`——每节配「药品说明书助手」的真实运行输出。

---

## 🎯 开篇：终点图与问题

还是「药品说明书助手」：一份说明书是一串行文本，要按行号遍历、按剂型分支处理、按「适应症 / 用法用量 / 禁忌」标题切分。在 Node / TypeScript 里，你会这么写：

```typescript
const lines: string[] = ["适应症：感冒", "用法用量：每日两次"];

for (const [i, line] of lines.entries()) {
  console.log(i, line);
}

function describe(form: string): string {
  switch (form) {
    case "片剂":
    case "胶囊":
      return "固体制剂";
    default:
      return "其他剂型";
  }
}
```

这段代码里有两件你习以为常的事：**遍历带索引就用 `entries()`，要计数就写 `for (let i = 0; ...)`**；**多分支用 `switch`，每个 `case` 后要 `break`**。

同样的需求换到 Python，你会碰到四个问题：`for x in xs` 遍历的是元素，索引去哪了？`enumerate` / `zip` / `range` 怎么配合？`match/case` 为什么不需要 `break`？循环后面那个 `else` 又是什么？

**本篇终点图**：读完后 `druglabel/clean.py` 会多出 `parse_sections(lines: list[str]) -> dict[str, list[str]]`，把说明书行按「适应症 / 用法用量 / 禁忌 / 不良反应 / 贮藏」标题切成 `{标题: [行]}` 的字典。对应 JS 里 `lines.entries()` + `switch` 的分支遍历。

**学习目标复述**：

- 能写 `if / elif / else`、`for / while`、`break / continue`
- 能解释 `for...in` 遍历的是可迭代对象而不是索引
- 能用 `match/case` 做结构化分支
- 能说清循环 `else` 的执行时机

本篇讲控制流写法。`range` / `enumerate` / `zip` 的循环技巧在这里顺带讲；迭代协议（`__iter__` / `__next__`）与生成器留第 10 篇。

本篇示例统一使用「药品说明书助手」的模拟数据（库存、剂型、规格、说明书行），文中代码与输出均来自实际运行记录。

---

## 🔀 条件判断与循环基础：if / elif / else、while、break / continue / pass

### 定义

`if / elif / else` 是 Python 的条件分支：没有 `else if`，写 `elif`；没有圆括号、没有 `{}`，靠**缩进**划分代码块。条件可以是任意表达式，Python 会先做 `bool()` 转换——`0`、`0.0`、`""`、`[]`、`{}`、`()`、`set()`、`None`、`False` 为假，其余为真。

`while 条件:` 在条件为真时重复执行；`for x in 可迭代对象:` 逐个取出元素（下一节细讲）。循环里三个关键字：`break` 跳出当前最内层循环，`continue` 跳过本次循环剩余语句，`pass` 是空语句、什么也不做。

**JS 对照**：`if / else if / else` ↔ `if / elif / else`；`while` 写法一样；`switch` 的 `break` 在 Python 的 `match` 里不需要（`match/case` 一节细讲）。

### 基本使用

「药品说明书助手」里每种药品都有库存数量，先按库存给三种状态分级——`if / elif / else` 链：

```python
drugs: list[tuple[str, int]] = [("阿莫西林胶囊", 0), ("布洛芬片", 5), ("氯雷他定片", 120)]

for name, stock in drugs:
    if stock == 0:
        status: str = "缺货，请补货"
    elif stock < 10:
        status = "库存紧张"
    else:
        status = "库存充足"
    print(name, status)
```

实际输出：

```text
阿莫西林胶囊 缺货，请补货
布洛芬片 库存紧张
氯雷他定片 库存充足
```

`if` 嵌套：有库存时再判断是不是处方药（`stock=5`、`is_prescription=True`）：

```python
stock: int = 5
is_prescription: bool = True

if stock > 0:
    if is_prescription:
        print("有货，凭处方购买")
    else:
        print("有货，可直接购买")
else:
    print("缺货")
```

实际输出：

```text
有货，凭处方购买
```

`match command` 菜单——说明书助手的命令路由，基本形态先看一眼，详细拆解放到 `match/case` 一节：

```python
command: str = "查说明书"
drug_name: str = "阿莫西林胶囊"
stock: int = 5

match command:
    case "查库存":
        print(f"{drug_name} 当前库存：{stock}")
    case "查说明书":
        print(f"{drug_name} 说明书：适应症、用法用量、禁忌")
    case "退出":
        print("已退出")
    case _:
        print("无效命令")
```

实际输出：

```text
阿莫西林胶囊 说明书：适应症、用法用量、禁忌
```

`while / for / range / for...else / break / continue / pass` 合集，同样用说明书数据串起来：

```python
# while：库存不足时循环补货
stock: int = 0
while stock < 3:
    stock += 1
    print(f"补货一次，当前库存：{stock}")


# for：遍历适应症列表
for indication in ["感冒", "发热", "头痛"]:
    print(f"适应症：{indication}")


# range：打印说明书行号，左闭右开
for line_no in range(1, 4):
    print(f"第 {line_no} 行")


# for...else：循环正常结束时执行 else
for section in ["适应症", "用法用量", "贮藏"]:
    print(f"检查章节：{section}")
else:
    print("说明书章节检查完毕")


# break：找到「禁忌」章节后提前结束循环
for section in ["适应症", "用法用量", "禁忌", "贮藏"]:
    if section == "禁忌":
        print("找到禁忌章节，提前结束")
        break
    print(f"当前章节：{section}")


# continue：跳过空行
for line in ["适应症", "", "用法用量", ""]:
    if line == "":
        continue
    print(f"有效行：{line}")


# pass：暂时不执行任何操作，可用作代码占位
for section in ["适应症", "用法用量"]:
    if section == "用法用量":
        pass
    print(f"当前章节：{section}")
```

实际输出：

```text
补货一次，当前库存：1
补货一次，当前库存：2
补货一次，当前库存：3
适应症：感冒
适应症：发热
适应症：头痛
第 1 行
第 2 行
第 3 行
检查章节：适应症
检查章节：用法用量
检查章节：贮藏
说明书章节检查完毕
当前章节：适应症
当前章节：用法用量
找到禁忌章节，提前结束
有效行：适应症
有效行：用法用量
当前章节：适应症
当前章节：用法用量
```

双层 `for`：把剂型和规格两两组合，打印一张「剂型 × 规格」表：

```python
forms: list[str] = ["片剂", "胶囊"]
specs: list[str] = ["0.25g", "0.5g"]

for form in forms:
    for spec in specs:
        print(f"{form} {spec}", end="\t")
    print()
```

实际输出（`\t` 对齐）：

```text
片剂 0.25g	片剂 0.5g	
胶囊 0.25g	胶囊 0.5g	
```

`while True` + `break`：模拟说明书助手的命令循环，处理到「退出」命令就停：

```python
commands: list[str] = ["查库存", "查说明书", "退出"]
index: int = 0

while True:
    command = commands[index]
    index += 1
    print(f"收到命令：{command}")

    if command == "退出":
        print("已退出")
        break
```

实际输出：

```text
收到命令：查库存
收到命令：查说明书
收到命令：退出
已退出
```

### 高阶用法

条件表达式（一行 `if / else`）与链式比较：

```python
stock: int = 0
status: str = "有货" if stock > 0 else "缺货"
print(status)
print(0 <= 5 <= 100)
print(0 <= 150 <= 100)
```

实际输出：

```text
缺货
True
False
```

`0 <= stock <= 100` 等价于 `0 <= stock and stock <= 100`，只写一次 `stock`。

真值判断：空列表、空字符串直接放进 `if`，不用写 `len(lines) == 0`：

```python
lines: list[str] = []
if not lines:
    print("说明书是空的")
else:
    print("有内容")

lines = ["适应症：感冒"]
if lines:
    print("有内容", len(lines))
```

实际输出：

```text
说明书是空的
有内容 1
```

`break` 只跳出**最内层**循环；`while True` + `break` 是「至少执行一次、满足条件再退出」的常见写法（上面的命令循环就是）。双层循环里 `break` 的边界：

```python
for form in ["片剂", "胶囊"]:
    for spec in ["0.25g", "0.5g"]:
        if spec == "0.5g":
            break
    print("form =", form, "spec =", spec)
```

实际输出：

```text
form = 片剂 spec = 0.5g
form = 胶囊 spec = 0.5g
```

`pass` 和 `...` 都是空语句占位，`def` 里先用 `pass` 占着位置不报错：

```python
def validate_instruction(lines: list[str]) -> None:
    pass

def validate_stock(stock: int) -> None:
    ...
```

### 注意事项

`input()` 返回的永远是 `str`，要算数必须显式转换。比如库存录入拿到的是字符串 `"5"`，直接和数字比大小会抛：

```python
stock_text: str = "5"          # 相当于 input() 的返回值
print(stock_text > 10)
```

实际报错：

```text
TypeError: '>' not supported between instances of 'str' and 'int'
```

缩进用 4 个空格（PEP 8），不要混 Tab 和空格；`elif` 不是 `else if`；比较用 `==`，写成 `if x = 1` 会报：

```text
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

**真值判断的坑**：`if x:` 会把 `0`、`""`、`[]`、`{}`、`None` 都当假。当「0 或空」是合法值时，用 `is not None` 判断「有没有记录」：

```python
def get_stock(drug_id: str) -> int | None:
    return {"D001": 0, "D002": 5}.get(drug_id)

for drug_id in ["D001", "D002", "D999"]:
    stock = get_stock(drug_id)
    if stock is not None:
        print(drug_id, "有记录，库存", stock)
    else:
        print(drug_id, "没有记录")
```

实际输出：

```text
D001 有记录，库存 0
D002 有记录，库存 5
D999 没有记录
```

哪些值算假？跑一遍最直观：

```python
for v in [0, "", [], {}, None, "0", [0]]:
    print(repr(v), "->", bool(v))
```

实际输出：

```text
0 -> False
'' -> False
[] -> False
{} -> False
None -> False
'0' -> True
[0] -> True
```

### 面试（简版）

- 考点：真值判断与 `is None` 的区别；`elif` 链；`break` / `continue` / `pass` 的区别
- 答案：`if x:` 走真值判断，`0` / `""` / `[]` / `{}` / `None` 都为假；`if x is not None:` 只判断「是不是 None」。`0` 或空列表是合法值时（库存为 0、说明书没有内容），用 `is not None` 区分「没有记录」和「记录的值是空」。`break` 跳出当前最内层循环，`continue` 跳过本次循环，`pass` 什么也不做
- 佐证代码：`get_stock("D001")` 返回 `0`，`if stock is not None` 输出 `D001 有记录，库存 0`；`get_stock("D999")` 返回 `None` 输出 `D999 没有记录`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：`if x:` 和 `if x is not None:` 有什么区别？
>
> ✅ 你可以这样答：`if x:` 走的是真值判断，`0`、`""`、`[]`、`{}`、`None` 都为假；`if x is not None:` 只判断「是不是 None」。当 `0` 或空列表是合法值时，要用 `is not None` 区分「没有记录」和「记录的值是空」。
>
> 🎁 想加分：`bool(0)`、`bool("")`、`bool([])`、`bool({})`、`bool(None)` 都是 `False`，而 `bool("0")`、`bool([0])` 是 `True`——字符串 `"0"` 不是数字 0，非空容器也不是空。

---

## 🔁 for 为什么不是计数循环，索引去哪了

### 定义

Python 的 `for x in xs` 遍历的是**可迭代对象里的元素**，不是索引，也没有 C 风格的三段式 `for (let i = 0; i < n; i++)`。需要索引时用 `enumerate(xs)`；同时遍历多个序列用 `zip(a, b)`；要计数循环写 `for i in range(n)`——`range()` 是**惰性对象**，不是列表，不会一次建出整个序列。

为什么这样设计：绝大多数循环是「对每个元素做事」，索引是少数需求；这也让自定义对象只要实现迭代协议就能被 `for` 遍历（第 10 篇）。

**JS 对照**：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；`lines.entries()` ↔ `enumerate(lines)`；`for...of` ↔ `for x in`。

### 基本使用

`enumerate` 拿索引、`zip` 并行遍历、`reversed` 反转：

```python
lines: list[str] = ["适应症：感冒", "用法用量：每日两次"]
for i, line in enumerate(lines):
    print(i, line)

forms: list[str] = ["片剂", "胶囊"]
specs: list[str] = ["0.25g", "0.5g"]
for i, (form, spec) in enumerate(zip(forms, specs)):
    print(i, form, spec)

print(list(reversed(lines)))
```

实际输出：

```text
0 适应症：感冒
1 用法用量：每日两次
0 片剂 0.25g
1 胶囊 0.5g
['用法用量：每日两次', '适应症：感冒']
```

一句话：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；需要索引时用 `enumerate(xs)`，同时遍历多个用 `zip(a, b)`，`range()` 是惰性对象不是列表。

试一试：把 `enumerate(lines)` 换成 `lines` 直接遍历，看输出少了什么；再加 `start=1` 看编号从几开始。

```python
lines: list[str] = ["适应症：感冒", "用法用量：每日两次"]
for line in lines:
    print(line)
for i, line in enumerate(lines, start=1):
    print(i, line)
```

实际输出：

```text
适应症：感冒
用法用量：每日两次
1 适应症：感冒
2 用法用量：每日两次
```

直接遍历 `lines` 只有内容、没有索引；`enumerate(lines, start=1)` 的编号从 1 开始。

### 高阶用法

`enumerate(xs, start=1)` 直接生成从 1 开始的编号，配合 `dict(enumerate(...))` 一行建出「编号 → 内容」的映射；`zip(a, b, strict=True)` 在两边长度不一致时直接抛 `ValueError`，避免静默截断（Python 3.10+）：

```python
lines: list[str] = ["适应症：感冒", "用法用量：每日两次"]
print(list(enumerate(lines, start=1)))
print(dict(enumerate(lines, start=1)))
try:
    print(list(zip(lines, ["适应症"], strict=True)))
except ValueError as e:
    print(type(e).__name__, e)
```

实际输出：

```text
[(1, '适应症：感冒'), (2, '用法用量：每日两次')]
{1: '适应症：感冒', 2: '用法用量：每日两次'}
ValueError zip() argument 2 is shorter than argument 1
```

`range` 只占常量内存，不要为了「先看一眼」去 `list(range(...))`。

试一试：把 `strict=True` 去掉，看 `zip(lines, ["适应症"])` 是不是静默只返回一项。

```python
print(list(zip(lines, ["适应症"])))
```

实际输出：

```text
[('适应症：感冒', '适应症')]
```

去掉 `strict=True` 之后，`zip` 按最短的那个序列截断，多出来的 `"用法用量：每日两次"` 被静默丢掉。

### 注意事项

坑：边遍历 list 边 `remove` 元素，结果跳过了相邻元素。原因：遍历依赖索引，删除后后面的元素前移、索引错位。修正：遍历副本 `for x in xs[:]`，或者用推导式新建列表：

```python
indications: list[str] = ["感冒", "发热", "发热", "头痛"]
for item in indications:        # 错误：边遍历边删，相邻元素被跳过
    if item == "发热":
        indications.remove(item)
print(indications)              # ['感冒', '发热', '头痛']

indications = ["感冒", "发热", "发热", "头痛"]
for item in indications[:]:     # 正确：遍历副本
    if item == "发热":
        indications.remove(item)
print(indications)              # ['感冒', '头痛']
```

实际输出：

```text
['感冒', '发热', '头痛']
['感冒', '头痛']
```

更 Python 的做法是不原地改，用推导式一行得到新列表：

```python
print([item for item in ["感冒", "发热", "发热", "头痛"] if item != "发热"])
```

实际输出：

```text
['感冒', '头痛']
```

### 面试（简版）

- 考点：Python 的 `for` 与 JS 的 `for` 的本质区别；需要索引怎么办
- 答案：Python 的 `for` 遍历可迭代对象的元素，不是计数循环；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，要计数循环写 `for i in range(n)`
- 佐证代码：`for i, line in enumerate(lines)` 输出 `0 适应症：感冒` / `1 用法用量：每日两次`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？
>
> ✅ 你可以这样答：Python 的 `for x in xs` 遍历的是可迭代对象的元素，不是索引，也没有 C 风格的三段式；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，计数循环写 `for i in range(n)`。
>
> 🎁 想加分：因为遍历的是元素，任何实现了迭代协议的自定义对象都能直接放进 `for`（第 10 篇）；`range()` 是惰性对象不是列表；`zip(..., strict=True)` 在长度不一致时直接抛 `ValueError`，避免静默截断。

![for 循环按「初始化、判断条件、执行循环体、更新」四步反复执行，直到条件为假才退出](https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/For-loop-diagram.svg/1280px-For-loop-diagram.svg.png)

图：经典 `for (A; B; C) D` 的执行流程——先初始化 A，再判断条件 B，条件为真就执行循环体 D、再执行更新 C，然后回到 B 继续判断，条件为假才退出。Python 的 `for...in` 没有这三段式，而是直接把可迭代对象里的元素逐个取出来。

---

## 🧩 match/case 和 switch 差在哪

### 定义

`match/case` 是**结构化模式匹配**（Python 3.10+，PEP 634）：`case` 里可以 `|` 合并多个模式、可以解包序列 / 映射、可以加 `if` 守卫——不是 JS `switch` 那种常量比较。每个 `case` 匹配成功后执行对应分支，**不需要 `break`，也没有贯穿**。

为什么这样设计：`match/case` 按「模式」而不是「值」分支，能同时做解包与守卫，避免 JS `switch` 里写一堆 `if` 判断。

**JS 对照**：`switch (form) { case '片剂': ... }` ↔ `match form: case "片剂": ...`，但 Python 的 `case` 是模式、不需要 `break`、能解包。

### 基本使用

`describe(form)`——`|` 合并、`as` 绑定、`if` 守卫、`case _` 兜底：

```python
def describe(form: str) -> str:
    match form:
        case "片剂" | "胶囊":
            return "固体制剂"
        case str() as other if other:
            return f"其他剂型：{other}"
        case _:
            return "未知"

print(describe("片剂"), describe("口服液"), describe(""))
```

实际输出：

```text
固体制剂 其他剂型：口服液 未知
```

`case "片剂" | "胶囊"` 是「或模式」；`case str() as other if other` 把值绑定到 `other` 并加守卫 `if other`（非空字符串才匹配）；`case _` 是通配符，兜底。

试一试：把 `case "片剂" | "胶囊":` 改成 `case ("片剂", "胶囊"):` 再调用 `describe("片剂")`，看是否还能匹配上。

```python
def describe_bad(form: str) -> str:
    match form:
        case ("片剂", "胶囊"):
            return "固体制剂"
        case _:
            return "其他"

print(describe_bad("片剂"))
print(describe_bad("胶囊"))
print(describe_bad(("片剂", "胶囊")))
```

实际输出：

```text
其他
其他
固体制剂
```

`("片剂", "胶囊")` 是**序列模式**，匹配的是「一个长度为 2 的序列」，不是「片剂或胶囊」——字符串 `"片剂"` 不匹配，只有传元组 `("片剂", "胶囊")` 才匹配上。要表达「或」必须用 `|`。

### 高阶用法

序列模式 `case ["clean", *paths]:` 能按位置解包命令参数，`*paths` 捕获剩余部分；顺序很重要：更具体的模式放前面，`case _:` 必须放最后：

```python
def route(command: list[str]) -> str:
    match command:
        case ["clean", *paths]:
            return f"清洗 {len(paths)} 个文件"
        case ["show", drug_id]:
            return f"查看 {drug_id}"
        case _:
            return "未知命令"

print(route(["clean", "a.md", "b.md"]))
print(route(["show", "D001"]))
```

实际输出：

```text
清洗 2 个文件
查看 D001
```

试一试：把 `route(["show", "D001"])` 改成 `route(["show"])`，看落到哪个分支。

```python
print(route(["show"]))
```

实际输出：

```text
未知命令
```

`["show"]` 只有一个元素，不匹配 `["show", drug_id]` 的「两个元素」模式，落到 `case _`。

### 注意事项

坑：把「或模式」写成布尔表达式 `case ("片剂" or "胶囊"):`——`match` 的模式语法根本不接受这种写法，直接报语法错误：

```python
for form in ("片剂", "胶囊", "颗粒"):
    match form:
        case ("片剂" or "胶囊"):
            print(form, "匹配上了")
        case _:
            print(form, "没匹配")
```

实际报错：

```text
  File "<stdin>", line 3
    case ("片剂" or "胶囊"):
               ^^
SyntaxError: invalid syntax
```

正确的「或模式」是 `|`：

```python
for form in ("片剂", "胶囊", "颗粒"):
    match form:
        case "片剂" | "胶囊":
            print(form, "匹配上了")
        case _:
            print(form, "没匹配")
```

实际输出：

```text
片剂 匹配上了
胶囊 匹配上了
颗粒 没匹配
```

### 面试（简版）

- 考点：`match/case` 与 `switch` 的差异；`|` 在模式里的含义
- 答案：`match/case` 是结构化模式匹配，`case` 支持 `|` 合并、序列 / 映射解包、`if` 守卫，不需要 `break`，也没有贯穿；`|` 是或模式，不能写成 `("片剂" or "胶囊")`
- 佐证代码：`describe("片剂")` 输出 `固体制剂`，`describe("口服液")` 走守卫分支输出 `其他剂型：口服液`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：`match/case` 和 `switch` 差在哪？`|` 在 `case` 里是什么意思？
>
> ✅ 你可以这样答：`switch` 是常量比较、要 `break` 防止贯穿；`match/case` 是结构化模式匹配，`case` 里能用 `|` 合并多个模式、能解包序列和映射、能加 `if` 守卫，匹配一个就结束，没有贯穿。`|` 是或模式，`case "片剂" | "胶囊":` 表示片剂或胶囊，不能写成 `case ("片剂" or "胶囊"):`。
>
> 🎁 想加分：`case ("片剂", "胶囊"):` 是序列模式（匹配长度为 2 的序列），不是「或」——传 `"片剂"` 匹配不上；`case _` 是通配符，要放最后。

![条件判断流程图：条件 A 为真走 Then 分支 B，为假走 Else 分支 C，两条分支最后汇合](https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/If-Then-Else-diagram.svg/1280px-If-Then-Else-diagram.svg.png)

图：`IF (A = TRUE) Then B Else C` 的条件分支流程——条件 A 为真走 Then 分支 B，为假走 Else 分支 C。`if / elif / else` 与 `match/case` 都是条件分支，区别是 `match/case` 拿「模式」去匹配，而不是拿常量做相等比较。

---

## 🔍 循环后面的 else 什么时候执行

### 定义

`for...else` / `while...else` 的 `else` 在**循环正常结束、没被 `break` 打断**时执行：把「找遍了没找到」这种逻辑从「标志变量」里解放出来，常用于搜索。语义更接近 `try...else`（没抛异常才执行）。

为什么这样设计：搜索场景里「找到了就 `break`，循环走完还没找到才进 `else`」——不用维护 `found = False` 标志变量。

**JS 对照**：JS 里没有对应语法，只能用 `found` 标志变量 + 循环后判断。

### 基本使用

两个在说明书行里找「禁忌」章节的循环：

```python
lines: list[str] = ["适应症", "感冒", "用法用量", "每日两次"]
for line in lines:
    if line == "禁忌":
        print("找到禁忌章节")
        break
else:
    print("没有禁忌章节")

lines = ["适应症", "感冒", "禁忌", "尚不明确"]
for line in lines:
    if line == "禁忌":
        print("找到禁忌章节")
        break
else:
    print("没有禁忌章节")
```

实际输出：

```text
没有禁忌章节
找到禁忌章节
```

第一个循环没找到「禁忌」章节、正常走完，执行 `else` 输出 `没有禁忌章节`；第二个循环找到「禁忌」后 `break`，`else` 不执行。

试一试：把第二个循环的 `break` 删掉，看 `else` 是否也被执行。

```python
lines: list[str] = ["适应症", "感冒", "禁忌", "尚不明确"]
for line in lines:
    if line == "禁忌":
        print("找到禁忌章节")
else:
    print("没有禁忌章节")
```

实际输出：

```text
找到禁忌章节
没有禁忌章节
```

没有 `break`，循环正常结束，`else` 照样执行——`else` 只关心「有没有被 `break` 打断」，不关心「有没有找到」。

### 高阶用法

`continue` 不影响 `else`——只有 `break` 会跳过它；搜索「说明书里有没有禁忌章节」是典型用法：

```python
lines: list[str] = ["适应症：感冒", "用法用量：每日两次"]
for i, line in enumerate(lines, start=1):
    if line.startswith("禁忌"):
        print("禁忌在第", i, "行")
        break
else:
    print("没有找到禁忌章节")
```

实际输出：

```text
没有找到禁忌章节
```

`while...else` 同理：条件自然变假时执行 `else`，`break` 则跳过；`try...else` 也是「没走异常分支才执行」的同一思路。

试一试：在 `lines` 里加一行 `"禁忌：尚不明确"`，看 `else` 是否不再执行。

```python
lines: list[str] = ["适应症：感冒", "禁忌：尚不明确", "用法用量：每日两次"]
for i, line in enumerate(lines, start=1):
    if line.startswith("禁忌"):
        print("禁忌在第", i, "行")
        break
else:
    print("没有找到禁忌章节")
```

实际输出：

```text
禁忌在第 2 行
```

找到后 `break`，`else` 不执行。

### 注意事项

`else` 的缩进要和 `for` / `while` 对齐，不要和循环体里的 `if` 对齐——对齐错位会让「没找到」的逻辑永远不执行，或者变成 `if` 的 `else`。

循环体里用 `return` 退出函数时，`else` 同样不会执行；`else` 只关心「有没有 `break`」。

### 面试（简版）

- 考点：循环 `else` 的执行时机；与 `try...else` 的相似之处
- 答案：`else` 在循环「正常结束、没有被 `break` 打断」时执行；语义上等价于「找遍了没找到」的分支，和 `try...else`（没抛异常才执行）是同一思路
- 佐证代码：第一个循环（没有「禁忌」章节）输出 `没有禁忌章节`，第二个循环（有「禁忌」章节）`break` 后只输出 `找到禁忌章节`、不执行 `else`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：循环的 `else` 什么时候执行？它和 `try...else` 有什么相似之处？
>
> ✅ 你可以这样答：`for...else` / `while...else` 的 `else` 在循环「正常结束、没有被 `break` 打断」时执行；循环体里 `break` 跳出或 `return` 退出函数，`else` 都不会执行。它和 `try...else`（没有抛异常才执行）是同一思路：描述「没有走异常 / 中断分支」时该做的事。
>
> 🎁 想加分：`continue` 不影响 `else`；典型用法是「搜索」——找到了就 `break`，循环走完还没找到才进 `else`，不用维护 `found` 标志变量。

![while 循环流程图：每次先判断条件 A，为真就执行循环体 B 再回到条件判断，条件为假才退出](https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/While-loop-diagram.svg/1280px-While-loop-diagram.svg.png)

图：`While (A = TRUE) Do B` 的循环流程——每次先判断条件 A，为真就执行循环体 B 再回到条件判断，直到条件为假才退出。`while...else` 的 `else` 走的正是「条件为假、正常退出」这条路；如果中途 `break`，就走另一条出口。

---

## 🛠 线上 / 生产环境最佳用法

- 遍历时要行号 → 用 `enumerate` 而不是手写计数器 → `for i, line in enumerate(lines, start=1)` → 不用维护索引变量，也不会漏 `i += 1`
- 同时遍历多个序列 → `zip(a, b, strict=True)` → `for form, spec in zip(forms, specs, strict=True)` → 长度不一致时直接报错，不静默截断
- 边遍历边删除 → 遍历副本或新建列表 → `for item in indications[:]:` → 删除会让索引错位、跳过相邻元素
- 多分支且要解包 → `match/case` → `case ["clean", *paths]:` → 比 `if / elif` 链更能表达结构
- 搜索循环 → 用 `for...else` → `for line in lines: ... else: print("没有禁忌章节")` → 不用 `found` 标志变量

落地：`druglabel/clean.py` 增加 `parse_sections`——按「适应症 / 用法用量 / 禁忌 / 不良反应 / 贮藏」标题切分说明书。落地代码以临时脚本方式运行验证（与第 02、03、04 篇一致，不建 `src/` 包）；阶段末把被复用的模块搬进 `apps/api`。

```python
# druglabel/clean.py（续）：按章节标题切分说明书
_SECTION_TITLES: tuple[str, ...] = ("适应症", "用法用量", "禁忌", "不良反应", "贮藏")


def parse_sections(lines: list[str]) -> dict[str, list[str]]:
    """把说明书行按章节标题切成 {标题: [行]}；标题不在已知列表里的归入空串键。"""
    sections: dict[str, list[str]] = {}
    current = ""
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        matched = next((t for t in _SECTION_TITLES if line.startswith(t)), "")
        if matched:
            current = matched
            sections.setdefault(current, [])
            continue
        sections.setdefault(current, []).append(line)
    return sections
```

跑一下落地代码——标题单独占一行、内容在后面的行：

```python
sample: list[str] = [
    "适应症",
    "感冒、发热",
    "用法用量",
    "每日两次",
    "禁忌",
    "尚不明确",
    "不良反应",
    "偶见皮疹",
    "贮藏",
    "密封保存",
]
print(parse_sections(sample))
```

实际输出：

```text
{'适应症': ['感冒、发热'], '用法用量': ['每日两次'], '禁忌': ['尚不明确'], '不良反应': ['偶见皮疹'], '贮藏': ['密封保存']}
```

注意：`parse_sections` 用 `line.startswith(t)` 判断标题，如果标题和内容写在同一行（比如 `"适应症：感冒"`），整行会被当作标题行、冒号后的内容被丢掉——实测对五个「标题：内容」同行的样本，返回的五个章节都是空列表：

```text
{'适应症': [], '用法用量': [], '禁忌': [], '不良反应': [], '贮藏': []}
```

所以要么让标题单独占一行（上面的样本），要么在切分前先按 `：` 拆开——这是拿到真实数据时要先确认的输入格式。

改一改落地代码：把 `parse_sections` 改成 `match/case` 实现，用守卫模式 `case str() as s if s.startswith(_SECTION_TITLES):`：

```python
def parse_sections_match(lines: list[str]) -> dict[str, list[str]]:
    sections: dict[str, list[str]] = {}
    current = ""
    for raw in lines:
        line = raw.strip()
        match line:
            case "":
                continue
            case str() as s if s.startswith(_SECTION_TITLES):
                current = next(t for t in _SECTION_TITLES if s.startswith(t))
                sections.setdefault(current, [])
            case _:
                sections.setdefault(current, []).append(line)
    return sections
```

同一份 `sample` 跑出来：

```text
{'适应症': ['感冒、发热'], '用法用量': ['每日两次'], '禁忌': ['尚不明确'], '不良反应': ['偶见皮疹'], '贮藏': ['密封保存']}
```

`match/case` 版本把三种情况拆成三个模式：空行 `case ""`、标题行守卫模式、其余内容行 `case _`——和 `if / continue` 版本等价，但分支更直观。注意 `str.startswith` 接受元组参数，所以 `s.startswith(_SECTION_TITLES)` 一行就能判断「是不是已知标题」。

---

## 🧩 扩展

- 生成器与 `itertools`：留第 10 篇
- 迭代协议（`__iter__` / `__next__`）：留第 10 篇
- `match/case` 的完整模式语法（类模式、OR 模式、AS 模式）：Python 官方文档「复合语句 · match」按需查
- `if / elif / else` 与 `and` / `or` / `not` 的短路求值：Python 官方文档「更多控制流工具」按需查

边界说明：本篇把 `if / elif / else`、`while`、`for...in`、`break / continue / pass`、`enumerate / zip / range`、`match/case`、循环 `else` 一次讲清。迭代协议与生成器留第 10 篇；`itertools` 留第 10 篇。

留一道开放题，欢迎在评论区写下你的答案：

> `parse_sections` 现在按 `line.startswith(t)` 判断标题，遇到 `"适应症：感冒"` 这种「标题：内容」同行的说明书会把内容丢掉。你会怎么改，让它既能处理「标题单独一行」又能处理「标题：内容」同行？提示：先按 `：` 切一下，再分别走标题分支和内容分支——第 10 篇的迭代协议和生成器会让这种「逐行状态机」写得更顺。

---

## 📌 小结

### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `if / else if / else` ↔ `if / elif / else` | `for` 没有 C 风格三段式，遍历的是元素；需要索引用 `enumerate` | `for...else` / `while...else`：循环「正常结束」时执行，`break` 则不执行 |
| `break` / `continue` | `match/case` 是模式匹配（可解包、可守卫），不只是常量比较 | `range()` 是惰性对象，不是列表 |

- 用 `enumerate` / `zip` 替代索引循环
- 遍历时不要修改正在遍历的容器
- 循环 `else` 在「没 `break`」时执行

**产出物**：`druglabel/clean.py`（`parse_sections`）

---

## 💬 面试核心问

**面试核心问 1：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？**

> 💬 **面试官**：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？
>
> ✅ **标准答案**：Python 的 `for x in xs` 遍历的是可迭代对象的元素，不是索引，也没有 C 风格的三段式；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，计数循环写 `for i in range(n)`。因为遍历的是元素，任何实现了迭代协议的自定义对象都能直接放进 `for`（第 10 篇）。
>
> 🎁 **加分答案**：`range()` 是惰性对象不是列表，不会一次建出整个序列；`zip(..., strict=True)` 在长度不一致时直接抛 `ValueError`，避免静默截断。
>
> 🔧 **真实案例**：`for i, line in enumerate(lines)` 输出 `0 适应症：感冒` / `1 用法用量：每日两次`；`enumerate(zip(forms, specs))` 同时拿到行号、剂型和规格，输出 `0 片剂 0.25g` / `1 胶囊 0.5g`。

**面试核心问 2：边遍历边删除元素会出什么问题？怎么解决？**

> 💬 **面试官**：边遍历边删除元素会出什么问题？怎么解决？
>
> ✅ **标准答案**：遍历依赖索引，删除元素后后面的元素前移，索引错位，导致相邻元素被跳过、或访问越界。解决：遍历副本 `for x in xs[:]`，或者用推导式新建一个列表，或者倒序遍历。
>
> 🎁 **加分答案**：更 Python 的做法是不原地改——`[x for x in xs if x != 2]` 一行得到新列表，既不会错位，也符合「遍历时不要修改正在遍历的容器」这条习惯。
>
> 🔧 **真实案例**：`indications = ["感冒", "发热", "发热", "头痛"]` 边遍历边 `remove("发热")` 之后 `print(indications)` 输出 `['感冒', '发热', '头痛']`（漏掉一个「发热」）；改成 `for item in indications[:]` 后输出 `['感冒', '头痛']`；推导式 `[item for item in indications if item != "发热"]` 同样输出 `['感冒', '头痛']`。

**面试核心问 3：循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？**

> 💬 **面试官**：循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？
>
> ✅ **标准答案**：`for...else` / `while...else` 的 `else` 在循环「正常结束、没有被 `break` 打断」时执行；循环体里用 `return` 退出函数或 `break` 跳出，`else` 都不会执行。它和 `try...else`（没有抛异常才执行）是同一思路：描述「没有走异常 / 中断分支」时该做的事。
>
> 🎁 **加分答案**：`continue` 不影响 `else`；典型用法是「搜索」——找到了就 `break`，循环走完还没找到才进 `else`，不用维护 `found` 标志变量。
>
> 🔧 **真实案例**：没有「禁忌」章节的 `lines` 循环输出 `没有禁忌章节`；含「禁忌」章节的 `lines` 循环 `break` 后输出 `找到禁忌章节`，`else` 没有执行。

**面试核心问 4：Python 里哪些值算 `False`？`if x:` 和 `if x is not None:` 怎么选？**

> 💬 **面试官**：Python 里哪些值算 `False`？`if x:` 和 `if x is not None:` 怎么选？
>
> ✅ **标准答案**：`0`、`0.0`、`""`、`[]`、`{}`、`()`、`set()`、`None`、`False` 都为假，其余为真；`if x:` 走真值判断，`if x is not None:` 只判断「是不是 None」。当 `0` 或空容器是合法值时（库存为 0、说明书没有内容），用 `is not None` 区分「没有记录」和「记录的值是空」。
>
> 🎁 **加分答案**：`bool("0")` 是 `True`——字符串 `"0"` 不是数字 0；`bool([0])` 也是 `True`——非空容器就是真。所以从接口或表单拿到的字符串 `"0"` / `"false"` 要显式转换，不能直接塞进 `if`。
>
> 🔧 **真实案例**：`get_stock("D001")` 返回 `0`，`if stock is not None` 输出 `D001 有记录，库存 0`；`get_stock("D999")` 返回 `None` 输出 `D999 没有记录`。真值表跑出来 `0 -> False`、`'' -> False`、`[] -> False`、`{} -> False`、`None -> False`、`'0' -> True`、`[0] -> True`。

### 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|--------|-----------|---------|
| 真值判断 | `0` / `""` / `[]` / `{}` / `None` 为假；`"0"`、`[0]` 为真 | 必考 |
| `if x:` vs `is not None` | 0 或空容器是合法值时用 `is not None` | 高频 |
| `elif` | 不是 `else if`；缩进划分代码块；`==` 不是 `=` | 高频 |
| `break` / `continue` / `pass` | 跳出最内层循环 / 跳过本次 / 空语句占位 | 高频 |
| `for...in` | 遍历可迭代对象的元素，不是计数循环 | 必考 |
| `enumerate` | 同时拿到索引和元素；`start=1` 从 1 开始编号 | 必考 |
| `zip` | 并行遍历多个序列；`strict=True` 长度不一致抛 `ValueError` | 高频 |
| `range()` | 惰性对象不是列表；左闭右开 | 高频 |
| 边遍历边删 | 索引错位跳过相邻元素；遍历副本或推导式 | 必考 |
| `match/case` | 结构化模式匹配；`\|` 或模式、序列解包、`if` 守卫；无贯穿、不需要 `break` | 必考 |
| `case "片剂" \| "胶囊"` | 或模式；`case ("片剂" or "胶囊"):` 直接 `SyntaxError` | 高频 |
| `case _` | 通配符，必须放最后 | 高频 |
| 循环 `else` | 循环正常结束、没被 `break` 打断时执行；`continue` 不影响 | 必考 |
| `for...else` 与 `try...else` | 同一思路：没走异常 / 中断分支才执行 | 高频 |

---

## 📚 参考

- https://www.runoob.com/python3/python3-conditional-statements.html
- https://www.runoob.com/python3/python3-loop.html
- https://docs.python.org/zh-cn/3/tutorial/controlflow.html
- https://docs.python.org/zh-cn/3/reference/compound_stmts.html#the-match-statement
- https://peps.python.org/pep-0634/
- https://docs.python.org/zh-cn/3/index.html

---

> 🔖 这是「Python 学习路线」的第 5 篇。上一篇：《容器、推导式与 dataclasses》；下一篇预告：《函数、作用域与 functools》
