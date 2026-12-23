# Python 学习提示词 · 阶段06「工程化、测试与桌面」· 第02篇：pytest：fixture、parametrize、mock

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段06 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md` ｜ 实验 `labs/python/phase06-engineering/02-pytest/` ｜ 文章 `docs/articles/14 python/06 工程化、测试与桌面/`

## 〇、开工前置

- **本阶段第一篇（06-01）开工时**：先把本阶段全部 4 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段06「工程化、测试与桌面」第02篇《pytest：fixture、parametrize、mock》
- 副标题：Vitest 的 `beforeEach` + `vi.mock` 你已经会了，pytest 的 fixture 比它多做一步——把「测试依赖」变成「声明式注入」
- 核心知识点：测试发现、fixture 作用域、`parametrize`、`pytest-mock`、覆盖率、异步测试（`pytest-asyncio`）、`monkeypatch`；**FastAPI `TestClient` / `httpx.AsyncClient` 接口测试**；可选 `hypothesis` 属性测试
- JS/TS 对照：pytest ≈ Vitest；fixture ≈ setup/teardown + 依赖注入
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇只讲「怎么测」——fixture 作用域、`parametrize`、`pytest-mock` 打桩、`pytest-cov` 覆盖率、`pytest-asyncio` 异步测试、FastAPI `TestClient` 接口测试；CI 里怎么把 pytest 挂进 GitHub Actions 已在 06-01 讲过，本篇只复用；`logging` / `pdb` 调试留给 06-03；`hypothesis` 属性测试只点到，不深挖

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase06-engineering/02-pytest/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase06-engineering/02-pytest/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
全部纯本地：在 `labs/python/` 下执行 `uv add --dev pytest pytest-mock pytest-asyncio`，覆盖率用 `uv add --dev pytest-cov`，运行统一走 `uv run pytest`；不需要数据库、不需要 Redis、不需要任何 key。FastAPI `TestClient` 部分直接**复用阶段 04 第 02 篇已写好的 `app`**（`from fastapi.testclient import TestClient`），04 的代码没跑通就先把 04-02 的最小 `app` 补上再回来；`httpx.AsyncClient` 的异步接口测试需要 `uv add --dev httpx`（通常已作为 fastapi 依赖存在）。无网络、无 Docker、无 pgvector 依赖。

### 本篇实验要看见的三件事
① 同一个 `druglabel` 的说明书解析 fixture，分别用 `scope="function"` 与 `scope="session"` 跑 5 个用例，通过在 fixture 里打印 / 计数看到前者实例化 5 次、后者只实例化 1 次；② `@pytest.mark.parametrize` 对「阿莫西林胶囊 / 布洛芬缓释胶囊 / 氯雷他定片」3 组规格字符串 + 1 组非法输入，pytest 汇总行显示 `4 passed`（非法输入用 `pytest.raises` 断言）；③ 用 `pytest-mock` 的 `mocker.patch` 打桩「调用上游药品数据库」的函数后，断言 `call_count == 1` 且返回值是我们预设的，证明测试没有真的发请求；最后 `uv run pytest --cov=druglabel` 输出 `TOTAL` 行的覆盖率百分比。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段06「工程化、测试与桌面」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：pytest：fixture、parametrize、mock

**副标题**：Vitest 的 `beforeEach` + `vi.mock` 你已经会了，pytest 的 fixture 比它多做一步——把「测试依赖」变成「声明式注入」

> 本篇只讲「怎么测」：fixture 作用域、`parametrize`、`pytest-mock` 打桩、覆盖率、`pytest-asyncio` 异步测试、FastAPI `TestClient` 接口测试；pytest 怎么挂进 CI 已在 06-01 讲过，`logging` / `pdb` 调试留给 06-03，`hypothesis` 只点到不深挖

#### 一、使用与实践

- `druglabel` 的解析器要把「阿莫西林胶囊 0.25g×24 粒」这类脏规格拆成 `Drug` 的 `name` / `spec` / `form`，每改一次正则都可能破坏另一种写法；用 `parametrize` 把 3-5 种常见药规格列成表，改完正则一条命令全量回归
- 问答服务要调上游药品库查 `Instruction`，测试时不能真发请求（慢、不稳、可能计费）；用 `pytest-mock` 打桩上游调用，既断言返回值，也断言「只调了一次」——这是前端 `vi.mock` 之后很少去验的 `call_count`
- 处方 `Prescription` 的状态流转（创建 → 审核完成 → 已配药）是纯逻辑，最适合用 `scope="session"` 的 fixture 造一份共享数据，5 个用例只构造一次，测试套件从秒级降到毫秒级

#### 二、设计与原理

- 测试发现：pytest 自动收集 `test_*.py` / `*_test.py` 里以 `test_` 开头的函数和 `Test` 类，零配置；对标 Vitest 默认收集 `*.test.ts` / `*.spec.ts`；为什么这样设计——约定优于配置，新成员不用学「怎么注册测试」；心智差异：pytest 靠命名约定而不是文件 glob，类里的测试方法必须以 `test_` 开头，JS 没有类方法级别的约定
- fixture 作用域：被 `@pytest.fixture(scope=...)` 装饰的函数按 `function` / `class` / `module` / `session` 四个作用域缓存实例，用参数名声明依赖、自动注入；对标 Vitest 的 `beforeEach` / `beforeAll` + 依赖注入；为什么这样设计——测试数据构造往往比断言贵，作用域让「贵的只做一次」；心智差异：JS 的 setup/teardown 是「钩子」按顺序执行，pytest 的 fixture 是「依赖图」按需注入，一个 fixture 可以依赖另一个 fixture，且 `yield` 前后分别是 setup 与 teardown
- `parametrize`：一个装饰器把多组参数展开成多个独立用例，每组单独报告通过 / 失败；对标 Vitest 的 `test.each`；为什么这样设计——数据驱动的回归测试不该复制粘贴；心智差异：pytest 的参数 id 自动生成（如 `test_parse-阿莫西林胶囊`），失败时一眼看出是哪组数据
- `pytest-mock` 与 `monkeypatch`：`mocker.patch("druglabel.repo.get_instruction")` 在测试结束自动还原，`monkeypatch.setenv` / `setattr` 是内置的轻量替代；对标 `vi.mock` / `vi.spyOn`；为什么这样设计——打桩必须自动清理，否则一个测试的 mock 会污染下一个；心智差异：pytest 按「模块路径字符串」打桩，必须在被使用处打（`where it's looked up`），这与 JS 按 ESM 模块 mock 的粒度不同，打错位置是新手最常踩的坑
- 覆盖率：`pytest-cov` 用 `--cov=druglabel --cov-report=term-missing` 统计行覆盖，对标 Vitest 的 `coverage`（V8 / istanbul）；为什么这样设计——覆盖率是「哪里没测」的地图，不是质量分数；心智差异：Python 的 coverage 按行而不是按分支（默认），`--cov-branch` 才开分支覆盖
- 异步测试与 `TestClient`：`pytest-asyncio` 让 `async def test_*` 可直接运行（`asyncio_mode = "auto"` 最省心），FastAPI 的 `TestClient` 基于 `httpx` 同步封装、`httpx.AsyncClient` 走 `ASGITransport` 测异步路由；对标 Supertest 的 `request(app)`；为什么这样设计——ASGI 应用是可调用对象，不需要真的起端口就能测；心智差异：`TestClient` 在同一线程里跑整个事件循环，SSE 这类流式响应用 `client.stream()` 迭代，与 Node 里 `supertest` 直接 `await` 的手感受不一样

#### 三、工程落地参考

```python
# druglabel: fixture 作用域 + parametrize + mock 三件事的最小可运行示例
from collections.abc import Iterator
from typing import Any
import pytest
from druglabel.parser import parse_spec  # 👈 被测函数：把「名称 规格」拆成字段
from druglabel import repo

@pytest.fixture(scope="session")
def sample_drugs() -> list[dict[str, str]]:
    # 👈 session 作用域：整个测试会话只构造一次
    return [{"name": "阿莫西林胶囊", "spec": "0.25g×24粒"}]

@pytest.mark.parametrize("raw, expected_form", [
    ("阿莫西林胶囊 0.25g×24粒", "胶囊"),
    ("布洛芬缓释胶囊 0.3g×20粒", "胶囊"),
    ("氯雷他定片 10mg×6片", "片"),
])
def test_parse_spec(raw: str, expected_form: str, sample_drugs: list[dict[str, str]]) -> None:
    result: dict[str, str] = parse_spec(raw)
    assert result["form"] == expected_form

def test_get_instruction_called_once(mocker: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    # 👈 打桩上游调用：不发真实请求，并断言只调了一次
    fake: Any = mocker.patch.object(repo, "get_instruction", return_value={"dosage": "一次1粒"})
    monkeypatch.setenv("DRUGLABEL_ENV", "test")
    assert repo.get_instruction("amoxicillin")["dosage"] == "一次1粒"
    fake.assert_called_once()

@pytest.fixture(autouse=True)
def _reset_env(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    # 👈 yield 前是 setup、后是 teardown，等价于 beforeEach + afterEach
    yield
    monkeypatch.undo()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase06-engineering/02-pytest/`，在 `labs/python/` 下执行 `uv run pytest phase06-engineering/02-pytest/ --cov=druglabel --cov-report=term-missing`（模板默认命令 `uv run python phase06-engineering/02-pytest/main.py` 用于演示 fixture 计数的 main 脚本）。实验要看见的三件事：① 同一个说明书解析 fixture，`scope="function"` 跑 5 个用例实例化 5 次、`scope="session"` 只实例化 1 次（以计数器实际输出为准）；② `parametrize` 3 组合法规格 + 1 组非法输入，汇总行显示 `4 passed`；③ `mocker.patch` 打桩上游调用后 `call_count == 1`，且 `--cov` 输出的 `TOTAL` 行给出覆盖率百分比。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- pytest 官方文档：docs.pytest.org ｜ pytest-mock 官方文档：pytest-mock.readthedocs.io ｜ pytest-asyncio 官方文档：pytest-asyncio.readthedocs.io ｜ pytest-cov 官方文档：pytest-cov.readthedocs.io ｜ FastAPI 官方文档「Testing」章节：fastapi.tiangolo.com/tutorial/testing/

**面试核心问**：
- fixture 的 `function` / `class` / `module` / `session` 四个作用域分别什么时候实例化、什么时候销毁？一个 `session` fixture 里放数据库连接有什么风险？
- 为什么这样设计：pytest 选择「fixture 按参数名注入」而不是像 JS 那样用 `beforeEach` 钩子？这种设计让哪些在 JS 里很难做的测试变得容易？（提示：fixture 组合、只给需要的测试注入）
- `pytest-mock` 的 `mocker.patch("a.b.c")` 应该打在定义处还是使用处？打错了会出现什么现象？`monkeypatch` 与它有什么区别？
- 什么场景不该用 / 容易踩的坑：哪些逻辑不应该用 mock 测？（提示：真正的数据库查询、ORM 映射、迁移脚本）覆盖率 100% 说明什么、不说明什么？
- `pytest-asyncio` 的 `asyncio_mode = "auto"` 与 `strict` 有什么区别？FastAPI 的 `TestClient` 与 `httpx.AsyncClient` 各适合测什么？
}}

## 已有笔记

- @labs/python/phase06-engineering/02-pytest/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段06「工程化、测试与桌面」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
