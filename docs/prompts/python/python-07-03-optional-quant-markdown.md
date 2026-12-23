# Python 学习提示词 · 阶段07「生产化与综合项目」· 第03篇：可选扩展：量化数据处理与 Markdown 处理

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段07 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-07-production-outline.md` ｜ 实验 `labs/python/phase07-production/03-optional-quant-markdown/` ｜ 文章 `docs/articles/14 python/07 生产化与综合项目/`

## 〇、开工前置

- **本阶段第一篇（07-01）开工时**：先把本阶段全部 3 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-07-production-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段07「生产化与综合项目」第03篇《可选扩展：量化数据处理与 Markdown 处理》
- 副标题：pandas 的 `resample` / `rolling` 是 JS 日期库里没有的「时间序列思维」，`markdown` 库则是把说明书文本变成可渲染 HTML 的十行代码——本篇可选，但值得看一眼
- 核心知识点：`pandas`/`numpy` 金融时间序列基础、`markdown` 库与文档转换
- JS/TS 对照 / 说明：菜鸟教程条目的收口，按兴趣选做，不纳入主线考核
- 对应菜鸟教程条目：Python 量化；Python Markdown
- 与前后篇的分工：本篇是**可选扩展**，不纳入主线考核，只做两件事：用 `pandas` 对一份模拟的药品销量日线做 `resample` / `rolling`，用 `markdown` 库把一份说明书 Markdown 转 HTML。pandas 的 `DataFrame` 基础操作（读写 CSV、groupby）已在 05-02 讲过，本篇只补「时间序列」这一块；Markdown 转换在 07-02 的问答服务里可用于渲染说明书答案，但只作为扩展提一句，不进入主线代码

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase07-production/03-optional-quant-markdown/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase07-production/03-optional-quant-markdown/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
**可选扩展，纯本地**：`uv add pandas numpy markdown`（pandas / numpy 在 05-02 通常已装）。金融时间序列**用代码生成的模拟日线数据**（固定随机种子生成 90 天的日期 + 价格 + 成交量），不拉真实行情、不需要任何行情 API key。`markdown` 库是纯 Python 实现，无 C 扩展，Windows 上直接装。无网络、无 Docker、无 GPU、无 pgvector 依赖；不想做可以整篇跳过，不影响 07-01 / 07-02。

### 本篇实验要看见的三件事
① `pd.date_range("2026-01-01", periods=90)` 生成 90 个交易日后，`df.set_index("date").resample("W")["close"].mean()` 输出按周聚合的均值序列（约 13 行，与 90 天对得上）；② `df["close"].rolling(window=7).mean()` 输出前 6 行是 `NaN`、第 7 行起是 7 日均线值，与手算的 `(d1+…+d7)/7` 一致；③ `markdown.markdown("# 阿莫西林胶囊\n\n- 一次 0.5g\n- 每 6-8 小时一次")` 输出 `<h1>阿莫西林胶囊</h1><ul><li>一次 0.5g</li><li>每 6-8 小时一次</li></ul>`。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段07「生产化与综合项目」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：可选扩展：量化数据处理与 Markdown 处理

**副标题**：pandas 的 `resample` / `rolling` 是 JS 日期库里没有的「时间序列思维」，`markdown` 库则是把说明书文本变成可渲染 HTML 的十行代码——本篇可选，但值得看一眼

> 本篇是可选扩展，不纳入主线考核：只补 pandas 的「时间序列」一块（`resample` / `rolling`，`DataFrame` 基础已在 05-02）和 `markdown` 库的文档转换；Markdown 渲染在 07-02 问答服务里只作为扩展提一句，不进入主线代码

#### 一、使用与实践

- 药品销量数据是天然的日线时间序列：阿莫西林胶囊某周卖爆了、布洛芬缓释胶囊换季时波动大；`resample("W")` 把 90 天日线聚合成周线、`rolling(7).mean()` 看七日均线，比在 JS 里手写 `reduce` 按日期分组少一半代码且不容易错
- 说明书文本在 `druglabel` 里是 Markdown（标题、列表、加粗），问答服务要返回给前端渲染时，用 `markdown` 库十行转成 HTML，前端拿到就是可直接插入的片段，省掉在前端再引一个 markdown-it
- 这两件事都不在主线考核里；但「用 pandas 做一次时间序列分析」是数据岗 / 量化岗面试的常见题，「用 Python 把 Markdown 转 HTML」是文档工具的常见需求，知道有这条路就够

#### 二、设计与原理

- `pd.date_range` 与 `DatetimeIndex`：生成固定频率的时间索引，`DataFrame` 以它为 index 后获得时间序列能力；对标 `dayjs` / `date-fns` 生成日期数组再手工对齐；为什么这样设计——时间序列的「对齐」是最容易出错的一步，pandas 让索引自己就是时间；心智差异：JS 没有带时间索引的表格结构，`dayjs` 只管单个日期对象，pandas 的 `DatetimeIndex` 是「一列时间 + 全部按它对齐」
- `resample("W")["close"].mean()`：按周分组聚合，`"W"` / `"ME"` / `"QE"` 是频率别名（`"M"` 已被 pandas 2.2 弃用为月末，推荐 `"ME"`）；对标 SQL 的 `GROUP BY date_trunc('week', d)`；为什么这样设计——时间聚合的窗口规则（周从周一起还是周日）由频率别名统一定义，不用自己写边界；心智差异：JS 里要先用 `getDay()` 算周起始再分组，pandas 一个参数搞定，但默认周起止与 locale 有关，跨国数据要注意
- `rolling(window=7).mean()`：滑动窗口统计，前 `window-1` 行是 `NaN`，`min_periods` 可控制；对标手写 `for` 循环维护一个 7 元素队列；为什么这样设计——均线、波动率这类指标本质都是滑动窗口，pandas 用 `rolling` 把它抽象成对象链式调用；心智差异：JS 的数组没有窗口概念，`reduce` 做滑动窗口要自己管边界，pandas 的 `NaN` 提示是显式的「窗口还没填满」
- `numpy` 向量化：`np.log(df["close"])` 对整列做运算，比逐行 `apply` 快一到两个数量级；对标 JS 的 `TypedArray.map`；为什么这样设计——numpy 把循环下沉到 C，Python 层只写表达式；心智差异：pandas 的 `apply` 是逐行的 Python 循环，与 numpy 向量化性能差一个数量级，这是从 JS `Array.map` 迁移时最容易踩的性能坑
- `markdown` 库：`markdown.markdown(text, extensions=["tables", "fenced_code"])` 把 Markdown 转 HTML，扩展按需加载；对标 `markdown-it` / `marked`；为什么这样设计——核心极小、功能用扩展拼，安全相关的 `nl2br` / 转义由调用方决定；心智差异：Python `markdown` 库默认不做 HTML 转义，用户输入的 Markdown 要先 `bleach` 清洗，与前端 `DOMPurify` 的用法一致但 Python 这边更容易忘记

#### 三、工程落地参考

```python
# druglabel: 用模拟日线演示 resample / rolling，并把说明书 Markdown 转 HTML
import numpy as np
import pandas as pd
import markdown

rng: np.random.Generator = np.random.default_rng(seed=42)  # 👈 固定种子，每次运行结果可复现
dates: pd.DatetimeIndex = pd.date_range("2026-01-01", periods=90, freq="D")
close: pd.Series = pd.Series(10 + np.cumsum(rng.normal(0, 0.2, 90)), index=dates)
df: pd.DataFrame = pd.DataFrame({"close": close, "volume": rng.integers(100, 500, 90)})

weekly: pd.Series = df["close"].resample("W").mean()  # 👈 按周聚合：90 天 → 约 13 行
ma7: pd.Series = df["close"].rolling(window=7).mean()  # 👈 7 日均线：前 6 行是 NaN
print(f"日线 {len(df)} 行 → 周线 {len(weekly)} 行；MA7 第 7 行={ma7.iloc[6]:.2f}")

label_md: str = "# 阿莫西林胶囊\n\n- 一次 0.5g\n- 每 6-8 小时一次"
label_html: str = markdown.markdown(label_md, extensions=["tables"])  # 👈 Markdown → HTML，扩展按需加载
print(label_html)
```

#### 四、实践演示与验证

实验目录 `labs/python/phase07-production/03-optional-quant-markdown/`，在 `labs/python/` 下执行 `uv run python phase07-production/03-optional-quant-markdown/main.py`。实验要看见的三件事：① `resample("W")` 把 90 天日线聚合成约 13 行周线均值；② `rolling(window=7).mean()` 前 6 行为 `NaN`、第 7 行起为 7 日均线；③ `markdown.markdown(...)` 把「# 阿莫西林胶囊 + 两条列表」转成 `<h1>` + `<ul><li>` 结构的 HTML。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python 量化；Python Markdown
- pandas 官方文档「Time series / date functionality」：pandas.pydata.org/docs/user_guide/timeseries.html ｜ NumPy 官方文档：numpy.org/doc/ ｜ Python-Markdown 官方文档：python-markdown.github.io/

**面试核心问**：
- `resample("W")` 与 `groupby(df.index.week)` 有什么区别？`"M"` 与 `"ME"` 两个频率别名为什么被拆开？
- 为什么这样设计：pandas 要把 `rolling` 做成对象链式调用（`rolling(7).mean().std()`）而不是一个 `rolling_mean(df, 7)` 函数？这种设计带来了什么好处？
- `df["close"].apply(lambda x: x * 2)` 与 `df["close"] * 2` 在性能上差多少？为什么？
- 什么场景不该用 / 容易踩的坑：什么情况下不应该用 pandas 处理时间序列？（提示：数据量上 GB、需要实时流式计算）Python `markdown` 库转换用户输入的 Markdown 有什么安全风险，应该怎么处理？
- 7 日均线的前 6 行是 `NaN`，如果直接 `.dropna()` 会丢掉什么？`min_periods` 参数是做什么的？
}}

## 已有笔记

- @labs/python/phase07-production/03-optional-quant-markdown/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-07-production-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/07 生产化与综合项目/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段07「生产化与综合项目」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
