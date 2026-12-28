# prompt

```text
/publish 下面我们规划 Python 学习路线 阶段的第 2 篇文章，具体如下：
{{
第 02 篇：基础语法：缩进块、名字绑定与 `__name__`

**副标题**：Python 没有 `{}`，没有 `let` / `const`，变量只是「贴在对象上的名字」

**学习目标**：能读懂并写出缩进块、f-string、`input` / `print`；能解释「赋值是名字绑定而非拷贝」；能说清 `if __name__ == "__main__"` 的作用

**前置准备**：第 01 篇的工具链；预计 1.5 小时；notebook：`labs/python/notebooks/02-syntax-binding.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇只讲「写法差异」与第一个真正的心智差异（名字绑定）。可变对象、`is` vs `==` 的深挖留第 04 篇；模块机制留第 07 篇；`__name__` 在多进程里的硬要求留第 17 篇。

#### 一、从一个你已经会的问题开始

- 场景：CLI 要读入一份说明书文本、打印清洗前后的行数——在 Node 里你会 `const fs = require('fs')`、模板字符串、`if (process.argv[1] === __filename)`
- 你熟悉的代码：JS 的块用 `{}`、变量用 `let` / `const`、字符串用反引号

#### 二、逐个知识点跑通（3 个）

**2.1 缩进块与 f-string：JS 的 `{}`、反引号 ↔ 冒号加四空格、f-string**

- 代码：

```python
# notebook cell 2.1
count = 3
if count > 0:
    print(f"共 {count} 行")
```

- 输出：待 notebook 实际运行回填（预期 `共 3 行`）
- 一句话：Python 没有 `{}` 和分号，冒号 + 四空格缩进就是代码块；字符串单双引号等价、没有反引号，插值写 `f"共 {count} 行"`
- 🧪 试一试：把 `if` 行末尾的冒号去掉再运行，看报 `SyntaxError` 的哪一行；`input()` 在 notebook 里会弹输入框，试一次 `input("药品名：")`

**2.2 赋值是名字绑定：没有 `let` / `const`，名字只是贴在对象上**

- 代码：

```python
# notebook cell 2.2
n = 1
m = n
m = "一"
print(n, m, type(n), type(m))
```

- 输出：待 notebook 实际运行回填（预期 `1 一 <class 'int'> <class 'str'>`）
- 一句话：`m = n` 只是让两个名字指向同一个对象，再给 `m` 赋值只换 `m` 的指向，`n` 不变；同一名字可以先后指向不同类型——可变对象就地修改时「两边一起变」的坑见「四」
- 🧪 试一试：在 `m = "一"` 之前加一行 `print(n is m)`，确认两个名字确实指向同一个对象

**2.3 `__name__`：直接运行是 `"__main__"`，被 import 是模块名**

- 代码：

```python
# notebook cell 2.3
print(__name__)
```

- 输出：待 notebook 实际运行回填（预期 `__main__`）；`scripts/hello.py` 直接运行与 `import hello` 的差异见「五」落地代码后
- 一句话：`if __name__ == "__main__":` 就是 JS 里 `if (require.main === module)` 的写法——被 import 时不执行入口逻辑
- 🧪 试一试：把「五」落地代码里的 `if __name__ == "__main__":` 两行删掉，再在 notebook 里 `import hello`，看 `druglabel 0.1.0` 是否被打印出来

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `+ - * /`、比较、`and` / `or` / `not` ↔ `&&` / `\|\|` / `!` | 没有 `let` / `const`——赋值即绑定，同一名字可先后指向不同类型 | 缩进是语法：一个缩进块就是一个作用块，混用 Tab 和空格会报 `TabError` |
| 单行注释 `#` ↔ `//` | 字符串单双引号等价；没有反引号，用 f-string | `__name__`：被直接运行时是 `"__main__"`，被 import 时是模块名 |

#### 四、踩一次坑

- 坑：`a = [1, 2]; b = a; b.append(3)` 然后 `print(a)` 看到 `[1, 2, 3]`。非预期输出：初学者以为 `b = a` 是拷贝。修正：`b = a.copy()` 或 `b = a[:]`。原因：赋值只复制「名字到对象」的绑定，不复制对象（第 04 篇深挖）
- 坑：混用 Tab 与空格缩进，真实报错 `TabError: inconsistent use of tabs and spaces in indentation`。修正：编辑器设为「Tab = 4 空格」，ruff 会自动查出

#### 五、为什么这样设计 + 落到 druglabel

- 为什么用缩进：Python 的设计目标是「可读性优先」，缩进把「视觉结构」和「逻辑结构」强制合一，省掉 `{}` 与分号；代价是复制粘贴时容易破坏结构
- 为什么没有 `let` / `const`：Python 的变量是「名字」，不是「容器」；不可变性由对象（`tuple` / `frozen`）而不是名字保证
- 边界：作用域规则（LEGB）留第 06 篇
- 落地：`scripts/hello.py`——用 `if __name__ == "__main__"` 守卫入口，直接运行时打印版本、被 import 时沉默；notebook 里用 `!uv run python scripts/hello.py` 与 `import hello` 对照两者差异（notebook 不建 `src/` 包，本篇不写 `__main__.py`）

```python
# labs/python/scripts/hello.py：`__name__` 守卫的最小示例（notebook 第 02 篇「落地」cell 创建并运行）
"""直接运行打印版本；被 import 时什么都不做。"""

VERSION = "0.1.0"


def main() -> None:
    print(f"druglabel {VERSION}")


if __name__ == "__main__":
    main()
```

- 改一改落地代码：把 `main()` 改成接收一个命令行参数并打印（提示：`import sys; sys.argv[1]`，记得处理没有参数时的 `IndexError`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

- 小结：用缩进而非花括号组织代码块；把赋值理解为「名字绑定到对象」而不是「拷贝进变量」；用 `if __name__ == "__main__"` 保护入口
- 面试核心问：
  - Python 的变量和 JS 的变量有什么本质区别？`b = a` 之后修改 `b`，`a` 为什么会变？
  - Python 为什么用缩进？混用 Tab 和空格会怎样？
  - `if __name__ == "__main__"` 是做什么的？被 import 时会执行吗？
- 参考：Python 官方文档 3.13（中文）「Python 速览」「更多控制流工具」

**产出物**：`scripts/hello.py`（`__name__` 守卫示例）

}}

## 已有笔记

- @

## plans 地址

- @labs\python\notebooks\02-main.ipynb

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
- 参考 中 只保留 参考地址，类似：https://www.runoob.com/python3/python3-basic-syntax.html

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 → 可安装包 → 生产服务」的完整工具链。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**（按阶段一大纲 `docs/plans/12 python-learning-series-outline.md` 的篇号）：1.1 基础语法与运行时（第 01~15 篇）用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass），并用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；1.2 并发与系统编程（第 16~21 篇）用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；1.3 Web 后端与数据库（第 22~27 篇）用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；1.4 数据处理（第 28~30 篇）爬取公开说明书、Pandas 分析并出图；1.5 工程化与测试（第 31~33 篇）把 `druglabel` 打成可安装包并配 pytest / logging / CI。后续阶段再接入 RAG 问答、PyTorch 小模型、Ollama 本地推理，收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（全系列共用一个 uv 项目，一篇一本 notebook 放 `notebooks/`，需要独立进程的实验放 `scripts/`），不建 `src/` 包、不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
```
