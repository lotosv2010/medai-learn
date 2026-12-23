# Python 学习提示词 · 阶段02「进阶特性与运行时」· 第04篇：类型注解进阶

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段02 第04篇 ｜ 阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md` ｜ 实验 `labs/python/phase02-advanced/04-typing-advanced/` ｜ 文章 `docs/articles/14 python/02 进阶特性与运行时/`

## 〇、开工前置

- **本阶段第一篇（02-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段02「进阶特性与运行时」第04篇《类型注解进阶》
- 副标题：TS 的类型是编译期的「契约」且被擦除，Python 的类型注解是运行时的「元数据」且默认不被执行——所以 Python 要靠 `Protocol`、`mypy --strict` 和 `Annotated` 把这套契约重新补回来
- 核心知识点：`typing` 模块、`Generic`、`TypeVar`、`Protocol`、`TypedDict`、`Literal`、`Callable`、`Optional`/`Union` 与 `|` 语法；现代 typing：`Self`、`override`（3.12）、`ParamSpec`、`TypeVarTuple` / `Unpack`、`NotRequired`、`Annotated`（Pydantic 依赖）、`type` 语句、`Final`；mypy 严格模式（与 pyright 对比一句）
- JS/TS 对照：对应 TS 泛型/`interface`/`type`；Python 类型注解运行时是元数据，需 mypy 检查
- 对应菜鸟教程条目：Python3 类型注解
- 与前后篇的分工：本篇讲 `typing` 进阶（`Generic` / `TypeVar` / `Protocol` / `TypedDict` / `Literal` / `Callable` / `Annotated` / `Final` / `Self` / `override`）与 mypy 严格模式；参数 / 返回值 / `list[str]` / `Optional` 等基础注解已在阶段 01 第 09 篇讲过，本篇不重复；Pydantic 的字段校验与 `BaseModel` 用法留给阶段 04 第 01 篇（FastAPI 入门）；`async` 相关类型（`Coroutine` / `AsyncIterator`）留给阶段 03

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase02-advanced/04-typing-advanced/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase02-advanced/04-typing-advanced/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库（`typing` / `dataclasses` / `collections.abc`），无外部依赖、无 key、无网络；`ruff` + `mypy --strict` 已在阶段 01 第 01 篇初始化，本篇的 mypy 用例全部在 `--strict` 下运行。可对比 pyright（`uv add pyright` 或 VS Code 的 Pylance）看两者报错差异，但不要求安装，不装也能完成本篇全部三件事。`Annotated` 的运行时读取需要 `typing.get_type_hints(include_extras=True)`，这是标准库，Pydantic 不在本篇安装范围内。

### 本篇实验要看见的三件事
① mypy strict 下 `Protocol` 鸭子类型通过 / 不通过的两个用例：定义 `class Repository(Protocol)` 含 `get(self, drug_id: str) -> Drug`，一个 `InMemoryRepo` 类没有显式继承但方法签名完全匹配，`mypy --strict` 通过；另一个 `MissingArgRepo` 的 `get` 方法少一个参数或返回 `None`，mypy 报 `Argument 1 to "load" has incompatible type`（或 `Incompatible types in assignment`）——证明「结构化子类型」只看形状、不看继承；② `Generic` + `TypeVar` 让同一个 `Repository[T]` 既能为 `Drug` 也能为 `Instruction` 服务，并在 mypy 下把 `Repository[Drug]` 赋给 `Repository[Instruction]` 时报 `Incompatible types in assignment`；③ `TypedDict` 与 `Literal` 把一份说明书 JSON 的形状固定下来：传入 `{"drug_id": "D001", "status": "xxx"}`（`status` 不在 `Literal["active", "inactive"]` 内）时 mypy 报错，同时打印 `__annotations__` 证明注解在运行时只是元数据、解释器本身不校验（一个错误类型的值照样能跑）。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段02「进阶特性与运行时」的第04篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：类型注解进阶

**副标题**：TS 的类型是编译期的「契约」且被擦除，Python 的类型注解是运行时的「元数据」且默认不被执行——所以 Python 要靠 `Protocol`、`mypy --strict` 和 `Annotated` 把这套契约重新补回来

> 本篇讲 `typing` 进阶（`Generic` / `TypeVar` / `Protocol` / `TypedDict` / `Literal` / `Callable` / `Annotated` / `Final` / `Self` / `override`）与 mypy 严格模式，用 `Protocol` 为说明书存储层定义可替换的仓储接口；基础参数 / 返回值注解不重复，Pydantic `BaseModel` 与字段校验留给阶段 04，`Coroutine` / `AsyncIterator` 留给阶段 03

#### 一、使用与实践

- 药品说明书助手的存储层要先做内存实现、后做数据库实现，用 `Repository(Protocol)` 定义接口，业务代码只依赖协议，替换实现时不用改一行调用方——这正是 TS `interface` 在前端的使用习惯
- 说明书 JSON 从外部接口来，形状不可信；用 `TypedDict` + `Literal["active", "inactive"]` 把字段名和枚举值固定下来，mypy 在 `status = "xxx"` 这种手误上直接报错，不用等线上
- 仓储层既要存 `Drug` 又要存 `Instruction`，用 `Generic[T]` + `TypeVar` 写一个 `Repository[T]`，避免为每种模型复制一份几乎相同的代码

#### 二、设计与原理

- `Protocol` 结构化子类型：只要一个类的方法签名与协议完全匹配，就被视为实现了协议，不需要显式继承；设计动机是让「接口」可以事后追加到第三方类上、不侵入原类定义；这正是 TS `interface` 的「鸭子类型」语义，但 TS 在编译期校验，Python 靠 mypy 校验且运行时默认不校验（`runtime_checkable` 只检查方法名存在）
- `Generic` / `TypeVar`：`T = TypeVar("T")` 让 `Repository[T]` 对任意类型参数化，`Repository[Drug]` 与 `Repository[Instruction]` 是不同类型；设计动机与 TS 泛型一致，但 Python 3.12 引入 `class Repository[T]: ...` 的新语法，与 TS 的 `class Repo<T>` 写法对齐
- `TypedDict`：给 `dict` 的键名和值类型加注解，`NotRequired` 标记可选键；设计动机是 JSON 形状的数据不想建类也能获得类型检查；TS 的对象字面量类型 `{ drug_id: string; status: "active" }` 是原生语法，Python 要显式继承 `TypedDict`，且运行时它仍然只是 `dict`
- `Literal` / `Final`：`Literal["active", "inactive"]` 把值限定为几个字面量，`Final` 禁止重新赋值；设计动机是在不建 `Enum` 类的情况下获得「枚举值」级别的类型约束；TS 的字面量联合类型 `"active" | "inactive"` 与 `as const` 是等价物，Python 写法更冗长但语义一致
- `Optional` / `Union` 与 `|` 语法：`Optional[X]` 是 `X | None` 的别名，3.10+ 推荐用 `|`；设计动机是缩短写法、与运行时的 `type.__or__` 对齐；与 TS 的 `X | null` 几乎一致，但 Python 的 `Optional` 只表示「可以为 None」而非「可以省略参数」，这是 JS 开发者最常见的误解
- `Callable` / `ParamSpec` / `TypeVarTuple`：`Callable[[str], Drug]` 描述「接收 str 返回 Drug」的函数类型，`ParamSpec` 让装饰器保留原函数的参数类型，`TypeVarTuple` 让泛型接受可变数量的类型参数；设计动机是让装饰器、柯里化等高阶函数不丢类型；TS 的 `(...args: Args) => R` 与 `infer` 是等价能力，Python 要显式引入 `ParamSpec` 才能做到
- `Self` / `override` / `Annotated`：`Self` 让类方法返回自身类型（子类调用时自动收窄），`@override` 标记覆写父类方法（漏写会被 mypy 抓住），`Annotated[int, Field(ge=0)]` 把校验元数据挂进类型注解供 Pydantic 等库读取；设计动机是让「类型」同时承载「约束」；TS 没有等价的 `Annotated`，校验要靠 `zod` 等独立 schema，与类型定义分离
- mypy 严格模式与 pyright：`mypy --strict` 开启全部严格检查（隐式 `Any` 报错、`Optional` 不自动解包等），pyright 是微软实现的另一检查器、速度快且对 `Protocol` 推断更激进；设计动机是「渐进式类型」让老项目逐步加严；TS 只有 `tsc` 一个官方检查器，Python 社区 mypy / pyright / pytype 并存，CI 与编辑器可能不一致

#### 三、工程落地参考

```python
# druglabel: 用 Protocol + Generic 定义可替换的说明书仓储接口
from dataclasses import dataclass
from typing import Generic, Literal, Protocol, TypedDict, TypeVar

T = TypeVar("T")


@dataclass(frozen=True)
class Drug:
    drug_id: str
    name: str


class Repository(Protocol[T]):  # 👈 结构化子类型：不看继承，只看方法形状
    def get(self, entity_id: str) -> T | None: ...


class InMemoryRepo(Generic[T]):  # 👈 没有显式继承 Repository，mypy 仍判定它满足协议
    def __init__(self, data: dict[str, T]) -> None:
        self._data: dict[str, T] = data

    def get(self, entity_id: str) -> T | None:
        return self._data.get(entity_id)


class InstructionJSON(TypedDict):  # 👈 固定外部 JSON 的形状
    drug_id: str
    status: Literal["active", "inactive"]


def load(repo: Repository[Drug], drug_id: str) -> Drug:  # 👈 业务只依赖协议，不依赖具体实现
    drug: Drug | None = repo.get(drug_id)
    if drug is None:
        raise KeyError(drug_id)
    return drug


repo: InMemoryRepo[Drug] = InMemoryRepo({"D001": Drug("D001", "阿莫西林胶囊")})
payload: InstructionJSON = {"drug_id": "D001", "status": "active"}  # 👈 换成 "xxx" 会被 mypy 拦下
print(load(repo, "D001"), payload, "| 注解只是元数据：", InstructionJSON.__annotations__)
```

#### 四、实践演示与验证

实验目录 `labs/python/phase02-advanced/04-typing-advanced/`，在 `labs/python/` 下执行 `uv run python phase02-advanced/04-typing-advanced/main.py` 与 `uv run mypy --strict phase02-advanced/04-typing-advanced/main.py`。实验要看见的三件事：① mypy strict 下 `Protocol` 鸭子类型通过 / 不通过的两个用例：定义 `class Repository(Protocol)` 含 `get(self, drug_id: str) -> Drug`，一个 `InMemoryRepo` 类没有显式继承但方法签名完全匹配，`mypy --strict` 通过；另一个 `MissingArgRepo` 的 `get` 方法少一个参数或返回 `None`，mypy 报 `Argument 1 to "load" has incompatible type`（或 `Incompatible types in assignment`）——证明「结构化子类型」只看形状、不看继承；② `Generic` + `TypeVar` 让同一个 `Repository[T]` 既能为 `Drug` 也能为 `Instruction` 服务，并在 mypy 下把 `Repository[Drug]` 赋给 `Repository[Instruction]` 时报 `Incompatible types in assignment`；③ `TypedDict` 与 `Literal` 把一份说明书 JSON 的形状固定下来：传入 `{"drug_id": "D001", "status": "xxx"}`（`status` 不在 `Literal["active", "inactive"]` 内）时 mypy 报错，同时打印 `__annotations__` 证明注解在运行时只是元数据、解释器本身不校验（一个错误类型的值照样能跑）。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 类型注解
- Python 官方文档《typing — 类型注解支持》：docs.python.org/zh-cn/3.12/library/typing.html；mypy 官方文档（英文）：mypy.readthedocs.io；pyright 官方文档（英文）：microsoft.github.io/pyright

**面试核心问**：
- Python 的类型注解在运行时会被执行吗？如果不会，它到底有什么用？为什么说「类型注解是元数据」？
- `Protocol` 与 ABC 抽象基类有什么区别？为什么 Python 要引入结构化子类型而不是沿用继承？（不侵入第三方类、与 TS `interface` 对齐）
- `Optional[X]` 与 TS 的 `X | null` 有什么区别？为什么 `Optional` 不等于「参数可省略」？
- `Generic[T]` + `TypeVar` 是怎么让装饰器不丢失原函数签名的？`ParamSpec` 解决了什么 `TypeVar` 解决不了的问题？
- 什么场景不该过度使用类型注解？（提示：快速脚本、动态属性多的代码、与未类型化的第三方库交互时 `Any` 会泛滥；过度复杂的 `TypeVarTuple` / 条件类型会让代码可读性骤降）
}}

## 已有笔记

- @labs/python/phase02-advanced/04-typing-advanced/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-02-advanced-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/02 进阶特性与运行时/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段02「进阶特性与运行时」的第04篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
