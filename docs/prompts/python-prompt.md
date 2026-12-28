# prompt

```text
/publish 下面我们规划 Python 学习路线 阶段的第 1 篇文章，具体如下：
{{
第 01 篇：环境与工具链：uv、ruff、mypy 与第一个 notebook

**副标题**：npm 生态有 pnpm，Python 有 uv——但「最小工具链」和「能跑的 notebook」要第一天就位

**学习目标**：能独立完成 `uv init` → `uv add` → ruff / mypy 基线 → `uv run jupyter lab` → 跑通第一个 notebook 的完整链路；能说清 uv 与 venv / pip / poetry 的分工；能解释 `pyproject.toml` 与 `package.json` 的对应关系

**前置准备**：Python 3.13（uv 自动下载）、uv 0.10.10（本机已装）；预计 1.5 小时；费用 ¥0；notebook：`labs/python/notebooks/01-toolchain.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

> 本篇承担「后面 32 篇的地基」：工具链、JupyterLab、notebook 结构。不讲 ruff 的全部规则、不讲 mypy 严格模式（第 12 篇）、不讲 CI 与打包（第 31 篇）。

#### 一、从一个你已经会的问题开始

- 场景：接到「药品说明书助手」这个新项目，第一件事是建目录、装依赖、配 lint——在 Node 里你会 `pnpm init` + `pnpm add` + eslint + vitest，五分钟搞定。Python 里同样的事，命令一个都不一样
- 你熟悉的代码：`package.json` 的 `scripts` / `devDependencies`，以及 `pnpm install` 后的 `node_modules`

#### 二、逐个知识点跑通（3 个）

**2.1 先跑起来：`uv init` → `uv add` → `uv run jupyter lab`，跑通第一行**

- 代码：

```bash
# 终端：在项目根目录（对应 labs/python/）
uv init
uv add httpx
uv add --dev ruff mypy ipykernel jupyterlab
uv run jupyter lab
```

- 输出：`labs/python/notebooks/01-toolchain.ipynb` 第一个 cell 运行 `print("Hello, Python!")` 打印 `Hello, Python!`（已实跑）；终端依次打印 `Resolved ...` / `Installed ...`，浏览器打开 JupyterLab
- 一句话：`uv init` ↔ `pnpm init`、`uv add` ↔ `pnpm add`、`uv add --dev` ↔ `pnpm add -D`、`uv run` ↔ `pnpm exec`，区别在于 `uv run` 会先同步环境再执行
- 🧪 试一试：在 `labs/python/` 下运行 `uv run python -c "import sys; print(sys.version)"`，再把 `uv run` 去掉跑一次，对比两次用的是不是同一个 Python

**2.2 ruff / mypy 基线：一条命令查 lint、一条查类型**

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run ruff check scripts notebooks
uv run mypy
```

- 输出：待 notebook 实际运行回填（预期：`All checks passed!`；mypy 输出 `Success: no issues found in N source files`）
- 一句话：ruff 一个工具替代 flake8 + isort + black 的 lint 部分；mypy 是类型检查器，Python 的类型注解不在运行时强制（为什么这是红利见第 09 篇）
- 🧪 试一试：在 `scripts/` 里写一行 100 个字符的代码，看 ruff 是否报 `E501`

**2.3 `pyproject.toml` 四段基线与 `.venv/`：`uv run` 用的是哪个环境**

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run python -c "import httpx; print(httpx.__file__)"
```

- 输出：待 notebook 实际运行回填（预期路径落在 `labs\python\.venv\Lib\site-packages\httpx\__init__.py`，不是全局 Python 的 site-packages）
- 一句话：`pyproject.toml` 同时承担 `package.json`（`[project]`）+ devDependencies（`[dependency-groups]`）+ eslint 配置（`[tool.ruff]`）+ tsconfig（`[tool.mypy]`）的角色；`uv.lock` ≈ `pnpm-lock.yaml`；uv 的环境在 `.venv/`，`uv run` 自动用它，不需要 `activate`
- 🧪 试一试：在 `labs/python/` 下运行 `python -c "import httpx; print(httpx.__file__)"`（不带 `uv run`），看是否报 `ModuleNotFoundError`

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 锁文件要提交（`uv.lock` ≈ `pnpm-lock.yaml`） | `pyproject.toml` 同时承担 `package.json` + eslint 配置 + tsconfig 的角色 | 学习项目可以不要 `src/` 和 `[build-system]`：只在 notebook 里写代码、不打包、不被别的项目 import 时，`pyproject.toml` 只承担配置入口的角色 |
| dev 依赖分组（`--dev`） | uv 不需要 `activate`——`uv run` 自动用项目环境 | `uv run` ≈ `pnpm exec` / `npx`，但是「先同步环境再运行」 |

#### 四、踩一次坑

- 坑 1：在项目根目录直接 `python -m pytest` 或 `pip install`，用的是全局 Python 而不是项目环境。真实输出：`ModuleNotFoundError: No module named 'httpx'`（明明 `uv add` 过）。修正：一律 `uv run`。原因：uv 的环境在 `.venv/`，不激活就不生效
- 坑 2：在 notebook 里 `!pip install xxx`，包装到了全局 Python 而不是项目 `.venv`。修正：回到终端 `uv add xxx`，notebook 里只用 `!uv add xxx`（会先同步环境）。原因：`!` 开头的命令继承 kernel 的环境变量，而 `pip` 不认 uv 的锁文件

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 uv 把「虚拟环境 + 依赖 + 锁文件 + 运行」合成一个命令：Python 历史上 venv / pip / pip-tools / poetry / pipx 分散在五个工具里，uv 用 Rust 把它们合成一个，所以不需要 `activate`
- 为什么 ruff + mypy：ruff 一个工具替代 flake8 + isort + black 的 lint 部分；mypy 是类型检查器，Python 的类型注解不在运行时强制（第 09 篇讲为什么这是红利）
- 边界：ruff 规则细节与 `--fix`、pre-commit 留第 31 篇
- 落地：`labs/python/` 的 `pyproject.toml`（`[project]` / `[dependency-groups]` / `[tool.ruff]` / `[tool.mypy]` 四段基线），无 `[build-system]`——学习项目不需要打包

```python
# labs/python/notebooks/01-toolchain.ipynb 的「对照跑一遍」cell：用 tomllib 读本项目 pyproject.toml
import tomllib
from pathlib import Path

project = tomllib.loads(Path("pyproject.toml").read_text(encoding="utf-8"))
print(project["project"]["name"], project["dependency-groups"]["dev"])
```

- 改一改落地代码：把 `[tool.ruff] line-length` 改成 100，写一行 90 字符的代码，看 ruff 是否还报 `E501`（提示：改完要重新运行 cell，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

- 小结：用 `uv init` 建项目，`uv add` 管依赖，`uv run` 替代 `activate`；`pyproject.toml` 是 Python 项目的唯一配置入口；ruff 管 lint + format，mypy 管类型，两者从第一天就位
- 面试核心问：
  - uv 和 venv / pip / poetry 的区别是什么？为什么 uv 不需要激活虚拟环境？
  - `pyproject.toml` 和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？
  - 学习项目为什么可以不要 `src/` 和 `[build-system]`？什么时候必须加回来（被打包、被别的项目 import）？
- 参考：Python 官方文档 3.13（中文）「虚拟环境和包」；uv 官方文档「Projects」与「Using Jupyter within a project」；ruff 官方文档「Tutorial」

**产出物**：`labs/python/`（可运行的 uv 项目 + ruff / mypy 基线 + 第一本 notebook）

}}

## 已有笔记

- @labs\python\notebooks\01-toolchain.ipynb

## plans 地址

- @docs/plans/12 python-learning-series-outline.md

## 规则

- 补全内容（保留原有内容，只增不删），保留图片；一些知识点的说明图片可以从网络上获取，尽量使用图片加以说明，这样更容易学习和理解
- 以 notebook 的实际输出为唯一事实来源：文章里的数字、报错、对比表必须来自 notebook 运行结果，不编造
- 将整理后的内容生成公众号文章，输出到 @docs/articles/{{对应目录}}/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️

- 本系列适用于 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 保留笔记完整代码和图片，一些笔记中没有的配图从网络上搜索
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点都要由浅入深的彻底讲透，讲明白；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：> 🔖 这是「Python 学习路线」的第{{N}}篇。上一篇：《…》；下一篇预告：《…》（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 → 可安装包 → 生产服务」的完整工具链。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**（按阶段一大纲 `docs/plans/12 python-learning-series-outline.md` 的篇号）：1.1 基础语法与运行时（第 01~15 篇）用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass），并用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；1.2 并发与系统编程（第 16~21 篇）用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；1.3 Web 后端与数据库（第 22~27 篇）用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；1.4 数据处理（第 28~30 篇）爬取公开说明书、Pandas 分析并出图；1.5 工程化与测试（第 31~33 篇）把 `druglabel` 打成可安装包并配 pytest / logging / CI。后续阶段再接入 RAG 问答、PyTorch 小模型、Ollama 本地推理，收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（全系列共用一个 uv 项目，一篇一本 notebook 放 `notebooks/`，需要独立进程的实验放 `scripts/`），不建 `src/` 包、不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
```
