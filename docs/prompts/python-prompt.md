# prompt

```text
/publish 下面我们规划 Python 学习路线 阶段的第 3 篇文章，具体如下：
{{
第 03 篇：数字、字符串与 `str` vs `bytes`

**副标题**：JS 的 `string` 永远是文本，Python 有 `str` 和 `bytes` 两种——在 Windows 上不搞清编码，读一个中文说明书文件就会炸

**学习目标**：能区分 `int` / `float` 与 JS `number` 的差异；能熟练使用字符串方法、f-string、切片；能说清 `str` 与 `bytes` 的边界并正确处理 `encode` / `decode` 与 UTF-8 / GBK

**前置准备**：第 02 篇；预计 2 小时；notebook：`labs/python/notebooks/03-str-bytes.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 边界说明：本篇讲数字与字符串的写法差异，重点放 `str` / `bytes` 与编码。文件读写的完整 API 留第 07 篇；正则留第 14 篇。

#### 一、开篇：终点图与问题

- 场景：读一份 Windows 记事本保存的 GBK 编码说明书，Node 里 `fs.readFileSync(p, 'utf8')` 多半能猜对，Python 里 `open(p).read()` 直接乱码或报错
- 你熟悉的代码：JS 的 `string`、`indexOf`、`slice`、模板字符串；`Buffer` 是二进制但很少直接碰
- 本篇终点图：读完后 `druglabel/clean.py` 多出 `normalize_line` / `read_text` 两个函数，`normalize_line("  阿莫西林胶囊   0.25g-24粒 \n")` 跑出 `'阿莫西林胶囊 0.25g-24粒'`；对应 JS 写法 `line.trim().replace(/\s+/g, ' ').toLowerCase()`
- 学习目标复述：① 区分 `int` / `float` 与 JS `number` 的差异；② 熟练使用字符串方法、f-string、切片；③ 说清 `str` 与 `bytes` 的边界并正确处理 `encode` / `decode` 与 UTF-8 / GBK

#### 二、知识点 1：为什么在 Windows 上读说明书会炸

##### 定义

- `str` 是 Unicode 文本（码点序列），`bytes` 是字节序列——两者是两种类型，不能直接拼接或比较；文本进出的边界处必须显式 `encode` / `decode` 并写明编码
- 为什么这样设计：Python 3 的设计原则是「程序内部只处理 Unicode 文本，边界处显式编解码」，避免 Python 2 时代「字节和文本混用」的混乱
- JS 对照：JS 的 `string` 永远是 UTF-16 文本，没有 `bytes` 这种一等公民（只有 `Buffer` / `Uint8Array` 另起炉灶），编码问题被隐藏了

##### 基本使用

- 代码：

```python
# notebook cell 2.3
text = "说明书"
utf8 = text.encode("utf-8")
gbk = text.encode("gbk")
print(utf8, len(utf8))
print(gbk, len(gbk))
print(gbk.decode("gbk"))
```

- 输出：待 notebook 实际运行回填（预期 `b'\xe8\xaf\xb4\xe6\x98\x8e\xe4\xb9\xa6' 9`；`b'\xcb\xb5\xc3\xf7\xca\xe9' 6`；`说明书`）
- 一句话：`str` 是 Unicode 文本、`bytes` 是字节序列，两者不能直接拼接（`TypeError`）；文本进出的边界处要显式写明编码——Windows 记事本保存的中文文件通常是 GBK
- 🧪 试一试：把 `gbk.decode("gbk")` 改成 `gbk.decode("utf-8")`，看抛什么错

##### 高阶用法

- `errors=` 参数：`decode(..., errors="replace")` 把非法字节替换成 `�`，`errors="ignore"` 直接丢掉；默认 `strict` 直接抛 `UnicodeDecodeError`
- 不确定编码时先 `open(p, "rb").read()` 拿到原始 `bytes` 再试解码，比猜 `encoding` 更可靠

```python
# notebook cell 2.3-高阶
raw = "说明书".encode("gbk")
print(raw.decode("utf-8", errors="replace"))
print(raw.decode("utf-8", errors="ignore"))
print(raw.decode("gbk"))
```

- 输出：待 notebook 实际运行回填（预期 `replace` 出现 `�`；`ignore` 丢掉非法字节；`gbk` 还原 `说明书`）
- 🧪 试一试：把 `errors="replace"` 改成 `errors="strict"`，看报错原文

##### 注意事项

- 坑：`"说明书".encode("utf-8").decode("gbk")` 得到乱码 `璇存槑涔`；或者打开 GBK 文件时报 `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xd2 in position 0: invalid continuation byte`。修正：`open(path, encoding="gbk")` 或统一转存为 UTF-8。原因：Windows 默认编码是 GBK，Python 3.15 之前 `open()` 不写 `encoding` 就用系统默认

```python
# 错误：不写 encoding，用系统默认编码（Windows 是 gbk）
open("instruction.txt").read()
# 正确：显式指定编码
open("instruction.txt", encoding="gbk").read()
```

##### 面试（简版）

- 考点：`str` 与 `bytes` 的区别、什么时候需要 `encode` / `decode`
- 答案：`str` 是 Unicode 文本、`bytes` 是字节序列，两者不能直接拼接；文本进出的边界处要显式编码——读文件写 `encoding="utf-8"`，网络传输用 `encode` / `decode`
- 佐证代码：`"说明书".encode("utf-8")` 输出 `b'\xe8\xaf\xb4\xe6\x98\x8e\xe4\xb9\xa6'`、长度 9；`encode("gbk")` 长度 6
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：字符串怎么切片、查找与格式化

##### 定义

- Python 的 `str` 是不可变的 Unicode 码点序列：索引、切片、`in`、`len()`、`strip()` 都不修改原串，而是返回新串
- 为什么这样设计：不可变字符串可以安全地共享与哈希（能作 dict 的键），也避免了 JS 里「字符串是原始值却像对象」的别扭
- JS 对照：`s.length` ↔ `len(s)`、`s.slice(1, 4)` ↔ `s[1:4]`、`s.includes('x')` ↔ `'x' in s`、`s.trim()` ↔ `s.strip()`；插值 `${}` ↔ f-string 的 `{}`

##### 基本使用

- 代码：

```python
# notebook cell 2.2
s = "  阿莫西林胶囊  "
print(s.strip(), len(s.strip()))
print("阿莫西林胶囊"[0:4], "胶囊" in s)
print(f"规格：{'0.25g'}-24粒")
```

- 输出：待 notebook 实际运行回填（预期 `阿莫西林胶囊 6`；`阿莫西林 True`；`规格：0.25g-24粒`）
- 一句话：`len(s)` ↔ `s.length`、`s[1:4]` ↔ `s.slice(1, 4)`、`'x' in s` ↔ `s.includes('x')`、`s.strip()` ↔ `s.trim()`；插值用 f-string
- 🧪 试一试：把 `[0:4]` 改成 `[::-1]` 看倒序，再试 `s.strip().upper()`

##### 高阶用法

- 步长与负索引：`s[::-1]` 倒序、`s[::2]` 隔一个取一个、`s[-1]` 最后一个字符
- 格式说明符：`f"{12.5:.2f}"` 保留两位小数、`f"{name:>8}"` 右对齐、`f"{name!r}"` 调 `repr`
- 常用方法：`split()` / `join()` / `replace()` / `startswith()` / `find()` / `partition()`

```python
# notebook cell 2.2-高阶
name = "阿莫西林胶囊"
print(name[::-1], name[::2], name[-1])
print(f"{12.5:.2f}", f"{name:>8}")
print("a,b,c".split(","), "-".join(["a", "b", "c"]))
```

- 输出：待 notebook 实际运行回填（预期 `囊胶林西莫阿`；`12.50`；`['a', 'b', 'c'] a-b-c`）
- 🧪 试一试：把 `name[::-1]` 改成 `name[1:]` 看结果

##### 注意事项

- 坑：`"2" + 2` 报 `TypeError: can only concatenate str (not "int") to str`，而不是 JS 的 `"22"`。修正：`"2" + str(2)` 或 `int("2") + 2`。原因：Python 不做隐式类型转换

```python
print("2" + 2)        # TypeError: can only concatenate str (not "int") to str
print("2" + str(2))   # 22
print(int("2") + 2)   # 4
```

##### 面试（简版）

- 考点：Python 字符串的不可变性与常用方法
- 答案：`str` 不可变，所有方法返回新串；`len` / 切片 / `in` / `strip` / f-string 是 JS 对应 API 的一一映射
- 佐证代码：`"  阿莫西林胶囊  ".strip()` 得到 `'阿莫西林胶囊'`，`len` 为 6
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：整数和浮点数为什么和 JS 不一样

##### 定义

- Python 的 `int` 是任意精度整数（想多大就多大），`float` 是 IEEE 754 双精度浮点；JS 的 `number` 两者合一，整数只有 53 位精度
- 为什么这样设计：`/` 永远返回 `float`、`//` 才是整除（向下取整），避免 `1 / 2 == 0` 这类整数除法陷阱
- JS 对照：`2 ** 100` 在 JS 里是 `1.2676506002282294e+30`，Python 给出精确的 31 位整数

##### 基本使用

- 代码：

```python
# notebook cell 2.1
print(2 ** 100)
print(1 / 2, 1 // 2)
print(0.1 + 0.2 == 0.3)
```

- 输出：待 notebook 实际运行回填（预期 `1267650600228229401496703205376`；`0.5 0`；`False`）
- 一句话：Python 的 `int` 是任意精度（JS `number` 只有 53 位整数精度）；`/` 永远返回 `float`、`//` 才是整除（向下取整）
- 🧪 试一试：把 `1 // 2` 改成 `-1 // 2` 再打印，看结果是不是 `-1`

##### 高阶用法

- 金额 / 剂量比较用 `decimal.Decimal`（十进制精确），浮点比较用 `math.isclose()`；`%` 与 `divmod()` 一次拿到商和余数

```python
# notebook cell 2.1-高阶
from decimal import Decimal
import math

print(Decimal("0.1") + Decimal("0.2"))
print(math.isclose(0.1 + 0.2, 0.3))
print(divmod(7, 3))
```

- 输出：待 notebook 实际运行回填（预期 `0.3`；`True`；`(2, 1)`）
- 🧪 试一试：用 `Decimal("0.1") + Decimal("0.2") == Decimal("0.3")` 看结果

##### 注意事项

- `0.1 + 0.2 == 0.3` 为 `False`（IEEE 754 二进制浮点误差）；金额 / 剂量比较用 `Decimal` 或 `math.isclose`，不要用 `==`

##### 面试（简版）

- 考点：`/` 与 `//` 的区别、`int` 的精度
- 答案：`/` 永远返回 `float`，`//` 是向下取整的整除；`int` 是任意精度，`float` 是 IEEE 754 双精度
- 佐证代码：`1 / 2` 输出 `0.5`，`1 // 2` 输出 `0`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 读外部文本文件 → 永远显式写 `encoding` → `open(path, encoding="utf-8")` → 系统默认编码随平台变化（Windows 是 GBK）
  - 读不确定编码的旧文件 → 先读 `bytes` 再试解码 → `open(path, "rb").read().decode("gbk")` → 避免静默乱码
  - 清洗一行说明书文本 → `strip()` + 正则合并空白 + `lower()` → `re.sub(r"\s+", " ", line.strip()).lower()` → 下游按空白切分才稳定
  - 金额 / 剂量比较 → `Decimal` 或 `math.isclose` → `Decimal("0.1") + Decimal("0.2") == Decimal("0.3")` → 浮点 `==` 不可靠
- 落地：`druglabel/clean.py` 的第一版——把一行脏文本按空白切分、去掉首尾空白、统一小写

```python
# labs/python/notebooks/03-str-bytes.ipynb 的「落地」cell（clean.py）：说明书文本清洗的第一版
"""把一行脏文本规范化：去首尾空白、合并连续空白、统一小写。"""

import re


def normalize_line(line: str) -> str:
    """规范化一行说明书文本。"""
    stripped = line.strip()
    if not stripped:
        return ""
    return re.sub(r"\s+", " ", stripped).lower()


def read_text(path: str, encoding: str = "utf-8") -> str:
    """按指定编码读入文本；Windows 记事本文件通常是 gbk。"""
    with open(path, encoding=encoding) as f:
        return f.read()
```

- 跑一下落地代码：`normalize_line("  阿莫西林胶囊   0.25g-24粒 \n")` 输出 `'阿莫西林胶囊 0.25g-24粒'`；空行返回 `''`
- 改一改落地代码：给 `read_text` 加一个 `errors="replace"` 参数，看读坏文件时是乱码还是报错（提示：思考什么时候该 `replace`，什么时候该直接报错，答案在 notebook 末 cell）

#### 四、扩展

- `codecs`：更底层的编解码 API（`codecs.open`、编码注册表），留给按需查官方文档
- BOM 与 `utf-8-sig`：Windows 记事本保存 UTF-8 时可能带 BOM，用 `encoding="utf-8-sig"` 读掉
- 文件读写的完整 API（`pathlib`、`with`、`errors` 细节）：留第 07 篇
- 正则（`re.sub` 的完整用法）：留第 14 篇
- `decimal` / `fractions` / `math` 的数值细节：留第 29 篇 NumPy 之前按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 字符串不可变；索引、切片、拼接 | Python 的 `str` 是 Unicode 码点序列，没有「字符编码」概念；JS 字符串是 UTF-16 码元 | `bytes` 是独立的字节序列类型，`str` 和 `bytes` 不能直接拼接（`TypeError`） |
| `Number` 是浮点，Python 有任意精度 `int` | `/` 永远返回 `float`，`//` 才是整数除法 | `encode` / `decode` 必须显式：文本进出的边界处要写 `encoding="utf-8"` |

- 小结：
  - 区分 `str`（文本）与 `bytes`（字节），边界处显式 `encode` / `decode`
  - 打开文本文件永远写 `encoding="utf-8"`（Windows 旧文件是 `gbk`）
  - 记住 `/` 返回 `float`、`//` 返回 `int`，浮点比较用 `Decimal` 或 `math.isclose`

**产出物**：`druglabel/clean.py`（`normalize_line` / `read_text`）

#### 六、面试核心问

**面试核心问 1：`str` 和 `bytes` 有什么区别？什么时候需要 `encode` / `decode`？**

- 💬 面试官：`str` 和 `bytes` 有什么区别？什么时候需要 `encode` / `decode`？
- ✅ 标准答案：`str` 是 Unicode 文本（码点序列），`bytes` 是字节序列；两者不能直接拼接或比较，必须通过 `encode`（文本 → 字节）和 `decode`（字节 → 文本）转换，并显式指定编码（UTF-8 / GBK）。读文件写 `encoding="utf-8"`、网络收发与哈希摘要输入处都需要显式编解码
- 🎁 加分答案：Python 3 刻意把两者分开，程序内部统一用 `str`、只在边界处编解码；`len(str)` 是码点数、`len(bytes)` 是字节数——UTF-8 下一个中文占 3 字节、GBK 占 2 字节，所以 `len("说明书".encode("utf-8")) == 9`、`len("说明书".encode("gbk")) == 6`
- 🔧 真实案例：读 Windows 记事本保存的说明书文件时 `open(p).read()` 乱码，改成 `open(p, encoding="gbk")` 后正常——问题不在读文件，在边界处没写明编码

**面试核心问 2：Windows 上读中文文件乱码，怎么排查和修复？**

- 💬 面试官：Windows 上读中文文件乱码，怎么排查和修复？
- ✅ 标准答案：先确认文件编码（记事本「另存为」看编码 / 用 `open(p, "rb").read()` 看字节特征），再在 `open()` 里显式写 `encoding="gbk"` 或 `"utf-8"`；读坏了会抛 `UnicodeDecodeError`，乱码则是用错编码解出来的。长期做法是统一转存 UTF-8 并在代码里永远写 `encoding`
- 🎁 加分答案：`errors="replace"` 能把非法字节换成 `�` 让程序不中断，但数据已损坏；`errors="ignore"` 更隐蔽，生产里应让错误显式暴露。Python 3.15 起 `open()` 默认改用 UTF-8（PEP 686），旧代码依赖系统默认编码会失效
- 🔧 真实案例：`"说明书".encode("utf-8").decode("gbk")` 得到乱码 `璇存槑涔`；`open(p, encoding="utf-8")` 读 GBK 文件报 `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xd2 in position 0: invalid continuation byte`

**面试核心问 3：Python 的 `/` 和 `//` 有什么区别？`"2" + 2` 会怎样？**

- 💬 面试官：Python 的 `/` 和 `//` 有什么区别？`"2" + 2` 会怎样？
- ✅ 标准答案：`/` 永远返回 `float`（`1 / 2 == 0.5`），`//` 是向下取整的整除（`1 // 2 == 0`、`-1 // 2 == -1`）；`"2" + 2` 抛 `TypeError: can only concatenate str (not "int") to str`，Python 不做隐式类型转换，要写 `"2" + str(2)` 或 `int("2") + 2`
- 🎁 加分答案：`int` 是任意精度，`2 ** 100` 输出精确的 31 位整数（JS `number` 只有 53 位整数精度，超出就丢精度）；`float` 是 IEEE 754 双精度，`0.1 + 0.2 == 0.3` 为 `False`，金额 / 剂量比较用 `decimal.Decimal` 或 `math.isclose`
- 🔧 真实案例：`0.1 + 0.2` 输出 `0.30000000000000004`；剂量比较写成 `if dose == 0.3` 会漏判，改用 `Decimal`

#### 七、参考

- Python 官方文档 3.13（中文）「Unicode HOWTO」：https://docs.python.org/zh-cn/3/howto/unicode.html
- Python 官方文档 3.13（中文）「Python 速览」：https://docs.python.org/zh-cn/3/tutorial/introduction.html
- Python 官方文档 3.13（中文）「内置类型 · 文本序列类型」：https://docs.python.org/zh-cn/3/library/stdtypes.html#text-sequence-type-str

> 🔖 这是「Python 学习路线」的第 3 篇。上一篇：《基础语法：缩进块、名字绑定与 `__name__`》；下一篇预告：《容器、推导式与 dataclasses》
}}

## 已有笔记

- @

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
- 主线是「分层递进主线」：开篇（终点图与问题）→ 知识点 1..N → 线上 / 生产环境最佳用法 → 扩展 → 小结 → 面试核心问 → 参考
- 每篇 2~4 个知识点，每个知识点按五层写：定义 → 基本使用 → 高阶用法 → 注意事项 → 面试（简版）；概述在前（先定义后代码）；知识点标题写成问句或动词短语；JS/TS 对照就地写在各层代码旁；坑就地放进「注意事项」，不再单列「踩一次坑」
- 面试两处出现、不重复：知识点内「面试（简版）」只写考点 + 一行答案 + 佐证代码，并注「完整答法见文末」；文末「面试核心问」给 3 组完整的 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例；正文其他层不插面试块
- 「线上 / 生产环境最佳用法」是收口：给 3~5 条「场景 → 做法 → 一行代码 / 配置 → 为什么」+ druglabel 本篇产出物代码 + 跑一下 + 改一改
- 「小结」放速记表（可直接迁移 / 像但不同 / Python 独有）+ 3 条小结 + 产出物；「扩展」放 3~5 条「名词 + 一句话 + 留给哪篇 / 去哪查」，原边界说明并入这里
- 独立进程 / 终端验证的篇目（scripts、curl）在输出块前注明 `!uv run python scripts/xxx.py` 或 `curl`，不伪造 notebook cell 输出
- 文末加系列导航：> 🔖 这是「Python 学习路线」的第{{N}}篇。上一篇：《…》；下一篇预告：《…》（第 01 篇无上一篇，只写下一篇）
- 参考 中 只保留 参考地址，类似：https://www.runoob.com/python3/python3-basic-syntax.html

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 → 可安装包 → 生产服务」的完整工具链。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**（按阶段一大纲 `docs/plans/12 python-learning-series-outline.md` 的篇号）：1.1 基础语法与运行时（第 01~15 篇）用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass），并用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；1.2 并发与系统编程（第 16~21 篇）用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；1.3 Web 后端与数据库（第 22~27 篇）用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；1.4 数据处理（第 28~30 篇）爬取公开说明书、Pandas 分析并出图；1.5 工程化与测试（第 31~33 篇）把 `druglabel` 打成可安装包并配 pytest / logging / CI。后续阶段再接入 RAG 问答、PyTorch 小模型、Ollama 本地推理，收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（全系列共用一个 uv 项目，一篇一本 notebook 放 `notebooks/`，需要独立进程的实验放 `scripts/`），不建 `src/` 包、不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
```
