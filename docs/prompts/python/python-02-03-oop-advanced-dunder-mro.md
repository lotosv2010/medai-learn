# Python 学习提示词 · 阶段02「进阶特性与运行时」· 第03篇：面向对象进阶：dunder、MRO、描述符与元类

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段02 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md` ｜ 实验 `labs/python/phase02-advanced/03-oop-advanced-dunder-mro/` ｜ 文章 `docs/articles/14 python/02 进阶特性与运行时/`

## 〇、开工前置

- **本阶段第一篇（02-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段02「进阶特性与运行时」第03篇《面向对象进阶：dunder、MRO、描述符与元类》
- 副标题：JS 的对象是「属性的袋子」，Python 的对象是「一组协议」——`__repr__` / `__eq__` / `__hash__` / 描述符这些 dunder 方法，才是 `Drug` 能被打印、比较、当字典键、做字段校验的真正原因
- 核心知识点：`__repr__/__str__/__eq__/__hash__/__getitem__/__call__`、多继承与 C3 线性化（MRO）、描述符协议、`__slots__`、元类（了解）、`dataclasses` 进阶（`field`/`frozen`/`__post_init__`，与 Pydantic 的边界）
- JS/TS 对照：运算符重载在 Python 很常见；TS 的 `interface` 对应 Protocol（第 04 篇）
- 对应菜鸟教程条目：Python3 面向对象
- 与前后篇的分工：本篇讲 dunder 方法、MRO、描述符、`__slots__`、元类（了解）与 `dataclasses` 进阶；`class` / `__init__` / 继承 / `super()` / `@property` 基础用法已在阶段 01 第 09 篇讲过，本篇不重复；`Protocol` / 结构化子类型留给第 04 篇；`__new__` 与 `__init__` 的区别在阶段二面试重点中出现，本篇只点到，深入留到读者自行查阅

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase02-advanced/03-oop-advanced-dunder-mro/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase02-advanced/03-oop-advanced-dunder-mro/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库（`dataclasses` / `abc` / `typing`），无外部依赖、无 key、无网络；`ruff` + `mypy --strict` 已在阶段 01 第 01 篇初始化。Pydantic 只在「与 dataclasses 的边界」一节口头对比，不要求安装；若想实际跑 Pydantic 对比用例，用 `uv add pydantic` 装在 `labs/python/` 下即可，不装也能完成本篇全部三件事。

### 本篇实验要看见的三件事
① MRO 顺序打印：定义 `Entity` → `SlugMixin` → `Drug` 三层继承，打印 `Drug.__mro__` 看到 `Drug → SlugMixin → Entity → object` 的线性化顺序，再构造一个菱形继承（两个父类都继承同一个基类）验证 C3 算法把共同基类排在最后；② `__slots__` 前后实例 `__dict__` 的有无：普通 `Drug` 实例有 `__dict__` 且可动态绑定新属性，加 `__slots__` 后访问 `__dict__` 报 `AttributeError`、给未声明字段赋值也报 `AttributeError`，用 `sys.getsizeof` 对比两者实例大小；③ 描述符 `Spec` 字段：在 `Drug` 上用描述符校验 `spec`（如「0.25g × 24 粒」），传入空字符串时在赋值那一刻就抛 `ValueError`，而不是等到后续计算时才出错；同时打印 `__repr__` 和 `__str__` 的区别（交互式解释器 vs `print()`）。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段02「进阶特性与运行时」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：面向对象进阶：dunder、MRO、描述符与元类

**副标题**：JS 的对象是「属性的袋子」，Python 的对象是「一组协议」——`__repr__` / `__eq__` / `__hash__` / 描述符这些 dunder 方法，才是 `Drug` 能被打印、比较、当字典键、做字段校验的真正原因

> 本篇讲 dunder 方法、MRO、描述符、`__slots__`、元类（了解）与 `dataclasses` 进阶，用描述符给 `Drug` 的 `spec` 字段做赋值即校验；`class` / `__init__` / 继承 / `super()` / `@property` 基础不重复，`Protocol` 结构化子类型留给第 04 篇

#### 一、使用与实践

- 药品说明书助手要把 `Drug` 放进 `set` 去重、当字典键做缓存，如果不实现 `__hash__` 和 `__eq__`，两个同名同规格的 `Drug` 会被当成不同对象，去重和缓存全部失效
- 日志里打印 `Drug` 对象时默认输出 `<druglabel.Drug object at 0x000001F2A3B4C1D0>`，排查问题毫无信息；实现 `__repr__` 后日志直接显示 `Drug(drug_id='D001', name='阿莫西林胶囊')`
- 说明书里的 `spec` / `dosage` 等字段需要校验（非空、格式合法），用描述符把校验逻辑放在「属性赋值」那一刻触发，不用在每个业务入口重复写 `if not spec: raise`

#### 二、设计与原理

- `__repr__` / `__str__`：`__repr__` 面向开发者（无歧义、 ideally 可 `eval` 重建对象），`__str__` 面向用户（可读）；未定义 `__str__` 时回退到 `__repr__`；这样设计是为了让「调试输出」和「展示输出」各有归属；JS 只有一个 `toString()`，Node 的 `util.inspect` 是另一套约定，没有语言层面的区分
- `__eq__` / `__hash__`：默认按 `id()` 比较，自定义 `__eq__` 后实例变为不可哈希（`unhashable`），必须同时定义 `__hash__`；设计动机是保证「相等的对象必须有相同哈希」这条字典/集合不变式；JS 的 `===` 对对象只比较引用，`Map` / `Set` 同样按引用，根本没有「值相等」的语言机制，只能靠第三方 `lodash.isEqual`
- `__getitem__` / `__call__`：`obj[k]` 调 `__getitem__`，`obj()` 调 `__call__`（让实例变成可调用对象，是函数式风格的基础）；设计动机是把「容器」与「可调用」做成协议而非类型；JS 的 `Proxy` 可以模拟 `__getitem__`，但没有 `__call__` 的等价物——函数就是函数，对象就是对象
- 多继承与 C3 线性化（MRO）：`Cls.__mro__` 是一个确定的方法查找顺序，C3 算法保证子类在父类之前、多个父类按声明顺序、共同祖先排在最后；这样设计是为了让菱形继承下 `super()` 的调用链可预测；JS 类只支持单继承，`mixins` 是「把方法复制到原型上」的手动约定，没有语言层面的线性化保证
- 描述符协议：实现了 `__get__` / `__set__` / `__delete__` 的类，其实例作为类属性时会被拦截访问，`@property` 本质是描述符的语法糖；设计动机是把「属性访问」变成可挂钩的协议，`ORM` 字段校验、`pydantic` 校验都建立在这之上；JS 的 `Object.defineProperty` getter/setter 是类似机制，但 Python 的描述符是「类属性级别的」而非「实例级别」，且能拿到 `owner` 类信息
- `__slots__`：声明固定的属性集合，实例不再有 `__dict__`，节省内存且禁止动态加属性；设计动机是大量小对象场景下的内存优化（10 万个 `Drug` 实例差别明显）；JS 没有等价机制，V8 的隐藏类（hidden class）是引擎自动优化，开发者无法声明
- `dataclasses` 进阶与 Pydantic 边界：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，`field(default_factory=list)` 避免可变默认参数陷阱，`frozen=True` 生成不可变对象，`__post_init__` 做构造后校验；设计动机是「数据类」不该手写几十行样板；`dataclass` 不做类型运行时校验，Pydantic 做——这是两者的边界；TS 的 `class` + `interface` 没有运行时校验，与 `dataclass` 定位一致，Pydantic 更像 `zod` 但深度绑定类定义

#### 三、工程落地参考

```python
# druglabel: 描述符让 Drug.spec 在赋值那一刻就被校验；__slots__ 让实例没有 __dict__
import sys
from typing import Any


class NonEmptyStr:
    def __set_name__(self, owner: type, name: str) -> None:
        self._name: str = "_" + name  # 👈 记录实际存储用的私有属性名

    def __get__(self, obj: Any, objtype: type | None = None) -> str:
        return getattr(obj, self._name)  # type: ignore[no-any-return]

    def __set__(self, obj: Any, value: str) -> None:
        if not value.strip():
            raise ValueError(f"{self._name[1:]} 不能为空")  # 👈 校验在赋值时触发，而非事后
        object.__setattr__(obj, self._name, value.strip())


class Drug:
    __slots__ = ("drug_id", "name", "_spec")  # 👈 没有 __dict__，不能动态加属性（描述符存到 _spec）
    spec = NonEmptyStr()  # 👈 类属性级描述符：对 spec 的赋值会被拦截

    def __init__(self, drug_id: str, name: str, spec: str) -> None:
        self.drug_id, self.name = drug_id, name
        self.spec = spec  # 👈 这一行触发描述符的 __set__

    def __repr__(self) -> str:  # 👈 面向开发者的无歧义输出，日志里一眼看清是哪个对象
        return f"Drug(drug_id={self.drug_id!r}, name={self.name!r}, spec={self.spec!r})"


amox: Drug = Drug("D001", "阿莫西林胶囊", "0.25g × 24 粒")
print(amox)  # 👈 自定义 __repr__，而不是 <class 'Drug' at 0x...>
print("有 __dict__ 吗：", hasattr(amox, "__dict__"), "| 实例大小：", sys.getsizeof(amox))
try:
    amox.spec = "  "  # 👈 描述符拦截：赋值即抛 ValueError
except ValueError as exc:
    print("校验失败：", exc)
```

#### 四、实践演示与验证

实验目录 `labs/python/phase02-advanced/03-oop-advanced-dunder-mro/`，在 `labs/python/` 下执行 `uv run python phase02-advanced/03-oop-advanced-dunder-mro/main.py`。实验要看见的三件事：① MRO 顺序打印：定义 `Entity` → `SlugMixin` → `Drug` 三层继承，打印 `Drug.__mro__` 看到 `Drug → SlugMixin → Entity → object` 的线性化顺序，再构造一个菱形继承（两个父类都继承同一个基类）验证 C3 算法把共同基类排在最后；② `__slots__` 前后实例 `__dict__` 的有无：普通 `Drug` 实例有 `__dict__` 且可动态绑定新属性，加 `__slots__` 后访问 `__dict__` 报 `AttributeError`、给未声明字段赋值也报 `AttributeError`，用 `sys.getsizeof` 对比两者实例大小；③ 描述符 `Spec` 字段：在 `Drug` 上用描述符校验 `spec`（如「0.25g × 24 粒」），传入空字符串时在赋值那一刻就抛 `ValueError`，而不是等到后续计算时才出错；同时打印 `__repr__` 和 `__str__` 的区别（交互式解释器 vs `print()`）。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 面向对象
- Python 官方文档《数据模型（dunder 方法总表）》：docs.python.org/zh-cn/3.12/reference/datamodel.html；Python 官方文档《描述符指南》：docs.python.org/zh-cn/3.12/howto/descriptor.html；Python 官方文档《dataclasses — 数据类》：docs.python.org/zh-cn/3.12/library/dataclasses.html

**面试核心问**：
- 为什么自定义了 `__eq__` 的类必须同时定义 `__hash__`？不定义会怎样？（`__hash__` 被隐式设为 `None`，实例不可哈希）
- `__repr__` 与 `__str__` 有什么区别？为什么 Python 要设计两个而不是像 JS 只有一个 `toString()`？
- 什么是 MRO？C3 线性化解决了什么问题？菱形继承下 `super()` 的调用顺序是什么？
- 描述符协议是什么？`@property` 和描述符是什么关系？描述符和 Pydantic 这类校验库的底层联系在哪？
- `__slots__` 有什么收益和代价？什么场景不该用（提示：需要动态加属性、需要多继承且多个父类都有 `__slots__`、需要弱引用时需加 `__weakref__`）？
}}

## 已有笔记

- @labs/python/phase02-advanced/03-oop-advanced-dunder-mro/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段02「进阶特性与运行时」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
