# Python 学习提示词 · 阶段03「并发与系统编程」· 第05篇：系统与进程编程：sys、subprocess、pickle、StringIO、operator、math/random/statistics；CLI 参数解析

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段03 第05篇 ｜ 阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md` ｜ 实验 `labs/python/phase03-concurrency/05-subprocess-cli/` ｜ 文章 `docs/articles/14 python/03 并发与系统编程/`

## 〇、开工前置

- **本阶段第一篇（03-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段03「并发与系统编程」第05篇《系统与进程编程：sys、subprocess、pickle、StringIO、operator、math/random/statistics；CLI 参数解析》
- 副标题：`child_process` 的直觉在 Python 里基本够用，但 `shell=True` 的命令注入和 `pickle` 的反序列化陷阱，是两处必须在脑子里装警报的地方
- 核心知识点：`sys.argv/exit/stdout`、`subprocess.run/Popen`（**`shell=True` 的命令注入风险，参数用列表传递**）、`pickle` 序列化安全边界、`io.StringIO/BytesIO`、`operator` 函数式工具、`math`/`random`/`statistics`；`argparse`（标准库）与 `typer`/`click`（工程 CLI）
- JS/TS 对照：`subprocess` ≈ Node `child_process`；pickle 反序列化有安全风险
- 对应菜鸟教程条目：Python3 内置函数 / operator / math / random / statistics；Python sys 模块 / subprocess 模块 / Pickle 模块 / StringIO 模块
- 与前后篇的分工：本篇讲 `sys`、`subprocess`（启动外部程序，不是 Python 函数）、`pickle` 安全边界、`io.StringIO/BytesIO`、`operator`、`math`/`random`/`statistics`、`argparse` 与 `typer`/`click` 入门；在 Python 进程之间并行留在 03-02，`asyncio.create_subprocess_exec` 这类异步子进程只点一句、不展开

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase03-concurrency/05-subprocess-cli/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase03-concurrency/05-subprocess-cli/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库为主，无 key、无网络；`typer` 为可选对比项，`uv add typer` 后演示一行即可，没有也不影响主线。**`subprocess` 在 Windows 下 `shell=True` 的注入演示只在本地做**：用 `cmd /c echo` 拼接字符串展示 `& echo 注入` 这类参数如何被 shell 解释，不删除、不写入任何文件；**`pickle` 不反序列化不可信数据**，实验里只 `loads` 自己刚 `dumps` 出来的字节，并讲清为什么来自网络或文件的 pickle 不能碰。`argparse` 实验用 `--limit 3` 解析并打印。

### 本篇实验要看见的三件事
① `subprocess.run(["cmd", "/c", "echo", "阿莫西林胶囊"])` 列表参数原样输出，而 `shell=True` 下把用户输入 `阿莫西林胶囊 & echo 注入成功` 拼进命令会多出一行「注入成功」，证明列表传参才是安全写法；② `pickle.dumps` 一个 `Prescription` 对象再 `pickle.loads`，往返后字段完全相等，而 `loads` 一段被篡改的字节会抛 `UnpicklingError` 或执行任意代码（只演示报错，不做危险操作）；③ `argparse` 解析 `--limit 3 --form 胶囊` 得到 `limit=3`（int）、`form="胶囊"`，`--help` 自动生成用法说明
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段03「并发与系统编程」的第05篇文章，具体如下：
{{
## 知识点范围

### 第 05 篇：系统与进程编程：sys、subprocess、pickle、StringIO、operator、math/random/statistics；CLI 参数解析

**副标题**：`child_process` 的直觉在 Python 里基本够用，但 `shell=True` 的命令注入和 `pickle` 的反序列化陷阱，是两处必须在脑子里装警报的地方

> 本篇讲 `sys`、`subprocess`（启动外部程序，不是 Python 函数）、`pickle` 安全边界、`io.StringIO/BytesIO`、`operator`、`math`/`random`/`statistics`、`argparse` 与 `typer`/`click` 入门；在 Python 进程之间并行留在 03-02，异步子进程只点一句不展开

#### 一、使用与实践

- `druglabel` CLI 用 `argparse` 接收 `--limit 3 --form 胶囊`，让药房运营不写代码就能批量清洗说明书；`sys.exit(1)` 在参数错误时给脚本一个非零退出码，CI 才能感知失败
- 说明书 PDF 需要调外部工具转文本（如 `pdftotext`），`subprocess.run([...])` 用列表传参、`capture_output=True` 拿 stdout，绝不用 `shell=True` 拼接文件名
- 跨进程缓存的 `Instruction` 对象用 `pickle` 存本地磁盘可以，但绝不 `loads` 从接口或用户上传拿到的字节——那是任意代码执行

#### 二、设计与原理

- `sys.argv` / `exit` / `stdout`：机制 → `argv` 是命令行参数列表（第 0 项是脚本名），`sys.exit(code)` 抛 `SystemExit` 结束进程，`sys.stdout` 可重定向；为什么这样设计 → 脚本与 shell 之间的契约全靠退出码和标准流；与 JS/TS 的心智差异 → 对应 `process.argv` / `process.exit` / `process.stdout`，但 Python 没有 `process.exitCode` 这种「先设后退出」的写法
- `subprocess.run` / `Popen`：机制 → `run([...])` 同步等待子进程并返回 `CompletedProcess`（`returncode` / `stdout` / `stderr`），`Popen` 更底层可逐步读写；为什么这样设计 → 参数用列表传递时由 Python 直接组装命令行、不经过 shell 解释，天然避免注入；与 JS/TS 的心智差异 → 等价于 `child_process.execFileSync` 与 `spawn`，但 Python 的 `shell=True` 相当于 `exec`，会把字符串交给 cmd 解释
- `shell=True` 的命令注入风险：机制 → 拼接的字符串经 shell 解释后，`&` / `|` / `;` 会被当作命令分隔符；为什么这样设计 → shell 本来就是为「解释一行文本」设计的，把用户输入放进去等于让用户写命令；与 JS/TS 的心智差异 → Node 的 `exec` 有同样问题，但 Python 文档把安全写法放在最前面，面试也最爱问
- `pickle` 序列化安全边界：机制 → `dumps` 把任意对象转字节，`loads` 还原时会执行对象内部的 `__reduce__`，因此可以运行任意代码；为什么这样设计 → pickle 为「可信来源的对象持久化」设计，不考虑跨信任边界；与 JS/TS 的心智差异 → `JSON.parse` 永远不会执行代码，JS 开发者容易把 `JSON.stringify` 的安全感错套到 pickle 上
- `io.StringIO` / `BytesIO`：机制 → 在内存里模拟文件对象，有 `read` / `write` / `getvalue`；为什么这样设计 → 让只接受文件对象的 API（`csv.writer`、`json.dump`）能直接输出到内存；与 JS/TS 的心智差异 → Node 用 `Readable` / `Writable` 流，Python 这里是「像文件一样的字符串缓冲」，轻量得多
- `operator` / `math` / `random` / `statistics`：机制 → `operator.itemgetter` / `attrgetter` 取值，`math` 是数学函数，`random` 伪随机，`statistics` 均值 / 中位数 / 标准差；为什么这样设计 → 把「对属性取值再比较」这种高频操作封装成可传给 `sorted(key=...)` 的函数；与 JS/TS 的心智差异 → JS 用箭头函数 `(d) => d.name` 就够了，Python 的 `itemgetter` 在排序热路径上更快且可 pickle
- `argparse` 与 `typer` / `click`：机制 → `argparse` 标准库，`add_argument("--limit", type=int, default=5)` 自动生成 `--help`；`typer` / `click` 用装饰器 + 类型注解声明参数；为什么这样设计 → CLI 参数必须有类型转换、默认值、校验与帮助文本，手写 `sys.argv` 容易漏；与 JS/TS 的心智差异 → 对应 `commander` / `yargs`，但 `typer` 能直接从函数签名生成 CLI，比 JS 更贴近类型系统

#### 三、工程落地参考

```python
# druglabel: argparse 接参数，subprocess 调外部工具，pickle 缓存结果
import argparse
import pickle
import subprocess
import sys
from dataclasses import dataclass
from operator import itemgetter

@dataclass(frozen=True)
class Instruction:
    drug_id: str
    content: str

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="druglabel")  # 👈 --help 由 argparse 自动生成
    parser.add_argument("--limit", type=int, default=3)  # 👈 type=int 把字符串转成整数
    parser.add_argument("--form", default="胶囊")
    return parser.parse_args()

def to_text(pdf_path: str) -> str:
    result = subprocess.run(["pdftotext", pdf_path, "-"], capture_output=True, text=True)  # 👈 列表传参，不经 shell
    if result.returncode != 0:
        sys.exit(1)  # 👈 非零退出码，CI 才能感知失败
    return result.stdout

def cache_key(ins: Instruction) -> str:
    return itemgetter("drug_id")(ins.__dict__)  # 👈 itemgetter 比 lambda 更快且可 pickle

def main() -> None:
    args = parse_args()
    items = sorted([Instruction("D002", "布洛芬"), Instruction("D001", "阿莫西林"), Instruction("D003", "氯雷他定")], key=itemgetter(0))[: args.limit]
    blob: bytes = pickle.dumps(items)  # 👈 只持久化自己生成的对象，不 loads 外部数据
    print(f"缓存 {len(pickle.loads(blob))} 条 {args.form} 说明书")

if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase03-concurrency/05-subprocess-cli/`，在 `labs/python/` 下执行 `uv run python phase03-concurrency/05-subprocess-cli/main.py`。实验要看见的三件事：① `subprocess.run(["cmd", "/c", "echo", "阿莫西林胶囊"])` 列表参数原样输出，而 `shell=True` 下把用户输入 `阿莫西林胶囊 & echo 注入成功` 拼进命令会多出一行「注入成功」，证明列表传参才是安全写法；② `pickle.dumps` 一个 `Prescription` 对象再 `pickle.loads`，往返后字段完全相等，而 `loads` 一段被篡改的字节会抛 `UnpicklingError` 或执行任意代码（只演示报错，不做危险操作）；③ `argparse` 解析 `--limit 3 --form 胶囊` 得到 `limit=3`（int）、`form="胶囊"`，`--help` 自动生成用法说明。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 内置函数 / operator / math / random / statistics；Python sys 模块 / subprocess 模块 / Pickle 模块 / StringIO 模块
- Python 官方文档《subprocess — 子进程管理》《pickle — Python 对象序列化》《argparse — 命令行选项、参数和子命令解析器》《operator — 标准运算符替代函数》《io — 处理流的核心工具》；Typer 官方文档

**面试核心问**：
- `subprocess.run(["ls", "-l"])` 和 `subprocess.run("ls -l", shell=True)` 底层有什么区别？为什么生产代码推荐列表传参？
- `pickle.loads` 一段来自网络的数据为什么危险？它和 `JSON.parse` 的本质区别是什么，机制上是怎么导致任意代码执行的？
- `subprocess.run` 和 `os.system` 有什么区别？为什么说 `os.system` 在工程里几乎不该用？
- `argparse` 的 `type=int` 在什么时候生效？`--help` 是怎么自动生成的？
- 什么场景不该用 `pickle`？（跨信任边界传输数据、需要跨语言读取、需要人工可读、协议长期演进——这些场景一律用 JSON 或 protobuf；同理 `shell=True` 只在需要 shell 特性如管道、通配符且输入完全可控时才用）
}}

## 已有笔记

- @labs/python/phase03-concurrency/05-subprocess-cli/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-03-concurrency-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/03 并发与系统编程/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段03「并发与系统编程」的第05篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
