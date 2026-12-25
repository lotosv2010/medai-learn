# MedAI Learn

> 一个「边学边写」的技术写作仓库——以医疗场景为业务背景，系统输出前端 / 全栈 / AI 工程系列文章并发布到公众号。

## 为什么是这个仓库

- **有业务背景**：医疗电商 10 年经验 → 文章案例统一用「药品说明书助手」虚拟项目，业务理解成为写作杠杆
- **两条线并行**：已学知识整理发布（前端各系列）与零基础新学边学边写（AI 工程 / Python）互不干扰
- **有 Claude Code 辅助**：`/publish` 把知识点笔记加工成深度讲解 + 面试指导的文章

---

## 目录约定

| 目录 | 用途 |
|------|------|
| `docs/roadmap/` | 学习路线与阶段大纲（`ai-agent-fullstack-roadmap.md` 为现行主线） |
| `docs/plans/` | 已学知识整理系列的系列大纲（`00 frontend-engineering-outline.md` 为总索引） |
| `docs/notes/` | 笔记层（非 AI 系列的 `/publish` 输入源） |
| `docs/articles/` | 公众号文章，按系列编号归档 |
| `docs/prompts/` | 写作提示词：`prompt.md`（通用 /publish 模板）、`python-prompt.md`（Python 系列专用） |
| `labs/python/` | 学习线实验代码：全系列共用一个 uv 项目（已建），一篇一本 notebook 放 `notebooks/`，需要独立进程的实验放 `scripts/`；dev 依赖只留 JupyterLab / mypy / ruff |
| `apps/` | 产品线占位：`api/`（Python + FastAPI，业务 API，阶段一 1.3 末启动）、`agent/`（Python + FastAPI，RAG / Agent / MCP，阶段三末启动）、`web/`（Next.js 15，阶段八启动），当前各只有 CLAUDE.md |

---

## Claude Code 写作命令

| 命令 | 用途 | 示例 |
|------|------|------|
| `/publish` | 知识点笔记 → 深度讲解 + 面试指导的公众号文章 | `/publish docs/notes/react/suspense.md` |

---

## 写作策略

**双轨并行**：AI 工程系列（系列 14）与其他系列同步推进。其他系列为已学知识整理输出，AI 工程系列为新知识边学边写，两种认知负荷互不干扰。

**非 AI 系列写作顺序**：Node.js 全栈 → 网络原理 → 数据结构与算法 → 设计模式 → 泛客户端（小程序）→ 前端运维 → 测试体系

完整系列大纲 → [`docs/plans/00 frontend-engineering-outline.md`](docs/plans/00%20frontend-engineering-outline.md)

AI / Python 学习路线 → [`docs/roadmap/ai-agent-fullstack-roadmap.md`](docs/roadmap/ai-agent-fullstack-roadmap.md)

---

## 发布硬约束

- 正文不出现公司名、业务线名称，包括背景介绍
- 公众号不支持 mermaid / ASCII 图：配图用外链真实图片 + 中文完整句子图注
- 正文不用 `[文字](url)` Markdown 链接，改为「搜索关键词：XXX」
- 排版铁律：标题只用 `#` / `##` / `###` 三层且不带数字编号；emoji 只在 `##` 标题前；代码块必须带语言标记
