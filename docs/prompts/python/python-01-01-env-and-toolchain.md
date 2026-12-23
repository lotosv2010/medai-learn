# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第01篇：Python 简介、环境搭建与开发工具：解释器、PyCharm / VSCode、uv / venv / pip

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/01-env-and-toolchain/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第01篇《Python 简介、环境搭建与开发工具：解释器、PyCharm / VSCode、uv / venv / pip》
- 副标题：装环境只该花十分钟——uv 把 nvm、pnpm、corepack 三个工具的活合成了一条命令
- 核心知识点：Python 历史与版本（3.12+）、解释器（CPython）、IDLE/PyCharm/VSCode 配置、虚拟环境（uv 主线，venv/pip 兼容了解）；**最小工具链落地：`uv init` + `ruff` + `mypy` 基础配置**
- JS/TS 对照：类比 Node 版本管理（nvm）+ 包管理（pnpm）；`uv` 同时替代 pip + virtualenv + pyenv
- 对应菜鸟教程条目：Python3 简介 / 环境搭建 / Pycharm / VScode / 解释器；Python 虚拟环境的创建；Python3 pip
- 与前后篇的分工：本篇只讲「解释器、虚拟环境、uv 与最小工具链（ruff + mypy）怎么落地」；`ruff` / `mypy` 的进阶配置与 `pyproject.toml` 打包、CI 留给阶段 06 第 01 篇；VSCode / PyCharm 只点到「选哪个解释器」为止，不做编辑器教程

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/01-env-and-toolchain/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/01-env-and-toolchain/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
本机已有 Python 3.12.10 + uv 0.10.10，无需 key、无需网络之外的任何凭证。在 `labs/python/` 下执行 `uv init --python 3.12`（`.python-version` 固定 3.12，否则 uv 会默认选机器上最新的 3.13），再 `uv add --dev ruff mypy`；`.venv/` 由 uv 自动创建并随 `uv run` 自动激活，不手动 source。若公司网络挡住 PyPI，降级为 `UV_INDEX_URL` 指向内网镜像，或先用 `uv self update` 确认 uv 本身可用再重试。

### 本篇实验要看见的三件事
① `uv run python --version` 输出 `Python 3.12.10`，且 `sys.prefix != sys.base_prefix` 为 True，证明代码跑在项目自己的 `.venv` 里而不是全局解释器；② `uv run ruff check .` 与 `uv run mypy --strict .` 都能给出明确结果——正常时是 `All checks passed!` / `Success: no issues found`，故意写一个未定义变量后两者分别报 `F821 Undefined name` 与 `error: Name ... is not defined`；③ `pyproject.toml` 里出现 `[dependency-groups] dev = ["mypy>=...", "ruff>=..."]`，`uv.lock` 被生成且 `.python-version` 内容是 `3.12`
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：Python 简介、环境搭建与开发工具：解释器、PyCharm / VSCode、uv / venv / pip

**副标题**：装环境只该花十分钟——uv 把 nvm、pnpm、corepack 三个工具的活合成了一条命令

> 本篇讲解释器、虚拟环境与「uv + ruff + mypy」最小工具链的落地；`pyproject.toml` 打包、CI 与进阶 lint 配置留给阶段 06 第 01 篇，编辑器只讲到「选哪个解释器」

#### 一、使用与实践

- 「药品说明书助手」从第一天起就是一个 `pyproject.toml` 固定 Python 3.12 的项目——没有 `.python-version`，uv 会默认选机器上最新的 3.13，同事之间「我这能跑你那不能」的根源就在这里
- ruff + mypy 在写第一行业务代码前就配好，`druglabel clean` 每加一个函数都自动过「lint + 类型」两道关；等到阶段四接 FastAPI 才补类型检查，等于把几百行代码的债一次性还
- 阶段 05 要装 pandas / torch 这类带二进制的依赖，`uv add` 的解析速度与 `uv.lock` 的可复现性是 pip 比不了的；不用锁文件，同一份代码在不同机器上可能装到不同版本

#### 二、设计与原理

- 解释器 CPython：`.py` 文件不是直接执行的，而是由 CPython 解释执行（还有 PyPy 等其他实现）；设计上让源码跨平台，代价是比编译型语言慢——与 Node 的 V8 把 JS 编译成机器码不同，Python 以「可读性 + 生态」换「执行速度」
- 版本 3.12+：`match/case`（3.10）、`tomllib`（3.11）、f-string 嵌套引号（3.12）都是新版本特性；本系列固定 3.12 而不是追最新，是为了「教程能复现」——与 Node 生态「LTS 优先」是同一种工程判断
- 虚拟环境：每个项目一个独立 `.venv/`，依赖互不污染；设计动机是 Python 全局 `site-packages` 是共享的，不隔离就会撞版本——JS 把依赖装在项目内 `node_modules/` 天然隔离，Python 需要显式做这一步
- uv：一个二进制同时替代 pyenv（装 Python）、venv（建环境）、pip（装包）、pip-tools（锁版本）；设计上是「Rust 写的极速全家桶」，`uv run` 自动找 `.venv` 并激活——对标 `nvm + pnpm + corepack`，只是 Python 把它们合成了一个命令
- `pyproject.toml` + `uv.lock`：前者是「声明」（我要什么、什么约束），后者是「快照」（精确到每个传递依赖的版本与哈希）；与 `package.json` + `pnpm-lock.yaml` 一一对应，`uv add` 同时改两者，不要手改 lock
- ruff：用 Rust 重写的 linter + formatter，替代 flake8 / isort / black 三件套；默认规则集已经覆盖「未使用导入、未定义名称、导入排序」——对标 ESLint + Prettier，但一个工具两种模式（`check` / `format`）
- mypy：Python 类型注解在运行时是「元数据」，解释器不做检查，必须靠 mypy 静态检查；`--strict` 是最严模式，禁止无注解函数——与 TS「tsc 在编译期报错」心智相同，但 Python 要自己把这一步加进流程

#### 三、工程落地参考

```python
# druglabel: 工具链自检——确认解释器、虚拟环境与 pyproject 配置都就位
import sys
import tomllib
from pathlib import Path


def dev_dependencies(pyproject: Path) -> list[str]:
    with pyproject.open("rb") as f:  # 👈 tomllib 只读二进制模式
        groups: object = tomllib.load(f).get("dependency-groups", {})
    dev: object = groups.get("dev", []) if isinstance(groups, dict) else []
    if not isinstance(dev, list):
        return []
    return [str(pkg) for pkg in dev]


def main() -> None:
    pyproject = Path(__file__).parent.parent / "pyproject.toml"  # 👈 从实验子目录回到 labs/python/
    dev = dev_dependencies(pyproject)
    print(f"解释器={sys.version.split()[0]}")
    print(f"在虚拟环境里={sys.prefix != sys.base_prefix}")  # 👈 True 才证明跑在 .venv 里
    print(f"dev 依赖={dev}")


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/01-env-and-toolchain/`，在 `labs/python/` 下执行 `uv run python phase01-basics/01-env-and-toolchain/main.py`。实验要看见的三件事：① `uv run python --version` 输出 `Python 3.12.10`，且 `sys.prefix != sys.base_prefix` 为 True，证明代码跑在项目自己的 `.venv` 里而不是全局解释器；② `uv run ruff check .` 与 `uv run mypy --strict .` 都能给出明确结果——正常时是 `All checks passed!` / `Success: no issues found`，故意写一个未定义变量后两者分别报 `F821 Undefined name` 与 `error: Name ... is not defined`；③ `pyproject.toml` 里出现 `[dependency-groups] dev = ["mypy>=...", "ruff>=..."]`，`uv.lock` 被生成且 `.python-version` 内容是 `3.12`。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 简介 / 环境搭建 / Pycharm / VScode / 解释器；Python 虚拟环境的创建；Python3 pip
- uv 官方文档（Astral）：docs.astral.sh/uv/ ；ruff 官方文档：docs.astral.sh/ruff/ ；mypy 官方文档：mypy.readthedocs.io

**面试核心问**：
- uv 替代了 pip + virtualenv + pyenv 三件事，它为什么能比 pip 快这么多？（提示：Rust 实现、全局缓存、并行解析依赖图）
- 为什么 Python 需要虚拟环境，而 Node.js 把依赖装进 `node_modules` 就够了？两种设计各自的代价是什么？
- `.python-version`、`requires-python`、`uv.lock` 三个地方都能约束 Python 版本 / 依赖版本，它们的优先级与职责分别是什么？
- Python 的类型注解在运行时会被解释器检查吗？mypy 和 tsc 的「什么时候报错」有什么本质区别？
- 什么场景下不建议直接 `uv add` 最新版依赖？（提示：团队 CI 与本地版本不一致、带二进制Wheel 的包、需要与系统 Python 共存的脚本）
}}

## 已有笔记

- @labs/python/phase01-basics/01-env-and-toolchain/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
