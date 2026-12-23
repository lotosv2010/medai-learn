# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第02篇：NumPy 与 Pandas 数据处理

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/02-numpy-pandas/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第02篇《NumPy 与 Pandas 数据处理》
- 副标题：`Array.prototype.reduce` 能写的统计，Pandas 用一行 `groupby` 写完——Python 把「数据分析师的思考方式」直接做进了语法里
- 核心知识点：`ndarray`、广播、索引切片、`DataFrame`、读写 CSV/Excel、groupby/merge/pivot、缺失值处理；**Jupyter / ipykernel** 交互式分析环境（uv 管理 kernel）；了解 `polars` / `duckdb` 作为 Pandas 替代
- JS/TS 对照 / 说明：用药品销售/库存数据集做清洗统计
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇讲 `ndarray` 向量化、`DataFrame` 的 groupby / merge / 缺失值处理，以及 Jupyter 交互式分析环境；数据从哪来（05-01 爬虫）和图表怎么画（05-03）都不在本篇；`polars` / `duckdb` 只做「知道有替代品」的了解，不展开

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/02-numpy-pandas/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/02-numpy-pandas/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
在 `labs/python/` 下执行 `uv add numpy pandas ipykernel`，无需任何 key、无需 Docker / GPU。Excel 读写若需要，额外 `uv add openpyxl`。Jupyter 交互环境用 uv 注册 kernel：`uv run python -m ipykernel install --user --name python3.12`，然后在 VS Code 里选该 kernel 即可；`%%timeit` / `%time` 魔法命令只在 Jupyter 里可用，如果坚持纯 `.py` 脚本，降级为 `time.perf_counter()` 手动计时。数据集用实验内手写的药品销售 / 库存 CSV（阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片等 3-5 种药，含几行故意缺失值），不依赖外部数据文件。

### 本篇实验要看见的三件事
① 对药品库存 CSV 用 `df.groupby("spec")` 统计各规格的药品数量，输出一张「规格 → 数量」的聚合表；② 用 `merge` 把「药品表」和「销售表」按 `drug_id` 关联，记录关联前后的行数，再 `dropna()` 处理缺失值并对比处理前后的行数差异；③ 用 `%%timeit`（或 `%time`）对比 `sum(list)` 与 `np.sum(ndarray)` 对 10^7 个数求和的耗时，看到向量化快出一个数量级以上
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：NumPy 与 Pandas 数据处理

**副标题**：`Array.prototype.reduce` 能写的统计，Pandas 用一行 `groupby` 写完——Python 把「数据分析师的思考方式」直接做进了语法里

> 本篇讲 `ndarray` 向量化、`DataFrame` 的 groupby / merge / 缺失值处理与 Jupyter 交互式分析环境；数据从哪来留给 05-01，图表怎么画留给 05-03，`polars` / `duckdb` 只做了解

#### 一、使用与实践

- 05-01 爬回来的几百份说明书与销售 / 库存 CSV 要做「哪些规格卖得多、哪些药品缺货」的统计，用 Pandas 的 `groupby` + `agg` 几行就能出结果，不用再写 `reduce` 嵌套循环
- 药品表（`Drug`）和处方明细表（`PrescriptionItem`）要按 `drug_id` 关联统计开方频次，`merge` 替代手写 `Map` 查表；关联不上产生的 `NaN` 必须显式 `dropna` 或 `fillna`，否则后续 `sum` 结果会悄悄错
- 医疗数据天然有缺失：说明书缺禁忌字段、库存缺单价。Pandas 的 `isna().sum()` 能一眼看出每列缺多少，比 JS 里手写 `filter(x => x == null).length` 可靠得多

#### 二、设计与原理

- `ndarray` 与广播：同构类型、连续内存的多维数组，`arr + 1` 对每个元素生效，`arr.shape` 不同但兼容时自动广播；为什么这样设计——把循环下沉到 C 层，Python 只描述「做什么」；与 JS 的心智差异：JS 数组是异构对象数组，没有广播，逐元素计算要靠 `.map()`
- 索引与切片 `arr[:, 1]`：NumPy 用元组索引多维，切片是视图（view）不是拷贝，改视图会影响原数组；JS 的 `.slice()` 是浅拷贝，这是迁移时最容易踩的坑
- `DataFrame`：带列名、带索引的二维表，每列是一个 `Series`；`df["col"]` 取列、`df.loc[...]` 按标签、`df.iloc[...]` 按位置；类比 JS 里「对象数组的列式视图」，但 Pandas 是真正的列式存储
- 读写 CSV / Excel：`pd.read_csv(path)` / `df.to_excel(path, index=False)`，`dtype` 参数显式指定列类型，否则药名列可能被推断成 `object`；对标 Node 侧的 `papaparse` / `xlsx`，但 Pandas 读写是一等公民
- groupby / merge / pivot：`groupby("spec")["qty"].agg(["sum", "mean"])` 对标 JS 的 `reduce` + 手动分组；`merge(how="left" / "inner")` 对标 SQL JOIN，JS 原生没有，需要自己写 `Map`；`pivot_table` 做交叉统计，前端工程师可以把它理解成「可配置的交叉表组件」
- 缺失值处理：`NaN` 是 float 类型，`isna()` 检测、`dropna()` 删除、`fillna()` 填充；为什么这样设计——缺失在真实数据里是常态而非异常，Pandas 把它当一等公民处理；JS 里 `null` 与 `undefined` 的区分在 Pandas 里统一成 `NaN` / `None`
- Jupyter / ipykernel：交互式单元格、`%time` / `%%timeit` 魔法命令、表格与图表内联显示；对标浏览器 Console / Observable，但 uv 管理的 kernel 让环境可复现

#### 三、工程落地参考

```python
# druglabel: 统计药品规格分布，关联药品表与销售表，处理缺失值
import pandas as pd

drugs: pd.DataFrame = pd.DataFrame({
    "drug_id": ["D001", "D002", "D003", "D004"],
    "name": ["阿莫西林胶囊", "布洛芬缓释胶囊", "氯雷他定片", "阿莫西林胶囊"],
    "spec": ["0.25g×24粒", "0.3g×20粒", "10mg×6片", None],  # 👈 故意缺失一行
})
sales: pd.DataFrame = pd.DataFrame({
    "drug_id": ["D001", "D002", "D002", "D005"],
    "qty": [120, 80, 45, 30],
})

spec_dist: pd.Series = drugs["spec"].value_counts()  # 👈 一行统计规格分布
print("规格分布:\n", spec_dist)

merged: pd.DataFrame = drugs.merge(sales, on="drug_id", how="left")  # 👈 左连接保留所有药品
print(f"merge 后行数={len(merged)}（药品表 {len(drugs)} 行）")
cleaned: pd.DataFrame = merged.dropna(subset=["spec"])  # 👈 只丢 spec 缺失的行
print(f"dropna 后行数={len(cleaned)}")
print(cleaned.groupby("name")["qty"].sum())  # 👈 按药名汇总销量
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/02-numpy-pandas/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/02-numpy-pandas/main.py`。实验要看见的三件事：① 对药品库存 CSV 用 `df.groupby("spec")` 统计各规格的药品数量，输出一张「规格 → 数量」的聚合表；② 用 `merge` 把「药品表」和「销售表」按 `drug_id` 关联，记录关联前后的行数，再 `dropna()` 处理缺失值并对比处理前后的行数差异；③ 用 `%%timeit`（或 `%time`）对比 `sum(list)` 与 `np.sum(ndarray)` 对 10^7 个数求和的耗时，看到向量化快出一个数量级以上。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- NumPy 官方文档、pandas 官方文档（User Guide）、Jupyter / ipykernel 官方文档

**面试核心问**：
- NumPy 的 `ndarray` 比 Python 原生 list 快在哪里？广播机制为什么能减少显式循环？
- Pandas 的 `merge` 的 `how="left"` 与 `how="inner"` 有什么区别？关联后行数变多说明什么问题？
- `dropna()` 默认会丢掉任何含 `NaN` 的行，这在医疗数据清洗里有什么风险？你会怎么精确控制？
- 为什么 Pandas 把缺失值当「一等公民」而不是直接报错？（提示：真实数据缺失是常态）
- 什么场景不应该用 Pandas？（提示：千万行以上、需要分布式、或者只是处理几百条 JSON）
- NumPy 切片返回的是视图还是拷贝？和 JS 的 `.slice()` 有什么不同？
}}

## 已有笔记

- @labs/python/phase05-data-ai/02-numpy-pandas/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-05-data-ai-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/05 数据采集、分析与 AI 生态/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
