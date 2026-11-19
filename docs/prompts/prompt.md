# prompt

```text
/publish 下面我们规划端运维系列的第1篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：Linux 基础与文件系统：发行版脉络/FHS 目录结构/权限位与 inode/常用命令实战

**副标题**：从"为什么有这么多发行版"到"一切皆文件"的目录组织哲学，再到权限位背后的 inode 数据结构

#### 一、使用与实践

- `uname -a`/`cat /etc/os-release` 查看当前系统内核版本与发行版信息
- `ls -li`/`stat file` 查看文件的 inode 号与详细元信息
- `ls -l` 权限位字符（`drwxr-xr-x`）的逐位含义现场解读
- `df -h`/`du -sh`/`lsblk` 查看磁盘挂载与占用情况
- 医院 HIS 系统部署脚本里常见的目录约定：应用装在 `/opt/his-api`，日志写到 `/var/log/his-api`，配置放 `/etc/his-api`——现场对照 FHS 规范逐条解释为什么这么放

#### 二、设计与原理

- **发行版脉络**：Linux 严格来说只是一个内核，发行版是"内核 + 包管理 + 一套用户空间工具"的组合——按包管理谱系可以分成三条主线：Debian 系（Debian/Ubuntu，`apt`/`dpkg`）、RHEL 系（RHEL/CentOS/Rocky Linux，`yum`/`dnf`/`rpm`）、其他独立谱系（Alpine 用 `apk`，体积极小，是容器镜像的常见基础镜像）——理解这条谱系关系，才能看懂"同一个命令在不同发行版上包名/参数不一样"的根本原因
- **FHS（Filesystem Hierarchy Standard）目录结构**（重点）：`/bin`/`/sbin` 系统命令，`/etc` 配置文件，`/var` 运行时可变数据（日志/缓存/PID 文件），`/opt` 第三方独立软件包，`/home` 用户目录，`/tmp` 临时文件（重启清空），`/proc`/`/sys` 是内核向用户空间暴露的虚拟文件系统（不占用磁盘，实时反映内核状态）——记住这套规范不是死记硬背路径，而是理解"数据的生命周期和用途决定了它该放哪"这条设计原则
- **一切皆文件**：Linux 把设备（`/dev/sda`）、进程信息（`/proc/1/status`）、内核参数（`/sys/class/...`）都抽象成文件路径，统一用同一套系统调用（`open`/`read`/`write`）访问——这是"进程排查为什么要看 `/proc/<pid>/`"这类操作背后的设计哲学
- **inode 与文件权限位**（重点）：文件名只是目录项里指向 inode 的一个映射，inode 本身存储文件的元信息（权限、所有者、大小、数据块指针），不存储文件名——这解释了"硬链接为什么两个不同路径指向同一份数据"（共享同一个 inode）、"删除一个文件为什么只是删掉目录项而不一定立即释放磁盘空间"（inode 的链接计数归零才真正释放）；权限位 `rwx` 分别对 owner/group/other 三组身份生效，对目录而言 `x` 权限的含义是"能否 `cd` 进入并列出内部文件的 inode 信息"，不同于对普通文件的"可执行"含义，这个目录/文件语义差异是高频面试混淆点
- **软链接与硬链接的本质区别**：硬链接是"多个目录项共享同一个 inode"，不能跨文件系统，删除源文件不影响硬链接；软链接是"一个独立的文件，内容是目标路径的字符串"，可以跨文件系统，删除源文件会导致软链接失效（悬空链接）

#### 三、配置解析

1. FHS 规范全文：Linux Foundation `Filesystem Hierarchy Standard` 3.0 — 各顶级目录用途的正式定义
2. `man 7 inode`（Linux man-pages 项目）— inode 结构字段详解
3. `man 1 ls`/`man 1 chmod` — 权限位显示格式与修改语法规范

#### 四、实践演示与验证

在本机或云主机上创建一个文件，用 `ls -li` 记录其 inode 号；用 `ln file file_hard` 创建硬链接，`ln -s file file_soft` 创建软链接，再用 `ls -li` 对比三者的 inode 号（硬链接与源文件相同，软链接是新的 inode）；删除源文件后分别用 `cat file_hard` 和 `cat file_soft` 验证硬链接依然能访问数据、软链接变成悬空链接。

#### 五、参考
- https://refspecs.linuxfoundation.org/FHS_3.0/fhs-3.0.html
- https://man7.org/linux/man-pages/man7/inode.7.html
- https://man7.org/linux/man-pages/man1/chmod.1.html

**面试核心问**：
- Linux 内核和发行版是什么关系？主流发行版按包管理可以分成哪几条谱系？
- FHS 规范里 `/etc`、`/var`、`/opt` 分别存放什么类型的数据，设计依据是什么？
- inode 和文件名是什么关系？硬链接和软链接的本质区别是什么？
- 目录的 `x` 权限位和普通文件的 `x` 权限位含义有什么不同？

---

## 已有笔记

- @docs\notes\12 ops\01 Linux\01 Linux.md

## plans 地址

- @docs\plans\10 frontend-ops-series-outline.md

## 规则

- 笔记只关注 @docs\notes\12 ops 目录下的，其他目录禁止自行读取
- 补全内容（保留原有内容，只增不删），保留图片，一些知识点的说明图片可以从网络上获取，尽量使用图片加以说明，这样跟容易学习和理解
- 将整理后的内容生成公众号文章，输出到 @docs\articles\12 ops
- 文章结构：先出大纲等我确认，再逐节写作
}}
，注意⚠️：
- 本系列 适用于 5-10年的开发者，想要系统性的学习，并且想要完全掌握 前端运维 相关 的开发者。
- 保留笔记完整代码和图片，一些笔记中没有的配图从网络上搜索。
- 样式格式保持一致和这篇@docs\articles\11 design\2026-10-28-uml-and-design-patterns-overview.md，不读我没要求到的文件；
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点都要由浅入深的彻底讲透，讲明白。

```


```text
 /publish 根据大纲@docs\roadmap\ai-phase-03-context-engineering-outline.md 和学习路线@docs\roadmap\ai-agent-learning-roadmap.md，规划第三阶段第3篇文章(第 03 篇：上下文压缩：多轮对话不越聊越超预算)，公众号不支持 mermaid，直接从网络上搜索图片，案例代码不需要太复杂，只要简短讲解清楚就行，参考@labs\phase2-api\02-sse-server, 先讲概念-再讲应用-再讲原理-再写案例代码-再讲扩展-再总结-再面试-再参考 按照这条主线规划文章
```
