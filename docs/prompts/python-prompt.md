# prompt

```text
/publish 下面我们规划 Python 学习路线 阶段的第 5 篇文章，具体如下：
{{
第 05 篇：条件与循环：`for...in`、`match/case` 与循环的 `else`

**副标题**：Python 的 `for` 不是计数循环，是「遍历任何可迭代对象」——而循环还能带 `else`

**学习目标**：能写 `if / elif / else`、`for / while`、`break / continue`；能解释 `for...in` 遍历的是可迭代对象而不是索引；能用 `match/case` 做结构化分支；能说清循环 `else` 的执行时机

**前置准备**：第 04 篇；预计 1.5 小时；notebook：`labs/python/notebooks/05-control-flow.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇只讲控制流写法。`range` / `enumerate` / `zip` 的「循环技巧」在这里顺带讲；迭代协议本身留第 10 篇。

#### 一、开篇：终点图与问题

- 场景：遍历说明书行号与内容、按剂型分支处理——Node 里你会 `for (let i = 0; ...)`、`for...of` + `entries()`、`switch`
- 你熟悉的代码：`for (const [i, line] of lines.entries())`、`switch (form) { case '片剂': ... }`
- 本篇终点图：读完后 `druglabel/clean.py` 多出 `parse_sections(lines)`，把说明书行按「适应症 / 用法用量 / 禁忌」等标题切成 `{标题: [行]}` 的字典；对应 JS 里 `lines.entries()` + `switch` 的分支遍历
- 学习目标复述：① 写 `if / elif / else`、`for / while`、`break / continue`；② 解释 `for...in` 遍历的是可迭代对象而不是索引；③ 用 `match/case` 做结构化分支；④ 说清循环 `else` 的执行时机

#### 二、知识点 1：`for` 为什么不是计数循环，索引去哪了

##### 定义

- Python 的 `for x in xs` 遍历的是「可迭代对象」里的元素，不是索引；需要索引时用 `enumerate(xs)`，同时遍历多个用 `zip(a, b)`，`range(n)` 是惰性对象不是列表
- 为什么这样设计：绝大多数循环都是「对每个元素做事」，索引是少数需求；这也让自定义对象只要实现迭代协议就能被 `for`（第 10 篇）
- JS 对照：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；`lines.entries()` ↔ `enumerate(lines)`；`for...of` ↔ `for x in`

##### 基本使用

- 代码：

```python
# notebook cell 2.1
lines = ["适应症：感冒", "用法用量：每日两次"]
for i, line in enumerate(lines):
    print(i, line)
for i, (a, b) in enumerate(zip(lines, ["a", "b"])):
    print(i, a, b)
print(list(reversed(lines)))
```

- 输出：待 notebook 实际运行回填（预期 `0 适应症：感冒` / `1 用法用量：每日两次`；`0 适应症：感冒 a` / `1 用法用量：每日两次 b`；`['用法用量：每日两次', '适应症：感冒']`）
- 一句话：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；需要索引时用 `enumerate(xs)`，同时遍历多个用 `zip(a, b)`，`range()` 是惰性对象不是列表
- 🧪 试一试：把 `enumerate(lines)` 换成 `lines` 直接遍历，看输出少了什么；再加 `start=1` 看编号从几开始

##### 高阶用法

- `enumerate(xs, start=1)` 直接生成从 1 开始的编号，配合 `dict(enumerate(...))` 一行建出「编号 → 内容」的映射
- `zip(a, b, strict=True)` 在两边长度不一致时直接抛 `ValueError`，避免静默截断（Python 3.10+）；`range` 只占常量内存，不要为了「先看一眼」去 `list(range(...))`

```python
# notebook cell 2.1-高阶
lines = ["适应症：感冒", "用法用量：每日两次"]
print(list(enumerate(lines, start=1)))
print(dict(enumerate(lines, start=1)))
try:
    print(list(zip(lines, ["a"], strict=True)))
except ValueError as e:
    print(type(e).__name__, e)
```

- 输出：待 notebook 实际运行回填（预期 `[(1, '适应症：感冒'), (2, '用法用量：每日两次')]`；`{1: '适应症：感冒', 2: '用法用量：每日两次'}`；第三行抛 `ValueError` 并打印其信息）
- 🧪 试一试：把 `strict=True` 去掉，看 `zip(lines, ["a"])` 是不是静默只返回一项

##### 注意事项

- 坑：边遍历 list 边 `remove` 元素，结果跳过了相邻元素。非预期输出。修正：遍历副本 `for x in xs[:]` 或推导式新建列表。原因：遍历依赖索引，删除后索引错位

```python
xs = [1, 2, 2, 3]
for x in xs:            # 错误：边遍历边删，相邻元素被跳过
    if x == 2:
        xs.remove(x)
print(xs)               # [1, 2, 3]

xs = [1, 2, 2, 3]
for x in xs[:]:         # 正确：遍历副本
    if x == 2:
        xs.remove(x)
print(xs)               # [1, 3]
```

##### 面试（简版）

- 考点：Python 的 `for` 与 JS 的 `for` 的本质区别；需要索引怎么办
- 答案：Python 的 `for` 遍历可迭代对象的元素，不是计数循环；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，要计数循环写 `for i in range(n)`
- 佐证代码：cell 2.1 的 `for i, line in enumerate(lines)` 输出 `0 适应症：感冒` / `1 用法用量：每日两次`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`match/case` 和 `switch` 差在哪

##### 定义

- `match/case` 是结构化模式匹配：`case` 里可以 `|` 合并多个模式、可以解包序列 / 映射、可以加 `if` 守卫——不是 JS `switch` 那种常量比较
- 为什么这样设计：`match/case` 按「模式」而不是「值」分支，能同时做解包与守卫，避免 JS `switch` 里写一堆 `if` 判断
- JS 对照：`switch (form) { case '片剂': ... }` ↔ `match form: case "片剂": ...`，但 Python 的 `case` 是模式、不需要 `break`、能解包

##### 基本使用

- 代码：

```python
# notebook cell 2.2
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

- 输出：待 notebook 实际运行回填（预期 `固体制剂 其他剂型：口服液 未知`）
- 一句话：`switch` ↔ `match/case`，但 `case` 是模式匹配（可 `|` 合并、可解包、可加 `if` 守卫），不是常量比较；`case 1 | 2:` 不能写成 `case (1 or 2):`
- 🧪 试一试：把 `case "片剂" | "胶囊":` 改成 `case ("片剂", "胶囊"):` 再调用 `describe("片剂")`，看是否还能匹配上

##### 高阶用法

- 序列模式 `case ["clean", *paths]:` 能按位置解包命令参数，`*paths` 捕获剩余部分；映射模式 `case {"size": size}:` 按 key 取值
- 顺序很重要：`case _:` 必须放最后，`case str() as other if other:` 这类带守卫的模式要放在更具体的字面量模式之后

```python
# notebook cell 2.2-高阶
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

- 输出：待 notebook 实际运行回填（预期 `清洗 2 个文件`；`查看 D001`）
- 🧪 试一试：把 `route(["show", "D001"])` 改成 `route(["show"])`，看落到哪个分支

##### 注意事项

- 坑：`match x: case 1 | 2:` 写成 `case (1 or 2):`。真实报错或永远不匹配。修正：`|` 是「或模式」。原因：`match` 里是模式语法，不是布尔表达式

```python
x = 2
match x:
    # 错误：case (1 or 2) 是布尔表达式求值成 1，只有 x == 1 才匹配
    # case (1 or 2):
    # 正确：| 是「或模式」
    case 1 | 2:
        print("匹配上了")
```

##### 面试（简版）

- 考点：`match/case` 与 `switch` 的差异；`|` 在模式里的含义
- 答案：`match/case` 是结构化模式匹配，`case` 支持 `|` 合并、序列 / 映射解包、`if` 守卫，不需要 `break`，也没有贯穿；`|` 是或模式，不能写成 `(1 or 2)`
- 佐证代码：cell 2.2 的 `describe("片剂")` 输出 `固体制剂`，`describe("口服液")` 走守卫分支输出 `其他剂型：口服液`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：循环后面的 `else` 什么时候执行

##### 定义

- `for...else` / `while...else` 的 `else` 在「循环正常结束、没被 `break` 打断」时执行，把「找遍了没找到」从标志变量里解放出来
- 为什么这样设计：把「找遍了没找到」这种逻辑从「标志变量」里解放出来，常用于搜索；语义更接近 `try...else`
- JS 对照：JS 里没有对应语法，只能用 `found` 标志变量 + 循环后判断

##### 基本使用

- 代码：

```python
# notebook cell 2.3
for x in [1, 3, 5]:
    if x % 2 == 0:
        print("找到偶数", x)
        break
else:
    print("没找到偶数")

for x in [1, 2, 5]:
    if x % 2 == 0:
        print("找到偶数", x)
        break
else:
    print("没找到偶数")
```

- 输出：待 notebook 实际运行回填（预期 `没找到偶数` / `找到偶数 2`）
- 一句话：`for...else` 的 `else` 在「循环没被 `break` 打断」时执行，把「找遍了没找到」从标志变量里解放出来；`while...else` 同理
- 🧪 试一试：把第二个循环的 `break` 删掉，看 `else` 是否也被执行

##### 高阶用法

- `continue` 不影响 `else`——只有 `break` 会跳过它；搜索「说明书里有没有禁忌章节」是典型用法
- `while...else` 同理：条件自然变假时执行 `else`，`break` 则跳过；`try...else` 也是「没走异常分支才执行」的同一思路

```python
# notebook cell 2.3-高阶
lines = ["适应症：感冒", "用法用量：每日两次"]
for i, line in enumerate(lines, start=1):
    if line.startswith("禁忌"):
        print("禁忌在第", i, "行")
        break
else:
    print("没有找到禁忌章节")
```

- 输出：待 notebook 实际运行回填（预期 `没有找到禁忌章节`）
- 🧪 试一试：在 `lines` 里加一行 `"禁忌：尚不明确"`，看 `else` 是否不再执行

##### 注意事项

- 注意：`else` 缩进要和 `for` / `while` 对齐，不要和循环体里的 `if` 对齐——对齐错位会让「没找到」的逻辑永远不执行
- 循环体里用 `return` 退出函数时，`else` 同样不会执行；`else` 只关心「有没有 `break`」

##### 面试（简版）

- 考点：循环 `else` 的执行时机；与 `try...else` 的相似之处
- 答案：`else` 在循环「正常结束、没有被 `break` 打断」时执行；语义上等价于「找遍了没找到」的分支，和 `try...else`（没抛异常才执行）是同一思路
- 佐证代码：cell 2.3 第一个循环输出 `没找到偶数`，第二个循环 `break` 后只输出 `找到偶数 2`、不执行 `else`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 遍历时要行号 → 用 `enumerate` 而不是手写计数器 → `for i, line in enumerate(lines, start=1)` → 不用维护索引变量，也不会漏 `i += 1`
  - 同时遍历多个序列 → `zip(a, b, strict=True)` → `for a, b in zip(lines, expected, strict=True)` → 长度不一致时直接报错，不静默截断
  - 边遍历边删除 → 遍历副本或新建列表 → `for x in xs[:]:` → 删除会让索引错位、跳过相邻元素
  - 多分支且要解包 → `match/case` → `case ["clean", *paths]:` → 比 `if / elif` 链更能表达结构
  - 搜索循环 → 用 `for...else` → `for x in xs: ... else: print("没找到")` → 不用 `found` 标志变量
- 落地：`clean.py` 增加 `parse_sections`——按「适应症 / 用法用量 / 禁忌」标题切分说明书

```python
# labs/python/notebooks/05-control-flow.ipynb 的「落地」cell（clean.py（续））：按章节标题切分说明书
_SECTION_TITLES = ("适应症", "用法用量", "禁忌", "不良反应", "贮藏")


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

- 跑一下落地代码：在 notebook 里对示例说明书行调用 `parse_sections`，得到 `{标题: [行]}` 的字典（输出待 notebook 实际运行回填）
- 改一改落地代码：把 `parse_sections` 改成 `match/case` 实现（提示：`case str() as s if s.startswith(...)` 守卫写法，或回到 `if / elif`，答案在 notebook 末 cell）

#### 四、扩展

- 生成器与 `itertools`：留第 10 篇
- 迭代协议（`__iter__` / `__next__`）：留第 10 篇
- `match/case` 的完整模式语法（类模式、OR 模式、AS 模式）：Python 官方文档「复合语句 · match」按需查
- `if / elif / else` 与 `and` / `or` / `not` 的短路求值：Python 官方文档「更多控制流工具」按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `if / else if / else` ↔ `if / elif / else` | `for` 没有 C 风格三段式，遍历的是元素；需要索引用 `enumerate` | `for...else` / `while...else`：循环「正常结束」时执行，`break` 则不执行 |
| `break` / `continue` | `match/case` 是模式匹配（可解包、可守卫），不只是常量比较 | `range()` 是惰性对象，不是列表 |

- 小结：
  - 用 `enumerate` / `zip` 替代索引循环
  - 遍历时不要修改正在遍历的容器
  - 循环 `else` 在「没 `break`」时执行

**产出物**：`clean.parse_sections`

#### 六、面试核心问

**面试核心问 1：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？**

- 💬 面试官：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？
- ✅ 标准答案：Python 的 `for x in xs` 遍历的是可迭代对象的元素，不是索引，也没有 C 风格的三段式；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，计数循环写 `for i in range(n)`。因为遍历的是元素，任何实现了迭代协议的自定义对象都能直接放进 `for`（第 10 篇）
- 🎁 加分答案：`range()` 是惰性对象不是列表，不会一次建出整个序列；`zip(..., strict=True)` 在长度不一致时直接抛 `ValueError`，避免静默截断
- 🔧 真实案例：cell 2.1 用 `enumerate(lines)` 得到 `0 适应症：感冒` / `1 用法用量：每日两次`，用 `enumerate(zip(lines, ["a", "b"]))` 同时拿到行号、行内容和对齐的第二列

**面试核心问 2：边遍历边删除元素会出什么问题？怎么解决？**

- 💬 面试官：边遍历边删除元素会出什么问题？怎么解决？
- ✅ 标准答案：遍历依赖索引，删除元素后后面的元素前移，索引错位，导致相邻元素被跳过、或访问越界。解决：遍历副本 `for x in xs[:]`，或者用推导式新建一个列表，或者倒序遍历
- 🎁 加分答案：更 Python 的做法是不原地改——`[x for x in xs if x != 2]` 一行得到新列表，既不会错位，也符合「遍历时不要修改正在遍历的容器」这条习惯
- 🔧 真实案例：`xs = [1, 2, 2, 3]` 边遍历边 `remove(2)` 之后 `print(xs)` 输出 `[1, 2, 3]`（漏掉一个 2）；改成 `for x in xs[:]` 后输出 `[1, 3]`

**面试核心问 3：循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？**

- 💬 面试官：循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？
- ✅ 标准答案：`for...else` / `while...else` 的 `else` 在循环「正常结束、没有被 `break` 打断」时执行；循环体里用 `return` 退出函数或 `break` 跳出，`else` 都不会执行。它和 `try...else`（没有抛异常才执行）是同一思路：描述「没有走异常 / 中断分支」时该做的事
- 🎁 加分答案：`continue` 不影响 `else`；典型用法是「搜索」——找到了就 `break`，循环走完还没找到才进 `else`，不用维护 `found` 标志变量
- 🔧 真实案例：cell 2.3 第一个循环（`[1, 3, 5]` 找偶数）输出 `没找到偶数`，第二个循环（`[1, 2, 5]`）`break` 后输出 `找到偶数 2`，`else` 没有执行

#### 七、参考

- Python 官方文档 3.13（中文）「更多控制流工具」：https://docs.python.org/zh-cn/3/tutorial/controlflow.html
- Python 官方文档 3.13（中文）「复合语句 · match」：https://docs.python.org/zh-cn/3/reference/compound_stmts.html#the-match-statement
- PEP 634 – Structural Pattern Matching: Specification：https://peps.python.org/pep-0634/

> 🔖 这是「Python 学习路线」的第 5 篇。上一篇：《容器、推导式与 dataclasses》；下一篇预告：《函数、作用域与 functools》
}}

## 已有笔记

- @labs\python\notebooks\05-control-flow.ipynb

## plans 地址

- @labs\python\notebooks\03-str-bytes.ipynb

## 规则

- 补全内容（保留原有内容，只增不删），保留图片；一些知识点的说明图片可以从网络上获取，尽量使用图片加以说明，这样更容易学习和理解
- 以 notebook 的实际输出为唯一事实来源：文章里的数字、报错、对比表必须来自 notebook 运行结果，不编造
- 将整理后的内容生成公众号文章，输出到 @docs/articles/{{对应目录}}/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️

- 本系列适用于 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 保留笔记完整代码和图片，一些笔记中没有的配图从网络上搜索
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰
- 文末加系列导航：> 🔖 这是「Python 学习路线」的第{{N}}篇。上一篇：《…》；下一篇预告：《…》（第 01 篇无上一篇，只写下一篇）
- 参考 中 只保留 参考地址，类似：https://www.runoob.com/python3/python3-basic-syntax.html

```
