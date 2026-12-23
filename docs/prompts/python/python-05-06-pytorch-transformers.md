# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第06篇：PyTorch 与 HuggingFace Transformers

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第06篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/06-pytorch-transformers/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第06篇《PyTorch 与 HuggingFace Transformers》
- 副标题：`backward()` 一行就算出的梯度，背后是一张自动求导的计算图——前端工程师理解「响应式依赖收集」，就能理解 PyTorch
- 核心知识点：Tensor、自动求导、`Dataset`/`DataLoader`、模型训练闭环、`transformers` 的 pipeline/tokenizer/model、LoRA 微调入门（peft）
- JS/TS 对照 / 说明：补强 AI 工程阶段七；消费级 GPU 可跑通，无 GPU 时用 CPU 小模型 / 远程环境
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇是 AI 工程阶段七的 Python 侧补强，讲 Tensor / 自动求导 / `Dataset` / `DataLoader` / 训练闭环 / `transformers` pipeline 与 LoRA 微调入门；LLM 调用与 RAG 不在本篇（05-04 / 05-05）；训练好的模型怎么部署成服务留给 05-07；本篇目标是「跑通一个 CPU 小模型」，不追求精度

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/06-pytorch-transformers/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/06-pytorch-transformers/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：CPU 训练小模型 ¥0（下载模型需网络）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add torch transformers --index-url https://download.pytorch.org/whl/cpu`（Windows 无 GPU 时装 CPU 版 torch，体积比 CUDA 版小很多），LoRA 微调可选 `uv add peft`。无需 API key，无需 Docker。首次运行 `transformers` 会从 HuggingFace Hub 下载模型（如 `sshleifer/tiny-distilbert-base-cased`，几十 MB），需网络；若下载失败，设置 `HF_ENDPOINT=https://hf-mirror.com` 镜像。无 GPU 时统一 `device="cpu"` + 小模型，有 GPU 则 `device="cuda"`。**Windows 特别注意**：`DataLoader` 的 `num_workers > 0` 在 Windows 下会因 spawn 子进程而报错（主模块没有 `if __name__ == "__main__":` 保护时），实验必须 `num_workers=0`，并把这个报错现象本身作为实验内容记录下来

### 本篇实验要看见的三件事
① 构造 `x = torch.tensor(3.0, requires_grad=True)`，`y = x * x` 后调用 `y.backward()`，打印 `x.grad` 看到值为 6.0（dy/dx = 2x），证明自动求导按计算图算出了正确梯度；② `DataLoader(dataset, num_workers=2)` 在 Windows 下运行报 `RuntimeError` / 子进程相关错误，改成 `num_workers=0` 后正常输出 batch，记录两次现象的差异；③ 用 `transformers.pipeline("sentiment-analysis", model="sshleifer/tiny-distilbert-base-cased")` 对「这个药效果很好」与「吃了以后头晕」各推理一次，打印输出标签与分数，看到模型对正向 / 负向文本给出了不同判断
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第06篇文章，具体如下：
{{
## 知识点范围

### 第 06 篇：PyTorch 与 HuggingFace Transformers

**副标题**：`backward()` 一行就算出的梯度，背后是一张自动求导的计算图——前端工程师理解「响应式依赖收集」，就能理解 PyTorch

> 本篇是 AI 工程阶段七的 Python 侧补强：讲 Tensor / 自动求导 / `Dataset` / `DataLoader` / 训练闭环 / `transformers` pipeline 与 LoRA 入门，目标是 CPU 跑通小模型；LLM 调用与 RAG 在 05-04 / 05-05，模型部署成服务留给 05-07

#### 一、使用与实践

- 药品说明书助手积累了几千条用户用药反馈评论，用 `transformers.pipeline("sentiment-analysis")` 几行就能批量打上正负标签，不用人工一条条看
- 想让小模型学会「把患者口语化描述映射到说明书的标准适应症」，用 PyTorch 在 CPU 上训练一个 tiny 模型跑通「前向 → 算 loss → backward → 更新」闭环，验证数据管道是否正确，再换大模型
- 用 `Dataset` + `DataLoader` 把说明书文本做成 batch 流，训练和推理共用同一套数据管道，避免训练用一套预处理、上线用另一套导致结果不一致

#### 二、设计与原理

- `torch.Tensor`：同构多维数组、支持 GPU、可记录梯度，对标 NumPy `ndarray` 但多了自动求导；为什么这样设计——深度学习的一切都是张量运算，统一数据结构才能让 CPU / GPU 代码一致；与 JS 的差异：JS 没有原生张量，`TensorFlow.js` 是单独的库
- 自动求导 `autograd`：`requires_grad=True` 的张量在运算时构建计算图，`loss.backward()` 从输出反向传播算出每个叶子节点的 `.grad`；为什么这样设计——手推梯度公式既容易错又不可维护，自动求导让「改模型结构」不用「改梯度代码」；前端工程师可以类比成「响应式依赖收集 + 反向触发」
- `Dataset` / `DataLoader`：`Dataset` 定义「取第 i 条数据」，`DataLoader` 负责 batch / shuffle / 多进程加载；为什么这样拆——数据来源千变万化但批处理逻辑固定，解耦后换数据集不用改训练循环
- Windows 下 `num_workers` 问题：Linux 用 fork 创建子进程，Windows 用 spawn 重新 import 主模块，没有 `if __name__ == "__main__":` 保护就会无限递归报错；为什么这样设计——spawn 更安全但要求脚本是「可被重新导入」的；这是前端工程师从 Node 迁移时最常撞的坑
- 模型训练闭环：`model.forward` → `loss` → `optimizer.zero_grad()` → `loss.backward()` → `optimizer.step()`；为什么 `zero_grad` 必须显式调用——梯度默认累加，这是为了支持一些特殊训练技巧，但常规训练每步都要清零
- `transformers` 的 pipeline / tokenizer / model：`AutoTokenizer.from_pretrained` 把文本转 token id，`AutoModel` 加载预训练权重，`pipeline` 把两者打包成一行推理；为什么这样设计——把「下载模型 + 预处理 + 推理 + 后处理」标准化，使用者只需关心业务数据
- LoRA 微调入门（peft）：冻结原模型权重，只训练插入的低秩矩阵，显存需求降一个数量级；为什么这样设计——全量微调大模型对消费级硬件不可行，LoRA 让「用自家数据微调」变得可行；本篇只做入门演示，不深挖数学

#### 三、工程落地参考

```python
# druglabel: 自动求导演示 + Windows 安全的 DataLoader + transformers 情感推理
from torch.utils.data import DataLoader, Dataset
from transformers import pipeline
import torch

x = torch.tensor(3.0, requires_grad=True)  # 👈 叶子节点开启梯度追踪
y = x * x
y.backward()  # 👈 反向传播，计算图自动算出 dy/dx
print(f"x.grad={x.grad}")  # 👈 期望 6.0（dy/dx = 2x）

class FeedbackDataset(Dataset[list[str]]):
    def __init__(self, texts: list[str]) -> None:
        self.texts = texts
    def __len__(self) -> int:
        return len(self.texts)
    def __getitem__(self, idx: int) -> str:
        return self.texts[idx]

if __name__ == "__main__":  # 👈 Windows 下 DataLoader 多进程必须这行保护
    loader = DataLoader(FeedbackDataset(["效果很好", "吃了头晕"]), batch_size=2, num_workers=0)  # 👈 Windows 下 num_workers=0
    for batch in loader:
        print(batch)

    classifier = pipeline("sentiment-analysis", model="sshleifer/tiny-distilbert-base-cased", device="cpu")  # 👈 CPU 小模型
    results: list[dict[str, object]] = classifier(["这个药效果很好", "吃了以后头晕"])
    print(results)
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/06-pytorch-transformers/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/06-pytorch-transformers/main.py`。实验要看见的三件事：① 构造 `x = torch.tensor(3.0, requires_grad=True)`，`y = x * x` 后调用 `y.backward()`，打印 `x.grad` 看到值为 6.0（dy/dx = 2x），证明自动求导按计算图算出了正确梯度；② `DataLoader(dataset, num_workers=2)` 在 Windows 下运行报 `RuntimeError` / 子进程相关错误，改成 `num_workers=0` 后正常输出 batch，记录两次现象的差异；③ 用 `transformers.pipeline("sentiment-analysis", model="sshleifer/tiny-distilbert-base-cased")` 对「这个药效果很好」与「吃了以后头晕」各推理一次，打印输出标签与分数，看到模型对正向 / 负向文本给出了不同判断。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- PyTorch 官方文档（Tutorials / autograd）、HuggingFace Transformers 官方文档、PEFT 官方文档

**面试核心问**：
- `loss.backward()` 做了什么？为什么每次训练循环前要 `optimizer.zero_grad()`？
- Windows 下 `DataLoader` 的 `num_workers > 0` 为什么会报错？`if __name__ == "__main__":` 解决的是什么问题？
- `Dataset` 与 `DataLoader` 为什么拆成两个类？batch / shuffle / 多进程分别由谁负责？
- `transformers` 的 `AutoTokenizer` / `AutoModel` / `pipeline` 各负责什么？为什么 pipeline 能一行完成推理？
- LoRA 微调为什么能大幅降低显存需求？什么场景不适合用 LoRA？
- 什么场景不应该自己训练模型，而应该直接用 RAG 或 API？（提示：标注数据少、任务变化快、算力有限）
}}

## 已有笔记

- @labs/python/phase05-data-ai/06-pytorch-transformers/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第06篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
