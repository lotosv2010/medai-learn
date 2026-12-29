# Python 基础语法：缩进块、名字绑定与 __name__（面试收藏级）

> **副标题**：Python 没有 `{}`，没有 `let` / `const`，变量只是「贴在对象上的名字」

> 面试官问：「Python 的变量和 JS 的变量有什么区别？」你答「差不多，就是不用写 `let`」——对话就停在这里了。可他再追一句：「那 `b = a` 之后改 `b`，`a` 为什么会跟着变？」或者「`if __name__ == "__main__"` 是什么意思？」大多数前端转 Python 的人，就卡在这两个问题上。今天把这三件事一次讲透：缩进块、名字绑定、`__name__`。

---

## 🎯 从一个你已经会的问题开始

还是「药品说明书助手」：给它一份说明书文本，读进来、清洗空行、打印清洗后还有多少行。

在 Node / TypeScript 里，你会这么写：

```typescript
import fs from "node:fs";

function main(): void {
  const text: string = fs.readFileSync("阿莫西林胶囊.txt", "utf-8");
  const lines: string[] = text
    .split("\n")
    .filter((line: string) => line.trim() !== "");
  console.log(`共 ${lines.length} 行`);
}

if (require.main === module) {
  main();
}
```

这段代码里有四件你习以为常的事：

- 代码块用 `{ ... }` 包起来
- 字符串插值用反引号 + `${}`
- 变量用 `const` 声明，先声明再赋值
- 用 `require.main === module` 判断「是不是被直接运行的入口」

同样的四件事，换到 Python 长这样：缩进块 + f-string、`input` / `print`、名字绑定、`if __name__ == "__main__":`。

本篇就按这四个点展开。先划清边界：可变对象与深浅拷贝的深挖留第 04 篇；模块机制的完整规则（`__init__.py` 初始化逻辑、`__main__.py` 与 `-m`、`__file__` 路径差异）留第 07 篇；作用域规则（LEGB）留第 06 篇；`__name__` 在多进程里的硬要求留第 17 篇。本篇的 notebook 是 `labs/python/notebooks/02-main.ipynb`，文中所有输出都来自它的实际运行结果。

---

## 🧪 缩进块与 f-string：冒号加四空格取代 {}

### 最小可运行代码

notebook 2.1 的代码：

```python
count: int = 3
if count > 0:
    print(f"共 {count} 行")
```

实际输出：

```text
共 3 行
```

三件事要记住：

- **没有 `{}`，也没有分号**：`if` 行末尾的冒号，加上下一行的缩进（PEP 8 规定 4 个空格），就是代码块
- **单双引号等价**：`'abc'` 和 `"abc"` 是同一个字符串，不像 JS 里单引号、双引号、反引号各有各的用法
- **没有反引号**：插值用 f-string，`f"共 {count} 行"` 对应 JS 的 `` `共 ${count} 行` ``

对照表：

| 场景 | TypeScript | Python |
|---|---|---|
| 代码块 | `{ ... }` | 冒号 + 4 空格缩进 |
| 语句结束 | 分号（可省） | 换行即可，不需要分号 |
| 字符串插值 | `` `${count}` `` | `f"{count}"` |
| 单行注释 | `//` | `#` |

### 去掉冒号会报什么

把 `if` 行末尾的冒号去掉，用 `compile()` 触发同一段代码的真实报错：

```python
_source: str = 'if count > 0\n    print(f"共 {count} 行")'
try:
    compile(_source, "<syntax-demo>", "exec")
except SyntaxError as error:
    print(f"{type(error).__name__}: {error}")
    print(f"lineno={error.lineno} offset={error.offset} text={error.text!r}")
```

实际输出：

```text
SyntaxError: expected ':' (<syntax-demo>, line 1)
lineno=1 offset=13 text='if count > 0\n'
```

读这行报错：

- `lineno=1`：第 1 行出错
- `offset=13`：第 13 列——`if count > 0` 一共 12 个字符，第 13 列正是「这里应该有一个冒号」的位置
- `text`：出错那一行的原文

`compile()` 是 Python 内置函数，把源码字符串编译成代码对象。把字符串传给它，就能在 notebook 里复现「写错语法时解释器报什么」；在脚本里直接写错，报错内容完全一样，只是文件名变成你的 `.py` 路径。

### input 与 print：输入输出的真实形态

`input("药品名：")` 会先打印提示符、再等用户输入一行并返回字符串（**返回值永远是 `str`**）。在 Jupyter 里运行会弹出输入框，没法交互，所以 notebook 用子进程模拟标准输入：

```python
import os
import subprocess
import sys

_env: dict[str, str] = {**os.environ, "PYTHONIOENCODING": "utf-8"}
_probe: subprocess.CompletedProcess[str] = subprocess.run(
    [sys.executable, "-c", "name = input('药品名：'); print('读到：' + name)"],
    input="阿莫西林胶囊\n",
    text=True,
    encoding="utf-8",
    capture_output=True,
    env=_env,
    check=True,
)
print("stdout:", repr(_probe.stdout))
print("stderr:", repr(_probe.stderr))
```

实际输出：

```text
stdout: '药品名：读到：阿莫西林胶囊\n'
stderr: ''
```

注意 `stdout` 是「提示符 + 打印结果」拼在一起的：`input("药品名：")` 的提示符不带换行，紧跟着 `print("读到：" + name)` 的输出，最后才是 `\n`。`stderr` 为空，说明整个过程没有错误输出。

`print` 和 `console.log` 的对应关系：

- `print(a, b)` 用空格把多个参数拼起来，`console.log(a, b)` 也是
- `print` 默认在末尾加换行，`console.log` 也是
- 需要不换行或换分隔符时，Python 用关键字参数：`print("a", end="")`、`print("a", "b", sep="-")`

> 💬 **面试官**：Python 的代码块是怎么划分的？和 JS 有什么区别？
>
> ✅ **标准答案**：Python 用冒号加缩进来划分代码块，没有 `{}` 也没有分号；同一个块里的语句必须保持相同的缩进层级，通常用 4 个空格。
>
> 🎁 **加分答案**：缩进在 Python 里是语法而不是代码风格——解释器把缩进当作语法 token 解析，所以写错缩进不是「不好看」，而是直接 `IndentationError` / `TabError`。语法错误由 `SyntaxError` 的 `lineno` / `offset` 精确定位到行和列。
>
> 🔧 **真实案例**：notebook 2.1 去掉冒号后，`compile` 实测输出 `SyntaxError: expected ':' (<syntax-demo>, line 1)`，并给出 `lineno=1 offset=13`——第 1 行第 13 列，正是 `if count > 0` 后面该有冒号的位置。

---

## 🏷 赋值是名字绑定：没有 let / const，名字只是贴在对象上

### 两个名字指向同一个对象

notebook 2.2 的代码：

```python
n: int = 1
m: int | str = n
m = "一"
print(n, m, type(n), type(m))
```

实际输出：

```text
1 一 <class 'int'> <class 'str'>
```

注意三点：

- `m = n` 不是「把 `n` 的值复制一份放进 `m`」，而是让 `m` 这个**名字**指向 `n` 已经指向的那个对象
- `m = "一"` 只是把 `m` 的指向换成一个新对象，`n` 仍然指向 `1`
- 同一个名字 `m` 先后指向 `int` 和 `str`——这就是**动态类型**：类型属于对象，不属于名字

用 `is` 可以验证「两个名字是不是指向同一个对象」：

```python
n: int = 1
m: int | str = n
print("重新赋值前 n is m:", n is m)
m = "一"
print("重新赋值后 n is m:", n is m)
```

实际输出：

```text
重新赋值前 n is m: True
重新赋值后 n is m: False
```

看图更直观。Python 里名字和对象的关系就像标签贴在对象上：

![名字 n 和 m 都指向同一个列表对象的示意图](https://pythonmorsels.s3.amazonaws.com/medialibrary/2022/02/variable-diagram-same-value.png)

▲ 图：`m = n` 之后，两个名字指向同一个对象——赋值改的是「名字的指向」，不是复制一份值。

![名字 n 和 m 分别指向两个不同对象的示意图](https://pythonmorsels.s3.amazonaws.com/medialibrary/2022/02/variable-diagram-different-values.png)

▲ 图：给 `m` 重新赋值后，`m` 指向一个新对象，`n` 还指向原来那个对象，所以 `n` 不受影响。

### 和 JS 的 let / const 对照

| 维度 | TypeScript / JS | Python |
|---|---|---|
| 声明 | `let` / `const` 声明变量 | 直接赋值，不需要声明 |
| 绑定的对象 | 变量槽（binding） | 名字 → 对象 |
| 重新赋值 | `const` 禁止，`let` 允许 | 任何名字都可以重新绑定 |
| 类型 | TS 编译期查，JS 运行时动态 | 运行时动态，注解不强制 |
| 不可变靠什么 | `const` 只禁止重新绑定，对象本身仍可变 | 对象本身不可变（`str` / `tuple` / `frozenset`） |

最容易混淆的一点：JS 的 `const` 和 Python 的「不可变」不是一回事。`const arr = []` 里的数组照样能 `push`；Python 里 `tuple` 不能改，是因为**对象本身不可变**，而名字 `t = (1, 2)` 之后你依然可以 `t = (3, 4)`——名字永远可以被重新绑定。

> 💬 **面试官**：Python 的变量和 JS 的变量有什么本质区别？`b = a` 之后修改 `b`，`a` 为什么会变？
>
> ✅ **标准答案**：Python 的变量是「名字到对象的绑定」，不是存放值的盒子。`b = a` 让两个名字指向同一个对象；对可变对象做就地修改（`append`、`[0] = x`）改的是对象本身，所以 `a` 看到的也是同一个对象的变化。
>
> 🎁 **加分答案**：要区分「重新绑定」和「就地修改」——`b = b + [3]` 是重新绑定，`b.append(3)` 是就地修改。`is` 判断是否同一对象，`==` 比较值是否相等；`is` 为 True 时 `==` 一定为 True，反过来不一定。
>
> 🔧 **真实案例**：notebook 2.2 实测 `n = 1; m = n` 时 `n is m` 是 `True`，`m = "一"` 之后变成 `False`，而 `n` 始终是 `1`。

---

## 🏷 __name__：直接运行是 "__main__"，被 import 是模块名

### notebook 里看到的是 `__main__`

notebook 2.3：

```python
print(__name__)
```

实际输出：

```text
__main__
```

每个 Python 模块在加载时，解释器都会给它一个 `__name__` 属性：

- **直接运行**这个文件（`python scripts/hello.py`），或者 notebook 的顶层代码：`__name__` 是 `"__main__"`
- **被 import**（`import hello`）：`__name__` 是模块名，比如 `"hello"`

### 入口守卫：`if __name__ == "__main__":`

所以你在 Python 项目里几乎每个可执行文件都能看到这两行：

```python
if __name__ == "__main__":
    main()
```

它的意思是：**只有当这个文件被直接运行时，才执行 `main()`；被别的模块 import 时，什么都不做。** 它和 JS 里的 `if (require.main === module)` 是同一个意思。

为什么需要它？因为 Python 的 `import` 会**执行被 import 模块的顶层代码**。如果没有守卫、把 `main()` 直接写在文件顶层，那么任何 `import` 这个文件的地方都会触发一次 `main()`——落地一节会对照演示。

> 💬 **面试官**：`if __name__ == "__main__"` 是做什么的？被 import 时会执行吗？
>
> ✅ **标准答案**：它判断当前模块是不是入口脚本。直接运行时 `__name__` 等于 `"__main__"`，守卫里的入口逻辑会执行；被 import 时 `__name__` 是模块名，守卫为 False，入口逻辑不会执行。
>
> 🎁 **加分答案**：它让同一个文件既能当脚本直接跑、又能作为模块被复用；等价于 Node 的 `require.main === module`。在 Windows 多进程（spawn）场景下，这个守卫不是风格问题而是硬要求，第 17 篇展开。
>
> 🔧 **真实案例**：notebook 2.3 实测 `print(__name__)` 输出 `__main__`；落地脚本 `scripts/hello.py` 被 `import hello` 后，`hello.__name__` 是 `hello`。

### 清单里另外三个名字：`__file__`、`__init__.py`、`__main__.py`

notebook 的知识点清单里还有三个名字，它们和 `__name__` 一起构成「模块加载」的最小认知。本篇先在落地一节做最小演示，完整规则（包初始化逻辑、`-m` 查找顺序、命名空间包）留第 07 篇：

- **`__file__`**：当前模块对应的文件路径，由解释器在加载模块时写入。脚本直接运行、被 import 的模块里都有；`python -c` 和交互式解释器顶层这种「没有对应文件」的执行方式里不存在
- **`__init__.py`**：目录里放了这个文件，目录就被当作一个常规包；`import 包名` 时会执行它（空文件也可以；常见写法是 re-export 公共名字、设置包常量，示例见落地一节）
- **`__main__.py`**：包里的入口文件；`python -m 包名` 会先执行 `__init__.py`，再执行 `__main__.py`，此时 `__main__.py` 里的 `__name__` 是 `"__main__"`——所以它天然就是「被 `-m` 运行的入口」

记住这条主线：`__name__` 和 `__file__` 是**模块属性**（解释器加载时写入），`__init__.py` 和 `__main__.py` 是**包目录里的约定文件名**。

> 💬 **面试官**：`__file__`、`__init__.py`、`__main__.py` 分别是什么？
>
> ✅ **标准答案**：`__file__` 是当前模块的文件路径；`__init__.py` 让目录成为常规包，`import 包名` 时执行；`__main__.py` 是包的入口文件，`python -m 包名` 时执行，此时模块的 `__name__` 是 `"__main__"`。
>
> 🎁 **加分答案**：`python -c` 或交互式解释器顶层没有 `__file__`；`python -m pkg` 的执行顺序是 `__init__.py` → `__main__.py`；`__name__` 守卫让 `__main__.py` 里的入口逻辑既能被 `-m` 运行、又能在被 import 时不触发。
>
> 🔧 **真实案例**：本篇的 `scripts/` 演示了 `__name__` 守卫、`__file__`、`__init__.py` 与 `__main__.py` 的最小用法；`python -m scripts` 实测先输出 `[init] scripts 包已加载`，再输出 `__main__.py` 的文件路径和 `druglabel 0.1.0`，完整规则在第 07 篇补齐。

---

## 🧠 像但不一样：心智差异对照

把前面的事实收拢成一张表，方便你从 Node 的经验迁移过来。

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `+ - * /`、比较运算、`and` / `or` / `not` ↔ `&&` / `\|\|` / `!` | 没有 `let` / `const`——赋值即绑定，同一名字可先后指向不同类型 | 缩进是语法：一个缩进块就是一个作用块，混用 Tab 和空格会报 `TabError` |
| 单行注释 `#` ↔ `//` | 字符串单双引号等价；没有反引号，插值用 f-string | `__name__`：被直接运行时是 `"__main__"`，被 import 时是模块名 |

---

## 🕳 踩一次坑

两个坑都和「名字绑定 / 缩进」这两个新心智直接相关，也是新手最常撞的两堵墙。

### 坑一：`b = a` 不是拷贝

notebook 里的对照实验：

```python
a: list[int] = [1, 2]
b: list[int] = a
b.append(3)
print("b = a 之后:", a)

c: list[int] = a.copy()
c.append(4)
print("a.copy() 之后:", a, c)

d: list[int] = a[:]
d.append(5)
print("a[:] 之后:", a, d)
```

实际输出：

```text
b = a 之后: [1, 2, 3]
a.copy() 之后: [1, 2, 3] [1, 2, 3, 4]
a[:] 之后: [1, 2, 3] [1, 2, 3, 5]
```

第一行就是坑：`b = a` 之后 `b.append(3)`，`a` 也跟着变成 `[1, 2, 3]`。原因就是上一节说的——**`b = a` 只复制了「名字到对象」的绑定，没有复制对象**。

后两行是对照：`a.copy()` 和 `a[:]` 都会新建一个列表，再往 `c` / `d` 里 append，`a` 保持 `[1, 2, 3]` 不变。

不过它们都是**浅拷贝**：只复制最外层容器，内部嵌套的对象仍然共享。

![两个列表的外层容器不同，但元素指向同一个子列表对象的示意图](https://pythonmorsels.s3.amazonaws.com/medialibrary/2022/02/data-structures-same-pointers-diagram.png)

▲ 图：浅拷贝只复制最外层列表，内部的子列表仍然是同一个对象——改子列表，两个列表都会看到变化。

需要连内部对象一起复制时用 `copy.deepcopy()`；嵌套可变对象的完整规则留第 04 篇。

> 💬 **面试官**：`b = a` 和 `b = a.copy()` 有什么区别？深拷贝呢？
>
> ✅ **标准答案**：`b = a` 不复制对象，只是让 `b` 指向同一个列表；`a.copy()` / `a[:]` 是浅拷贝，复制外层容器，内部嵌套对象仍然共享；深拷贝用 `copy.deepcopy()`。
>
> 🎁 **加分答案**：不可变对象（`int` / `str` / `tuple`）每次「修改」都会产生新对象，所以看不出这个坑；坑只出现在 `list` / `dict` / `set` 这类可变对象上。判断一个对象可变不可变，看它的方法会不会原地改自己。
>
> 🔧 **真实案例**：notebook 实测 `b = a` 后 `b.append(3)`，输出 `b = a 之后: [1, 2, 3]`；改成 `c = a.copy()` 后输出 `a.copy() 之后: [1, 2, 3] [1, 2, 3, 4]`，`a` 不再被改。

### 坑二：混用 Tab 与空格

在临时文件里复现混用缩进（前几行用 `\t`，最后一行用 8 个空格），直接看解释器报什么：

```python
import os
import subprocess
import sys
import tempfile
from pathlib import Path

_mixed: str = "def f():\n\tif True:\n\t\treturn 1\n        return 2\n"
with tempfile.TemporaryDirectory() as tmp:
    probe_path: Path = Path(tmp) / "tab_probe.py"
    probe_path.write_text(_mixed, encoding="utf-8")
    result: subprocess.CompletedProcess[str] = subprocess.run(
        [sys.executable, str(probe_path)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        env={**os.environ, "PYTHONIOENCODING": "utf-8"},
    )
print("returncode:", result.returncode)
print(result.stderr)
```

实际输出（去掉了终端颜色码，临时路径以占位符代替）：

```text
returncode: 1
  File "<临时目录>\tab_probe.py", line 4
    return 2
TabError: inconsistent use of tabs and spaces in indentation
```

`returncode: 1` 表示解释器直接退出；`TabError` 指向第 4 行 `return 2`——它前面用的是空格，而外层块用的是 Tab。Tab 和空格在编辑器里可能看起来一样宽，但字符不同，解释器无法判断层级。

**修正**：编辑器把 Tab 设成「插入 4 个空格」，并开启 formatter（比如 `ruff format`）统一缩进。

> 💬 **面试官**：Python 为什么报 `TabError`？怎么避免？
>
> ✅ **标准答案**：Python 用缩进表示代码块，Tab 和空格是不同字符；同一个文件里混用会让解释器无法判断缩进层级，于是抛 `TabError: inconsistent use of tabs and spaces in indentation`。
>
> 🎁 **加分答案**：PEP 8 规定缩进用 4 个空格；工程上用编辑器设置「Tab 转空格」、`.editorconfig` 或 formatter 统一，团队就不会出现这种差异。
>
> 🔧 **真实案例**：notebook 里用临时文件混用 `\t` 与 8 个空格，实测 `returncode: 1`，报错指向第 4 行 `return 2`，信息正是 `TabError: inconsistent use of tabs and spaces in indentation`。

---

## 📌 为什么这样设计 + 落到 druglabel

### 为什么用缩进

Python 的设计目标里写着「可读性优先」。缩进把「视觉结构」和「逻辑结构」强制合一：你看到缩进多少层，代码就真的在多少层，不用在 `{}` 和缩进之间来回对齐。代价是复制粘贴时容易破坏结构——但这类错误在运行前就被解释器拦下了。

### 为什么没有 let / const

Python 的变量是「名字」，不是「容器」：名字只负责指向对象，重新绑定随时可以发生；不可变性由**对象**保证（`str`、`tuple`、`frozenset`），而不是由声明关键字保证。所以 Python 不需要 `const`，也没有 `let`——赋值本身就已经是「绑定」了。

### 边界

作用域规则（LEGB）留第 06 篇；可变对象与深浅拷贝留第 04 篇；模块机制的完整规则（`__init__.py` 初始化逻辑、`__main__.py` 与 `-m`、`__file__` 路径差异）留第 07 篇；多进程里 `__name__` 守卫的硬要求留第 17 篇。

### 落地：`scripts/hello.py`

`labs/python/scripts/` 目录结构：

```text
labs/python/
├── pyproject.toml
├── uv.lock
├── notebooks/
│   └── 02-main.ipynb
└── scripts/
    ├── __init__.py      # 包初始化：import scripts 或 python -m scripts 时执行一次
    ├── __main__.py      # 包入口，python -m scripts 时执行
    ├── hello.py         # __name__ 守卫最小示例
    └── hello_uv.py      # 打印当前解释器位置与版本
```

四个文件各自的作用与运行方式（以下命令都在 `labs/python` 目录下执行）：

| 文件 | 作用 | 运行方式 |
|---|---|---|
| `hello.py` | `__name__` 守卫最小示例，直接运行打印版本 | `uv run python scripts/hello.py` |
| `hello_uv.py` | 打印 `sys.executable` 与 `sys.version`，对照全局 python 与 uv 虚拟环境 | `uv run python scripts/hello_uv.py` |
| `__init__.py` | 包初始化：导出公共名字、设置包常量，标记 `scripts` 为常规包 | 被 `import scripts` 或 `python -m scripts` 时自动执行 |
| `__main__.py` | 包的入口文件 | `uv run python -m scripts` |

`labs/python/scripts/hello.py` 是 `__name__` 守卫的最小示例（本篇统一给常量补上 `: str` 注解）：

```python
"""直接运行打印版本；被 import 时什么都不做。"""

VERSION: str = "0.1.0"


def main() -> None:
    print(f"druglabel {VERSION}")


if __name__ == "__main__":
    main()
```

直接运行（notebook 的工作目录是 `notebooks/`，所以用 `--directory ..` 指回项目根）：

```bash
!uv run --directory .. python scripts/hello.py
```

实际输出：

```text
druglabel 0.1.0
```

被 import 时：把 `scripts/` 加入 `sys.path`，观察 `__name__` 与 `VERSION`：

```python
import importlib
import sys
from pathlib import Path
from types import ModuleType

_scripts: str = str(Path.cwd().parent / "scripts")
if _scripts not in sys.path:
    sys.path.insert(0, _scripts)
hello: ModuleType = importlib.import_module("hello")
print("hello.__name__:", hello.__name__)
print("hello.VERSION  :", hello.VERSION)
```

实际输出：

```text
hello.__name__: hello
hello.VERSION  : 0.1.0
```

对比两处输出：直接运行时打印了 `druglabel 0.1.0`；被 import 时**没有打印这一行**，只暴露了 `VERSION` 和 `main`——`__name__` 守卫生效了。

**`python -m scripts`：包入口怎么跑**

`scripts/__main__.py` 的内容：

```python
from .hello import main

if __name__ == "__main__":
    print(__file__)
    main()
```

运行包入口：

```bash
uv run python -m scripts
```

实际输出（`__file__` 是本机绝对路径，随机器不同）：

```text
[init] scripts 包已加载
D:\github\medai-learn\labs\python\scripts\__main__.py
druglabel 0.1.0
```

第一行 `[init] scripts 包已加载` 来自 `__init__.py`——`-m` 把 `scripts` 当包执行：先执行 `__init__.py`，再执行 `__main__.py`；此时 `__main__.py` 的 `__name__` 是 `"__main__"`、`__package__` 是 `"scripts"`，所以相对导入 `from .hello import main` 能解析，`__file__` 也能打印出文件路径。

**`__init__.py` 里写什么**

`__init__.py` 不是只能留空。`scripts/__init__.py` 的示例：

```python
"""scripts 包的初始化：import scripts 或 python -m scripts 时执行一次。"""

from .hello import VERSION, main

PACKAGE_NAME: str = "scripts"
__all__ = ["PACKAGE_NAME", "VERSION", "main"]

print(f"[init] {PACKAGE_NAME} 包已加载")
```

这段代码做了三件常见的事：

- **标记包**：文件存在，`scripts` 就是常规包（内容为空也可以）
- **re-export 公共名字**：`from .hello import VERSION, main` 把子模块的名字提升到包这一层，外部直接用 `scripts.VERSION` / `scripts.main`，不用关心内部文件叫 `hello.py`；`__all__` 声明 `from scripts import *` 会导出哪些名字
- **包级初始化**：设置包常量（`PACKAGE_NAME`）、打日志、注册子模块等，在包第一次被 import 时执行一次

验证 `import scripts`（notebook 的工作目录是 `notebooks/`，所以先把项目根 `labs/python` 加入 `sys.path`）：

```python
import sys
from pathlib import Path

_project: str = str(Path.cwd().parent)
if _project not in sys.path:
    sys.path.insert(0, _project)
import scripts

print("scripts.__name__:", scripts.__name__)
print("scripts.VERSION  :", scripts.VERSION)
print("scripts.PACKAGE_NAME:", scripts.PACKAGE_NAME)
```

实际输出：

```text
[init] scripts 包已加载
scripts.__name__: scripts
scripts.VERSION  : 0.1.0
scripts.PACKAGE_NAME: scripts
```

两点要记住：

- `[init] scripts 包已加载` 在 `import scripts` 时就打印了——`__init__.py` 的顶层代码在**导入包时**执行，且只执行一次
- `scripts.__name__` 是 `"scripts"`，不是 `"__main__"`；只有 `python -m scripts` 执行 `__main__.py` 时，那个模块的 `__name__` 才是 `"__main__"`

三种运行方式的区别：

| 命令 | 被执行的入口 | `__package__` | 相对导入 `.hello` |
|---|---|---|---|
| `uv run python scripts/hello.py` | `hello.py` | `None` | 不涉及 |
| `uv run python -m scripts` | `__init__.py` → `__main__.py` | `"scripts"` | ✅ |
| `uv run python scripts/__main__.py` | `__main__.py`（当顶层脚本） | `None` | ❌ |

直接按文件路径运行 `__main__.py` 会报错：

```text
ImportError: attempted relative import with no known parent package
```

原因是按文件路径运行时 `__main__.py` 没有「父包」的概念，`from .hello import ...` 里的 `.` 无从解析。所以 `__main__.py` 是给 `python -m scripts` 用的入口，不要直接按文件路径跑它；直接跑文件用 `hello.py`。

`hello_uv.py` 用来对照「全局 python」与 `uv run python` 用的是哪个解释器：

```text
executable: D:\github\medai-learn\labs\python\.venv\Scripts\python.exe
version   : 3.13.12 (main, Mar 10 2026, 18:14:40) [MSC v.1944 64 bit (AMD64)]
```

`sys.executable` 指向 `labs/python/.venv` 里的解释器，而不是系统里装的全局 python——这就是 `uv run` 的作用。

### 试一试：删掉守卫再 import

用临时副本 `hello_no_guard.py` 去掉 `if __name__ == "__main__":` 两行：

```python
import importlib.util
import tempfile
from pathlib import Path

_source_hello: str = (Path.cwd().parent / "scripts" / "hello.py").read_text(
    encoding="utf-8"
)
_no_guard: str = _source_hello.replace('if __name__ == "__main__":\n    main()', "main()")
with tempfile.TemporaryDirectory() as tmp:
    _path: Path = Path(tmp) / "hello_no_guard.py"
    _path.write_text(_no_guard, encoding="utf-8")
    _spec = importlib.util.spec_from_file_location("hello_no_guard", _path)
    assert _spec is not None and _spec.loader is not None
    _mod = importlib.util.module_from_spec(_spec)
    _spec.loader.exec_module(_mod)
print("import 后 hello_no_guard.__name__:", _mod.__name__)
```

notebook 记录的输出是：

```text
import 后 hello_no_guard.__name__: hello_no_guard
```

机制上，去掉守卫后 `main()` 直接写在模块顶层，**import 的那一刻就会执行它**——这正是入口逻辑必须放进守卫的原因。

> 💬 **面试官**：为什么要把 `main()` 放进 `if __name__ == "__main__":` 里？直接写顶层不行吗？
>
> ✅ **标准答案**：Python 的 `import` 会执行被 import 模块的顶层代码。把 `main()` 写在顶层，任何 import 这个模块的地方都会触发一次入口逻辑；放进守卫后，只有直接运行才会执行。
>
> 🎁 **加分答案**：同一个文件因此可以两用——直接跑是 CLI，被 import 是模块（只暴露 `VERSION`、`main` 这些名字）。这也让测试更容易：测试代码 import 它时不会触发副作用。
>
> 🔧 **真实案例**：`scripts/hello.py` 直接运行输出 `druglabel 0.1.0`；`import hello` 时没有任何输出，`hello.__name__` 是 `hello`，`hello.VERSION` 是 `0.1.0`。

### 改一改：`main()` 接收一个命令行参数

把 `main()` 改成接收一个命令行参数并打印（提示：`import sys; sys.argv[1]`，记得处理没有参数时的 `IndexError`）。

答案代码：

```python
"""读取一个命令行参数并打印；没有参数时给出用法提示。"""

import sys

VERSION: str = "0.1.0"


def main() -> None:
    print(f"druglabel {VERSION}")
    try:
        print(f"药品名：{sys.argv[1]}")
    except IndexError:
        print("用法：uv run python scripts/hello.py <药品名>")


if __name__ == "__main__":
    main()
```

notebook 实测两组输出：

```text
$ python hello_answer.py
druglabel 0.1.0
用法：uv run python scripts/hello.py <药品名>
$ python hello_answer.py 阿莫西林胶囊
druglabel 0.1.0
药品名：阿莫西林胶囊
```

`sys.argv` 是一个列表：`sys.argv[0]` 是脚本名，`sys.argv[1]` 是第一个参数；没有参数时访问 `sys.argv[1]` 会抛 `IndexError`，所以用 `try / except` 兜底。真实 CLI 会用 `argparse`，留到后面的标准库篇。

---

## 📌 小结、面试核心问与参考

### 小结

- 用缩进而非花括号组织代码块：冒号 + 4 空格，缩进是语法不是风格
- 把赋值理解为「名字绑定到对象」而不是「拷贝进变量」：`b = a` 共享对象，`a.copy()` / `a[:]` 才是浅拷贝
- 用 `if __name__ == "__main__":` 保护入口：直接运行时 `__name__` 是 `"__main__"`，被 import 时是模块名

**产出物**：`labs/python/scripts/hello.py`（`__name__` 守卫示例）

### 面试核心问

**问一：Python 的变量和 JS 的变量有什么本质区别？`b = a` 之后修改 `b`，`a` 为什么会变？**

> ✅ **标准答案**：Python 的变量是「名字到对象的绑定」，不是存放值的盒子。`b = a` 让两个名字指向同一个对象；对可变对象做就地修改（`append`、`[0] = x`）改的是对象本身，所以 `a` 看到的是同一个对象的变化。要复制一份列表用 `a.copy()` / `a[:]`（浅拷贝），嵌套对象要 `copy.deepcopy()`。
>
> 🎁 **加分答案**：区分「重新绑定」和「就地修改」；`is` 判同一对象，`==` 判值相等；JS 的 `const` 只禁止重新绑定，和 Python 的「对象不可变」（`tuple` / `frozenset` / `str`）是两回事。
>
> 🔧 **真实案例**：notebook 2.2 实测 `n = 1; m = n` 时 `n is m` 为 `True`，`m = "一"` 后为 `False`；坑一实测 `b = a` 后 `b.append(3)` 输出 `b = a 之后: [1, 2, 3]`，而 `a.copy()` 后输出 `a.copy() 之后: [1, 2, 3] [1, 2, 3, 4]`。

**问二：Python 为什么用缩进？混用 Tab 和空格会怎样？**

> ✅ **标准答案**：Python 用缩进划分代码块，把视觉结构和逻辑结构合一，去掉 `{}` 和分号。混用 Tab 和空格时，解释器无法判断缩进层级，抛 `TabError: inconsistent use of tabs and spaces in indentation`。
>
> 🎁 **加分答案**：缩进是语法 token，不是格式化偏好；PEP 8 规定 4 个空格；工程上用编辑器「Tab 转空格」、`.editorconfig` 或 `ruff format` 统一。
>
> 🔧 **真实案例**：notebook 里临时文件混用 `\t` 与 8 个空格，实测 `returncode: 1`，报错指向第 4 行 `return 2`；去掉冒号的实验则报 `SyntaxError: expected ':' (<syntax-demo>, line 1)`，`lineno=1 offset=13`。

**问三：`if __name__ == "__main__"` 是做什么的？被 import 时会执行吗？**

> ✅ **标准答案**：判断当前模块是不是入口脚本。直接运行时 `__name__` 是 `"__main__"`，守卫内代码执行；被 import 时 `__name__` 是模块名，守卫为 False，入口逻辑不执行。
>
> 🎁 **加分答案**：它让同一个文件既能当脚本又能当模块；等价于 Node 的 `require.main === module`。因为 `import` 会执行顶层代码，没有守卫就会在 import 时触发入口逻辑。
>
> 🔧 **真实案例**：notebook 2.3 实测 `print(__name__)` 输出 `__main__`；`scripts/hello.py` 直接运行输出 `druglabel 0.1.0`，被 `import hello` 时无输出，`hello.__name__` 为 `hello`。

---

## 🧠 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|--------|-----------|---------|
| 缩进块 | 冒号 + 4 空格，没有 `{}` 和分号 | 必考 |
| f-string | `f"{count}"`，单双引号等价，没有反引号 | 高频 |
| `input` / `print` | `input` 返回 `str`、提示符写到 stdout；`print` 默认换行 | 基础题 |
| 名字绑定 | 赋值 = 名字指向对象，不是把值拷进盒子 | 必考 |
| 动态类型 | 同一名字可先后指向不同类型，类型属于对象 | 高频 |
| `is` 与 `==` | `is` 判同一对象，`==` 判值相等 | 高频 |
| `b = a` 与拷贝 | 共享对象；`copy()` / `[:]` 浅拷贝，`deepcopy()` 深拷贝 | 必考 |
| `TabError` | 混用 Tab 与空格，缩进是语法不是风格 | 中频 |
| `__name__` | 直接运行是 `"__main__"`，被 import 是模块名 | 必考 |
| 入口守卫 | `if __name__ == "__main__":` ↔ `require.main === module` | 必考 |
| `__file__` | 当前模块的文件路径；`python -c` 与交互式顶层没有 | 中频 |
| `__init__.py` | 目录成为常规包的标记文件，`import 包名` 时执行 | 高频 |
| `__main__.py` | 包入口，`python -m 包名` 时执行，`__name__` 为 `"__main__"` | 高频 |

---

## 🎯 留个问题

留一道开放题，欢迎在评论区写下你的答案：

> `if __name__ == "__main__":` 守卫除了保护入口，在 Windows 多进程里为什么是**硬要求**？—— 提示：Windows 的 `spawn` 启动方式会重新 import 主模块；如果入口逻辑没放进守卫，新进程 import 时又会创建进程（第 17 篇展开）。

---

## 参考资料

- https://www.runoob.com/python3/python3-basic-syntax.html
- https://www.runoob.com/python3/python3-name-main.html
- https://devguide.python.org/
- https://docs.python.org/3/tutorial/
- https://pythonmorsels.com/pointers/

---

> 🔖 这是「Python 学习路线」的第 2 篇。上一篇：《Python 环境与工具链：uv、ruff、mypy 与第一个 notebook（面试收藏级）》；下一篇预告：《Python 基础语法：字面量、变量、字符串、数字与 str vs bytes（面试收藏级）》
