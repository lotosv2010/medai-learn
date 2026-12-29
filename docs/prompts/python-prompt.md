# prompt

```text
/publish 下面我们规划 Python 学习路线 阶段的第 4 篇文章，具体如下：
{{
第 04 篇：容器、推导式与 dataclasses

**副标题**：JS 用 `Array` + `Object` 打天下，Python 有四种容器——选错一种，性能和可读性都差一截

**学习目标**：能根据「有序 / 无序、可变 / 不可变、是否去重」选对 list / tuple / dict / set；能写列表 / 字典 / 集合推导式；能用 `collections`、`enum`、`@dataclass` 建模药品数据并说清 dataclass 与 Pydantic 的边界

**前置准备**：第 03 篇；预计 2.5 小时；notebook：`labs/python/notebooks/04-containers-dataclasses.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲容器选型与数据建模。可变默认参数的坑留第 06 篇；`__eq__` / `__hash__` 的契约留第 13 篇；Pydantic 留第 23 篇。

#### 一、开篇：终点图与问题

- 场景：说明书里有「适应症列表」「规格键值对」「厂家集合」，还要一个 `Drug` 对象——在 Node 里你会用数组、对象字面量、`Set`，以及 interface / class
- 你熟悉的代码：`const tags = ['a', 'b']`、`const spec = { size: '24粒' }`、`new Set()`、`interface Drug { ... }`
- 本篇终点图：读完后 `druglabel/models.py` 多出 `DosageForm`（`StrEnum`）、`Drug`、`Instruction` 三个类型，`Drug("D001", ...)` 不用手写 `__init__` / `__repr__` 就能实例化和打印；对应 JS 里写 `interface Drug { ... }` + 构造函数
- 学习目标复述：① 按「有序 / 无序、可变 / 不可变、是否去重」选对 list / tuple / dict / set；② 写列表 / 字典 / 集合推导式；③ 用 `collections`、`enum`、`@dataclass` 建模药品数据并说清 dataclass 与 Pydantic 的边界

#### 二、知识点 1：四种容器怎么选，tuple 到底什么时候用

##### 定义

- Python 有四种内置容器：list（有序可变）、tuple（有序不可变、可哈希）、dict（键值映射、保序）、set（去重、O(1) 成员检测）——按「需要什么操作」选
- 为什么这样设计：list（有序可变）、tuple（有序不可变、可哈希）、dict（键值映射、保序）、set（去重、O(1) 成员检测）——按「需要什么操作」选，不像 JS 只有两个
- JS 对照：list ≈ `Array`、dict ≈ `Object`（但 key 可以是任意可哈希对象）、set ≈ `Set`；tuple 在 JS 里没有对应物

##### 基本使用

- 代码：

```python
# notebook cell 2.1
tags = ["otc", "解热", "otc"]             # list：有序可变
print(set(tags))                          # set：去重
print("解热" in tags)
spec = {"size": "24粒", "price": 12.5}    # dict：键值映射
print(spec["size"])
```

- 输出：待 notebook 实际运行回填（预期 `{'otc', '解热'}`；`True`；`24粒`）
- 一句话：list ≈ Array、dict ≈ Object、set ≈ Set；多出来一个 tuple（不可变、可哈希、可作 dict 键）——按「有序 / 可变 / 是否去重」四选一
- 🧪 试一试：把 `set(tags)` 换成 `tuple(tags)` 并试试 `t = tuple(tags); t[0] = "x"`，看报什么错

##### 高阶用法

- `dict.fromkeys` 去重且保持顺序（比 `set` 更常用，因为下游要稳定顺序）；set 支持 `&` / `|` / `-` 集合运算；tuple 可以解包成多个名字
- 需要「可哈希的只读序列」当 dict 键或放进 set 时用 tuple，list 会直接报 `TypeError: unhashable type: 'list'`

```python
# notebook cell 2.1-高阶
tags = ["otc", "解热", "otc"]
print(list(dict.fromkeys(tags)))          # 去重且保持顺序
print({"otc", "解热"} & {"解热", "处方药"})  # set 交集

point = ("阿莫西林", "0.25g")
name, spec = point                         # tuple 解包
print(name, spec)
```

- 输出：待 notebook 实际运行回填（预期 `['otc', '解热']`；`{'解热'}`；`阿莫西林 0.25g`）
- 🧪 试一试：把 `point` 从 tuple 换成 list 再当 dict 的键用，看报什么错

##### 注意事项

- 坑：`matrix = [[0] * 3] * 3` 然后改 `matrix[0][0]`，发现三行全变。非预期输出。修正：`[[0] * 3 for _ in range(3)]`。原因：`* 3` 复制的是「同一个内层 list 的引用」

```python
matrix = [[0] * 3] * 3        # 三行是同一个 list 的引用
matrix[0][0] = 1
print(matrix)                 # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]

matrix = [[0] * 3 for _ in range(3)]   # 每行独立
matrix[0][0] = 1
print(matrix)                 # [[1, 0, 0], [0, 0, 0], [0, 0, 0]]
```

##### 面试（简版）

- 考点：list 与 tuple 的区别；tuple 里的元素能不能改
- 答案：list 有序可变，tuple 有序不可变、可哈希、可作 dict 键；tuple 本身不可变，但元素如果是可变对象（如 list），元素的内容仍可修改
- 佐证代码：cell 2.1 的 `set(tags)` 去重得到 `{'otc', '解热'}`；`t = tuple(tags); t[0] = "x"` 会抛 `TypeError`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么一行推导式能替代 `map` + `filter`

##### 定义

- 推导式用一行表达式构造 list / dict / set：`[x for x in arr if cond]`，读起来是「对每个元素做什么、满足什么条件」
- 为什么这样设计：把「map + filter」压缩成一行，且比 `map()` 更可读
- JS 对照：`arr.map(...).filter(...)` ↔ `[x for x in arr if cond]`；dict / set 推导式同理

##### 基本使用

- 代码：

```python
# notebook cell 2.2
nums = [1, 2, 3, 4]
print([n * 2 for n in nums])
print({n: n * n for n in nums})
print({n % 2 for n in nums})
```

- 输出：待 notebook 实际运行回填（预期 `[2, 4, 6, 8]`；`{1: 1, 2: 4, 3: 9, 4: 16}`；`{0, 1}`）
- 一句话：`[x for x in arr if cond]` 一行替代 `arr.map(...).filter(...)`，dict / set 推导式同理
- 🧪 试一试：给 list 推导式加上 `if n % 2 == 0`，看只剩哪些数

##### 高阶用法

- 多重 `for` 可以展平嵌套列表；生成器表达式 `(...)` 不建中间列表，适合传给 `sum()` / `any()` 这类聚合函数
- 推导式里还能放条件表达式（`a if cond else b`），但嵌套超过两层就该拆成普通循环

```python
# notebook cell 2.2-高阶
rows = [["片剂", "胶囊"], ["胶囊", "颗粒"]]
print([form for row in rows for form in row])          # 展平
print([n for n in range(10) if n % 2 == 0][:3])
print(sum(n for n in range(10)))                        # 生成器表达式，不建列表
```

- 输出：待 notebook 实际运行回填（预期 `['片剂', '胶囊', '胶囊', '颗粒']`；`[0, 2, 4]`；`45`）
- 🧪 试一试：把 `sum(n for n in range(10))` 改成 `sum([n for n in range(10)])`，用 `sys.getsizeof` 对比两者占用的内存

##### 注意事项

- 注意：推导式是「先建整个结果」，数据量大时用生成器表达式；带副作用的循环（写文件、调接口）不要塞进推导式
- dict 推导式里同名键会覆盖，别用它做「累加」——要累加用普通循环或 `Counter`

##### 面试（简版）

- 考点：推导式的写法与适用场景；和 `map` / `filter` 的关系
- 答案：`[x for x in arr if cond]` 等价于 `arr.map(...).filter(...)`，dict / set 推导式同理；推导式建整个结果，数据量大或要流式处理时用生成器表达式
- 佐证代码：cell 2.2 输出 `[2, 4, 6, 8]` / `{1: 1, 2: 4, 3: 9, 4: 16}` / `{0, 1}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：不写 `__init__` 怎么建模一个 `Drug`

##### 定义

- `@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型；`StrEnum` 限制取值范围；`Counter` / `defaultdict` / `deque` 是标准库给 list / dict 的补强
- 为什么这样设计：Python 没有对象字面量，`@dataclass` 让「纯数据类」不用手写 `__init__`；它不校验类型，校验是 Pydantic 的事
- JS 对照：`interface Drug { ... }` + 手写构造函数 ↔ `@dataclass class Drug:`；`enum` ↔ `StrEnum`；运行时校验（zod / io-ts）↔ Pydantic

##### 基本使用

- 代码：

```python
# notebook cell 2.3
from collections import Counter
from dataclasses import dataclass, field
from enum import StrEnum

class DosageForm(StrEnum):
    TABLET = "片剂"
    CAPSULE = "胶囊"

@dataclass
class Drug:
    drug_id: str
    form: DosageForm
    tags: list[str] = field(default_factory=list)

d = Drug("D001", DosageForm.CAPSULE)
print(d, Counter(["片剂", "胶囊", "胶囊"]).most_common(1))
```

- 输出：待 notebook 实际运行回填（预期 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[]) [('胶囊', 2)]`）
- 一句话：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型（校验是第 23 篇 Pydantic 的事）；`StrEnum` 限制取值范围；`Counter` / `defaultdict` / `deque` 是标准库给 list / dict 的补强
- 🧪 试一试：给 `Drug` 加一个 `name: str` 字段再实例化，看报错缺了哪个参数、打印出来的 repr 长什么样

##### 高阶用法

- `dataclasses.replace` 基于已有实例生成新实例（改一个字段、其余沿用）；`asdict` 把实例转成嵌套 dict，方便写日志或喂给 JSON
- `StrEnum` 是 `str` 的子类，成员可以直接和字符串比较、直接拼进 f-string

```python
# notebook cell 2.3-高阶
from dataclasses import asdict, replace

d = Drug("D001", DosageForm.CAPSULE)
d2 = replace(d, drug_id="D002")
print(d2)
print(asdict(d2))
print(DosageForm.CAPSULE == "胶囊")
```

- 输出：待 notebook 实际运行回填（预期 `Drug(drug_id='D002', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`；`asdict` 输出含 `drug_id` / `form` / `tags` 三个键的字典；`True`）
- 🧪 试一试：在 `replace` 里再传 `tags=["otc"]`，看新实例的 `tags` 与 `d.tags` 是不是同一个 list

##### 注意事项

- 坑：`@dataclass class D: x: list = []` 报 `ValueError: mutable default <class 'list'> for field x is not allowed`。修正：`x: list = field(default_factory=list)`。原因：默认值在类定义时求值一次，所有实例共享

```python
# 错误：可变默认值会被所有实例共享（dataclass 直接拒绝）
# @dataclass
# class D:
#     x: list = []
# 正确：用 default_factory，每次实例化生成新 list
@dataclass
class D:
    x: list = field(default_factory=list)
```

##### 面试（简版）

- 考点：`@dataclass` 做了什么；dataclass 与 Pydantic `BaseModel` 的边界
- 答案：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型；需要在运行时校验外部输入（接口、配置文件）时用 Pydantic（第 23 篇）
- 佐证代码：cell 2.3 的 `Drug("D001", DosageForm.CAPSULE)` 打印 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，没有手写 `__init__`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 有序、要增删改 → 用 list → `tags = ["otc", "解热"]` → 可变、可排序、语义最直白
  - 不可变、要作 dict 键 / 放进 set → 用 tuple → `key = (drug_id, form)` → list 不可哈希，直接报 `TypeError`
  - 去重 / 成员检测 → 用 set → `"解热" in set(tags)` → O(1)，list 是 O(n)
  - 键值映射且要稳定顺序 → 用 dict → `dict.fromkeys(tags)` 去重保序 → 3.7+ 保序，下游输出稳定
  - 建模药品数据 → `@dataclass` + `field(default_factory=list)` → `tags: list[str] = field(default_factory=list)` → 可变默认值不能写成 `= []`
  - 构造二维结构 → 用推导式而不是 `*` 复制 → `[[0] * 3 for _ in range(3)]` → `*` 复制的是同一个内层 list 的引用
- 落地：`druglabel/models.py`——全系列复用的 `Drug` / `Instruction`

```python
# labs/python/notebooks/04-containers-dataclasses.ipynb 的「落地」cell（models.py）：全系列复用的数据模型
"""药品与说明书的数据模型（阶段一用 dataclass，阶段三后可换成 Pydantic）。"""

from dataclasses import dataclass, field
from enum import StrEnum


class DosageForm(StrEnum):
    """剂型枚举。"""

    TABLET = "片剂"
    CAPSULE = "胶囊"
    GRANULE = "颗粒"
    LIQUID = "口服液"


@dataclass
class Drug:
    """药品。"""

    drug_id: str
    name: str
    spec: str
    form: DosageForm
    manufacturer: str
    tags: list[str] = field(default_factory=list)


@dataclass
class Instruction:
    """说明书，与药品一对一。"""

    instruction_id: str
    drug_id: str
    indications: list[str] = field(default_factory=list)
    dosage: str = ""
    contraindications: list[str] = field(default_factory=list)
    adverse_reactions: list[str] = field(default_factory=list)
    storage: str = ""
```

- 跑一下落地代码：notebook 里实例化 `Drug(...)` / `Instruction(...)` 并 `print`，看 `@dataclass` 自动生成的 `__repr__`（输出待 notebook 实际运行回填）
- 改一改落地代码：给 `Drug` 加一个 `@property def is_otc(self) -> bool`（提示：第 09 篇会讲 property，这里先照猫画虎；或者用 `tags` 里是否含 `"otc"` 判断，答案在 notebook 末 cell）

#### 四、扩展

- `frozen=True` 与 `__eq__` / `__hash__` 的契约：留第 13 篇
- 可变默认参数的坑（函数版）：留第 06 篇
- Pydantic `BaseModel`（运行时校验、类型转换）：留第 23 篇
- `collections` 的 `defaultdict` / `deque` / `namedtuple`：Python 官方文档「`collections`」按需查
- `typing` 的 `TypedDict` / `Literal` / 泛型容器：留第 09 篇类型注解部分

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| list ≈ Array、dict ≈ Object（但 key 可以是任意可哈希对象） | tuple 是「不可变 list」，但元素本身可变；可作 dict 键 | 推导式（list / dict / set）；`collections.deque` / `Counter` / `defaultdict` |
| `for...of` ↔ `for x in` | `{}` 是空 dict 不是空块；没有对象字面量里的方法简写 | `@dataclass`：自动生成 `__init__` / `__repr__` / `__eq__`；`Enum` / `StrEnum` |

- 小结：
  - 按「有序 / 可变 / 去重」四选一容器
  - 用推导式替代 `map` + `filter`
  - 用 `@dataclass` 建模纯数据，可变默认值用 `default_factory`

**产出物**：`druglabel/models.py`（`DosageForm` / `Drug` / `Instruction`）

#### 六、面试核心问

**面试核心问 1：list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？**

- 💬 面试官：list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？
- ✅ 标准答案：list 有序可变，可以增删改、支持排序；tuple 有序不可变、可哈希，能作 dict 的键或放进 set。tuple 本身不可变，但如果元素是可变对象（比如 tuple 里放了一个 list），元素的内容仍然可以修改——「不可变」说的是 tuple 的引用不指向别的对象
- 🎁 加分答案：选容器的标准是「有序 / 可变 / 是否去重」三问；需要不可变、可哈希、能作键的只读序列就用 tuple，需要增删改就用 list
- 🔧 真实案例：`t = tuple(tags)` 之后 `t[0] = "x"` 会抛 `TypeError`，说明 tuple 不支持项赋值

**面试核心问 2：`[[0] * 3] * 3` 有什么问题？为什么？**

- 💬 面试官：`[[0] * 3] * 3` 有什么问题？为什么？
- ✅ 标准答案：`* 3` 复制的是「同一个内层 list 的引用」，三行其实指向同一个对象；改 `matrix[0][0]` 会让三行全变。修正：用推导式 `[[0] * 3 for _ in range(3)]`，每一行独立创建
- 🎁 加分答案：这和「赋值是名字绑定而不是拷贝」是同一件事——需要独立副本时要显式复制，二维结构用推导式建
- 🔧 真实案例：`matrix = [[0] * 3] * 3; matrix[0][0] = 1` 之后 `print(matrix)` 得到 `[[1, 0, 0], [1, 0, 0], [1, 0, 0]]`；换成推导式后得到 `[[1, 0, 0], [0, 0, 0], [0, 0, 0]]`

**面试核心问 3：dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？**

- 💬 面试官：dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？
- ✅ 标准答案：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型，轻量、无额外依赖；Pydantic `BaseModel` 会在构造时校验类型、做类型转换、给出清晰的校验错误。项目内部流转的数据用 dataclass，跨边界（接口入参、配置文件）用 Pydantic
- 🎁 加分答案：dataclass 的可变默认值必须写 `field(default_factory=list)`，直接写 `= []` 会报 `ValueError: mutable default <class 'list'> for field x is not allowed`；`StrEnum` 和 `dataclass` 组合就能把「剂型」的取值范围收住
- 🔧 真实案例：`Drug("D001", DosageForm.CAPSULE)` 打印 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，没写一行 `__init__`；但把 `drug_id` 传成数字不会报错——这正是第 23 篇换 Pydantic 的理由

#### 七、参考

- Python 官方文档 3.13（中文）「数据结构」：https://docs.python.org/zh-cn/3/tutorial/datastructures.html
- Python 官方文档 3.13（中文）「`dataclasses`」：https://docs.python.org/zh-cn/3/library/dataclasses.html
- Python 官方文档 3.13（中文）「`enum`」：https://docs.python.org/zh-cn/3/library/enum.html

> 🔖 这是「Python 学习路线」的第 4 篇。上一篇：《数字、字符串与 `str` vs `bytes`》；下一篇预告：《条件与循环：`for...in`、`match/case` 与循环的 `else`》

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
- 文末加系列导航：> 🔖 这是「Python 学习路线」的第{{N}}篇。上一篇：《…》；下一篇预告：《…》（第 01 篇无上一篇，只写下一篇）
- 参考 中 只保留 参考地址，类似：https://www.runoob.com/python3/python3-basic-syntax.html

```
