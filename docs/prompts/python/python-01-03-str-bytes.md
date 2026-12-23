# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第03篇：数字与字符串、`str` vs `bytes`、类型转换

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/03-str-bytes/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第03篇《数字与字符串、`str` vs `bytes`、类型转换》
- 副标题：JS 从来不愁的「字符串就是文本」，在 Python 里是一个必须先想清楚的选择题
- 核心知识点：`int/float/complex/bool`、字符串方法、f-string、格式化、切片、`int()/str()` 等转换；**`str` 与 `bytes` 是两种类型**：`encode/decode`、UTF-8 与 Unicode 陷阱（JS 字符串天然 UTF-16，Python 3 必须显式区分文本与字节，爬虫 / 文件 / 哈希都绕不开）
- JS/TS 对照：f-string vs 模板字符串；切片 `s[a:b]` 无 JS 直接等价写法；JS 没有独立的 bytes 类型（`Buffer` 是 Node 专有）
- 对应菜鸟教程条目：Python3 数字(Number) / 字符串 / 数据类型转换（必学）
- 与前后篇的分工：本篇只讲「数字与字符串本身」及其字节边界；正则表达式留给阶段 02 第 06 篇；文件读写时「文本模式 vs 二进制模式」在本篇只点到，完整展开在 01-07

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/03-str-bytes/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/03-str-bytes/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`str` / `bytes` / `encode` / `decode` 全部本地可跑。Windows 终端默认编码可能是 GBK，实验里统一显式指定 `encoding="utf-8"`，并用 `sys.stdout.encoding` 打印当前终端编码做对比——这本身就是本篇要看见的现象之一。

### 本篇实验要看见的三件事
① 同一段中文药品名「阿莫西林胶囊」，`len()` 出的字符数与 `encode("utf-8")` 后的 `len()` 字节数不同（21 vs 18 之类的真实数字，以实际输出为准）；② 把 UTF-8 字节用 `decode("gbk")` 解码会报 `UnicodeDecodeError` 或得到乱码，证明「不指定编码的解码是在赌」；③ `int("0.5")` 抛 `ValueError` 而 `float("0.5")` 正常，且 `float("0.1") + float("0.2") != 0.3`，解释 Python 与 JS 一样受 IEEE 754 浮点约束。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：数字与字符串、`str` vs `bytes`、类型转换

**副标题**：JS 从来不愁的「字符串就是文本」，在 Python 里是一个必须先想清楚的选择题

> 本篇讲数字与字符串本身，以及 Python 必须显式区分「文本 str」与「字节 bytes」这条边界；正则表达式留给阶段 02 第 06 篇，文件读写的文本 / 二进制模式只在 01-07 展开，本篇点到为止

#### 一、使用与实践

- 从网页或接口抓回一份药品说明书，拿到的是 `bytes`，直接当 `str` 用 `.replace()` 会报 `AttributeError`；不显式 `decode` 就永远不知道它是什么编码
- 计算药品说明书的哈希做去重 / 缓存 key 时，`hashlib` 只接受 `bytes`，传 `str` 会报 `TypeError`——这是 Python 新手最常撞的墙之一
- 药品规格「0.25g × 24 粒」里的数字要参与计算，必须先 `str` → `float`；而 `int("0.5")` 直接抛错，JS 里 `parseInt("0.5")` 却能给出 0，迁移时容易踩坑

#### 二、设计与原理

- 四种数字类型 `int / float / complex / bool`：Python 的 `int` 是任意精度（不会像 JS Number 那样在 2^53 后丢精度），`bool` 是 `int` 的子类（`True == 1`）；`float` 同样是 IEEE 754 双精度，`0.1 + 0.2 != 0.3` 与 JS 完全一致
- 字符串方法与 f-string：`str` 不可变，任何「修改」都是新对象；f-string 是 3.6+ 的格式化首选（`f"{name!r}"` / `f"{price:.2f}"`），对标 JS 模板字符串，但多出 `!r` / `!s` / `:` 格式说明符
- 切片 `s[a:b:c]`：左闭右开、支持负索引与步长，JS 需要用 `.slice()` / `.substring()` 拼，Python 是原生语法
- 类型转换：`int()` / `float()` / `str()` / `bool()` 显式转换，没有 JS 的隐式转换；`int("0.5")` 抛 `ValueError`、`int(float("0.5"))` 才是正确路径
- **`str` vs `bytes`（本篇核心）**：`str` 是 Unicode 文本，`bytes` 是字节序列，两者是不同的类型、不能混用；`str.encode(encoding)` → `bytes`，`bytes.decode(encoding)` → `str`；不指定编码等于在赌（Windows 默认 GBK、Linux 默认 UTF-8），生产代码必须显式写 `encoding="utf-8"`
- Unicode 陷阱：中文在 UTF-8 下通常占 3 字节，`len("阿莫西林")` 是 4（字符数）而 `len("阿莫西林".encode("utf-8"))` 是 12（字节数）；哈希、截断、限长都要先问清楚「数的是字符还是字节」

#### 三、工程落地参考

```python
# druglabel: 把一份 bytes 形式的药品说明书安全转成 str，并算出内容哈希
import hashlib

def to_text(raw: bytes, encoding: str = "utf-8") -> str:
    # 👈 显式指定编码，不依赖系统默认值
    return raw.decode(encoding)

def content_hash(text: str) -> str:
    # 👈 hashlib 只接受 bytes，str 必须先 encode
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]

raw_label: bytes = "阿莫西林胶囊 说明书".encode("utf-8")
label_text: str = to_text(raw_label)
print(f"字符数={len(label_text)} 字节数={len(raw_label)} 哈希={content_hash(label_text)}")
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/03-str-bytes/`，在 `labs/python/` 下执行 `uv run python phase01-basics/03-str-bytes/main.py`。实验要看见的三件事：① 同一段中文药品名「阿莫西林胶囊」，`len()` 出的字符数与 `encode("utf-8")` 后的 `len()` 字节数不同；② 把 UTF-8 字节用 `decode("gbk")` 解码会报错或乱码，证明「不指定编码的解码是在赌」；③ `int("0.5")` 抛 `ValueError` 而 `float("0.5")` 正常，且 `0.1 + 0.2 != 0.3`。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 数字(Number) / 字符串 / 数据类型转换
- Python 官方文档《Unicode HOWTO》：docs.python.org/zh-cn/3.12/howto/unicode.html

**面试核心问**：
- `str` 和 `bytes` 有什么区别？为什么 Python 3 要把它们设计成两种类型而不是像 Python 2 那样混用？
- `len("阿莫西林")` 和 `len("阿莫西林".encode("utf-8"))` 分别等于多少？为什么？
- `hashlib.sha256()` 为什么不接受 `str`？如果一定要传 `str` 会发生什么？
- `int("0.5")` 在 Python 里抛异常，而 JS 的 `parseInt("0.5")` 返回 0，两种设计各自的权衡是什么？
- 什么场景下应该用 `bytes` 而不是 `str` 处理文本？（提示：哈希、网络传输、文件二进制模式、加密）
}}

## 已有笔记

- @labs/python/phase01-basics/03-str-bytes/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 → 可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
