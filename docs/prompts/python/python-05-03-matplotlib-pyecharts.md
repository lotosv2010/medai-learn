# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第03篇：数据可视化：matplotlib、pyecharts

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/03-matplotlib-pyecharts/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第03篇《数据可视化：matplotlib、pyecharts》
- 副标题：前端用 ECharts 是「在页面上画」，Python 用 matplotlib 是「把图存成文件」——同一个数据，两种完全不同的交付物
- 核心知识点：图表类型选择、`matplotlib` 基础、`pyecharts` 交互图、大屏图表
- JS/TS 对照 / 说明：与前端专题「可视化」分工：本篇是 Python 侧生成
- 对应菜鸟教程条目：Python pyecharts
- 与前后篇的分工：本篇讲 matplotlib 静态图（保存 PNG）、pyecharts 交互图（生成 HTML）、大屏图表概念与「图表类型怎么选」；数据从 Pandas 来（05-02），不在本篇重新讲数据处理；前端侧的 ECharts / D3 实现细节属于前端专题「可视化」，本篇只讲 Python 侧生成，不重复前端内容

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/03-matplotlib-pyecharts/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/03-matplotlib-pyecharts/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
在 `labs/python/` 下执行 `uv add matplotlib pyecharts`，无需任何 key、无需 Docker / GPU。matplotlib 在 Windows 无显示环境下必须用非交互后端：`matplotlib.use("Agg")` 放在 `import pyplot` 之前，然后 `plt.savefig()` 保存 PNG；pyecharts 生成的是独立 HTML 文件（内置 JS，离线可打开），不依赖前端构建工具链。中文字体：matplotlib 默认字体不含中文，需显式 `plt.rcParams["font.sans-serif"] = ["Microsoft YaHei"]`（Windows 自带），否则药名会显示成方框。降级路径：若 pyecharts 版本与 Python 3.12 不兼容，只跑 matplotlib 部分并在 README 记录原因。

### 本篇实验要看见的三件事
① 用 matplotlib 把 05-02 的「规格分布」画成柱状图并 `savefig` 为 PNG，用 `Path.stat().st_size` 验证文件存在且大小 > 0；② 用 pyecharts 把同一份数据生成 `.render()` 出的 HTML 文件，在浏览器里打开能看到交互（hover / 缩放）；③ 对同一份数据分别用柱状图（比较离散规格）和饼图（看占比）展示，说明为什么「规格对比」该选柱状图而「剂型占比」才适合饼图——图表类型是由数据关系决定的，不是审美决定的
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：数据可视化：matplotlib、pyecharts

**副标题**：前端用 ECharts 是「在页面上画」，Python 用 matplotlib 是「把图存成文件」——同一个数据，两种完全不同的交付物

> 本篇讲 matplotlib 静态图、pyecharts 交互图、大屏图表概念与图表类型选择；数据来自 05-02 的 Pandas 结果，前端侧 ECharts / D3 实现属于前端专题「可视化」，本篇只讲 Python 侧生成

#### 一、使用与实践

- 药品说明书助手要给运营出一份「各规格药品库存分布」周报，用 matplotlib 把 05-02 的 groupby 结果画成柱状图存成 PNG，直接贴进文档或消息，不依赖前端页面
- 给药房做一个「药品剂型占比」的交互式看板，pyecharts 一行 `.render()` 生成带 hover 的 HTML，不需要 Node 构建链；前端工程师熟悉的 ECharts 配置项在 pyecharts 里几乎一一对应
- 图表类型选错比不画图更误导：用饼图比较 5 种规格的库存量，读者很难分辨相近的扇区；柱状图才是「离散量比较」的正确选择

#### 二、设计与原理

- 图表类型选择：柱状图比离散量、折线图看趋势、饼图看占比、散点图看相关性、热力图看二维密度；为什么这样设计——每种图对应一种「数据关系」，选图本质是选「读者要回答的问题」；与 JS/TS 的差异：前端工程师习惯「先选组件再填数据」，Python 侧应先问「数据关系是什么」
- matplotlib 基础：`Figure` + `Axes` 两层对象，`fig, ax = plt.subplots()` 是面向对象写法，`plt.bar()` 是快捷写法；`savefig("x.png", dpi=150)` 保存文件；对标 JS 的 Chart.js / D3，但 matplotlib 没有交互，交付物是静态图片
- 后端（backend）机制：matplotlib 分「渲染后端」与「绘图 API」，服务器 / CI 无显示器时必须 `matplotlib.use("Agg")`；为什么这样设计——同一套绘图代码既能弹窗显示也能存文件，后端可插拔；前端没有这个概念，因为浏览器本身就是渲染后端
- pyecharts 交互图：Python 封装 ECharts，`Bar().add_xaxis().add_yaxis().render()` 生成自带 JS 的 HTML；对标前端直接用 ECharts，区别是 pyecharts 把配置项翻译成 Python 链式调用，不需要构建工具
- 大屏图表：pyecharts `Page` / `Timeline` 把多图拼成一页，配合定时刷新做「药品库存大屏」；本质是「Python 生成 HTML + 前端展示」的分工，前端专题会讲真正的实时大屏方案
- 与 JS/TS 的心智差异：前端图表是「DOM 里的运行时」，Python 图表是「文件系统的产物」；`plt.show()` 在无显示器环境会阻塞或报错，服务器上永远用 `savefig`

#### 三、工程落地参考

```python
# druglabel: 把规格分布画成 matplotlib 柱状图（PNG）与 pyecharts 交互图（HTML）
from pathlib import Path
import matplotlib
matplotlib.use("Agg")  # 👈 无显示器环境必须用非交互后端
import matplotlib.pyplot as plt
from pyecharts.charts import Bar
from pyecharts import options as opts

plt.rcParams["font.sans-serif"] = ["Microsoft YaHei"]  # 👈 否则中文显示为方框
specs: list[str] = ["0.25g×24粒", "0.3g×20粒", "10mg×6片"]
counts: list[int] = [120, 80, 45]

fig, ax = plt.subplots(figsize=(6, 4))
ax.bar(specs, counts, color="#4e79a7")
ax.set_title("药品规格库存分布")
ax.set_ylabel("库存数量")
png: Path = Path("spec_dist.png")
fig.savefig(png, dpi=150)  # 👈 交付物是文件，不是弹窗
print(f"PNG 存在={png.exists()} 大小={png.stat().st_size} 字节")

bar = (
    Bar()
    .add_xaxis(specs)
    .add_yaxis("库存", counts)
    .set_global_opts(title_opts=opts.TitleOpts(title="药品规格库存分布"))
)
html: Path = Path("spec_dist.html")
bar.render(str(html))  # 👈 生成自带 JS 的交互 HTML
print(f"HTML 存在={html.exists()} 大小={html.stat().st_size} 字节")
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/03-matplotlib-pyecharts/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/03-matplotlib-pyecharts/main.py`。实验要看见的三件事：① 用 matplotlib 把 05-02 的「规格分布」画成柱状图并 `savefig` 为 PNG，用 `Path.stat().st_size` 验证文件存在且大小 > 0；② 用 pyecharts 把同一份数据生成 `.render()` 出的 HTML 文件，在浏览器里打开能看到交互（hover / 缩放）；③ 对同一份数据分别用柱状图（比较离散规格）和饼图（看占比）展示，说明为什么「规格对比」该选柱状图而「剂型占比」才适合饼图——图表类型是由数据关系决定的，不是审美决定的。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python pyecharts
- Matplotlib 官方文档（User Guide / Pyplot tutorial）、pyecharts 官方文档

**面试核心问**：
- matplotlib 为什么要区分「后端」与「绘图 API」？在服务器上 `plt.show()` 会发生什么？
- 同一份药品规格数据，什么时候选柱状图、什么时候选饼图？判断依据是什么？
- pyecharts 与前端直接用 ECharts 有什么区别？各自适合什么交付场景？
- 为什么 matplotlib 默认不自带中文字体？生产环境你会怎么处理字体问题？
- 什么场景不该用 matplotlib / pyecharts？（提示：需要实时流式更新、需要与前端状态联动的大屏）
- `fig.savefig()` 与 `plt.savefig()` 有什么区别？多图并存时为什么推荐面向对象写法？
}}

## 已有笔记

- @labs/python/phase05-data-ai/03-matplotlib-pyecharts/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
