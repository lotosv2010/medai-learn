# Python 学习提示词 · 阶段06「工程化、测试与桌面」· 第01篇：工程化：uv、pyproject、src layout、ruff、mypy、pre-commit、CI、打包发布

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段06 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md` ｜ 实验 `labs/python/phase06-engineering/01-engineering-uv-pyproject-ci/` ｜ 文章 `docs/articles/14 python/06 工程化、测试与桌面/`

## 〇、开工前置

- **本阶段第一篇（06-01）开工时**：先把本阶段全部 4 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段06「工程化、测试与桌面」第01篇《工程化：uv、pyproject、src layout、ruff、mypy、pre-commit、CI、打包发布》
- 副标题：前端有 pnpm + package.json，Python 就有 uv + pyproject.toml——把 `druglabel` 从「一个文件夹」变成「一个能 `pip install` 的包」
- 核心知识点：`pyproject.toml`、依赖分组（dev/test）、`src/` 布局、ruff（lint+format）、mypy 配置、pre-commit、GitHub Actions；**打包发布：`uv build` / `hatchling` / `twine`，可安装包与发布流程**（阶段一只引入最小配置，本篇讲工程化深化与 CI）
- JS/TS 对照：uv ≈ pnpm；pyproject ≈ package.json；ruff ≈ ESLint+Prettier；mypy ≈ tsc
- 对应菜鸟教程条目：Python 虚拟环境的创建；Python3 pip
- 与前后篇的分工：本篇只讲「工程化骨架」——`pyproject.toml` 怎么写、`src/` 为什么、ruff / mypy / pre-commit 怎么配、`uv build` 怎么出 wheel、GitHub Actions 怎么把这些步骤串起来；阶段 01 第 01 篇只做了最小初始化，本篇负责深化与 CI。pytest 的 fixture / mock 留给 06-02；logging 与性能剖析留给 06-03；Docker 部署留给 07-02（本机无 Docker，只写不跑）

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase06-engineering/01-engineering-uv-pyproject-ci/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase06-engineering/01-engineering-uv-pyproject-ci/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
全部纯本地：`uv build` 在本地把 `druglabel` 构建成 `dist/*.whl` + `dist/*.tar.gz`，**不真正发布到 PyPI**——`twine` 只用来跑 `twine check dist/*` 做元数据校验（不需要 PyPI 账号与 token）；GitHub Actions 只写 `.github/workflows/ci.yml` 这个 YAML 文件，**不在本机跑**，本地验证靠手动执行同一条 `ruff check` + `mypy` 命令；pre-commit 可装可不装（`uv add --dev pre-commit` + `pre-commit install`），装不上不影响主线。uv、ruff、mypy 在阶段 01 已装好，本篇无新 key、无网络依赖。

### 本篇实验要看见的三件事
① `uv build` 跑完后 `dist/` 下出现 `druglabel-0.1.0-py3-none-any.whl` 与 `.tar.gz` 两个文件，`twine check dist/*` 输出 `PASSED`；② 手动执行 CI YAML 里的同一条命令 `ruff check src/ && mypy src/`，两者输出都是 0 错误，并在 README 里贴出 YAML 中对应的 `run:` 步骤，证明「本地通过 = CI 通过」；③ 把 `druglabel` 以 `uv pip install -e .` 可编辑安装后，在 `labs/python/` 外另开目录执行 `uv run druglabel --help`（或 `python -c "import druglabel"`）能正常输出，证明 `src/` 布局下包确实「可安装」而不是靠相对路径碰巧能 import。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段06「工程化、测试与桌面」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：工程化：uv、pyproject、src layout、ruff、mypy、pre-commit、CI、打包发布

**副标题**：前端有 pnpm + package.json，Python 就有 uv + pyproject.toml——把 `druglabel` 从「一个文件夹」变成「一个能 `pip install` 的包」

> 本篇只讲「工程化骨架」：`pyproject.toml` 怎么写、`src/` 布局为什么、ruff / mypy / pre-commit 怎么配、`uv build` 怎么出 wheel、GitHub Actions 怎么把这些步骤串起来；pytest 留给 06-02，logging 与性能剖析留给 06-03，Docker 部署留给 07-02（本机无 Docker，只写不跑）

#### 一、使用与实践

- 阶段 01-05 的 `druglabel` 一直是「一个文件夹 + 相对路径 import」，换台机器、换个目录就 import 失败；打成 `src/` 布局的可安装包后，CLI 入口 `druglabel clean` 在任何目录都能用，这才算「交付」
- 没有 CI 时，ruff / mypy 全靠手动跑，迟早有人忘了跑就把 `any` 和未使用 import 推上去；把 `ruff check` + `mypy` 写进 GitHub Actions，每个 PR 自动拦下，与前端项目里 ESLint + tsc 进 CI 是同一件事
- `pyproject.toml` 的 `[project.scripts]` 就是 `package.json` 的 `"bin"`，声明 `druglabel = "druglabel.cli:main"` 后，`pip install` 完直接敲 `druglabel` 命令——药房同事不用知道 Python 怎么写

#### 二、设计与原理

- `pyproject.toml`：PEP 621 规定的项目元数据标准，`[project]` 表声明名称 / 版本 / 依赖 / Python 版本要求，对标 `package.json` 的 `name` / `version` / `dependencies` / `engines`；为什么这样设计——取代 `setup.py` + `setup.cfg` + `requirements.txt` 三件套，一个文件说清楚；心智差异：TOML 是纯配置不能写代码，不像 `package.json` 可以被 `require()` 读回来当配置用
- 依赖分组（dev / test）：`uv add --dev pytest` 写入 `[dependency-groups]`（PEP 735），生产安装不带测试依赖；对标 npm 的 `devDependencies`；为什么这样设计——生产镜像不该带 pytest；心智差异：Python 还有「可选 extras」`[project.optional-dependencies]`（如 `druglabel[rag]`），npm 没有直接等价物
- `src/` 布局：包代码放 `src/druglabel/` 而不是仓库根目录的 `druglabel/`；为什么这样设计——强制「先安装再 import」，防止「在仓库根目录碰巧能 import」掩盖打包错误；心智差异：这是 Python 独有、JS 没有的坑，Node 从 `node_modules` 解析，天然不会撞到仓库根目录的同名文件夹
- ruff（lint + format）：Rust 写的 linter + formatter，一条命令替代 flake8 + isort + black；对标 ESLint + Prettier；为什么这样设计——Python 老工具链是多个小工具拼的，ruff 一个二进制全包、快一到两个数量级；心智差异：规则用 `[tool.ruff.lint] select = ["E", "F", "I"]` 枚举，与 ESLint 的 `extends` 思路一致，但默认规则集更保守
- mypy 配置：`[tool.mypy] strict = true` 打开全部严格检查，对标 `tsconfig.json` 的 `strict: true`；为什么这样设计——Python 类型提示默认「不强制」，只有 mypy 这种静态检查器才让它有牙；心智差异：mypy 是独立工具而不是语言内置，运行时完全不检查类型，`typing.cast` 也不像 TS 的 `as` 那样有运行时语义
- pre-commit：git hook 框架，提交前自动跑 ruff format / ruff check / mypy；对标 husky + lint-staged；为什么这样设计——把「修格式」的负担前移到提交时，CI 只拦逻辑错误；心智差异：pre-commit 用 YAML 声明钩子且每个钩子跑在独立虚拟环境，比 husky 的 shell 脚本重，但跨平台更稳
- 打包发布：`uv build` 调用 `[build-system]` 指定的后端（默认 `hatchling`）生成 `dist/*.whl` + `*.tar.gz`，`twine check dist/*` 校验元数据，`twine upload` 才真正发到 PyPI；对标 `npm pack` + `npm publish`；为什么这样设计——构建前端与构建后端分离（PEP 517），换构建工具不用改配置；心智差异：纯 Python 的 wheel 是平台无关的 `py3-none-any`，含 C 扩展时才要按平台分别构建，npm 没有这层概念

#### 三、工程落地参考

```python
# druglabel: 验证「可安装包」是否真的装上了——从包元数据与 CLI 入口两处取证
import importlib.metadata
import subprocess
import sys

def installed_version(pkg: str) -> str:
    # 👈 从已安装的包元数据读版本，而不是 import 源码目录
    return importlib.metadata.version(pkg)

def cli_help(cli_name: str) -> str:
    # 👈 跨目录调用 [project.scripts] 声明的命令，证明入口点已注册
    out: subprocess.CompletedProcess[str] = subprocess.run(
        [cli_name, "--help"], capture_output=True, text=True, check=True
    )
    return out.stdout

if __name__ == "__main__":
    version: str = installed_version("druglabel")
    print(f"druglabel 已安装版本={version} Python={sys.version.split()[0]}")
    print(cli_help("druglabel"))
```

#### 四、实践演示与验证

实验目录 `labs/python/phase06-engineering/01-engineering-uv-pyproject-ci/`，在 `labs/python/` 下执行 `uv run python phase06-engineering/01-engineering-uv-pyproject-ci/main.py`。实验要看见的三件事：① `uv build` 跑完后 `dist/` 下出现 `druglabel-0.1.0-py3-none-any.whl` 与 `.tar.gz` 两个文件，`twine check dist/*` 输出 `PASSED`；② 手动执行 CI YAML 里的同一条命令 `ruff check src/ && mypy src/`，两者输出都是 0 错误，并在 README 里贴出 YAML 中对应的 `run:` 步骤，证明「本地通过 = CI 通过」；③ 把 `druglabel` 以 `uv pip install -e .` 可编辑安装后，在 `labs/python/` 外另开目录执行 `uv run druglabel --help`（或 `python -c "import druglabel"`）能正常输出，证明 `src/` 布局下包确实「可安装」而不是靠相对路径碰巧能 import。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python 虚拟环境的创建；Python3 pip
- uv 官方文档（Astral）：docs.astral.sh/uv/ ｜ pyproject.toml 规范 PEP 621：peps.python.org/pep-0621/ ｜ ruff 官方文档：docs.astral.sh/ruff/ ｜ mypy 官方文档：mypy-lang.org ｜ pre-commit 官方文档：pre-commit.com ｜ twine 官方文档：twine.readthedocs.io ｜ GitHub Actions 官方文档：docs.github.com/actions

**面试核心问**：
- virtualenv / conda / uv 三者有什么区别？为什么 uv 能在两年内成为 Python 项目管理的事实标准？（提示：Rust 实现、单一二进制、`uv.lock` 与 `package-lock.json` 的对应关系）
- 为什么 Python 社区推荐 `src/` 布局而不是把包放在仓库根目录？不用 `src/` 会掩盖什么问题？
- `pyproject.toml` 与 `requirements.txt` 有什么区别？为什么前者能取代后者？`uv.lock` 又解决什么问题？
- 为什么这样设计：PEP 517 要把「构建前端」和「构建后端」分开？`uv build`、`hatchling`、`twine` 各自负责哪一段？
- 什么场景不该用 / 容易踩的坑：什么时候不应该把内部包发到 PyPI？`uv pip install -e .` 可编辑安装与普通安装的行为差异是什么，为什么 CI 里要用普通安装？
- `.github/workflows/ci.yml` 里通常应该包含哪几步？如果本地 `mypy` 通过但 CI 失败，最可能的原因是什么？
}}

## 已有笔记

- @labs/python/phase06-engineering/01-engineering-uv-pyproject-ci/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段06「工程化、测试与桌面」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
