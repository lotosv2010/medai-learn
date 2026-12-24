# MedAI Learn — 技术写作与学习仓库

## 仓库定位

一个「边学边写」的知识管理仓库：以医疗场景为业务背景，系统输出前端 / 全栈 / AI 工程系列文章并发布到公众号。
不是产品项目——`apps/` 与 `packages/` 是预留骨架，当前不开发。

> 业务背景：10 年医疗电商前端经验，转型 AI 应用工程师；文章案例统一用「药品说明书助手」虚拟项目。

## 目录约定

| 目录 | 用途 |
|------|------|
| `docs/roadmap/` | 学习路线与阶段大纲（`ai-agent-fullstack-roadmap.md` 为现行主线） |
| `docs/plans/` | 已学知识整理系列的系列大纲（`00 frontend-engineering-outline.md` 为总索引） |
| `docs/notes/` | 笔记层（非 AI 系列的 `/publish` 输入源） |
| `docs/articles/` | 公众号文章，按系列编号归档 |
| `docs/prompts/` | 写作提示词：`prompt.md`（通用 /publish 模板）、`python-prompt.md`（Python 系列专用） |

## 写作与学习策略

**双轨并行**：AI 工程系列（14）与其他系列同步推进。其他系列为已学知识的整理输出，AI 工程系列为新知识的边学边写。

**独立学习路线（Python）**：`docs/roadmap/python-learning-roadmap.md` 是主线之外的零基础新学路线（已冻结，仅作篇目池），流程与 AI 工程系列相同（读原理 → 跑实验 → 写文章），不建笔记层。

**非 AI 系列写作顺序**：Node.js 全栈（08）→ 网络原理（09）→ 数据结构与算法（11）→ 设计模式（12）→ 泛客户端小程序（10）→ 前端运维（13）

**AI 工程系列（14）例外**：这是主线系列中唯一「0 基础新学」的轨道，**不适用「已学知识整理发布」的流程**。它的流程是：

```
读原理 → 跑实验（Python）→ 写文章（docs/articles/00 AI/{阶段}/ 或 14 python/{子阶段}/）
```

理由是 AI 这条线没有现成笔记可参照；不先动手调用真实 API，抽象概念（token、幻觉、温度）写了也是抄来的说法。因此：

- **本系列不建 `docs/notes/` 笔记目录**——AI 文章的输入就是实验输出，不经过「笔记 → 文章」这一层
- 学习路径以 `docs/roadmap/ai-agent-fullstack-roadmap.md` 为准（它答「按什么顺序学、用什么语言/技术栈/架构/框架」；旧十阶段路线与 Python 七阶段路线已冻结为历史依据）
- 阶段大纲按 `ai-phase-{NN}-{英文 slug}-outline.md` 命名放 `docs/roadmap/`（阶段二起沿用）；**例外**：阶段一 Python 大纲放在 `docs/plans/12 python-learning-series-outline.md`，与其他系列大纲同级。`docs/plans/` 其余文件是已学知识整理的系列大纲
- **学完一个阶段才定下一阶段大纲**，不提前把全部篇目定稿（AI 知识更新快，提前定稿等于提前作废）
- 文章按阶段建文件夹：`docs/articles/00 AI/{阶段序号} {阶段名}/`（十个已建好，说明见 `docs/articles/00 AI/README.md`）
- 实验代码按阶段大纲约定的目录存放，不进 `apps/` 与 `packages/`
- **服务侧语言自阶段一起为 Python**，前端侧保留 TS；三服务架构（web / api / ai-engine）与框架选型见 `docs/roadmap/ai-agent-fullstack-roadmap.md` 第二章

完整大纲索引见 `docs/plans/00 frontend-engineering-outline.md`

## 发布硬约束（每篇文章必须满足）

- 正文不出现公司名、业务线名称，包括背景介绍
- 公众号不支持 mermaid / ASCII 图：配图用外链真实图片 + 中文完整句子图注
- 正文不用 `[文字](url)` Markdown 链接，改为「搜索关键词：XXX」
- 排版铁律：标题只用 `#` / `##` / `###` 三层且不带数字编号；emoji 只在 `##` 标题前；代码块必须带语言标记

## 系列编号约定

- 系列编号固定不改；写作顺序用优先级列表表达，不靠改编号
- `docs/articles/` 的目录编号按文件夹顺序递增，与系列编号自 10 起不一一对应，详见 `docs/plans/00` 的系列总览

## Git 提交

**禁止自动提交。** 任何修改完成后都不要主动执行 `git commit` / `git push`，只在用户明确说「提交」「提交代码」「提交文档」等指令时才提交；用户说「确认」不等于同意提交。

提交格式：`feat/fix/docs/refactor/test/chore: <描述>`
