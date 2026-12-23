# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第09篇：面向对象入门与类型注解入门

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第09篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/09-oop-typing-intro/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第09篇《面向对象入门与类型注解入门》
- 副标题：TS 的 `interface` 编译完就消失，Python 的类型注解运行时还在——但解释器照样不帮你检查
- 核心知识点：`class/__init__/实例属性/类属性/继承/`super()`、`@property`、基础类型注解（参数/返回值/`list[str]`、`Optional`）、mypy 跑通第一个带注解的类
- JS/TS 对照：TS `class` + `interface` 的近似；Python 类型注解运行时是元数据，靠 mypy 检查；`async` 与 `asyncio` 留阶段三
- 对应菜鸟教程条目：Python3 面向对象；Python3 类型注解
- 与前后篇的分工：本篇只讲 `class` / `__init__` / 实例属性 vs 类属性 / 单层继承与 `super()` / `@property`，以及参数、返回值、`list[str]`、`Optional` 这一层类型注解，目标是 mypy 跑通第一个带注解的类；dunder 方法、多继承与 MRO、`@dataclass` 进阶、描述符留给阶段 02 第 03 篇，`Protocol` / 泛型 / `TypeVar` 留给阶段 02 第 04 篇，`async` / `asyncio` 留给阶段 03

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/09-oop-typing-intro/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/09-oop-typing-intro/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`dataclasses` / `typing` 都是内置模块，`mypy` 已在 01-01 装进 dev 依赖。本篇实验要同时跑 `uv run python main.py` 与 `uv run mypy --strict main.py` 两条命令：前者证明「注解不影响运行」，后者证明「注解由 mypy 检查」——两个结果都要记进 README。

### 本篇实验要看见的三件事
① mypy 对带注解类的检查：`find_instruction("IBU-002", insts)` 返回 `Instruction | None`，调用方不判 `None` 直接 `.summary()` 时 `uv run mypy --strict main.py` 报 `error: Item "None" of "Instruction | None" has no attribute "summary"`，加上 `if hit:` 判断后报 `Success: no issues found`——TS 开发者熟悉的「null 检查」在 Python 里由 mypy 而不是解释器负责；② 同一段代码即使故意把 `str` 传给声明为 `int` 的参数，`uv run python main.py` 照样运行不报错——证明「类型注解在运行时只是元数据，解释器不做检查」，而 mypy 对同一行报 `error: Argument 1 to ... has incompatible type "str"; expected "int"`；③ `Drug` 类属性 `spec` 的默认值被所有实例共享，而实例上 `self.spec = ...` 赋值后只改自己——用两个实例打印对比，看到「类属性 vs 实例属性」的查找顺序与 JS 静态字段的差异
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第09篇文章，具体如下：
{{
## 知识点范围

### 第 09 篇：面向对象入门与类型注解入门

**副标题**：TS 的 `interface` 编译完就消失，Python 的类型注解运行时还在——但解释器照样不帮你检查

> 本篇讲 `class` / `__init__` / 实例属性 vs 类属性 / 单层继承与 `super()` / `@property`，以及参数、返回值、`list[str]`、`Optional` 这一层类型注解，目标是 mypy 跑通第一个带注解的类；dunder、多继承与 MRO、`@dataclass` 进阶留给阶段 02 第 03 篇，`Protocol` / 泛型留给阶段 02 第 04 篇

#### 一、使用与实践

- 「药品说明书助手」的 `Drug` / `Instruction` 两个模型从这一篇开始有了正式的类定义：`Instruction` 持有一个 `Drug`、`summary()` 返回拼接好的文本——没有类，阶段四接 FastAPI 时每个接口都要手写一遍字典拼装
- `find_instruction(drug_id, insts)` 的返回类型是 `Instruction | None`，mypy 会强制调用方处理「找不到」；不写 `| None` 而返回 `None`，阶段五做 RAG 检索时会在离报错位置很远的地方抛 `AttributeError`
- `Drug` 用 `@dataclass(frozen=True)` 生成 `__init__` / `__repr__` 且禁止改字段——药品 id 被意外改写这种 bug，在定义那一刻就被堵死

#### 二、设计与原理

- `class` 与 `__init__`：`__init__` 是初始化方法而不是构造器（构造器是 `__new__`），第一个参数 `self` 显式写出；设计动机是「实例方法必须显式接收实例」——TS 的 `class` 用隐式 `this`，Python 选择显式 `self` 以换取「方法就是普通函数、可以单独存起来再调用」的清晰
- 实例属性 vs 类属性：类属性属于类、所有实例共享，实例属性在 `__init__` 里通过 `self.x = ...` 创建；查找顺序是「实例 → 类 → 父类」；设计动机是「类属性天然是所有实例的默认值」——与 TS 的 `static` 字段语义相近，但 Python 实例可以遮蔽同名类属性，JS 的实例赋值也会遮蔽原型属性，两者在这里心智一致
- 继承与 `super()`：子类 `class Sub(Base):` 自动继承所有方法，`super().__init__(...)` 调用父类初始化；设计动机是「不写 `extends` 关键字也能一眼看出继承」——对标 TS 的 `extends`，但 Python 的 `super()` 是运行时按 MRO 动态查找的函数，不是关键字，多继承时行为更复杂（留给阶段 02）
- `@property`：把方法变成「看起来像属性」的访问器，调用时不加括号；设计动机是「先暴露属性、后加校验逻辑时不破坏调用方」——TS 用 `get` / `set` 访问器实现同样效果，Python 用装饰器把「方法」包装成「描述符」
- 类型注解 `list[str]` / `dict[str, int]` / `X | None`：3.9+ 内置容器可以直接下标、3.10+ 用 `X | None` 代替 `Optional[X]`；设计动机是「渐进类型」——与 TS 的区别是 Python 注解不是语法的一部分而是「可被工具读取的元数据」，`from __future__ import annotations` 还能让它们延迟求值
- mypy 检查：解释器不检查类型，`mypy --strict` 在静态阶段把「传错类型」「可能为 None」「缺注解」全部报出来；设计动机是「让 Python 在大项目里也有编译期安全网」——对标 `tsc --strict`，但 mypy 是独立工具、不在标准链路里，Python 项目要自己把它接进 CI
- `@dataclass` 入门：自动生成 `__init__` / `__repr__` / `__eq__`，`frozen=True` 不可变，可变字段用 `field(default_factory=list)`；设计动机是「数据类不该手写样板」——TS 要 `constructor` + 类型声明写两遍，Python 用一个装饰器从注解生成；它是「带行为的结构体」，与 Pydantic 的「运行时校验」边界在阶段 02 再划

#### 三、工程落地参考

```python
# druglabel: 第一个带类型注解的类——Drug 与 Instruction 一对一
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Drug:
    drug_id: str
    name: str
    spec: str = "0.25g×24粒"

    @property
    def display(self) -> str:  # 方法伪装成属性，调用时不加括号
        return f"{self.name} {self.spec}"


@dataclass
class Instruction:
    drug: Drug
    dosage: str = ""
    indications: list[str] = field(default_factory=list)  # 可变默认值用工厂

    def summary(self) -> str:
        return f"{self.drug.display}：{self.dosage or '暂无用法用量'}"


def find_instruction(
    drug_id: str, insts: list[Instruction]
) -> Instruction | None:  # | None 强制调用方处理「找不到」
    for inst in insts:
        if inst.drug.drug_id == drug_id:
            return inst
    return None


def main() -> None:
    amx = Drug("AMX-001", "阿莫西林胶囊")
    insts: list[Instruction] = [
        Instruction(amx, "一次 0.5g，每 8 小时一次", ["上呼吸道感染"]),
        Instruction(Drug("IBU-002", "布洛芬缓释胶囊", "0.3g×20粒")),
    ]
    print(insts[0].summary())
    hit = find_instruction("IBU-002", insts)
    print(hit.summary() if hit else "未找到")


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/09-oop-typing-intro/`，在 `labs/python/` 下执行 `uv run python phase01-basics/09-oop-typing-intro/main.py` 与 `uv run mypy --strict phase01-basics/09-oop-typing-intro/main.py`。实验要看见的三件事：① mypy 对带注解类的检查：`find_instruction("IBU-002", insts)` 返回 `Instruction | None`，调用方不判 `None` 直接 `.summary()` 时 `uv run mypy --strict main.py` 报 `error: Item "None" of "Instruction | None" has no attribute "summary"`，加上 `if hit:` 判断后报 `Success: no issues found`——TS 开发者熟悉的「null 检查」在 Python 里由 mypy 而不是解释器负责；② 同一段代码即使故意把 `str` 传给声明为 `int` 的参数，`uv run python main.py` 照样运行不报错——证明「类型注解在运行时只是元数据，解释器不做检查」，而 mypy 对同一行报 `error: Argument 1 to ... has incompatible type "str"; expected "int"`；③ `Drug` 类属性 `spec` 的默认值被所有实例共享，而实例上 `self.spec = ...` 赋值后只改自己——用两个实例打印对比，看到「类属性 vs 实例属性」的查找顺序与 JS 静态字段的差异。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 面向对象；Python3 类型注解
- Python 官方文档《类》教程、`typing` 模块参考与 mypy 官方文档：docs.python.org/zh-cn/3.12/library/typing.html

**面试核心问**：
- Python 的 `self` 为什么要显式写在方法签名里？它和 TS 的 `this` 有什么本质区别？
- Python 的类型注解在运行时会被检查吗？mypy 和 tsc 的「什么时候报错」有什么本质区别？
- 实例属性和类属性的查找顺序是什么？在实例上给同名属性赋值会发生什么？
- `@dataclass` 替你生成了哪些方法？`frozen=True` 和 `field(default_factory=list)` 分别解决什么问题？
- 什么场景下不应该用 `@property`？（提示：有副作用的操作、耗时计算、需要传参的逻辑——这些应该保持为方法）
}}

## 已有笔记

- @labs/python/phase01-basics/09-oop-typing-intro/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第09篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
