# Python 学习提示词 · 阶段06「工程化、测试与桌面」· 第04篇：桌面端：PyQt / Tkinter（了解）

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段06 第04篇 ｜ 阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md` ｜ 实验 `labs/python/phase06-engineering/04-pyqt-tkinter/` ｜ 文章 `docs/articles/14 python/06 工程化、测试与桌面/`

## 〇、开工前置

- **本阶段第一篇（06-01）开工时**：先把本阶段全部 4 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段06「工程化、测试与桌面」第04篇《桌面端：PyQt / Tkinter（了解）》
- 副标题：前端做桌面想到的是 Electron，Python 的答案是「Tkinter 标准库自带、PyQt6 生态完整」——本篇只要求看懂最小窗口和信号槽，知道选型边界在哪
- 核心知识点：`PyQt6` 信号槽、布局、Tkinter 最小窗口
- JS/TS 对照：Electron 的 Python 对应物（前端专题第 28 篇），选型看团队栈：Web 栈选 Electron，要复用 Python 数据 / AI 生态选 PyQt；只要求了解，不做深挖
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇只讲「Python 桌面端长什么样」——Tkinter 最小窗口 + 按钮改标签文本（主线，标准库自带），PyQt6 信号槽示意（可选，体积大）；与 Electron 的选型对比只给结论不展开，详见前端专题第 28 篇；桌面端不是本系列主线，打包成桌面安装包（PyInstaller / Nuitka）不讲，`druglabel` 的交付形态仍以 CLI + Web 服务为主（07-02）

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase06-engineering/04-pyqt-tkinter/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase06-engineering/04-pyqt-tkinter/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
主线用 **Tkinter**：它是标准库自带，Windows 上 python.org 的 Python 安装包默认包含，`uv run python -c "import tkinter"` 能过即可，零额外安装。**PyQt6 体积大**（下载一百多 MB），标注为可选：`uv add PyQt6` 装不上或不想装就跳过，只看文章里的信号槽示意代码。实验用 `root.after(500, ...)` + `root.update()` 做自动化验证：程序自己点按钮、自己读标签文本、自己关窗口，**不阻塞、不需要人手点**。无 key、无网络（PyQt6 可选安装除外）、无 Docker 依赖。

### 本篇实验要看见的三件事
① `uv run python main.py` 弹出一个 Tkinter 最小窗口，标题栏显示「药品说明书助手」，窗口内有一个标签「请选择药品」和一个按钮「查询阿莫西林胶囊」；② 程序用 `after(500, ...)` 自动触发按钮 `invoke()`，标签文本从「请选择药品」变为「阿莫西林胶囊：一次 0.5g，每 6-8 小时一次」，并用 `update()` 刷新后把这个新文本 `print` 到控制台，随后窗口自动关闭；③（可选）PyQt6 示例里点按钮后，`clicked` 信号连接的槽函数被调用、`QLabel` 文本变化，控制台打印出「信号槽触发」——没装 PyQt6 就把文章里的示意代码读一遍即可。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段06「工程化、测试与桌面」的第04篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：桌面端：PyQt / Tkinter（了解）

**副标题**：前端做桌面想到的是 Electron，Python 的答案是「Tkinter 标准库自带、PyQt6 生态完整」——本篇只要求看懂最小窗口和信号槽，知道选型边界在哪

> 本篇只讲「Python 桌面端长什么样」：Tkinter 最小窗口 + 按钮改标签文本（主线）、PyQt6 信号槽示意（可选）；与 Electron 的选型对比只给结论，PyInstaller 打包不讲，`druglabel` 的交付形态仍以 CLI + Web 服务为主

#### 一、使用与实践

- 药房同事不会用命令行，`druglabel` 的 CLI 对他们没有意义；用 Tkinter 包一层「输入药品名 → 显示说明书用法用量」的最小窗口，标准库自带、几十行代码，就能让非技术同事用起来
- 说明书检索逻辑已经在 `druglabel` 包里写好了，桌面端只是换一层「壳」；这正是 Python 桌面的价值——直接 `import` 复用数据 / AI 生态，不用像 Electron 那样再起一个 Node 进程去调 Python
- 前端团队的直觉是「桌面 = Electron」，但 Electron 包里跑不了 PyTorch / pandas；反过来 PyQt6 做不出精致的 Web 风格 UI——选型看「复用哪边的生态」，而不是看「哪边更熟悉」

#### 二、设计与原理

- Tkinter 最小窗口：`tk.Tk()` 创建主窗口，`title()` 设标题，`Label` / `Button` 是控件，`pack()` / `grid()` 是布局，`mainloop()` 进入事件循环；对标 DOM 的 `document.createElement` + `addEventListener`；为什么这样设计——Tkinter 是 Tcl/Tk 的 Python 绑定，目标是用最少概念做一个能跑的窗口；心智差异：Python 桌面是「显式事件循环阻塞主线程」，浏览器里的事件循环被隐藏了，所以 Tkinter 里一个耗时同步调用会直接冻住窗口
- 布局管理：Tkinter 的 `pack` / `grid` / `place` 三种几何管理器，同一父容器只能选一种；对标 CSS 的 flex / grid；为什么这样设计——窗口会被用户拖拽缩放，布局要能按相对关系自适应而不是写死坐标；心智差异：没有 CSS 这样的声明式样式表，控件外观靠构造参数，想改主题要换 `ttk` 风格或上 PyQt 的 QSS
- `after` 与 `update`：`root.after(ms, callback)` 把回调排进事件循环、`root.update()` 立即处理挂起事件；对标 `setTimeout` + 手动触发一次渲染；为什么这样设计——这是自动化测试 Tkinter 的唯一不阻塞手段；心智差异：JS 里你不需手动「刷新」，Tkinter 里 `update()` 不调，标签文本变了但窗口不重绘
- PyQt6 信号槽（可选）：`button.clicked.connect(handler)` 把「信号」连到「槽」，任何 `QObject` 都可发信号；对标 `EventEmitter` / DOM 事件；为什么这样设计——Qt 把「事件源」和「处理者」彻底解耦，一个信号可连多个槽、跨线程自动排队；心智差异：PyQt6 的信号是强类型的（`pyqtSignal(str)`），连接时参数类型必须匹配，比 JS 事件携带 `event` 对象更严格
- 与 Electron 的选型：Electron 用 Chromium 渲染、UI 用前端栈，但调 Python 要跨进程；PyQt6 / Tkinter 直接 `import` Python 生态，但 UI 开发效率与美观度不如 Web；为什么这样设计——两者解决的是不同问题，不存在「谁替代谁」；心智差异：Python 桌面没有「热更新 + DevTools」这一套，调试靠 `print` 与 VS Code 断点，前端工程师要有心理落差预期

#### 三、工程落地参考

```python
# druglabel: Tkinter 最小窗口——按钮触发后标签显示阿莫西林胶囊的用法用量，用 after 自动化验证
import tkinter as tk

LABELS: dict[str, str] = {
    "阿莫西林胶囊": "阿莫西林胶囊：一次 0.5g，每 6-8 小时一次",
    "布洛芬缓释胶囊": "布洛芬缓释胶囊：一次 0.3g，一日 2 次",
}

def lookup_drug(name: str) -> str:
    # 👈 真实项目里这里是 druglabel 包的检索函数，这里用字典占位
    return LABELS.get(name, f"未找到 {name}")

def build_window() -> tuple[tk.Tk, tk.Label, tk.Button]:
    root: tk.Tk = tk.Tk()
    root.title("药品说明书助手")  # 👈 窗口标题
    root.geometry("360x120")
    label: tk.Label = tk.Label(root, text="请选择药品")
    label.pack(pady=12)
    button: tk.Button = tk.Button(
        root, text="查询阿莫西林胶囊",
        command=lambda: label.config(text=lookup_drug("阿莫西林胶囊")),  # 👈 点击回调，等价于 addEventListener("click")
    )
    button.pack()
    return root, label, button

def auto_verify(root: tk.Tk, label: tk.Label, button: tk.Button) -> None:
    # 👈 不靠人手点：500ms 后自动触发按钮，刷新事件循环让标签重绘，打印结果后关窗
    def run() -> None:
        button.invoke()
        root.update()
        print(label.cget("text"))
        root.destroy()
    root.after(500, run)

if __name__ == "__main__":
    app, status_label, query_button = build_window()
    auto_verify(app, status_label, query_button)
    app.mainloop()  # 👈 显式事件循环：阻塞主线程直到 destroy()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase06-engineering/04-pyqt-tkinter/`，在 `labs/python/` 下执行 `uv run python phase06-engineering/04-pyqt-tkinter/main.py`。实验要看见的三件事：① Tkinter 最小窗口启动，标题栏显示「药品说明书助手」；② 按钮被 `after()` 自动触发后，标签文本变为「阿莫西林胶囊：一次 0.5g，每 6-8 小时一次」并 `print` 到控制台，窗口自动关闭，全程不阻塞；③（可选）PyQt6 示例中 `clicked` 信号触发槽函数、`QLabel` 文本变化。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- Python 官方文档 `tkinter` 模块：docs.python.org/zh-cn/3.12/library/tkinter.html ｜ Tcl/Tk 官方文档：www.tcl.tk ｜ PyQt6 官方文档：doc.qt.io/qtforpython-6/ ｜ Qt 官方文档「Signals and Slots」：doc.qt.io/qt-6/signalsandslots.html

**面试核心问**：
- Tkinter 与 PyQt6 各自的定位是什么？为什么 Python 标准库自带的是 Tkinter 而不是 Qt？
- 为什么这样设计：Qt 要用「信号槽」而不是像 DOM 那样直接 `addEventListener`？信号槽解决了哪些直接回调解决不了的问题？（提示：一对多、跨线程、解耦）
- Tkinter 的 `mainloop()` 与浏览器的事件循环有什么区别？为什么在 Tkinter 回调里做一个 3 秒的同步请求会冻住窗口？
- 什么场景不该用 / 容易踩的坑：什么需求不应该用 Python 桌面做？从 Electron 迁到 PyQt6 的团队最常见的三个不适应是什么？（提示：没有 CSS、没有 DevTools、没有热更新）
- `root.after()` 与 `root.update()` 各做什么？为什么自动化测试 Tkinter 必须用它们？
}}

## 已有笔记

- @labs/python/phase06-engineering/04-pyqt-tkinter/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-06-engineering-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/06 工程化、测试与桌面/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段06「工程化、测试与桌面」的第04篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
