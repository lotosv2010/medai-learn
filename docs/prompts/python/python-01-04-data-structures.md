# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第04篇：列表、元组、字典、集合、推导式与常用内置函数

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第04篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/04-data-structures/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第04篇《列表、元组、字典、集合、推导式与常用内置函数》
- 副标题：JS 用一个 Array 打天下，Python 要你在 list、tuple、dict、set 之间先做选择
- 核心知识点：`list/tuple/dict/set` 操作、可变 vs 不可变、推导式、`len/range/enumerate/zip/sorted/map/filter/sum/min/max`；`collections`（`deque`/`Counter`/`defaultdict`/`namedtuple`）、`enum`、`dataclasses`（与 Pydantic 的边界先了解）
- JS/TS 对照：JS 数组方法对应 `map/filter/reduce`；Python 有 `dict` 字面量与元组解包
- 对应菜鸟教程条目：Python3 列表 / 元组 / 字典 / 集合 / 推导式 / 数据结构；Python3 内置函数 / operator / math / random / statistics
- 与前后篇的分工：本篇只讲四种内置容器 + 推导式 + 常用内置函数，以及 `collections` / `enum` / `dataclasses` 的「知道有这东西」；`dataclasses` 进阶（`field` / `frozen` / `__post_init__`）与 Pydantic 的边界留给阶段 02 第 03 篇；可变默认参数陷阱的「函数视角」留给 01-06

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/04-data-structures/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/04-data-structures/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0

### 本篇前置准备 / 降级路径
纯标准库，无外部依赖、无 key、无网络；`collections` / `enum` / `dataclasses` 都是内置模块，`uv run` 直接可用。本篇要特意看到「`list` 不能当 `dict` 的 key」这个报错，不要提前用 `try/except` 包住（异常处理留给 01-08，这里只要看见原始的 `TypeError`）。

### 本篇实验要看见的三件事
① 用 `list` 当 `dict` 的 key 报 `TypeError: unhashable type: 'list'`，换成 `tuple` 就能正常当 key——「可变 vs 不可变」不是理论，是解释器当场拦住你；② 同一张处方里重复出现的「阿莫西林胶囊」，用 `set` 推导式一行去重、用 `Counter` 一行分组计数，对比手写 `for` 循环 + `if` 判断的写法少一半代码；③ `{i.drug_id: i for i in items}` 字典推导式查药是 O(1)，而 `for item in items: if item.drug_id == ...` 是 O(n)——用 10 条数据看不出差别，但「用 dict 做索引」这个习惯决定了阶段四 ORM 查询的写法
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第04篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：列表、元组、字典、集合、推导式与常用内置函数

**副标题**：JS 用一个 Array 打天下，Python 要你在 list、tuple、dict、set 之间先做选择

> 本篇讲四种内置容器、推导式与常用内置函数，`collections` / `enum` / `dataclasses` 只到「知道有这东西」；`dataclasses` 进阶与 Pydantic 的边界留给阶段 02 第 03 篇，可变默认参数的函数视角留给 01-06

#### 一、使用与实践

- 「药品说明书助手」里处方是一张 `list[PrescriptionItem]`、按药品 id 查说明书是 `dict[str, Instruction]`、判断「这张处方开过哪几种药」是 `set[str]`——选错容器，代码会多出一倍分支判断
- 同一张处方里「阿莫西林胶囊」重复出现两次，用 `Counter` 一行算出每种药的合计数量；手写 `for` 循环 + `if` 判断，阶段五做 Pandas 分组统计时还得再写一遍
- 药品 id 这类「不应该被修改」的值用 `tuple` 而不是 `list`，才能当 `dict` 的 key、才能被 `set` 去重——`list` 当 key 直接报 `TypeError`，这是新手最常撞的墙

#### 二、设计与原理

- `list`：有序、可变、允许重复，对标 JS 的 `Array`；设计上是「连续内存的动态数组」，按索引访问 O(1)、头部插入 O(n)——与 JS Array 不同的是没有 `push/unshift` 的简写，只有 `append` / `insert`，也没有 `map` / `filter` 方法，迭代逻辑靠内置函数
- `tuple`：有序、不可变、允许重复；设计动机是「一组固定结构的值」应该是不可哈希冲突的——JS 没有原生 tuple，只能用 Array 或对象模拟，Python 用 `tuple` 让「解包赋值」`a, b = pair` 成为一等语法
- `dict`：键值对，3.7+ 保证插入有序；键必须可哈希（`str` / `int` / `tuple` 可以，`list` / `dict` 不行）；对标 JS 对象字面量与 `Map` 的合体——JS 对象的键只能是 string/symbol，Python `dict` 的键可以是任何不可变对象
- `set`：无序、不重复、元素必须可哈希；对标 JS 的 `Set`，但 Python 多了 `&` / `|` / `-` 三种集合运算符——「两张处方的交集 / 并集 / 差集」一行写完
- 推导式：`[expr for x in xs if cond]` 是 Python 把「map + filter」压成一行的语法糖；设计动机是「声明式描述要什么，而不是命令式写怎么循环」——比 JS 的 `.map().filter()` 链更紧凑，但嵌套超过两层就该拆回普通循环
- 内置函数：`len` / `range` / `enumerate` / `zip` / `sorted` / `sum` / `min` / `max` 是全局函数而不是方法；设计上是「协议优于方法」——任何可迭代对象都能用 `sorted()`，不要求它是 `list`，JS 的 `.sort()` 只属于 Array
- `collections` / `enum` / `dataclasses`：`Counter` 计数、`defaultdict` 带默认值的字典、`deque` 双端队列、`Enum` 枚举、`@dataclass` 自动生成 `__init__` / `__repr__`；设计动机是「常见模式标准库直接给」——对标 JS 里各自引一个 npm 包，Python 把它们收进了标准库

#### 三、工程落地参考

```python
# druglabel: 用 dict / set / 推导式 / Counter 统计一张处方
from collections import Counter
from dataclasses import dataclass


@dataclass(frozen=True)
class PrescriptionItem:
    drug_id: str
    drug_name: str
    quantity: int


def main() -> None:
    items: list[PrescriptionItem] = [
        PrescriptionItem("AMX-001", "阿莫西林胶囊", 2),
        PrescriptionItem("IBU-002", "布洛芬缓释胶囊", 1),
        PrescriptionItem("AMX-001", "阿莫西林胶囊", 3),
    ]
    by_id: dict[str, PrescriptionItem] = {i.drug_id: i for i in items}  # O(1) 查药
    names: set[str] = {i.drug_name for i in items}  # 集合推导式天然去重
    subtotal: Counter[str] = Counter(i.drug_name for i in items)  # 一行分组计数
    print(f"共 {len(names)} 种药：{sorted(names)}")  # sorted 返回新列表
    print(subtotal["阿莫西林胶囊"], subtotal["布洛芬缓释胶囊"])
    print(f"按 id 查 AMX-001：{by_id['AMX-001']}")
    try:
        _bad: dict[list[str], int] = {["AMX-001"]: 1}  # list 不可哈希，不能当 key
    except TypeError as err:
        print(f"TypeError: {err}")


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/04-data-structures/`，在 `labs/python/` 下执行 `uv run python phase01-basics/04-data-structures/main.py`。实验要看见的三件事：① 用 `list` 当 `dict` 的 key 报 `TypeError: unhashable type: 'list'`，换成 `tuple` 就能正常当 key——「可变 vs 不可变」不是理论，是解释器当场拦住你；② 同一张处方里重复出现的「阿莫西林胶囊」，用 `set` 推导式一行去重、用 `Counter` 一行分组计数，对比手写 `for` 循环 + `if` 判断的写法少一半代码；③ `{i.drug_id: i for i in items}` 字典推导式查药是 O(1)，而 `for item in items: if item.drug_id == ...` 是 O(n)——用 10 条数据看不出差别，但「用 dict 做索引」这个习惯决定了阶段四 ORM 查询的写法。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 列表 / 元组 / 字典 / 集合 / 推导式 / 数据结构；Python3 内置函数 / operator / math / random / statistics
- Python 官方文档《数据结构》教程与 `collections` / `enum` / `dataclasses` 模块参考：docs.python.org/zh-cn/3.12/tutorial/datastructures.html

**面试核心问**：
- `list` 和 `tuple` 的区别是什么？为什么 `tuple` 能当 `dict` 的 key 而 `list` 不能？
- Python 的 `dict` 是如何保证插入有序的？它和 JS 对象字面量在「键的类型」上有什么本质区别？
- 推导式和 `map` / `filter` 函数式写法相比，为什么 Python 社区更推荐推导式？什么时候不该用推导式？
- 深浅拷贝：`b = a`、`b = a.copy()`、`b = deepcopy(a)` 对一个嵌套 `list` 分别意味着什么？
- 什么场景下不应该用 `list` 而应该用 `set` / `dict`？（提示：大量「是否包含」判断、按 key 查找、需要去重）
}}

## 已有笔记

- @labs/python/phase01-basics/04-data-structures/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-01-basics-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/01 基础语法与开发环境/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第04篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
