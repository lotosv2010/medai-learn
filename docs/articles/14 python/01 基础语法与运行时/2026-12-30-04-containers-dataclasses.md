# Python 基础语法：四种容器、推导式与 dataclasses（面试收藏级）

> **副标题**：JS 用 `Array` + `Object` 打天下，Python 有四种容器——选错一种，性能和可读性都差一截

> 面试官问：「Python 里 list 和 tuple 有什么区别？什么时候用 tuple？」你答「tuple 就是不能改的 list」——他接着追问：「那 `[[0] * 3] * 3` 为什么三行会一起变？」或者「`@dataclass` 和 Pydantic 的 `BaseModel` 什么时候用哪个？」前端转 Python 的人，往往就卡在这几个问题上。今天把四种内置容器**逐个拆开**讲——list、tuple、dict、set 各自一章，每个容器配「药品说明书助手」的模拟数据，把常用方法一个不落跑一遍；最后再到推导式与生成器表达式、`@dataclass`、`StrEnum`、`collections`，一次讲透。

---

## 🎯 开篇：终点图与问题

还是「药品说明书助手」：一份说明书里有适应症列表、规格键值对、厂家集合，还要一个 `Drug` 对象。在 Node / TypeScript 里，你会这么写：

```typescript
const tags: string[] = ["otc", "解热"];                    // 数组
const spec: Record<string, string> = { size: "24粒" };     // 对象字面量
const forms: Set<string> = new Set(["片剂", "胶囊"]);       // Set

interface Drug {
  drugId: string;
  name: string;
  spec: string;
  form: string;
  manufacturer: string;
  tags: string[];
}

function createDrug(drugId: string, name: string, spec: string, form: string): Drug {
  return { drugId, name, spec, form, manufacturer: "", tags: [] };
}
```

这段代码里有两件你习以为常的事：**数组和对象就能装下几乎所有数据**；**要一个带结构的对象，要么写 `interface` + 对象字面量，要么手写 class 构造函数**。

同样的需求换到 Python，你会碰到四个问题：有序的用 `list`，键值对用 `dict`，去重用 `set`——那「不可变、能当 dict 键」的只读序列用什么？`tuple`，JS 里没有对应物。而「建模一个 Drug」这件事，Python 没有对象字面量，但 `@dataclass` 一行装饰器就能省掉整个 `__init__`。

**本篇终点图**：读完后 `druglabel/models.py` 会多出 `DosageForm`（`StrEnum`）、`Drug`、`Instruction` 三个类型；`Drug(drug_id="D001", name="阿莫西林胶囊", ...)` 不用手写 `__init__` / `__repr__` 就能实例化和打印，`print(drug)` 直接输出 `Drug(drug_id='D001', ...)` 的结构。对应 JS 里写 `interface Drug { ... }` + 手写构造函数。

**学习目标复述**：

- 能按「有序 / 无序、可变 / 不可变、是否去重」选对 list / tuple / dict / set
- 能写列表 / 字典 / 集合推导式，知道生成器表达式什么时候更省内存
- 能用 `collections`、`enum`、`@dataclass` 建模药品数据，并说清 dataclass 与 Pydantic 的边界

本篇讲容器选型与数据建模。可变默认参数的坑留第 06 篇；`__eq__` / `__hash__` 的契约留第 13 篇；Pydantic 留第 23 篇。

本篇四个容器的药品案例来自 `labs/python/scripts/04-drug-container-cases.py` 的实际运行结果，文中代码与输出同样来自真实运行。

---

## 📦 四种容器怎么选：list / tuple / dict / set

先记一张选型总表，后面四章逐个展开：

| 容器 | 有序 | 可变 | 典型用途 |
|---|---|---|---|
| `list` | 是 | 是 | 增删改、排序、按位置取 |
| `tuple` | 是 | 否 | 不可变记录、作 dict 键、放进 set |
| `dict` | 是（3.7+ 保序） | 是 | 键值映射、按 key 查 |
| `set` | 否 | 是 | 去重、O(1) 成员检测、集合运算 |

**为什么这样设计**：不像 JS 只有 `Array` 和 `Object` 两个，Python 把「可变 / 不可变」「有序 / 无序」拆成四种——选错一种，性能和可读性都差一截。去重、判成员用 `list` 是 O(n)，用 `set` 是 O(1)；要当 dict 的键，`list` 直接报 `TypeError`，`tuple` 可以。

**JS 对照**：`list` ≈ `Array`、`dict` ≈ `Object`（但 key 可以是任意可哈希对象）、`set` ≈ `Set`；`tuple` 在 JS 里没有对应物。

一句话判据，按「有序 / 可变 / 是否去重」四选一：

```python
tags: list[str] = ["otc", "解热", "otc"]                 # list：有序可变
print(sorted(set(tags)))                                 # set：去重后排序
print("解热" in tags)
spec: dict[str, str] = {"size": "24粒", "price": "12.5元"}   # dict：键值映射
print(spec["size"])
```

实际输出：

```text
['otc', '解热']
True
24粒
```

`set` 本身无序，`sorted(set(tags))` 去重后再排序得到稳定顺序。下面四章，每章一个容器，配药品数据讲透用法与全部常用方法。

![Python 3 标准类型层级图](https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Python_3._The_standard_type_hierarchy-en.svg/960px-Python_3._The_standard_type_hierarchy-en.svg.png)

▲ 图：Python 3 内置类型的标准层级——`list`、`tuple`、`dict`、`set` 和 `int`、`str`、`bool` 一样都继承自 `object`；图中的 `iterable`、`container`、`collection` 这些抽象基类，正是「能用 `in`、能用 `len()`、能迭代」这些能力的出处。

---

## 📦 list：有序、可重复、可修改的序列

### 定义

`list` 是**有序、可重复、可修改**的序列。什么时候用它：要增删改、要排序、要按位置取。适应症列表、标签列表这种「会变长、会排序、按下标取」的数据，就用 list。

### 基本使用

「药品说明书助手」里一份药品的适应症列表，增删改查全走一遍：

```python
# 创建与类型
indications: list[str] = ["预防血栓", "解热镇痛", "退热"]
print(type(indications).__name__)
print(isinstance(indications, list))

# 下标访问（含负下标）
print(indications[0])
print(indications[-1])

# 修改元素
indications[2] = "缓解头痛"
print(indications)

# 增：append / insert / extend
indications.append("解热镇痛")
print(indications)
indications.insert(1, "抗炎")
print(indications)
indications.extend(["缓解过敏", "止咳"])
print(indications)

# 查：count / index / len
print(indications.count("解热镇痛"))
print(indications.index("抗炎"))
print(len(indications))

# 删：remove / pop / del
indications.remove("止咳")
print(indications)
popped: str = indications.pop()
print(popped, indications)
del indications[0]
print(indications)
```

实际输出：

```text
list
True
预防血栓
退热
['预防血栓', '解热镇痛', '缓解头痛']
['预防血栓', '解热镇痛', '缓解头痛', '解热镇痛']
['预防血栓', '抗炎', '解热镇痛', '缓解头痛', '解热镇痛']
['预防血栓', '抗炎', '解热镇痛', '缓解头痛', '解热镇痛', '缓解过敏', '止咳']
2
1
7
['预防血栓', '抗炎', '解热镇痛', '缓解头痛', '解热镇痛', '缓解过敏']
缓解过敏 ['预防血栓', '抗炎', '解热镇痛', '缓解头痛', '解热镇痛']
['抗炎', '解热镇痛', '缓解头痛', '解热镇痛']
```

增删改口诀：**增**用 `append`（尾部加一个）/ `insert(i, x)`（指定位置）/ `extend`（把另一个可迭代对象逐个追加）；**删**用 `del l[i]`（按下标）/ `remove(x)`（按值）/ `pop()`（弹出尾部并返回）/ `clear()`（清空）；**改**用 `l[i] = x`。

排序、反转、复制与切片：

```python
# 排序与反转（原地）
indications.sort()
print(indications)
indications.reverse()
print(indications)

# 复制（浅拷贝）
backup: list[str] = indications.copy()
print(backup)

# 切片
print(indications[1:3])
print(indications[::-1])

# 拼接与 * 复制
print(indications + ["外用"])
```

实际输出：

```text
['抗炎', '缓解头痛', '解热镇痛', '解热镇痛']
['解热镇痛', '解热镇痛', '缓解头痛', '抗炎']
['解热镇痛', '解热镇痛', '缓解头痛', '抗炎']
['解热镇痛', '缓解头痛']
['抗炎', '缓解头痛', '解热镇痛', '解热镇痛']
['解热镇痛', '解热镇痛', '缓解头痛', '抗炎', '外用']
```

`sort()` 是原地排序（返回 `None`，直接改原列表）；`reverse()` 原地反转；`copy()` 得到浅拷贝，`backup` 与 `indications` 是两个独立 list。切片和字符串一样是 `l[start:stop:step]`，右端不含；`l[::-1]` 倒序；`+` 拼接返回新列表。

两个标签列表去重合并（不借用 `set`，保序）：

```python
tags_a: list[str] = ["otc", "解热", "otc"]
tags_b: list[str] = ["解热", "处方药"]
merged: list[str] = list(dict.fromkeys(tags_a + tags_b))
print(merged)
```

实际输出：

```text
['otc', '解热', '处方药']
```

`dict.fromkeys` 造一个「键无重复」的字典，再 `list()` 回去，就得到**去重且保持原顺序**的列表——比 `set` 更常用，因为下游要稳定顺序。

### 注意事项

坑：`matrix = [[0] * 3] * 3` 然后改 `matrix[0][0]`，发现三行全变。原因：`* 3` 复制的是「同一个内层 list 的引用」，三行其实指向同一个对象。修正：用推导式 `[[0] * 3 for _ in range(3)]`，每行独立创建。

```python
matrix: list[list[int]] = [[0] * 3] * 3        # 三行是同一个 list 的引用
matrix[0][0] = 1
print(matrix)

matrix = [[0] * 3 for _ in range(3)]           # 每行独立
matrix[0][0] = 1
print(matrix)
```

实际输出：

```text
[[1, 0, 0], [1, 0, 0], [1, 0, 0]]
[[1, 0, 0], [0, 0, 0], [0, 0, 0]]
```

另一个边界：**list 不可哈希**，不能当 dict 的键、不能放进 set：

```python
try:
    bad: dict[list[str], str] = {["otc"]: "x"}
except TypeError as error:
    print(f"{type(error).__name__}: {error}")
```

实际输出：

```text
TypeError: unhashable type: 'list'
```

### 面试（简版）

- 考点：list 有哪些常用方法；`*` 复制二维结构的坑
- 答案：增 `append` / `insert` / `extend`，删 `del` / `remove` / `pop` / `clear`，查 `count` / `index` / `len`，排序 `sort` / `reverse`，复制 `copy`；list 不可哈希，作 dict 键报 `TypeError: unhashable type: 'list'`
- 佐证代码：`[[0] * 3] * 3` 改 `matrix[0][0]` 三行全变，换 `[[0] * 3 for _ in range(3)]` 后只有第一行变
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：`[[0] * 3] * 3` 有什么问题？为什么？
>
> ✅ 你可以这样答：`* 3` 复制的是「同一个内层 list 的引用」，三行指向同一个对象，改一处三处全变。二维结构用推导式 `[[0] * 3 for _ in range(3)]` 每行独立创建。
>
> 🎁 想加分：这和「赋值是名字绑定而不是拷贝」是同一件事；`dataclass` 的可变默认值也是同一个坑的另一面，所以它强制 `field(default_factory=list)`。

---

## 📦 tuple：有序、不可修改、可哈希的记录

### 定义

`tuple` 是**有序、可重复、不可修改**的序列，元素都可哈希时，tuple 本身可哈希——能作 dict 的键、能放进 set。什么时候用它：一组字段「打包」成一个不可变的记录（如药品的 `(drug_id, name, spec)`），或者需要「可哈希的只读序列」当键。

### 基本使用

药品三元组 `(名称, 规格, 剂型)` 的读取：

```python
drug: tuple[str, str, str] = ("阿莫西林", "0.25g", "胶囊")
print(drug)
print(drug[0])
print(drug[-1])

# 只有 count / index 两个方法
print(drug.count("胶囊"))
print(drug.index("0.25g"))

# 切片
print(drug[0:2])
print(drug[::-1])
```

实际输出：

```text
('阿莫西林', '0.25g', '胶囊')
阿莫西林
胶囊
1
1
('阿莫西林', '0.25g')
('胶囊', '0.25g', '阿莫西林')
```

`tuple` **只有 `count` 和 `index` 两个方法**——没有 `append`、没有 `sort`，因为不可变。切片返回的还是 tuple。

组包、解包与 `*` 收剩余：

```python
name, spec, form = drug          # 解包
print(name, spec, form)

single: tuple[str] = ("颗粒",)   # 单元素元组要加逗号
print(single)

first, *rest = ("片剂", "胶囊", "颗粒", "口服液")   # * 收剩余
print(first, rest)

a, b = "otc", "处方药"
a, b = b, a                      # 等号右边组包、左边解包，一行交换
print(a, b)
```

实际输出：

```text
阿莫西林 0.25g 胶囊
('颗粒',)
片剂 ['胶囊', '颗粒', '口服液']
处方药 otc
```

两个细节：单元素元组必须写 `("颗粒",)`，逗号不能省；`*` 收剩余元素的结果是 **list**（`['胶囊', '颗粒', '口服液']`），不是 tuple。`a, b = b, a` 交换两个变量，右边先组包成 tuple、左边再解包。

多药清单循环解包 + `enumerate`：

```python
drugs: tuple[tuple[str, str, str], ...] = (
    ("D001", "阿莫西林", "0.25g"),
    ("D002", "布洛芬", "0.2g"),
    ("D003", "氯雷他定", "10mg"),
)
for i, (drug_id, name, spec) in enumerate(drugs, start=1):
    print(f"{i}. {drug_id} | {name} | {spec}")
```

实际输出：

```text
1. D001 | 阿莫西林 | 0.25g
2. D002 | 布洛芬 | 0.2g
3. D003 | 氯雷他定 | 10mg
```

`for i, (drug_id, name, spec) in enumerate(drugs, start=1)` 一行做了两件事：`enumerate` 给出从 1 开始的序号，内层 `(drug_id, name, spec)` 在 `for` 里直接解包每一行元组。

### 注意事项

两个边界要分清——**不可变** 和 **可哈希**：

```python
try:
    drug[0] = "x"    # 项赋值会报错
except TypeError as error:
    print(f"{type(error).__name__}: {error}")

mixed: tuple[list[str], str] = (["预防血栓"], "解热镇痛")
mixed[0].append("退热")    # 引用没换，改的是 list 的内容——合法
print(mixed)

try:
    bad_key: dict[tuple[list[str], str], str] = {(["otc"], "x"): "y"}
except TypeError as error:
    print(f"{type(error).__name__}: {error}")
```

实际输出：

```text
TypeError: 'tuple' object does not support item assignment
(['预防血栓', '退热'], '解热镇痛')
TypeError: unhashable type: 'list'
```

「tuple 不可变」说的是**引用不能换指向**：`mixed[0].append("退热")` 没换引用，改的是 list 的内容，合法。而「tuple 可哈希」有前提：**里面每个元素都可哈希**——tuple 里放一个 list，整个 tuple 就不能当 dict 键、也不能放进 set，直接报 `TypeError: unhashable type: 'list'`。

### 面试（简版）

- 考点：list 与 tuple 的区别；tuple 里的元素能不能改
- 答案：list 有序可变，tuple 有序不可变、可哈希、可作 dict 键；tuple 本身不可变，但元素如果是可变对象（如 list），元素的内容仍可修改
- 佐证代码：`drug[0] = "x"` 抛 `TypeError: 'tuple' object does not support item assignment`；`mixed[0].append("退热")` 合法，输出 `(['预防血栓', '退热'], '解热镇痛')`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：`list` 和 `tuple` 怎么选？tuple 里的元素能改吗？
>
> ✅ 你可以这样答：要增删改、排序用 `list`；要不可变、能作 dict 键或放进 set 的只读序列用 `tuple`。tuple 本身不可变，但元素是可变对象时，元素内容仍可改——「不可变」说的是引用不换指向。
>
> 🎁 想加分：tuple 可哈希的前提是所有元素都可哈希，tuple 里放 list 就不能当 dict 键；`list` 本身不可哈希，直接报 `TypeError: unhashable type: 'list'`。

---

## 📦 dict：键值映射、保序的容器

### 定义

`dict` 是**键值对**的容器：键不能重复、值可修改，Python 3.7+ 保证**插入顺序**。什么时候用它：按 key 精确查一个值——规格字典、药品信息字典都是典型场景。

### 基本使用

药品规格字典的增删改查：

```python
spec_map: dict[str, str] = {"规格": "0.25g", "包装": "24粒"}
print(type(spec_map).__name__)
print(spec_map["规格"])
print(spec_map.get("剂型", "未知"))   # 键不存在返回默认值

# 增改 / 删除
spec_map["剂型"] = "胶囊"
print(spec_map)
spec_map["包装"] = "48粒"
print(spec_map)

print(spec_map.pop("包装"))            # 弹出并返回
print(spec_map)
```

实际输出：

```text
dict
0.25g
未知
{'规格': '0.25g', '包装': '24粒', '剂型': '胶囊'}
{'规格': '0.25g', '包装': '48粒', '剂型': '胶囊'}
48粒
{'规格': '0.25g', '剂型': '胶囊'}
```

取值两条路：`spec_map["规格"]` 键不存在会抛 `KeyError`；`spec_map.get("剂型", "未知")` 键不存在返回默认值 `"未知"`，更安全。增改都是 `d[key] = v`；删除 `pop(key)` 弹出并返回值，`del d[key]` 直接删。

视图、复制与合并：

```python
# 视图
print(spec_map.keys())
print(spec_map.values())
print(spec_map.items())

# copy / fromkeys / update
spec_copy: dict[str, str] = spec_map.copy()
print(spec_copy)
print(dict.fromkeys(["规格", "剂型"], "待填"))   # 用一组键造字典
spec_map.update({"厂家": "某制药"})              # 合并另一个字典
print(spec_map)

# popitem 弹出最后一个键值对
print(spec_map.popitem())
print(spec_map)
```

实际输出：

```text
dict_keys(['规格', '剂型'])
dict_values(['0.25g', '胶囊'])
dict_items([('规格', '0.25g'), ('剂型', '胶囊')])
{'规格': '0.25g', '剂型': '胶囊'}
{'规格': '待填', '剂型': '待填'}
{'规格': '0.25g', '剂型': '胶囊', '厂家': '某制药'}
('厂家', '某制药')
{'规格': '0.25g', '剂型': '胶囊'}
```

`keys()` / `values()` / `items()` 返回**视图对象**（`dict_keys` / `dict_values` / `dict_items`），打印出来是它们的 repr，且会随字典变化实时反映；`fromkeys` 用一组键造一个值全为默认值的字典；`update` 把另一个字典合并进来；`popitem()` 弹出**最后一个**键值对。

### 综合案例

药品字典是 dict 的集大成用法，几乎用遍了日常操作：

```python
medicines: dict[str, dict[str, object]] = {
    "阿司匹林": {
        "category": "解热镇痛药",
        "spec": "100mg",
        "stock": 120,
        "indications": ["预防血栓", "解热镇痛"],
        "price": 12.8,
    },
    "布洛芬": {
        "category": "解热镇痛药",
        "spec": "200mg",
        "stock": 65,
        "indications": ["缓解疼痛", "退热"],
        "price": 18.5,
    },
    "氯雷他定": {
        "category": "抗过敏药",
        "spec": "10mg",
        "stock": 0,
        "indications": ["缓解过敏症状"],
        "price": 25.0,
    },
}

# 添加和修改药品
medicines["维生素C"] = {
    "category": "维生素",
    "spec": "100mg",
    "stock": 200,
    "indications": ["补充维生素C"],
    "price": 9.9,
}
medicines["布洛芬"]["stock"] += 20

# 遍历所有药品
print("药品清单：")
for name, info in medicines.items():
    print(
        f"{name} | {info['category']} | "
        f"规格：{info['spec']} | 库存：{info['stock']} "
        f"| 价格：{info['price']:.2f} 元"
    )

# 查询药品，不存在时返回默认值
print("\n查询对乙酰氨基酚：")
print(medicines.get("对乙酰氨基酚", "药品不存在"))

# 筛选有库存的药品（字典推导式）
available = {
    name: info
    for name, info in medicines.items()
    if info["stock"] > 0
}
print("\n有库存的药品：", list(available))

# 按价格排序
sorted_by_price = sorted(
    medicines.items(),
    key=lambda item: item[1]["price"],
)
print("\n按价格从低到高排序：")
for name, info in sorted_by_price:
    print(name, info["price"])

# 删除已停用药品
removed = medicines.pop("氯雷他定", None)
print("\n已删除药品：", removed["category"] if removed else "药品不存在")
```

实际输出：

```text
药品清单：
阿司匹林 | 解热镇痛药 | 规格：100mg | 库存：120 | 价格：12.80 元
布洛芬 | 解热镇痛药 | 规格：200mg | 库存：85 | 价格：18.50 元
氯雷他定 | 抗过敏药 | 规格：10mg | 库存：0 | 价格：25.00 元
维生素C | 维生素 | 规格：100mg | 库存：200 | 价格：9.90 元

查询对乙酰氨基酚：
药品不存在

有库存的药品： ['阿司匹林', '布洛芬', '维生素C']

按价格从低到高排序：
维生素C 9.9
阿司匹林 12.8
布洛芬 18.5
氯雷他定 25.0

已删除药品： 抗过敏药
```

逐行读：`items()` 遍历键值对；`get("对乙酰氨基酚", "药品不存在")` 查不存在的键返回默认值；`{name: info for ... if info["stock"] > 0}` 字典推导式筛选；`sorted(..., key=lambda item: item[1]["price"])` 按值排序——`item` 是 `(name, info)` 键值对，`item[1]` 是信息字典，`item[1]["price"]` 就是价格；`pop("氯雷他定", None)` 带默认值删除，删不掉也不报错。

### 注意事项

`{}` 是空 **dict** 不是空 set——空集合只能写 `set()`。dict 的键必须是**可哈希**对象，`list` 作键直接报 `TypeError`（见 list 章节）。

### 面试（简版）

- 考点：dict 的取值方式；`get` 与下标取值的区别；视图对象
- 答案：`d[key]` 键不存在抛 `KeyError`，`d.get(key, default)` 返回默认值更安全；`keys()` / `values()` / `items()` 返回视图对象，`items()` 用于遍历键值对
- 佐证代码：`spec_map.get("剂型", "未知")` 输出 `未知`；`sorted(medicines.items(), key=lambda item: item[1]["price"])` 按价格排序
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：dict 取值 `d[key]` 和 `d.get(key)` 有什么区别？
>
> ✅ 你可以这样答：`d[key]` 键不存在抛 `KeyError`；`d.get(key, default)` 键不存在返回 `default`（不传默认返回 `None`），更适合「查不到就给默认值」的场景。
>
> 🎁 想加分：`keys()` / `values()` / `items()` 返回视图对象而不是列表，随字典实时变化；3.7+ 的 dict 保序，所以 `popitem()` 弹的是最后一个插入的键值对。

---

## 📦 set：无序、去重、支持集合运算

### 定义

`set` 是**无序、不可重复、可修改**的容器。什么时候用它：去重、O(1) 成员检测、集合运算（并 / 交 / 差）。剂型集合、标签集合都是典型场景。

### 基本使用

剂型集合的去重与增删：

```python
forms: set[str] = {"片剂", "胶囊", "胶囊", "颗粒"}
print(forms)                       # 重复的「胶囊」被去掉

print({1, True, 0, False})         # True/False 与 1/0 视为同一元素

forms.add("口服液")
print(forms)

forms.discard("颗粒")              # 元素存在，删掉
print(forms)
forms.discard("颗粒")              # 元素不存在，也不报错
print(forms)

try:
    forms.remove("颗粒")           # 元素不存在，remove 会报错
except KeyError as error:
    print(f"{type(error).__name__}: {error}")
```

实际输出（下面是一次真实运行的输出，set 顺序每次运行可能不同）：

```text
{'片剂', '胶囊', '颗粒'}
{0, 1}
{'片剂', '胶囊', '颗粒', '口服液'}
{'片剂', '胶囊', '口服液'}
{'片剂', '胶囊', '口服液'}
KeyError: '颗粒'
```

三个细节：`{1, True, 0, False}` 输出 `{0, 1}`——`True` / `False` 和 `1` / `0` 在 Python 里相等，集合只保留先出现的；`discard` 与 `remove` 都删元素，但 `remove` 删不存在的元素会抛 `KeyError`，`discard` 不报错；**不要依赖 set 的打印顺序**——它按哈希值排槽位，不是按插入顺序（上面的输出每次运行顺序都可能不同）。要稳定顺序就回到 `list` + `dict.fromkeys`。

两批药品的集合运算：

```python
batch_a: set[str] = {"片剂", "胶囊", "颗粒"}
batch_b: set[str] = {"胶囊", "颗粒", "口服液"}
print(batch_a | batch_b)   # 并集
print(batch_a & batch_b)   # 交集
print(batch_a - batch_b)   # 差集
print(batch_a ^ batch_b)   # 对称差集

print("胶囊" in batch_a)   # 成员检测 O(1)
```

实际输出（顺序不保证，以下为某次真实运行）：

```text
{'颗粒', '片剂', '胶囊', '口服液'}
{'胶囊', '颗粒'}
{'片剂'}
{'片剂', '口服液'}
True
```

四个运算符：`|` 并集、`&` 交集、`-` 差集、`^` 对称差集（只在一边出现的元素）。它们都有等价的方法形式：`union` / `intersection` / `difference` / `symmetric_difference`。

![哈希表线性探测示意图](https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/Hash_table_3_1_1_0_1_0_0_SP.svg/960px-Hash_table_3_1_1_0_1_0_0_SP.svg.png)

▲ 图：`dict` 和 `set` 底层都是哈希表——先用哈希函数把 key 算成槽位下标直接定位，槽位被占了就用线性探测往后找空位，这正是「`in` 是 O(1) 平均复杂度」和「`set` 无序」的由来。

### 注意事项

空集合只能写 `set()`，`{}` 是空 dict。set 里的元素必须可哈希，`list` 不能放进 set（报 `TypeError: unhashable type: 'list'`）。

### 面试（简版）

- 考点：set 的去重与集合运算；`remove` 与 `discard` 的区别；为什么 set 无序
- 答案：set 去重、O(1) 成员检测，支持 `|` / `&` / `-` / `^` 集合运算；`remove` 删不存在的元素抛 `KeyError`，`discard` 不报错；set 底层是哈希表，所以无序
- 佐证代码：`{"片剂", "胶囊", "胶囊", "颗粒"}` 输出 `{'片剂', '胶囊', '颗粒'}` 去掉了重复的「胶囊」；`batch_a ^ batch_b` 输出 `{'片剂', '口服液'}`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：set 为什么是无序的？`remove` 和 `discard` 有什么区别？
>
> ✅ 你可以这样答：set 底层是哈希表，元素按哈希值排槽位，所以不保插入顺序；`remove(x)` 删不存在的元素抛 `KeyError`，`discard(x)` 删不存在的元素静默返回。
>
> 🎁 想加分：去重且要稳定顺序时，用 `list(dict.fromkeys(tags))` 而不是 `set`；`True` / `False` 和 `1` / `0` 在 Python 里相等，`{1, True, 0, False}` 只剩 `{0, 1}`。

---

## 🧾 推导式：一行替代 map + filter

### 定义

推导式用一行表达式构造 list / dict / set：`[x for x in arr if cond]`，读起来是「对每个元素做什么、满足什么条件」。

**为什么这样设计**：把「map + filter」压缩成一行，且比 `map()` 更可读。

**JS 对照**：`arr.map(...).filter(...)` ↔ `[x for x in arr if cond]`；dict / set 推导式同理。

### 基本使用

用药品库存数据，七种推导式写法一次看全：

```python
stocks: list[int] = [120, 65, 0, 200]   # 各药品库存

# list 推导式：基础（每个元素乘 2）
print([s * 2 for s in stocks])

# 带条件筛选：有库存的
print([s for s in stocks if s > 0])

# 条件表达式：库存状态
print([f"{s} 有货" if s > 0 else "缺货" for s in stocks])

# 从元组列表造 dict
med_pairs: list[tuple[str, int]] = [
    ("阿司匹林", 120), ("布洛芬", 65), ("氯雷他定", 0), ("维生素C", 200),
]
print({name: stock for name, stock in med_pairs})

# set 推导式：去重
forms_raw: list[str] = ["片剂", "胶囊", "胶囊", "颗粒"]
print({form for form in forms_raw})

# 二维展平：两个批次的药品名
batches: list[list[str]] = [["阿司匹林", "布洛芬"], ["氯雷他定", "维生素C"]]
print([name for batch in batches for name in batch])

# 生成器表达式：直接聚合
print(sum(s for s in stocks))
```

实际输出：

```text
[240, 130, 0, 400]
[120, 65, 200]
['120 有货', '65 有货', '缺货', '200 有货']
{'阿司匹林': 120, '布洛芬': 65, '氯雷他定': 0, '维生素C': 200}
{'片剂', '胶囊', '颗粒'}
['阿司匹林', '布洛芬', '氯雷他定', '维生素C']
385
```

三种推导式同一套语法：`[表达式 for 变量 in 可迭代对象]` 造 list、`{键: 值 for ...}` 造 dict、`{表达式 for ...}` 造 set。注意条件表达式（`f"{s} 有货" if s > 0 else "缺货"`）写在 `for` **前面**；多层 `for`（`for batch in batches for name in batch`）从左到右嵌套，等价于两层 for。

### 高阶用法

生成器表达式 `(...)` 不建中间列表，适合传给 `sum()` / `any()` / `max()` 这类聚合函数。内存差别有多大？用 `sys.getsizeof` 实测：

```python
import sys

small_list: list[int] = [n for n in range(10)]
small_gen = (n for n in range(10))
print(sys.getsizeof(small_list), sys.getsizeof(small_gen))

big_list: list[int] = [n for n in range(1_000_000)]
big_gen = (n for n in range(1_000_000))
print(sys.getsizeof(big_list), sys.getsizeof(big_gen))
```

实际输出：

```text
184 192
8448728 192
```

10 个元素时列表 184 字节、生成器 192 字节——生成器反而略大（它要存迭代器状态）；到了 100 万个元素，列表涨到 `8448728` 字节（约 8 MB），生成器**还是 192 字节**——生成器表达式是惰性求值，不占存储元素的内存。所以：结果要反复用、要下标访问，用列表推导式；只过一遍、马上聚合掉，用生成器表达式。

试一试：把 `sum(s for s in stocks)` 改成 `sum([s for s in stocks])`，用 `sys.getsizeof` 对比两者占用的内存。

### 注意事项

- 推导式是「先建整个结果」，数据量大时用生成器表达式；带副作用的循环（写文件、调接口）不要塞进推导式
- dict 推导式里同名键会覆盖，别用它做「累加」——要累加用普通循环或 `Counter`
- 多层嵌套 + 条件表达式超过两层就该拆成普通 for 循环，可读性优先

### 面试（简版）

- 考点：推导式的写法与适用场景；和 `map` / `filter` 的关系
- 答案：`[x for x in arr if cond]` 等价于 `arr.map(...).filter(...)`，dict / set 推导式同理；推导式建整个结果，数据量大或要流式处理时用生成器表达式
- 佐证代码：`[s * 2 for s in [120, 65, 0, 200]]` 输出 `[240, 130, 0, 400]`；`{name: stock for name, stock in med_pairs}` 输出药品名到库存的字典
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：列表推导式和生成器表达式有什么区别？
>
> ✅ 你可以这样答：语法只差括号——`[...]` 是列表推导式，建出整个列表；`(...)` 是生成器表达式，惰性求值、一次只产出一个元素，可以传给 `sum()` / `any()` 这类聚合函数。
>
> 🎁 想加分：`sys.getsizeof` 实测 100 万个元素时列表 8448728 字节、生成器 192 字节；但生成器只能遍历一次，要重复用或按下标访问还是得用列表。

---

## 🏗 不写 __init__ 建模一个 Drug：@dataclass、StrEnum 与 collections

### 定义

`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型；`StrEnum` 限制取值范围；`Counter` / `defaultdict` / `deque` 是标准库给 list / dict 的补强。

**为什么这样设计**：Python 没有对象字面量，`@dataclass` 让「纯数据类」不用手写 `__init__`；它不校验类型，校验是 Pydantic 的事。

**JS 对照**：`interface Drug { ... }` + 手写构造函数 ↔ `@dataclass class Drug:`；`enum` ↔ `StrEnum`；运行时校验（zod / io-ts）↔ Pydantic。

| | `@dataclass` | Pydantic `BaseModel` |
|---|---|---|
| 自动生成 | `__init__` / `__repr__` / `__eq__` | 同左 + 运行时校验 |
| 运行时校验类型 | 否 | 是 |
| 依赖 | 标准库 | 第三方库 |
| 适用场景 | 项目内部流转的数据 | 跨边界输入（接口、配置文件） |

### 基本使用

```python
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

d: Drug = Drug("D001", DosageForm.CAPSULE)
print(d, Counter(["片剂", "胶囊", "胶囊"]).most_common(1))
```

实际输出：

```text
Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[]) [('胶囊', 2)]
```

`Drug` 类里一行 `__init__` 都没写，但 `Drug("D001", DosageForm.CAPSULE)` 能按字段顺序传参、`print(d)` 能打出可读的 `Drug(drug_id='D001', ...)`——这些方法都是 `@dataclass` 自动生成的。`Counter(["片剂", "胶囊", "胶囊"]).most_common(1)` 输出 `[('胶囊', 2)]`，统计出现次数并取前 1。一句话：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型（校验是第 23 篇 Pydantic 的事）；`StrEnum` 限制取值范围；`Counter` / `defaultdict` / `deque` 是标准库给 list / dict 的补强。

试一试：给 `Drug` 加一个 `name: str` 字段再实例化，看报错缺了哪个参数、打印出来的 repr 长什么样。

```python
@dataclass
class DrugWithName:
    drug_id: str
    name: str
    form: DosageForm
    tags: list[str] = field(default_factory=list)

try:
    DrugWithName("D001")
except TypeError as error:
    print(f"{type(error).__name__}: {error}")

print(DrugWithName("D001", "阿莫西林胶囊", DosageForm.CAPSULE))
```

实际输出：

```text
TypeError: DrugWithName.__init__() missing 2 required positional arguments: 'name' and 'form'
DrugWithName(drug_id='D001', name='阿莫西林胶囊', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])
```

报错是自动生成的 `__init__` 抛的——它按字段顺序要求必填参数；`__repr__` 也把新字段 `name` 带上了。

### 高阶用法

- **`dataclasses.replace`** 基于已有实例生成新实例（改一个字段、其余沿用）
- **`asdict`** 把实例转成嵌套 dict，方便写日志或喂给 JSON
- **`StrEnum` 是 `str` 的子类**，成员可以直接和字符串比较、直接拼进 f-string

```python
from dataclasses import asdict, replace

d: Drug = Drug("D001", DosageForm.CAPSULE)
d2: Drug = replace(d, drug_id="D002")
print(d2)
print(asdict(d2))
print(DosageForm.CAPSULE == "胶囊")
```

实际输出：

```text
Drug(drug_id='D002', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])
{'drug_id': 'D002', 'form': <DosageForm.CAPSULE: '胶囊'>, 'tags': []}
True
```

`replace(d, drug_id="D002")` 返回一个新实例，原来的 `d` 不受影响；`asdict(d2)` 把字段转成 dict——注意 `form` 的值是枚举成员本身，`StrEnum` 继承 `str`，JSON 序列化时能直接当字符串用。`DosageForm.CAPSULE == "胶囊"` 输出 `True`，这就是 `StrEnum` 和普通 `Enum` 的区别。

试一试：在 `replace` 里再传 `tags=["otc"]`，看新实例的 `tags` 与 `d.tags` 是不是同一个 list。

```python
d: Drug = Drug("D001", DosageForm.CAPSULE)
d3: Drug = replace(d, tags=["otc"])
print(d3)
print("d3.tags is d.tags:", d3.tags is d.tags)
print("d.tags:", d.tags)
```

实际输出：

```text
Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=['otc'])
d3.tags is d.tags: False
d.tags: []
```

`d3.tags is d.tags` 是 `False`——新实例拿到的是你传进去的那个新 list，原实例 `d.tags` 还是 `[]`。

### 注意事项

坑：`@dataclass class D: x: list = []` 报 `ValueError: mutable default <class 'list'> for field x is not allowed`。修正：`x: list = field(default_factory=list)`。原因：默认值在类定义时求值一次，所有实例共享。

```python
# 错误：可变默认值会被所有实例共享（dataclass 直接拒绝）
try:
    @dataclass
    class Bad:
        x: list = []
except ValueError as error:
    print(f"{type(error).__name__}: {error}")

# 正确：用 default_factory，每次实例化生成新 list
@dataclass
class D2:
    x: list = field(default_factory=list)

print(D2(), "same?", D2().x is D2().x)
```

实际输出：

```text
ValueError: mutable default <class 'list'> for field x is not allowed: use default_factory
D2(x=[]) same? False
```

`dataclass` 直接拒绝可变默认值，逼你写 `field(default_factory=list)`——工厂函数每次实例化时调用，`D2().x is D2().x` 为 `False`，两个实例的 `x` 是各自独立的 list。如果不这样写，默认 list 会在类定义时只建一次，所有实例共享同一个——函数参数的可变默认值坑留第 06 篇。

另一个注意点：**dataclass 不校验类型**。`drug_id` 声明是 `str`，传 `123` 也能构造成功：

```python
print(Drug(drug_id=123, form=DosageForm.CAPSULE))
```

实际输出：

```text
Drug(drug_id=123, form=<DosageForm.CAPSULE: '胶囊'>, tags=[])
```

类型注解只是给静态检查工具和编辑器看的，运行时不做检查——需要运行时校验，用第 23 篇的 Pydantic。

### 面试（简版）

- 考点：`@dataclass` 做了什么；dataclass 与 Pydantic `BaseModel` 的边界
- 答案：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型；需要在运行时校验外部输入（接口、配置文件）时用 Pydantic（第 23 篇）
- 佐证代码：`Drug("D001", DosageForm.CAPSULE)` 打印 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，没有手写 `__init__`
- （完整答法见文末「面试核心问」）

> 💬 **面试官**：`@dataclass` 到底帮你做了什么？和 Pydantic 有什么区别？
>
> ✅ 你可以这样答：`@dataclass` 按类型注解自动生成 `__init__` / `__repr__` / `__eq__`，不做运行时校验；Pydantic `BaseModel` 在构造时校验类型、做类型转换、给出清晰的错误。内部数据用 dataclass，跨边界输入用 Pydantic。
>
> 🎁 想加分：dataclass 的可变默认值必须写 `field(default_factory=list)`，写 `= []` 直接报 `ValueError: mutable default <class 'list'> for field x is not allowed: use default_factory`。

---

## 🛠 线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 有序、要增删改 → 用 `list` → `tags = ["otc", "解热"]` → 可变、可排序、语义最直白
  - 不可变、要作 dict 键 / 放进 set → 用 `tuple` → `key = (drug_id, form)` → list 不可哈希，直接报 `TypeError`
  - 去重 / 成员检测 → 用 `set` → `"解热" in set(tags)` → O(1)，list 是 O(n)
  - 键值映射且要稳定顺序 → 用 `dict` → `list(dict.fromkeys(tags))` 去重保序 → 3.7+ 保序，下游输出稳定
  - 建模药品数据 → `@dataclass` + `field(default_factory=list)` → `tags: list[str] = field(default_factory=list)` → 可变默认值不能写成 `= []`
  - 构造二维结构 → 用推导式而不是 `*` 复制 → `[[0] * 3 for _ in range(3)]` → `*` 复制的是同一个内层 list 的引用

落地：`druglabel/models.py`——全系列复用的 `Drug` / `Instruction`。落地代码以独立脚本单独运行验证（与第 02、03 篇一致，不建 `src/` 包）；阶段末把被复用的模块搬进 `apps/api`。

落地代码：

```python
# druglabel/models.py —— 全系列复用的数据模型（阶段一用 dataclass，阶段三后可换成 Pydantic）
"""药品与说明书的数据模型。"""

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

跑一下落地代码——实例化 `Drug(...)` / `Instruction(...)` 并 `print`，看 `@dataclass` 自动生成的 `__repr__`：

```python
drug: Drug = Drug(
    drug_id="D001",
    name="阿莫西林胶囊",
    spec="0.25g×24粒",
    form=DosageForm.CAPSULE,
    manufacturer="某制药有限公司",
    tags=["otc", "抗生素"],
)

instruction: Instruction = Instruction(
    instruction_id="I001",
    drug_id="D001",
    indications=["敏感菌所致的呼吸道感染"],
    dosage="口服，一次0.5g，每6~8小时1次",
    contraindications=["对青霉素类过敏者禁用"],
    adverse_reactions=["恶心、呕吐、腹泻"],
    storage="密封，在凉暗干燥处保存",
)

print(drug)
print(instruction)
```

实际输出：

```text
Drug(drug_id='D001', name='阿莫西林胶囊', spec='0.25g×24粒', form=<DosageForm.CAPSULE: '胶囊'>, manufacturer='某制药有限公司', tags=['otc', '抗生素'])
Instruction(instruction_id='I001', drug_id='D001', indications=['敏感菌所致的呼吸道感染'], dosage='口服，一次0.5g，每6~8小时1次', contraindications=['对青霉素类过敏者禁用'], adverse_reactions=['恶心、呕吐、腹泻'], storage='密封，在凉暗干燥处保存')
```

逐行读：

- `DosageForm(StrEnum)`：四个剂型成员，`DosageForm.CAPSULE == "胶囊"` 为 `True`——用枚举收住「剂型」的取值范围，写错剂型在代码里就看得见
- `Drug` 的字段顺序：必填字段在前，带默认值的 `tags` 在后——dataclass 的字段排序规则和函数参数一样，有默认值的不能放前面
- `tags: list[str] = field(default_factory=list)`：每个 `Drug` 实例拿到自己独立的 list，不会互相串
- `Instruction` 与 `Drug` 用 `drug_id` 关联（一对一），列表字段和文本字段都给了默认值，构造时按需传
- 两行 `print` 打出的就是 `@dataclass` 自动生成的 `__repr__`——没有写一行 `__init__` / `__repr__`

`druglabel/models.py` 目前只是本篇验证过的一版代码，还没有落到 `labs/python/` 的包目录；等阶段末把被复用的模块搬进 `apps/api` 时，这三个类型会原样搬过去。

**改一改落地代码**：给 `Drug` 加一个 `@property def is_otc(self) -> bool`（提示：第 09 篇会讲 property，这里先照猫画虎；或者用 `tags` 里是否含 `"otc"` 判断，两种写法的实际运行结果见下文）。

最简单的写法是直接判断 `"otc" in drug.tags`：

```python
print("otc" in drug.tags)
```

实际输出：

```text
True
```

把它包成 `@property`，调用方就能用属性语法 `drug.is_otc` 读：

```python
@dataclass
class Drug:
    drug_id: str
    tags: list[str] = field(default_factory=list)

    @property
    def is_otc(self) -> bool:
        return "otc" in self.tags

print(Drug("D002", ["处方药"]).is_otc)
print(Drug("D003", ["otc", "抗生素"]).is_otc)
```

实际输出：

```text
False
True
```

**结论**：

- 只是临时判断一次，`"otc" in drug.tags` 一行就够
- 判断逻辑会被多处复用，封成 `@property`——调用方写 `drug.is_otc` 而不是 `drug.is_otc()`，和读普通字段一样自然
- 标签多了以后（`"otc"` / `"处方药"` / `"甲类"`），把判断收进 `Drug` 里，规则改一处就行

---

## 🧩 扩展

- `frozen=True` 与 `__eq__` / `__hash__` 的契约：留第 13 篇
- 可变默认参数的坑（函数版）：留第 06 篇
- Pydantic `BaseModel`（运行时校验、类型转换）：留第 23 篇
- `collections` 的 `defaultdict` / `deque` / `namedtuple`：Python 官方文档「`collections`」按需查
- `typing` 的 `TypedDict` / `Literal` / 泛型容器：留第 09 篇类型注解部分

边界说明：本篇把四种容器 list / tuple / dict / set 逐个讲透，再讲推导式与生成器表达式、`@dataclass` / `StrEnum` / `collections` 的数据建模。可变默认参数的坑留第 06 篇；`__eq__` / `__hash__` 的契约与 `frozen=True` 留第 13 篇；Pydantic 留第 23 篇。

留一道开放题，欢迎在评论区写下你的答案：

> 药品字典里的 `tags` 是一个 `list[str]`，现在想用它当 dict 的键做缓存（比如「按标签组合查药品」）——直接放会报 `TypeError: unhashable type: 'list'`。你会怎么改？提示：`tuple(tags)` 可以作键，但 `tuple` 里不能有可变对象；还要想想 `set(tags)` 去重后键的顺序问题（第 13 篇展开 `__hash__` 的契约）。

---

## 📌 小结

### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| list ≈ Array、dict ≈ Object（但 key 可以是任意可哈希对象） | tuple 是「不可变 list」，但元素本身可变；可作 dict 键 | 推导式（list / dict / set）；`collections.deque` / `Counter` / `defaultdict` |
| `for...of` ↔ `for x in` | `{}` 是空 dict 不是空块；没有对象字面量里的方法简写 | `@dataclass`：自动生成 `__init__` / `__repr__` / `__eq__`；`Enum` / `StrEnum` |

- 按「有序 / 可变 / 去重」四选一容器：list 有序可变、tuple 有序不可变可哈希、dict 键值保序、set 去重 O(1)
- 用推导式替代 `map` + `filter`；数据量大或流式聚合时用生成器表达式
- 用 `@dataclass` 建模纯数据，可变默认值用 `field(default_factory=list)`

**产出物**：`druglabel/models.py`（`DosageForm` / `Drug` / `Instruction`）

---

## 💬 面试核心问

**面试核心问 1：list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？**

> 💬 **面试官**：list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？
>
> ✅ **标准答案**：list 有序可变，可以增删改、支持排序；tuple 有序不可变、可哈希，能作 dict 的键或放进 set。tuple 本身不可变，但如果元素是可变对象（比如 tuple 里放了一个 list），元素的内容仍然可以修改——「不可变」说的是 tuple 的引用不指向别的对象。
>
> 🎁 **加分答案**：选容器的标准是「有序 / 可变 / 是否去重」三问；需要不可变、可哈希、能作键的只读序列就用 tuple，需要增删改就用 list。tuple 可哈希的前提是元素都可哈希，`tuple` 里放 list 就不能当 dict 键；`list` 本身不可哈希，作键直接报 `TypeError: unhashable type: 'list'`。
>
> 🔧 **真实案例**：`drug[0] = "x"` 会抛 `TypeError: 'tuple' object does not support item assignment`，说明 tuple 不支持项赋值；但 `mixed = (["预防血栓"], "解热镇痛"); mixed[0].append("退热")` 之后 `print(mixed)` 输出 `(['预防血栓', '退热'], '解热镇痛')`——引用没换，list 的内容改了。

**面试核心问 2：`[[0] * 3] * 3` 有什么问题？为什么？**

> 💬 **面试官**：`[[0] * 3] * 3` 有什么问题？为什么？
>
> ✅ **标准答案**：`* 3` 复制的是「同一个内层 list 的引用」，三行其实指向同一个对象；改 `matrix[0][0]` 会让三行全变。修正：用推导式 `[[0] * 3 for _ in range(3)]`，每一行独立创建。
>
> 🎁 **加分答案**：这和「赋值是名字绑定而不是拷贝」是同一件事——需要独立副本时要显式复制，二维结构用推导式建。`dataclass` 的可变默认值也是同一个坑的另一面，所以它强制你写 `field(default_factory=list)`，直接写 `= []` 报 `ValueError: mutable default <class 'list'> for field x is not allowed: use default_factory`。
>
> 🔧 **真实案例**：`matrix = [[0] * 3] * 3; matrix[0][0] = 1` 之后 `print(matrix)` 得到 `[[1, 0, 0], [1, 0, 0], [1, 0, 0]]`；换成推导式后得到 `[[1, 0, 0], [0, 0, 0], [0, 0, 0]]`。

**面试核心问 3：dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？**

> 💬 **面试官**：dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？
>
> ✅ **标准答案**：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型，轻量、无额外依赖；Pydantic `BaseModel` 会在构造时校验类型、做类型转换、给出清晰的校验错误。项目内部流转的数据用 dataclass，跨边界（接口入参、配置文件）用 Pydantic。
>
> 🎁 **加分答案**：dataclass 的可变默认值必须写 `field(default_factory=list)`，直接写 `= []` 会报 `ValueError: mutable default <class 'list'> for field x is not allowed: use default_factory`；`StrEnum` 和 `dataclass` 组合就能把「剂型」的取值范围收住，`DosageForm.CAPSULE == "胶囊"` 为 `True`。
>
> 🔧 **真实案例**：`Drug("D001", DosageForm.CAPSULE)` 打印 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，没写一行 `__init__`；但把 `drug_id` 传成数字不会报错——`print(Drug(drug_id=123, form=DosageForm.CAPSULE))` 输出 `Drug(drug_id=123, form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，这正是第 23 篇换 Pydantic 的理由。

### 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|--------|-----------|---------|
| list vs tuple | list 有序可变；tuple 有序不可变、可哈希、可作 dict 键 | 必考 |
| tuple 的「不可变」 | 引用不可换；元素是 list 时内容仍可改 | 高频 |
| list 不可哈希 | 作 dict 键报 `TypeError: unhashable type: 'list'` | 高频 |
| dict 保序 | 3.7+ 插入顺序；`{}` 是空 dict，空 set 写 `set()` | 高频 |
| dict 取值 | `d[key]` 抛 `KeyError`；`d.get(key, default)` 返回默认值 | 高频 |
| set 去重与运算 | `&` / `|` / `-` / `^`；无序、O(1) 成员检测 | 高频 |
| `remove` vs `discard` | 删不存在的元素：remove 抛 `KeyError`，discard 静默返回 | 中频 |
| `dict.fromkeys` | 去重且保持顺序，比 `set` 更适合下游要顺序的场景 | 中频 |
| `[[0] * 3] * 3` | `*` 复制的是同一内层 list 的引用；用推导式建二维 | 必考 |
| 推导式 | `[x for x in arr if cond]` ≈ `map + filter`；dict / set 同理 | 高频 |
| 生成器表达式 | `(...)` 惰性求值；100 万元素 192 字节 vs 列表 8448728 字节 | 高频 |
| 解包与 `*` | `a, *rest = seq` 收剩余；`a, b = b, a` 交换 | 高频 |
| `@dataclass` | 自动生成 `__init__` / `__repr__` / `__eq__`，不校验类型 | 必考 |
| `default_factory` | 可变默认值写 `= []` 报 `ValueError`，用 `field(default_factory=list)` | 必考 |
| `StrEnum` | `str` 子类，成员可直接和字符串比较；`Enum` 收取值范围 | 高频 |
| dataclass vs Pydantic | 内部数据用 dataclass；跨边界校验用 Pydantic | 必考 |
| `Counter` / `defaultdict` / `deque` | 标准库给 list / dict 的补强；`most_common` 统计频次 | 中频 |
| `replace` / `asdict` | 基于已有实例生成新实例；实例转 dict | 中频 |

---

## 📚 参考

- https://www.runoob.com/python3/python3-list.html
- https://www.runoob.com/python3/python3-tuple.html
- https://www.runoob.com/python3/python3-dictionary.html
- https://www.runoob.com/python3/python3-set.html
- https://docs.python.org/zh-cn/3/tutorial/datastructures.html
- https://docs.python.org/zh-cn/3/library/dataclasses.html
- https://docs.python.org/zh-cn/3/library/enum.html
- https://docs.python.org/zh-cn/3/library/collections.html
- https://docs.python.org/zh-cn/3/index.html

---

> 🔖 这是「Python 学习路线」的第 4 篇。上一篇：《数字、字符串与 `str` vs `bytes`》；下一篇预告：《条件与循环：`for...in`、`match/case` 与循环的 `else`》
