# Linux 基础与文件系统全解：发行版脉络、FHS 目录与 inode 权限位（面试收藏级）

> **副标题**：不是背命令清单，而是先搞清楚「这台机器是什么、数据该放哪、谁能动它」

> 面试官问你：「`/etc` 和 `/var` 有什么区别？」你脱口而出：「都是配置目录吧。」他点点头，又问：「线上日志写满了，你第一步看哪里？」你盯着屏幕愣了两秒。这两个问题的答案其实是同一件事：**Linux 为什么要把数据分门别类地放**。这篇文章要补的，就是这条被大多数人跳过的主线。

---

## 这篇文章解决什么问题

很多做了五到十年开发的人，每天都在 Linux 上敲命令，却说不清几件事：

- 我装的 CentOS 和 Ubuntu 到底差在哪里？
- 为什么程序的配置在 `/etc`，日志在 `/var/log`，程序本体却在 `/opt`？
- `ls -l` 第一列那串 `drwxr-xr-x` 每一位到底管什么？
- 为什么硬盘明明还有空间，文件却写不进去？

这些问题看起来散，其实只有一条主线：

> **这台机器是什么（发行版）→ 数据该放哪（FHS）→ 文件到底是什么（一切皆文件、inode）→ 谁能动它（权限位）→ 怎么动手排查（命令实战）**

全篇按这条线展开。每一章都回答一个「为什么」，命令只是把答案落到手上的工具。读完之后，你会得到两样东西：一套判断「数据该放哪、权限该怎么设」的思路，以及一份能直接拿去排障的速查动线。

---

## 🧭 发行版脉络：Linux 内核只是三分之一

### 内核和发行版不是一回事

打开一台 Linux 服务器，先敲两条命令：

```bash
uname -a
cat /etc/os-release
```

`uname -a` 输出的是**内核**版本，形如 `Linux ... 5.15.0-xx-generic ... x86_64 GNU/Linux`。`/etc/os-release` 输出的是**发行版**信息，比如 `NAME="Ubuntu"`、`VERSION="22.04 LTS"`。两条命令回答的根本不是同一个问题：前者问「内核是谁」，后者问「这套系统是谁组装的」。

Linux 本身只是内核，由 Linus Torvalds 发起并维护，负责进程调度、内存管理、设备驱动和文件系统这些底层工作。我们日常说的「Linux 系统」，几乎都是**发行版**：内核，加上一套包管理器，加上一组用户空间工具（`bash`、`coreutils`、`systemd` 等），再加上厂商定义的默认配置。

可以把它理解成一辆车：内核是发动机，发行版是整车。变速箱怎么选、仪表盘怎么排、保养手册怎么写，都是各家厂商的事。

### 三条谱系：同一个软件，三种装法

主流发行版大致分三条谱系，区别主要体现在包管理上：

| 谱系 | 代表发行版 | 包格式 | 常用命令 |
|---|---|---|---|
| Debian 系 | Debian、Ubuntu | `.deb` | `apt`、`dpkg` |
| RHEL 系 | RHEL、CentOS、Rocky、AlmaLinux、Fedora | `.rpm` | `yum`、`dnf`、`rpm` |
| 独立谱系 | Alpine | `.apk` | `apk` |

同一个 Nginx，在 Ubuntu 上是 `apt install nginx`，在 CentOS 上是 `yum install nginx`（新版本常为 `dnf install nginx`），在 Alpine 上是 `apk add nginx`。**包名、配置文件路径、默认防火墙工具都可能不一样**，这不是你记性差，而是根本的谱系不同。

### 为什么要懂谱系

懂谱系不只是为了「会用」，更是为了避开生产里的真实坑：

- **配置文件位置不同**：Debian 系的 Nginx 默认站点配置在 `/etc/nginx/sites-enabled/`，RHEL 系则多在 `/etc/nginx/conf.d/`。在一台机器上改对了，照搬脚本到另一台，会发现「配置没生效」。
- **服务管理命令统一了，细节仍有差异**：现代发行版基本都用 `systemd`，但防火墙默认工具不同（Ubuntu 常见 `ufw`，RHEL 系常见 `firewalld`）。脚本里写死其中一个，换一个系统就失效。
- **C 语言标准库不同**：这一点在容器时代变得很关键。大多数发行版用的是 `glibc`，而 Alpine 用的是 `musl libc`。很多程序在 Ubuntu 镜像里跑得好好的，换成 Alpine 基础镜像，就报出「找不到动态链接库」或者行为微妙不同的错误。这是「装得上却跑不起来」的经典坑，后面讲容器镜像时会再回到这里。

### 查漏补缺：CentOS 的现实处境

很多教程仍然以 CentOS 为例，这里需要补一个现实背景：CentOS 7 已在 2024 年停止维护，CentOS 8 也已提前结束生命周期。如果你接手的是遗留系统，要清楚它已经不再获得安全更新；如果你为新项目选型，Rocky Linux 和 AlmaLinux 是与 RHEL 二进制兼容的替代品，命令和目录结构与本文描述的完全一致。

> **面试官**：你们服务器为什么用 CentOS，而不是 Ubuntu？
>
> **标准答案**：主要看生态和团队习惯。RHEL 系在企业环境里历史更长，SELinux、firewalld、yum/dnf 的企业级支持更成熟，很多商业软件的安装包也默认以 `.rpm` 形式提供。Ubuntu 在云厂商和开发者社区更流行，软件版本更新快。选型没有绝对的好坏，关键是团队能否统一运维习惯。
>
> **加分答案**：能补一句——发行版的维护周期本身就是选型的硬指标。CentOS 停服促使不少团队迁移到 Rocky 或 AlmaLinux，这说明选型不只看功能对比，还要看「这个系统还能安全地用多久」。

**真实场景**：某家医院的 HIS（医院信息系统）测试环境，部署脚本在 Ubuntu 上验证通过，上到生产的 CentOS 7 服务器时，`apt-get` 直接报错。排查后发现脚本里写死了 `apt-get install`，还假设 `/etc/nginx/sites-enabled/` 存在。一套脚本两种谱系，问题不在脚本写得烂，而在没有把发行版差异当成部署的一个输入参数。后来团队把包管理器和配置路径抽成变量，才解决了这个问题。

---

## 🌳 FHS 目录结构：位置由数据的生命周期决定

装完系统，文件该放在哪里？Linux 有一份共同遵守的约定，叫 **FHS（Filesystem Hierarchy Standard，文件系统层次结构标准）**，当前版本是 3.0。它规定了每个顶层目录的用途。

### 先记住核心原则，而不是路径本身

很多人背 FHS，背的是「`/etc` 放配置，`/var` 放变化的数据」。这种记法一遇到新目录就失效。真正有用的是 FHS 背后的三个问题：

| 问题 | 为什么重要 | 对应的目录 |
|---|---|---|
| 这份数据会变吗？ | 不会变的（程序本体）和会变的（日志、缓存）要分开 | `/usr`、`/opt` 对比 `/var` |
| 谁负责管理它？ | 系统提供的和用户/管理员定制的要分开 | `/usr` 对比 `/etc` |
| 重启后还需要吗？ | 临时数据和持久数据要分开 | `/tmp`、`/run` 对比 `/var` |

把这三个问题想清楚，大部分目录就不需要死记了。

### 逐个目录的用途

| 目录 | 放什么 | 典型例子 |
|---|---|---|
| `/` | 根目录，所有文件系统都挂在它下面 | 一切的起点 |
| `/bin`、`/sbin` | 启动和修复系统必需的基础命令 | `ls`、`cp`、`shutdown` |
| `/usr` | 系统安装的只读程序和库，多数由包管理器装入 | `/usr/bin`、`/usr/lib`、`/usr/share` |
| `/usr/local` | 管理员本机手动装的软件，不归包管理器管 | 源码编译安装的 `/usr/local/bin/xxx` |
| `/etc` | 系统和软件的配置文件，人会改、程序读 | `/etc/passwd`、`/etc/nginx/nginx.conf` |
| `/var` | 运行中会变化的数据：日志、缓存、数据库、邮件队列 | `/var/log`、`/var/lib/mysql` |
| `/opt` | 第三方独立打包的大型软件，自成一个目录 | `/opt/his-api` |
| `/home` | 普通用户的家目录 | `/home/robin` |
| `/root` | 超级用户的家目录（不放在 `/home` 下，是为了救援时不依赖 `/home` 挂载） | `/root/.bashrc` |
| `/tmp` | 临时文件，多数发行版开机清空 | 进程的临时套接字、编辑器临时文件 |
| `/dev` | 设备文件 | `/dev/sda`、`/dev/null` |
| `/proc`、`/sys` | 内核暴露的虚拟文件系统，第三章展开 | `/proc/meminfo` |
| `/run` | 开机后生成的运行时数据，重启即清空 | `/run/nginx.pid`、`/run/systemd` |
| `/srv` | 本机对外提供服务的数据 | 网站内容、FTP 目录 |
| `/mnt`、`/media` | 临时挂载点、可移动设备的自动挂载点 | U 盘、光盘 |
| `/boot` | 内核镜像和引导相关文件 | `vmlinuz-*`、`initramfs-*` |
| `/lib`、`/lib64` | 启动阶段必需的共享库 | `ld-linux-x86-64.so.2` |

笔记里还列了 `/misc`（磁带机的自动挂载点），这是 autofs 时代的遗留目录，现代发行版基本不创建它，看到时知道它的来历即可，不用记。

### 用 HIS 部署来理解为什么要分家

假设要部署一个 HIS 挂号接口服务。正确的做法是把它的文件拆到三个地方：

```text
/opt/his-api/          程序本体：二进制、依赖、静态资源（升级时整体替换）
/etc/his-api/          配置文件：数据库地址、科室编码映射（人改，程序读）
/var/log/his-api/      日志：会疯长，需要 logrotate 轮转
```

这里用 `text` 代码块只是为了列出目录，不是流程图。拆开之后，每一类数据的管理方式都不同：

- 升级版本时整体替换 `/opt/his-api/`，`/etc/his-api/` 保持不动，配置不丢。
- 备份时 `/etc/his-api/` 必须备份，`/var/log/his-api/` 通常不需要。
- 磁盘告警时，第一个怀疑对象是 `/var`，因为日志和缓存都在那里长。

如果把三者全塞进 `/opt/his-api`，升级时就得先小心翼翼地把配置和日志挑出来，稍不注意就丢了生产配置。**目录分家，是为了让运维动作可以按类型批量处理。**

### 查漏补缺：usrmerge 与 `ls -l /` 的小秘密

打开现代发行版（Ubuntu 20.04+、Debian 11+、RHEL 8+ 等）的根目录，你会看到这样的输出：

```bash
ls -l /
```

```text
lrwxrwxrwx  1 root root    7 ... bin -> usr/bin
lrwxrwxrwx  1 root root    7 ... lib -> usr/lib
lrwxrwxrwx  1 root root    9 ... sbin -> usr/sbin
drwxr-xr-x 12 root root 4096 ... usr
```

`/bin`、`/sbin`、`/lib` 已经是指向 `/usr/bin` 等的**软链接**。这个做法叫 **usrmerge**：把基础命令统一收拢到 `/usr` 下，老的顶层路径只保留兼容。第五章讲软链接时，这个例子会重新出现。

### 查漏补缺：`/var/log` 写满，服务为什么会「静默挂掉」

这是生产里最高频的事故之一。日志目录所在的分区写满后，很多服务不会崩溃报错，而是**写日志失败，然后卡住或降级**，监控上只看到接口超时。排查的第一步不是看代码，而是：

```bash
df -h /var
```

后面第七章会把 `df` 和 `du` 的关系讲透，这里先记住：**`/var` 是最需要单独划分分区、并配置日志轮转的目录。**

> **面试官**：`/etc`、`/var`、`/opt` 分别放什么？设计依据是什么？
>
> **标准答案**：`/etc` 放配置，人会修改、程序启动时读取；`/var` 放运行中会变化的数据，比如日志、缓存、数据库文件；`/opt` 放第三方独立打包的大型软件，自成一套目录结构。设计依据是数据的生命周期：会不会变、谁来管、需不需要备份，决定了它应该放哪里。
>
> **加分答案**：能补一句「这种分离让备份、升级、磁盘告警可以按类型处理」。如果能再举一个 HIS 的例子，把 `/opt`、`/etc`、`/var/log` 的职责说清，就能体现你真的做过生产运维，而不是背定义。

---

## 📄 一切皆文件：一个抽象换来的全部排查能力

Linux 有一条贯穿始终的设计哲学：**一切皆文件**。硬盘是文件，键盘是文件，一个正在运行的进程也可以通过文件来观察。

### 设备、进程、内核参数都是文件

| 对象 | 对应的文件路径 | 你能用什么读写它 |
|---|---|---|
| 硬盘 | `/dev/sda` | `dd`、`fdisk`（危险，需要谨慎） |
| 空设备 | `/dev/null` | `echo hi > /dev/null` 把输出丢弃 |
| 进程 | `/proc/<PID>/status` | `cat`、`grep` |
| 内存信息 | `/proc/meminfo` | `cat`、`free` 的底层数据来源 |
| 网卡 MAC | `/sys/class/net/eth0/address` | `cat` |
| 内核参数 | `/proc/sys/net/ipv4/ip_forward` | `cat` 读，`echo` 写 |

这些路径不是普通的磁盘文件，而是内核提供的**接口**。你用 `cat` 读它，内核就把当前状态吐给你；你用 `echo` 写它，内核就改变对应的行为。

### 现场演示：用 cat 读内核状态

```bash
cat /proc/1/status | head -5
cat /proc/meminfo | head -3
cat /sys/class/net/eth0/address
```

`/proc/1/status` 是 PID 为 1 的进程（通常是 `systemd` 或 `init`）的状态；`/proc/meminfo` 是内存使用情况；`/sys/class/net/eth0/address` 是网卡的 MAC 地址（网卡名称在不同机器上可能是 `ens33` 等，需要替换）。

再看一个反向的例子：内核参数 `ip_forward` 控制是否允许转发 IP 包，默认关闭。

```bash
cat /proc/sys/net/ipv4/ip_forward
echo 1 > /proc/sys/net/ipv4/ip_forward
```

第二条命令需要 root 权限，会立即生效，但重启后失效。持久化要写进 `/etc/sysctl.conf` 或 `/etc/sysctl.d/` 下的文件。这一点也说明了 FHS 的分工：**运行时改动走 `/proc`，持久化配置走 `/etc`。**

### `/proc` 与 `/sys` 是虚拟文件系统

它们和 `/home`、`/etc` 最大的区别是：**不占磁盘空间**。在 `df -h` 里，`/proc` 显示的大小是 0。它们的内容是内核在你读的那一刻生成的，不是存储在硬盘上的。

这个特性带来两个结论：

- 它是**实时**的：每次读到的都是当前状态，而不是某个时间点的快照。
- 它是排查的入口：`/proc/<PID>/` 下面有进程的打开文件、内存映射、工作目录等信息，后面所有的进程排查都要从这里找线索。

### 文件类型看第一个字符，不看扩展名

Linux 不靠扩展名判断文件类型。`ls -l` 第一列的第一个字符就是类型：

| 首字符 | 类型 | 举例 |
|---|---|---|
| `-` | 普通文件 | 日志、文本、二进制程序 |
| `d` | 目录 | `/etc` |
| `l` | 符号链接 | `/bin -> usr/bin` |
| `c` | 字符设备 | `/dev/null`、`/dev/tty` |
| `b` | 块设备 | `/dev/sda` |
| `p` | 命名管道 | 进程间通信用的 FIFO |
| `s` | 套接字（socket） | `/var/run/docker.sock` |

所以 `.sh`、`.conf`、`.rpm` 这些扩展名，是**给人看的约定**。删掉 `deploy.sh` 的后缀改成 `deploy`，它照样可以执行，只要有 `x` 权限且开头有正确的解释器声明。笔记里列的那些扩展名，是为了让管理员一眼看出用途，系统本身并不依赖它们。

### 查漏补缺：大小写敏感、`file` 命令与扩展名的真实分工

笔记在对比 Windows 时还提了两条，日常里极易被忽略，但每一条都能变成线上事故：

- **Linux 严格区分大小写。** `App.log` 和 `app.log` 是两个文件，`/etc/Nginx` 和 `/etc/nginx` 是两个路径。三个高频翻车场景：从 Windows/Mac 拷过来的部署脚本路径大小写写错；MySQL 在 Linux 上表名默认区分大小写（`lower_case_table_names=0`），开发在大小写不敏感的系统上建了 `Users` 表，上线后 SQL 写 `users` 就报「表不存在」；在大小写不敏感的文件系统上，只改文件名大小写的重命名会被 Git 当成「没有变化」，要用 `git mv a.txt A.txt` 才能提进仓库。
- **Windows 的可执行文件不能直接在 Linux 上跑。** 这不是扩展名问题，而是系统调用和动态库完全不同：`.exe` 依赖 Win32 API 和 `kernel32.dll` 这一套，Linux 提供的是 POSIX 接口。Wine 是兼容层（把调用翻译过去），不是虚拟机；WSL 则是干脆在 Windows 上跑了真实的 Linux 内核。容器时代这条更明显：Linux 镜像里的程序只能是 Linux 程序，Windows 容器的宿主必须是 Windows。
- **服务器默认不带图形界面，这是刻意的。** 同配置的机器，跑一套 GNOME 桌面要多吃几百 MB 内存和一整批常驻进程；更重要的是，图形栈（X11、桌面会话、显示管理器）是攻击面里占比很大的一块。所以服务器装的经常只是「最小化安装（Minimal）」，只有字符界面。这也是 SSH 成为运维标配的原因：绝大多数操作只要一个 shell 就够了，图形界面在需要时再单独装。

还有一条：**判断文件类型靠内容，不靠后缀。** 拿不准一个文件是什么，用 `file`，它读的是文件头部的**魔数**（magic number）：

```bash
file /usr/bin/ls        # ELF 64-bit LSB executable
file /etc/hosts         # ASCII text
file deploy             # Bourne-Again shell script, ASCII text executable
```

所以「去掉 `.sh` 后缀就跑不起来」是错觉——只要还有 `x` 权限、开头还有 `#!/bin/bash`，它照样执行；反过来，一个叫 `deploy.sh` 的纯文本文件，没有 `x` 权限就是跑不了。**权限决定能不能执行，内容决定怎么执行，后缀只决定人怎么读。**

> **面试官**：请讲一个「一切皆文件」在真实排查中帮到你的例子。
>
> **标准答案**：服务进程 CPU 异常，可以先 `ls -l /proc/<PID>/fd` 看它打开了哪些文件和网络连接，再 `cat /proc/<PID>/status` 看内存状态。不需要安装额外工具，因为观察进程的接口本身就是文件。
>
> **加分答案**：能补一句「容器的资源限制、内核参数调优，本质上也都是对 `/proc` 和 `/sys` 的读写」。这说明你理解的是抽象层，而不只是某个命令。

---

## 🧬 inode：文件名只是一张映射表里的一行

### 文件到底是什么

先破一个直觉：很多人以为「文件 = 文件名 + 内容」。这是错的。在 Linux 的文件系统里，一个普通文件由三部分组成：

- **目录项**：记录「文件名 → inode 号」的映射，存放在目录的数据块里
- **inode**：存放这个文件的元信息（权限、所有者、大小、时间戳、链接数）以及数据块的位置指针
- **数据块**：真正的文件内容

这里的关键是：**inode 里没有文件名**。文件名只存在于目录项里。这一条解释了后面所有的链接、删除和改名行为。

读一个文件，系统走的是这样一条链：

```text
目录项（文件名 a.txt） → inode 1310733（权限/所有者/大小/数据块指针） → 数据块（文件内容）
```

**文件名只在这条链的第一步出现一次，之后全程只认 inode 号。** 这也是为什么「改名」和「同一分区内移动」只要改目录项那一行，几乎不碰数据。

### 用 stat 逐行读

```bash
stat /etc/hosts
```

```text
  File: /etc/hosts
  Size: 221       	Blocks: 8          IO Block: 4096   regular file
Device: 803h/2051d	Inode: 1310733     Links: 1
Access: (0644/-rw-r--r--)  Uid: (    0/    root)   Gid: (    0/    root)
Access: 2026-11-18 09:12:01.000000000 +0800
Modify: 2026-11-10 17:30:45.000000000 +0800
Change: 2026-11-10 17:30:45.000000000 +0800
```

逐行看：

- `Inode`：inode 号，在同一个文件系统内唯一。
- `Links`：硬链接计数，即有多少个目录项指向这个 inode。
- `Blocks` 和 `IO Block`：占用的块数，以及文件系统的块大小。
- 三个时间戳最容易混淆：

| 时间戳 | 含义 | 什么操作会更新 |
|---|---|---|
| `Access`（atime） | 最后访问时间 | 读取文件内容 |
| `Modify`（mtime） | 最后修改内容的时间 | 写入文件内容 |
| `Change`（ctime） | inode 元信息最后变化的时间 | 修改权限、所有者、链接数，也包括修改内容 |

注意 `ctime` 不是「创建时间」。Linux 里几乎没有常规意义上的创建时间（部分文件系统有 `birth time`，但 `stat` 不一定显示）。这是很多人误用 `find -ctime` 的原因。

### ls -li 与 ls -l 的对照

```bash
ls -li /etc/hosts
```

```text
1310733 -rw-r--r-- 1 root root 221 Nov 10 17:30 /etc/hosts
```

第一列 `1310733` 就是 inode 号，`-rw-r--r--` 是类型和权限，紧跟的 `1` 是硬链接计数，之后依次是所有者、所属组、大小、修改时间和文件名。

### 查漏补缺：为什么目录的链接计数至少是 2

用 `-d` 看一个目录本身，链接计数从来不是 1：

```bash
ls -ld /var /var/log /var/log/nginx
```

```text
drwxr-xr-x 14 root root 4096 Nov 18 09:00 /var
drwxrwxr-x 12 root root 4096 Nov 18 09:00 /var/log
drwxr-xr-x  2 root root 4096 Nov 10 17:30 /var/log/nginx
```

规律是：**目录的链接数 = 它直接子目录的数量 + 2**。`/var/log/nginx` 没有任何子目录，所以链接数是 `2`；`/var` 有 12 个直接子目录，链接数就是 `14`。多出来的两个，是目录里的 `.`（指向自己）和 `..`（指向父目录）——它们不是特殊符号，而是货真价实的硬链接目录项。每 `mkdir` 一个子目录，父目录就多一个来自该子目录的 `..`，链接数加 1。反过来，看到某个目录的链接数，也能反推它有多少个直接子目录。

这条也解释了「为什么目录不能做硬链接」：给目录建硬链接会让目录树出现环，`find`、`du`、备份程序都可能陷进死循环。内核直接禁止（`ln -d` 只允许超级用户尝试，且多数系统仍会失败），软链接则没有这个限制，因为它只是路径字符串，不参与 inode 计数。

### 删除文件的真实过程

`rm` 删除的并不是数据本身，而是**删掉目录项，并把 inode 的链接数减一**。只有当链接数减到 0，并且没有任何进程打开它，系统才会真正释放数据块。

这就解释了一个生产上的经典事故：

```bash
rm -f /var/log/his-api/app.log
df -h /var
```

如果有进程还在往 `app.log` 里写，那么 `df` 显示的空间不会释放。进程持有的是 inode 的引用，文件名已经没了，数据还在。排查方法是：

```bash
lsof +L1
```

这条命令列出链接数小于 1（即已删除）但仍被打开的文件。找到对应进程后，重启该服务，空间就会释放。第七章「df 与 du 不一致」会回到这个机制。

### 查漏补缺：inode 耗尽，`df -h` 有空间也写不进去

这是笔记里完全没有、但面试和生产都高频的一点。

inode 的数量在**格式化时就固定了**。一个分区可以有空闲的数据块，却已经没有空闲的 inode 可用。此时写入新文件会报：

```text
No space left on device
```

而 `df -h` 显示还有很多空间。这时要用 `df -i` 看 inode 的使用情况：

```bash
df -i /var
```

```text
Filesystem      Inodes   IUsed    IFree IUse% Mounted on
/dev/sda3      1310720 1310720        0  100% /var
```

`IUse%` 达到 100%，就是 inode 耗尽。典型的诱因是海量小文件：PHP 的 session 文件、缓存目录、邮件队列、大量的临时文件。它们每个只有几 KB，但每个都占一个 inode。

不同文件系统的处理方式也不同：ext4（Debian 系默认）在格式化时按比例预分配 inode 数量，之后不能动态增加；XFS（RHEL 系默认）则按需动态分配 inode，不容易因为 inode 数量在格式化时定死而耗尽。这也是为什么「海量小文件」场景下，选型时要考虑文件系统。

> **面试官**：请解释 inode 和文件名的关系。
>
> **标准答案**：文件名只存在于目录项中，目录项记录的是「文件名 → inode 号」。inode 存放文件的元信息和数据块位置，不存文件名。所以同一个 inode 可以被多个文件名指向，也就是硬链接。删除文件本质是删除目录项并把链接数减一，只有链接数为 0 且无进程占用，数据才会释放。
>
> **加分答案**：能补一句「`df -h` 有空间但写入失败，要查的是 `df -i`，因为 inode 数量在格式化时就定了」。这句话能直接体现你排查过真实的生产问题。

---

## 🔗 硬链接与软链接：同一个 inode，还是同一个字符串

### 先做一组实验

在一个空目录里演示三件事：创建硬链接、创建软链接、删除源文件后两者的变化。

```bash
mkdir -p /tmp/linkdemo && cd /tmp/linkdemo
echo "his-api v1" > a.txt
ln a.txt b.txt
ln -s a.txt c.txt
ls -li
```

```text
1310801 -rw-r--r-- 2 robin robin 11 Nov 18 10:00 a.txt
1310801 -rw-r--r-- 2 robin robin 11 Nov 18 10:00 b.txt
1310802 lrwxrwxrwx 1 robin robin  5 Nov 18 10:00 c.txt -> a.txt
```

观察三处：

- `a.txt` 和 `b.txt` 的 inode 号相同（`1310801`），链接计数都是 2。它们在系统里是同一个文件，只是有两个名字。
- `c.txt` 有自己的 inode（`1310802`），类型是 `l`，指向的是字符串 `a.txt`。
- 软链接大小是 5，正好是字符串 `a.txt` 的长度。这说明它的数据块里存的只是目标路径。

接着删除源文件：

```bash
rm a.txt
cat b.txt
cat c.txt
```

```text
his-api v1
cat: c.txt: No such file or directory
```

`b.txt` 仍然能读，因为它的 inode 还在，数据没有释放。`c.txt` 失效，因为它存的字符串 `a.txt` 已经找不到目标，这种状态叫**悬空链接（dangling symlink）**。

### 两种链接的对照

| 维度 | 硬链接 | 软链接 |
|---|---|---|
| 本质 | 多个目录项指向同一个 inode | 独立 inode，内容是目标路径字符串 |
| 跨文件系统 | 不能 | 可以 |
| 链接目录 | 不能（普通用户不允许；root 也会因 `..` 循环风险被禁止） | 可以 |
| 源文件删除后 | 数据仍在，只要还有一个硬链接 | 悬空，失效 |
| 权限显示 | 与源文件相同 | 永远是 `lrwxrwxrwx` |
| 判断同一文件 | inode 号相同 | 看 `ls -l` 的箭头，或 `readlink` |

下图把硬链接的本质画得很直接：两个目录项指向同一个 inode，链接计数是 2。

![硬链接：a.txt 与 b.txt 两个目录项指向同一个 inode，链接计数为 2，删除其中一个名字不影响数据](https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Hard_Link_Illustration.svg/314px-Hard_Link_Illustration.svg.png)

跨文件系统的错误长这样：

```bash
ln /data/a.txt /home/robin/b.txt
```

```text
ln: failed to create hard link '/home/robin/b.txt' => '/data/a.txt': Invalid cross-device link
```

这个报错的原因是：硬链接依赖 inode 号，而 inode 号只在同一个文件系统内唯一。`/data` 和 `/home` 如果是两个分区，就做不了硬链接。

### 两条笔记里的坑，要讲透

**坑一：软链接的 `777` 是占位，不是真实权限。** `lrwxrwxrwx` 看起来很危险，但真正决定能否读写的是目标文件的权限。对软链接执行 `chmod`，实际改的也是目标文件（部分系统会报错，行为取决于具体命令）。

**坑二：软链接的相对路径，解析基准是链接所在目录，不是当前目录。** 笔记里写「软链接源文件必须写绝对路径」，这一条需要修正：绝对路径和相对路径都可以用，关键在于相对路径如何解析。

```bash
cd /etc/app
ln -s ../data/config.yml config.yml
```

这条命令在 `/etc/app` 下创建了 `config.yml`，它指向的是 `/etc/data/config.yml`，而不是 `/etc/app/../data/config.yml` 以外的某个位置。这里 `..` 相对的是链接所在的 `/etc/app`，所以解析结果是 `/etc/data/config.yml`。如果你在 `/root` 下执行这条命令，链接依然创建在链接所在的位置，只是解析基准不会因为你当前在哪个目录而改变。

最稳妥的做法是：**需要跨目录或需要长期稳定的链接，用绝对路径；需要随目录整体迁移的链接，用相对路径。**

### 查漏补缺：发布目录的 current 软链，是部署的基本套路

这是本章最有生产价值的增量。很多团队的发布目录长这样：

```text
/opt/his-api/releases/20261118-1030/
/opt/his-api/releases/20261115-0900/
/opt/his-api/current -> releases/20261118-1030
```

`current` 是一个软链接，指向当前正在运行的版本。切换版本时，不需要停服、覆盖文件，只需要：

```bash
ln -sfn /opt/his-api/releases/20261115-0900 /opt/his-api/current
systemctl restart his-api
```

`ln -sfn` 中的 `-f` 强制覆盖已存在的链接，`-n` 把已经是软链接的目标当作文件本身处理，避免误把新链接建在旧目标目录里（注意 `-n` 是 GNU ln 的写法，macOS/BSD 的 `ln` 对应选项是 `-h`）。这套做法也是 Capistrano 一类部署工具的核心思路，Kubernetes 挂载 ConfigMap 时也用到了类似的符号链接机制。

另一个实用命令是用 inode 反查硬链接：

```bash
find / -xdev -inum 1310801
```

`-xdev` 限制在当前文件系统内搜索，避免跨分区扫描。这条命令能找出同一个 inode 的所有名字，排查「为什么删了一个文件空间没释放」时很有用。

> **面试官**：硬链接和软链接的本质区别是什么？
>
> **标准答案**：硬链接是多个目录项指向同一个 inode，它们地位平等，删除一个名字不影响数据；只能在同一个文件系统内创建，不能链接目录。软链接有自己独立的 inode，内容是目标路径字符串，可以跨文件系统、可以链接目录，但目标删除后会悬空。
>
> **加分答案**：能补一句判断方法——用 `ls -i` 对比 inode 号，相同就是硬链接；看到 `->` 箭头，就是软链接。再补一句发布场景的 `current` 软链，说明你不只懂概念，还知道它在生产上怎么用。

---

## 🔐 权限位：逐位拆解 `drwxr-xr-x`

### 十个字符怎么读

`ls -l` 第一列是 10 个字符，拆开是这样：

| 字符位置 | 内容 | 含义 |
|---|---|---|
| 第 1 位 | d | 文件类型：目录 |
| 第 2–4 位 | rwx | 所有者（owner）的权限 |
| 第 5–7 位 | r-x | 所属组（group）的权限 |
| 第 8–10 位 | r-x | 其他人（other）的权限 |

第一位是类型（前面讲过的 `d`、`-`、`l` 等），后面九位分成三组，每组三个字符，分别代表读（r）、写（w）、执行（x）。没有权限的位置用 `-` 占位。

三组对应三类身份：**所有者、所属组、其他人**。注意这是三类身份，不是三种「权限等级」。

### 短路检查：身份命中就只看那一组

这是高频考点，也是「我明明给 other 开了 x，为什么还是执行不了」的根因。

Linux 判断权限时，按以下顺序检查，**命中哪一类身份，就只看那一组，后面的不再看**：

- 如果你是文件的所有者，只看 owner 那三位。
- 如果你不是所有者，但属于所属组，只看 group 那三位。
- 以上都不是，只看 other 那三位。

举个例子，文件权限是 `-rwxr--rwx`，所有者是 `root`，你以 `root` 身份执行它：

- 你是所有者，只看 owner 的 `rwx`，有执行权限，能执行。

反过来，文件权限是 `-r--rwxrwx`，所有者是 `root`，你以普通用户身份执行：

- 你不是所有者，也不在所属组里（假设组也不是你的），进入 other 检查，other 有 `rwx`，能执行。

再看一个典型陷阱：文件是 `-rw-rwxrwx`，所有者是 `root`，你以 `root` 身份执行。owner 位只有 `rw-`，没有 `x`。由于命中了 owner，系统只看 owner 位，直接拒绝执行，即使 group 和 other 都有 `x`。这就是「短路」。

### 目录的 x 与文件的 x，语义完全不同

这是最容易混淆的一点。同一个字母 `x`，对文件和目录的意义不一样：

| 权限 | 对文件 | 对目录 |
|---|---|---|
| `r` | 读取内容 | 列出目录里的文件名（`ls dir`） |
| `w` | 修改内容 | 新增、删除、重命名目录里的条目 |
| `x` | 执行 | 进入目录，访问目录里的 inode（`cd dir`、`cat dir/file`） |

由此产生两个常见现象：

- **有 `r` 没有 `x` 的目录**：`ls dir` 能看到文件名，但 `cat dir/file` 报 `Permission denied`。因为能看名字，但进不去。
- **有 `x` 没有 `r` 的目录**：`ls dir` 报错，但如果你知道文件名，`cat dir/known.txt` 仍然能读。因为只能「进门」，不能「看目录表」。

这也解释了为什么目录权限常设为 `755`，而不是 `644`：目录需要 `x` 才能被访问。

### chmod 的两种写法

数字模式，每组三位用一个八进制数表示，`r=4`、`w=2`、`x=1`：

```bash
chmod 750 /opt/his-api
```

`750` 拆开是 `rwx` `r-x` `---`，即所有者全权限，所属组读和进入，其他人无权限。

符号模式，适合只改其中一项：

```bash
chmod g+w /var/log/his-api
chmod o-rwx /etc/his-api/secret.conf
```

`g+w` 给所属组增加写权限，`o-rwx` 去掉其他人的所有权限。生产上处理配置文件时，最好用符号模式精确修改，避免一把梭地 `chmod -R 777`。

### umask：新文件的默认权限从哪来

新建文件时，系统不会直接给 `666`，而是按 **`666 & ~umask`**（目录则是 `777 & ~umask`）计算。默认 `umask` 通常是 `022`：

- 新文件：`666 & ~022` = `644`，即 `-rw-r--r--`
- 新目录：`777 & ~022` = `755`，即 `drwxr-xr-x`

```bash
umask
```

```text
0022
```

如果你希望团队成员共享某个目录下新建的文件，可以把对应用户的 `umask` 调整为 `002`，这样新文件是 `664`，所属组有写权限。

### 查漏补缺：权限列末尾的 `+` 与 `@`

仔细看 `ls -l` 的权限列，有时末尾会多出一个字符：

- `+`：表示存在 **ACL（访问控制列表）**，能为指定用户或组单独设置权限，超出三组 rwx 的粒度。
- `.`：表示存在 **SELinux 安全上下文**（RHEL 系默认开启）。
- `@`：在 macOS 上表示存在扩展属性（xattr），笔记里那张 macOS 截图就是这个情况。

这些标记说明「普通的九位权限不是全部的权限」。SUID、SGID、Sticky 等特殊位，以及 ACL 和 SELinux 的细则，会在后续的安全相关文章里展开，这里只要求你看到这些符号时知道「还有别的机制在起作用」。

> **面试官**：目录的 x 权限和文件的 x 权限有什么区别？
>
> **标准答案**：文件的 x 表示可以执行；目录的 x 表示可以进入目录，访问其中的 inode，`cd` 和访问目录内的文件都需要它。目录的 r 表示能列出文件名，两者是独立的。所以「有 r 无 x」的目录，会出现「能看到文件名，却打不开文件」的现象。
>
> **加分答案**：能补一句「权限检查是短路的，命中 owner 就不看 other」，并举例说明「给 other 开了 x 仍然执行失败」的原因。这两点合起来，才是真正理解了权限模型。

---

## 磁盘、分区与挂载：`df` 的数字从哪来

这一章压缩了笔记中的磁盘原理和安装过程。安装向导的截图（分区选择、软件选择、网络配置等）按决策只保留要点，安装过程略。原笔记的完整截图仍在源文件中，需要时可以回去查。

### 硬件在 Linux 里叫什么

Linux 会自动识别硬件，并以设备文件的形式放在 `/dev` 下：

| 硬件 | 设备文件名 |
|---|---|
| IDE 硬盘 | `/dev/hd[a-d]` |
| SCSI/SATA/USB 硬盘 | `/dev/sd[a-p]` |
| 光驱 | `/dev/cdrom` 或 `/dev/sr0` |
| 软盘 | `/dev/fd[0-1]` |
| 打印机（25 针） | `/dev/lp[0-2]` |
| 打印机（USB） | `/dev/usb/lp[0-15]` |
| 鼠标 | `/dev/mouse`（通常是指向 `/dev/input/mouse0` 的软链接） |

命名规则是按发现顺序分配：第一块 SATA 硬盘是 `sda`，它的第一个分区是 `sda1`，以此类推。注意：**这个名字不是稳定的**，插拔设备、调整 BIOS 顺序后可能变化，所以生产上配置 `fstab` 时应该用 UUID 而不是设备名。

### 扇区、块与簇：三个层级的单位，别混为一谈

在讲 MBR 之前，先把三个「存储最小单位」分清，面试里常被追问「块和扇区有什么区别」：

| 单位 | 属于谁 | 典型大小 | 说明 |
|---|---|---|---|
| 扇区（sector） | 硬盘硬件 | 512 B（新盘物理扇区常为 4 KB，称 4Kn） | 硬盘上最小的**读写**单位，由硬件决定，操作系统改不了 |
| 块（block） | 文件系统 | 4 KB（`stat` 里的 `IO Block`） | 文件系统分配空间的单位，一个块通常等于 8 个传统扇区 |
| 簇（cluster） | Windows 的文件系统 | 4 KB 起，随分区大小变化 | 微软体系的术语，FAT/NTFS 里「一组扇区」的分配单位 |

由此得到三个常见结论：

- **一个 1 字节的文件也占一个块。** 所以 `du` 统计的永远比 `ls -l` 显示的实际内容大，差额就是块内碎片（小文件越多，浪费越多）。
- **物理扇区与逻辑扇区不是一回事。** 操作系统看到的是逻辑扇区（默认 512 B），硬盘内部的物理扇区可能是 4 KB。中间这层映射还承担了**坏扇区重映射**：某个物理扇区坏了，硬盘固件会把逻辑地址悄悄重定向到备用扇区，系统层完全无感，硬盘寿命因此延长——但坏道数量可以从 SMART 信息里看出来。
- **「块」在 Linux 文档里就对应 Windows 的「簇」。** 换系统时不要被两个词绕晕。

### 分区与 MBR

硬盘的前 512 个字节叫 **主引导记录（MBR）**。它的结构大致是：

- 前 446 字节：引导代码，负责把控制权交给激活分区。
- 中间 64 字节：**分区表**，最多 4 项，每项 16 字节，记录每个主分区的类型、起止位置和扇区数。
- 最后 2 字节：签名 `0x55AA`，表明这个磁盘可以用于启动。

那 16 个字节的每一项是这样排的，知道它才能看懂 `fdisk -l` 里那些奇怪的数字：

| 字节偏移 | 长度 | 含义 |
|---|---|---|
| 0 | 1 | 分区状态：`0x80` 表示激活分区（可引导），`0x00` 表示普通分区。**四个分区里只能有一个是 `0x80`** |
| 1–3 | 3 | 分区起始的物理地址：柱面（Cylinder）、磁头（Heads）、扇区号（Sector），即 CHS 寻址 |
| 4 | 1 | 分区类型：`0x83` Linux、`0x82` Linux swap、`0x8e` Linux LVM、`0x07` NTFS、`0x0b` FAT32 |
| 5–7 | 3 | 分区结束的物理地址（同样 CHS） |
| 8–11 | 4 | 起始扇区的 **LBA**（逻辑块地址），现代系统实际用的是这个 |
| 12–15 | 4 | 该分区的扇区总数 |

两个结论：

- **改 `fdisk` 里的 `82` 就是改这张表的第 4 个字节。** 所以「把分区类型改成 swap」不是格式化，只是打了个标签告诉系统「这块是 swap」，真正的格式化是 `mkswap`。
- **CHS 那 3 个字节是很老的寻址方式，最大只能摸到约 8 GB。** 今天真正起作用的是后面 4 字节的 LBA 扇区数：`2^32 × 512 B = 2 TB`，这正是 MBR 的容量天花板。所以「MBR 最多 2 TB」不是分区表项数的限制，而是**记录扇区数的位宽**的限制——扩容到 4 字节以上，就是 GPT 做的事之一。

启动流程是：BIOS 自检后，读取启动设备的 MBR，执行引导代码，找到激活分区，再由 VBR（卷引导记录）加载内核，内核启动后第一个运行的进程是 `init`（或 `systemd`），PID 为 1。

这一条链路值得完整走一遍，因为排查「服务器起不来」时，你判断的是「它卡在哪一段」：

```text
通电 → BIOS/UEFI 读取 ROM 中的固件程序
     → POST 硬件自检（内存、CPU、显卡；失败时主板蜂鸣）
     → 按「启动顺序（Boot Sequence）」逐个尝试设备
     → 读取该设备第一个扇区（512 B = MBR），检查末两字节是否为 0x55AA
     → 是则执行 MBR 里的引导代码，转入「激活分区」的第一个扇区（VBR）
     → 引导程序（GRUB/LILO）加载 /boot 下的内核（vmlinuz-*）与 initramfs
     → 内核接管硬件，挂载真正的根文件系统
     → 启动 PID 1：SysVinit 时代是 /sbin/init 读 /etc/inittab，现在多为 systemd
     → 按配置启动各项服务，最后拉起登录程序（/bin/login 或 getty），出现登录界面
```

两个容易被问倒的点：

- **`0x55AA` 校验失败会怎样？** 控制权直接转交给启动顺序里的下一台设备。这就是为什么一台装了系统的机器，插着 U 盘却总从 U 盘启动——不是系统坏了，是启动顺序把它排在了前面。
- **PID 1 是 `init` 还是 `systemd`？** 两者都是 PID 1。SysVinit 用 `/etc/inittab` 定义**运行级别**（runlevel 0–6：0 关机、1 单用户、3 多用户文本、5 图形界面、6 重启），现代系统用 systemd 的 **target** 取代了运行级别（`multi-user.target` 对应 3，`graphical.target` 对应 5），`init 0` / `init 6` 依然可用，是 systemd 提供的兼容接口。笔记里把 `inittab` 写成了 `initab`，是拼写笔误。

> **注意**：这里讲的是 **Legacy BIOS + MBR** 的老链路。今天的服务器多数是 **UEFI + GPT**：固件直接读 GPT 里的 **ESP 分区（EFI System Partition，通常是 `/boot/efi`，FAT32 格式）**，加载其中的 `.efi` 引导文件，不再有「MBR 引导代码」这一环，秒开、支持 2 TB 以上磁盘、可签名校验（Secure Boot）。「MBR 引导代码 → VBR」这一步在新机器上已经不存在了。

这也顺带解释了一个 FHS 上的疑问：`/boot` 为什么值得单独分区？因为内核和 initramfs 都在里面，根文件系统的驱动模块也在 initramfs 里——`/boot` 写满或损坏，系统连「启动到能修」的机会都没有。

### 查漏补缺：系统起不来时，安装盘就是最好的救援工具

上面这条链路任何一段断了，系统都起不来。这时候的正确做法不是重装，而是**用安装镜像启动，进入救援模式**。RHEL/CentOS 安装菜单里那几个看起来很老的选项，其实各有明确用途：

```text
Install or upgrade an existing system   安装或升级
Install system with basic video driver  用最基础的显卡驱动安装（图形界面花屏时用）
Rescue installed system                 救援模式——不装系统，把你坏掉的系统挂到 /mnt/sysimage
Boot from local drive                   跳过光盘，从硬盘启动
Memory test                             内存检测
```

**救援模式**是这里最有价值的一项：它加载一个最小系统，把你的根分区挂到 `/mnt/sysimage`，然后给你一个 shell。`/etc/fstab` 写错导致起不来、`grub` 配置损坏、误删了关键库文件，都可以在这里修：

```bash
chroot /mnt/sysimage      # 进入你自己的系统环境，PATH 和工具都恢复成正常系统
vi /etc/fstab             # 修好配置
exit
reboot
```

Debian/Ubuntu 没有同名选项，做法是启动时在 GRUB 里选 `Advanced options` → `recovery mode`，或者用 Live CD 启动后手动 `mount` 根分区再 `chroot`。两条路径的**原理完全一样：换一个能跑的环境，把你的系统当普通目录挂上来修**。理解这一点，比记住菜单项更有用。

熟悉 `systemd` 之后还有更轻的办法：在 GRUB 的内核行末尾加 `systemd.unit=rescue.target`（单用户、只挂根分区）或 `systemd.unit=emergency.target`（更彻底，几乎不启动任何服务），直接进救援 shell 而不必插安装盘。这是「按键进不去」时的常用手段。

由于分区表只有 4 项，传统的划分方式是：

- **主分区**：最多 4 个。
- **扩展分区**：占用一个主分区的位置，里面再划分逻辑分区，且只能有一个。
- **逻辑分区**：编号从 5 开始。

这就是为什么 `fdisk` 里编号 1–4 留给主分区和扩展分区，逻辑分区从 5 开始。

这里有一个笔记里需要修正的说法：原笔记写逻辑分区「最多是 23 个」，这个数字并不准确。Linux 的 `sd` 设备驱动默认每块磁盘最多只识别到 15 个分区（`sda1` 到 `sda15`）。实际能用多少取决于内核和驱动，面试时不必死记这个数字，知道「分区编号和驱动有关」即可。

下图是原笔记中的分区示意，用的是「衣柜」比喻：硬盘是衣柜，主分区和扩展分区是柜子的隔断，逻辑分区是隔断里的抽屉，文件分配表记录每个文件放在哪些格子里。

![衣柜比喻：硬盘如何被划分为主分区、扩展分区和逻辑分区](https://cdn.nlark.com/yuque/0/2021/png/738210/1634615077445-df63cae2-476a-4df8-8c10-4949b0d08c35.png)

### MBR 与 GPT 对比

MBR 的限制在今天已经很明显，于是出现了 GPT（GUID 分区表）：

| 维度 | MBR | GPT |
|---|---|---|
| 最多主分区 | 4 个（加扩展分区） | 128 个 |
| 单分区最大容量 | 2 TB | 理论上 18 EB |
| 分区表位置 | 磁盘开头 512 字节 | 开头和末尾各有一份备份 |
| 配套工具 | `fdisk` | `gdisk`、`parted` |

2 TB 的上限来自 MBR 用 32 位记录扇区数，超过 2 TB 的磁盘必须用 GPT。新购买的大容量硬盘，默认都应该用 GPT。

`fdisk` 也能读 GPT，但改分区表更稳的是 `parted` 或 `gdisk`。用 `parted` 把一块盘改成 GPT 并划两个区的完整流程：

```bash
parted /dev/sdb
```

```text
(parted) mklabel gpt                    # 写入 GPT 分区表，会清空原有分区表
(parted) print                          # 确认 Partition Table: gpt
(parted) mkpart system ext4 0% 2000
(parted) mkpart data   xfs  2000 100%
(parted) quit
```

`mkpart 名称 文件系统类型 起点 终点`，起止点可以写 `0%`、`100%` 或 MB 数。`parted` 里所有操作**立即生效**，没有 `fdisk` 那种 `w` 才落盘的机会，所以在生产机上执行前必须确认设备名。

分完区还要格式化、挂载，这两步和 MBR 盘完全一样——**分区表和文件系统是两件独立的事**，这是新手最容易混的一点：`mklabel gpt` 只是画了格子，`mkfs.xfs` 才是往里装文件系统。

```bash
mkfs.ext4 /dev/sdb1
mkfs.xfs  /dev/sdb2
```

### 格式化：把分区切成块，并建立索引

分区只是划出一块区域，要让它能存文件，还需要**格式化**，即按某种文件系统（ext4、XFS 等）切分数据块，并在分区里建立 inode 表和元数据区。格式化会清空分区里的数据。

```bash
ls -l /dev/sdb*
mkfs.ext4 /dev/sdb1
mkfs -t xfs /dev/sdb2
```

`mkfs.ext4` 和 `mkfs -t ext4` 是等价的写法。格式化之后，inode 数量就定下来了，这正是前面「inode 耗尽」问题的根源。

### 挂载：把目录和分区连起来

Linux 没有 `C:`、`D:` 这种盘符概念。分区要通过**挂载**接入目录树，目录叫**挂载点**。

```bash
mkdir -p /mnt/test
mount /dev/sdb1 /mnt/test
df -h /mnt/test
umount /mnt/test
```

挂载之后，写入 `/mnt/test` 下的文件，实际写入的是 `/dev/sdb1` 分区。卸载后，目录恢复为原来的内容。这就是「挂载点覆盖」的含义，第七节后面讲 `df` 和 `du` 不一致时会用到。

要让挂载在重启后自动生效，需要写入 `/etc/fstab`：

```text
/dev/sdb1   /mnt/test   ext4   defaults   0 0
```

六个字段依次是：设备、挂载点、文件系统类型、挂载选项、dump 备份标记（几乎总是 0）、fsck 检查顺序（根分区为 1，其他为 2 或 0）。

生产建议用 UUID 代替设备名：先用 `blkid /dev/sdb1` 查到 UUID，再写成 `UUID=xxxx-xxxx`。这样即使设备名因插拔而变化，挂载也不会错位。

挂载常用的几个分区，原笔记里的建议依然成立：

- `/`：根分区，必须有。
- `swap`：交换分区，内存不足时的后备。原笔记写「一般为内存的 2 倍，不要超过 2G」，这是多年前的经验值。今天内存普遍很大，swap 大小应该按负载和是否需要休眠来决定，不必机械套用 2 倍。
- `/boot`：启动分区，原笔记建议 200M。单独分区可以避免根分区写满导致系统无法启动。
- `/var`：日志和数据所在分区，建议独立，防止日志写满拖垮系统。

### 一眼看清整块盘：lsblk

`df` 回答「文件系统用了多少」，而要看「这台机器到底有哪几块盘、每块盘分了几个区、分别挂到哪」，更直观的是 `lsblk`：

```bash
lsblk
```

```text
NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINT
sda      8:0    0   40G  0 disk
├─sda1   8:1    0    1G  0 part /boot
├─sda2   8:2    0   20G  0 part /
└─sda3   8:3    0   19G  0 part /var
sdb      8:16   0  100G  0 disk
└─sdb1   8:17   0  100G  0 part /opt/his-api
```

它以树形结构画出「磁盘 → 分区」的层级，`MOUNTPOINT` 列直接标出每个分区挂到了哪。相比 `fdisk -l` 的扇区明细，`lsblk` 更适合快速建立「这块盘长什么样」的整体印象。

加 `-f` 能把文件系统类型和 UUID 一起列出来，正好和上一节「用 UUID 写 `fstab`」的操作呼应：

```bash
lsblk -f
```

```text
NAME   FSTYPE LABEL UUID                                 MOUNTPOINT
sda
├─sda1 ext4         4f2a...                              /boot
├─sda2 xfs          8c1d...                              /
└─sda3 xfs          a3e9...                              /var
```

`FSTYPE` 列直接显示每个分区用的什么文件系统，`UUID` 列就是写进 `fstab` 的那串标识。

### 查漏补缺：挂载光驱、U 盘与「Linux 打不开 NTFS」

挂载不是只有硬盘。光盘和 U 盘是最常见的两个临时挂载场景，也是新人第一次 `mount` 报错的地方：

```bash
# 光驱：ISO9660 是光盘的标准文件系统，设备名现代系统多为 /dev/sr0
mkdir -p /mnt/cdrom
mount -t iso9660 /dev/sr0 /mnt/cdrom
umount /mnt/cdrom

# U 盘：先看清楚它叫什么，再挂
lsblk -f
mount -t vfat /dev/sdb1 /mnt/usb
umount /mnt/usb
```

三个要点：

- **先 `lsblk -f` 确认设备名和文件系统类型，再挂。** 挂错设备比挂不上更危险，尤其在有数据的生产机上。`lsblk -f` 的 `FSTYPE` 列会直接告诉你该用 `vfat`（FAT32）、`exfat` 还是 `ntfs3`。
- **`-t` 可以省略。** 现代 Linux 的 `mount` 会读分区里的文件系统标识自动判断，写 `-t` 只是显式声明，方便排查。
- **NTFS 是「需要额外驱动」，不是「不支持」。** 老内核里 NTFS 只有只读驱动；Linux 5.15 起内核自带了读写驱动 `ntfs3`，`ntfs-3g` 用户态驱动则是兼容性最好的传统方案（Debian/Ubuntu 装 `ntfs-3g` 包即可）。能读不读得到，取决于发行版内核有没有编译/加载 `ntfs3` 模块，`modprobe ntfs3` 可以确认。拷数据这种一次性需求，`ntfs-3g` 最省事；长期使用的数据盘，还是格成 ext4 或 XFS 更稳。

### swap：用 `free` 看交换区

```bash
free -h
```

`Swap` 那一行显示交换区的总量和已用量。临时启用一个 swap 分区的流程是：

```bash
fdisk /dev/sdb
mkswap /dev/sdb3
swapon /dev/sdb3
free -h
swapoff /dev/sdb3
```

`fdisk` 里需要把分区类型改为 `82`（Linux swap），`mkswap` 把分区格式化为交换区，`swapon` 启用它。`swapoff` 关闭，注意关闭前要确认内存够用，否则会引起内存压力。

### 查漏补缺：VMware 网络模式，一句话说清

原笔记对虚拟机网络模式讲了不少细节，这里压缩为三句话：

- **桥接模式**：虚拟机像局域网里的一台独立主机，需要手动配置同网段的 IP。
- **仅主机模式**：虚拟机之间、虚拟机与宿主机互通，但与外网隔离。
- **NAT 模式**：虚拟机借助宿主机访问外网，外部无法主动访问虚拟机。

补三个原笔记里有、但日常最常用的配套概念：

- **三层各有自己的虚拟网络设备**：桥接用 `VMnet0`，仅主机用 `VMnet1`（自带 DHCP），NAT 用 `VMnet8`（自带 DHCP 和 NAT 服务）。网络不通时，先看「虚拟网络编辑器」里对应 VMnet 的配置，比在虚拟机里瞎改 IP 快得多。
- **快照（Snapshot）**：记录某一时刻的整机状态（磁盘 + 内存），随时可以「回滚到那一刻」。做破坏性实验（改分区、改启动参数、练 `rm -rf`）之前先打一个快照，是把「实验」和「事故」区分开的最便宜手段。它的代价是占磁盘，快照链越长越慢，验证完记得删除。
- **克隆（Clone）**：从当前虚拟机或某个快照复制出一台新机器。**链接克隆**共享母盘的只读数据、只记录差异，省空间但离开母盘就不能用；**完整克隆**是彻底独立的副本，占空间但可随意迁移。做集群实验（一主两从）时，完整克隆最不容易出问题。

### 查漏补缺：装完系统的两份「出厂记录」与网卡配置

装完系统别急着敲命令，有两个地方能立刻告诉你「这台机器是怎么装出来的」：

```bash
cat /root/install.log          # 装了哪些软件包、各自什么版本
cat /root/install.log.syslog   # 安装过程中的事件和告警
cat /root/anaconda-ks.cfg      # 安装时做的所有选择，本身就是一份可复用的应答文件
```

第三份尤其有用：`anaconda-ks.cfg` 记录了分区方案、语言、时区、软件组、root 密码加密串。要批量装十台一样的机器，改这个文件就是最简单的一致性方案；要复盘「这台机器当初分了多少区」，它也是唯一的一手证据。这套文件只在 **Anaconda 安装器（RHEL/CentOS/Fedora 系）** 下生成，Debian/Ubuntu 用 `debootstrap`/`subiquity`，没有对应产物。

网卡配置则是一个典型的「FHS 分工」实例——**权限最高、最容易被改、必须持久化的东西，放在 `/etc` 下**：

```bash
cat /etc/sysconfig/network-scripts/ifcfg-eth0
```

| 参数 | 含义 |
|---|---|
| `TYPE=Ethernet` | 网卡类型 |
| `DEVICE=eth0` | 接口名 |
| `ONBOOT=yes` | 开机时是否自动启用这块网卡（默认 `no` 是「装完系统没网」的第一大原因） |
| `BOOTPROTO=static` | 地址获取方式：`static` 静态、`dhcp` 动态、`none` |
| `IPADDR` / `NETMASK` / `GATEWAY` | 静态地址三件套 |
| `HWADDR` | MAC 地址，给这块网卡「上户口」 |
| `DNS1` / `DNS2` | DNS 服务器（老版本写在 `/etc/resolv.conf`） |

改完后重启网络生效：

```bash
ifdown eth0 && ifup eth0     # 只重启这一块网卡
service network restart      # RHEL 6 / 早期 7 的整套网络服务
```

这里有个现实背景必须补一句：**`network-scripts` 这套做法已经是遗留方案**。RHEL 8+ 默认用 **NetworkManager** 管理网络，网卡配置放在 `/etc/NetworkManager/system-connections/`，推荐用 `nmcli` 或 `nmtui` 修改；Debian/Ubuntu 用 `/etc/netplan/*.yaml` 或 `/etc/network/interfaces`。你在老教程里看到的 `ifcfg-eth0` 和 `service network restart`，在 RHEL 8 之后可能根本没有 `network` 服务。判断当前系统用哪套的办法：

```bash
systemctl status NetworkManager
ls /etc/sysconfig/network-scripts/ 2>/dev/null
```

如果目标是「学一次能长期用」，优先学 `nmcli`（`nmcli connection show`、`nmcli device status`），`ifcfg` 只需要看得懂老机器上的文件。

### 「df 满了，du 加起来对不上」怎么查

这是生产排障中最让人困惑的问题之一。`df` 看的是文件系统的块使用情况，`du` 看的是目录下文件的大小之和，两者在以下四种情况下会不一致：

| 原因 | 现象 | 怎么查 |
|---|---|---|
| 文件已删除但仍被进程占用 | `df` 大，`du` 小 | `lsof +L1` |
| 挂载点覆盖了原目录的内容 | `du` 看到的是挂载点下的文件，原目录的数据被遮住，占用了空间却看不见 | `umount` 后再看，或 `mount \| grep` |
| 稀疏文件 | `du` 按实际块统计，`ls -l` 显示的大小可能远大于 `du` | `ls -ls` 对比 |
| 硬链接重复计数 | `du` 只计一次，但 `ls -l` 大小重复 | `du` 默认已按 inode 去重 |

实用的排查动线是：

```bash
df -h
df -i
du -sh /var/* 2>/dev/null | sort -h | tail
lsof +L1
```

依次看：空间够不够、inode 够不够、哪个目录最大、有没有已删除但占用的文件。

`df` 和 `du` 的选项也值得记住：

| 命令 | 常用选项 | 含义 |
|---|---|---|
| `df` | `-h` | 按 1024 进制显示人类可读的大小 |
| `df` | `-H` | 按 1000 进制显示 |
| `df` | `-T` | 显示文件系统类型 |
| `df` | `-i` | 显示 inode 使用情况 |
| `df` | `-l` | 只显示本地文件系统，排除 NFS、CIFS 等网络挂载 |
| `df` | `-a` | 连大小为 0 的伪文件系统（`/proc`、`/sys`）一起显示 |
| `df` | `-t ext4` | 只显示指定类型的文件系统 |
| `df` | `-x tmpfs` | 排除指定类型的文件系统 |
| `du` | `-s` | 只显示总计，不逐项展开 |
| `du` | `-h`、`-k`、`-m` | 单位换算 |
| `du` | `-b` | 以字节为单位统计（等价 `-B1`，同时按 `--apparent-size` 计） |
| `du` | `--si` | 按 1000 进制显示（`du` 没有 `-H` 这个短选项） |

```bash
du -s /etc
du -sh /etc
du --si /etc
```

`df -x tmpfs` 在生产上很实用：容器和 systemd 的机器上会挂几十个 tmpfs，`df -h` 一屏刷满，加 `-x tmpfs -x devtmpfs` 才能一眼看到真正的磁盘分区。

这里有一个特别容易踩的坑：**`-H` 在 `df` 和 `du` 里是两回事**。`df -H` 是 1000 进制（对应 `--si`），但 `du` 的 `-H` 是 `--dereference-args`，含义是「对命令行上直接列出的符号链接，解引用后统计它指向的目标」，跟进制无关。`du` 想要 1000 进制显示，只能用长选项 `--si`。面试里被问到「`du -H` 和 `df -H` 是不是一回事」，答错的人不在少数。

> **面试官**：`df` 显示磁盘满了，但 `du` 加起来对不上，你怎么查？
>
> **标准答案**：先用 `df -h` 和 `df -i` 确认是空间满还是 inode 满，再用 `du -sh` 逐层定位大目录。如果 `du` 加起来比 `df` 小，优先查已删除但被进程占用的文件（`lsof +L1`），然后检查挂载点是否覆盖了原目录的数据。
>
> **加分答案**：能补一句「删除大文件后空间没释放，多半是进程还在写它，重启对应服务即可」，并说明为什么这个机制成立：inode 的数据在链接数为 0 且无进程持有之前不会释放。

---

## 常用命令速查实战：按「你要干什么」分组

原笔记的命令参数表全部保留在这一章，但按你的意图重新组织。每个命令只讲定位和最关键的用法，细节交给 `man`。

### 命令格式与提示符

命令的基本结构是 `命令 [选项] [参数]`。选项可以合并，`ls -ldhi` 等价于分开写的 `-l -d -h -i`；长选项与短选项通常等效，`-a` 和 `--all` 含义一样。

提示符 `[robin@gaowenbindeMacBook-Pro ~]#` 的每一段都有意义：

- `robin`：当前登录用户。
- `gaowenbindeMacBook-Pro`：主机名。
- `~`：当前工作目录，`~` 代表家目录（`root` 是 `/root`，普通用户是 `/home/用户名`）。
- 末尾符号：`#` 表示超级用户，`$` 表示普通用户。

### 查看与列出：ls

```bash
ls -a /etc
ls -l /etc
ls -d /etc
ls -h -l /var/log
ls -i /etc/hosts
```

`-a` 显示隐藏文件（以 `.` 开头的），`-l` 显示详细信息，`-d` 显示目录本身而不是它的内容（`ls /etc` 列的是 `/etc` 里的文件，`ls -d /etc` 只显示 `/etc` 这一项），`-h` 配合 `-l` 把大小显示成 `K`、`M` 等人类可读单位，`-i` 显示 inode 号。

### 文件与目录操作

```bash
mkdir -p /opt/his-api/releases
cd /opt/his-api
pwd
rmdir /tmp/empty
rm -rf /tmp/old-cache
cp -a /etc/nginx /root/nginx.bak
mv old.log archive/
ln -s /opt/his-api/releases/20261118 /opt/his-api/current
```

- `mkdir -p` 递归创建，父目录不存在也一并创建，且目录已存在时不报错。
- `cd` 有相对路径和绝对路径之分：相对路径从当前目录开始算，绝对路径从 `/` 开始。`cd ~` 回家目录，`cd -` 回上一个目录，`cd ..` 回上一级。按 Tab 可以补全。
- `pwd` 显示当前所在的绝对路径。
- `rmdir` 只能删空目录，比 `rm -r` 安全。
- `rm -rf` 是最危险的命令之一。`-r` 递归，`-f` 强制不提示。一个误敲的路径（比如多了一个空格，或变量为空）就可能删掉整个系统。生产上的防护建议是：先用 `ls` 确认路径，变量路径要加判断，比如 `rm -rf "${DIR:?}"`，`DIR` 为空时直接报错而不是删除根目录。
- `cp -a` 等价于 `cp -rpd`：递归复制、保留属性（权限、时间戳、所有者）、保留链接本身。备份配置目录应该用 `-a`。
- `mv` 既能移动也能改名。同一分区内移动是改目录项，速度很快；跨分区则是复制再删除。
- `ln -s` 的用法在第五章已经讲过。

### 查找：locate、whereis、which、find、grep

这几个命令经常被混用，它们解决的是不同问题：

| 命令 | 找什么 | 怎么找 | 特点 |
|---|---|---|---|
| `locate` | 文件名 | 查后台数据库 | 快，但数据库是定期更新的 |
| `whereis` | 命令的可执行文件、源码、手册位置 | 按固定位置查找 | 只对外部命令有效 |
| `which` | 命令在 PATH 中的位置 | 沿 PATH 查找 | 只能找外部命令 |
| `find` | 文件本身 | 实时遍历目录树 | 功能最强，但慢，大范围搜索消耗资源 |
| `grep` | 文件内容 | 逐行匹配正则 | 找内容，不找文件名 |

```bash
locate nginx.conf
updatedb
whereis ls
whereis -b ls
which ls
which cd
```

`locate` 依赖数据库，数据库由 `updatedb` 生成，通常每天更新一次。新建的文件可能搜不到，手动执行 `updatedb` 即可。Debian 系新版本常用 `plocate` 实现，用法相同。

### 查漏补缺：`locate` 搜不到文件，先看它到底索引了什么

`locate` 快，是因为它查的是一张预生成的索引表，而这张表**不是全盘的**——哪些目录进索引、哪些被跳过，由 `/etc/updatedb.conf` 决定：

```bash
cat /etc/updatedb.conf
```

```text
PRUNE_BIND_MOUNTS="yes"
PRUNEFS="9p afs anon_inodefs auto autofs bdev binfmt_misc cgroup cifs coda configfs cpuset debugfs devpts ..."
PRUNENAMES=".git .bzr .hg .svn"
PRUNEPATHS="/tmp /var/spool /media /var/lib/os-prober /var/lib/ceph /home/.ecryptfs"
```

- `PRUNE_BIND_MOUNTS="yes"`：不索引任何 bind mount 进来的内容，避免 `/var/lib/docker` 之类的挂载点被重复扫一遍。
- `PRUNEFS`：不索引的网络与伪文件系统。所以 `locate` 永远找不到 NFS 挂载里的文件。
- `PRUNENAMES`：跳过这些**目录名**（注意是目录，不是文件名）。`.git`、`.svn` 在列，所以你在仓库里 `locate` 某个源码文件会一无所获。
- `PRUNEPATHS`：完全跳过的路径。`/tmp` 默认在列——这正好解释了「我刚在 `/tmp` 建的文件，`locate` 找不到」。

遇到「`locate` 明明该有却没有」，排查顺序是：先跑一次 `updatedb`，仍然没有就看这四个变量。生产上最常见的原因是文件落在大数据盘或网络存储上，而那正是被 `PRUNEFS` / `PRUNEPATHS` 排除掉的地方。

顺带补齐 `whereis` 的两个选项，原笔记只写了 `-b`：`-b` 只查可执行文件，`-m` 只查 man 帮助页。`whereis -bm ls` 两个一起给，比默认输出干净。而 `which` 有时会显示 `ls: aliased to ls --color=auto` 这样一行——这是它在**当前 shell 里**看到了别名。别名的优先级高于 `PATH` 中的可执行文件，这正是「同一个命令在不同人机器上行为不同」的另一个来源（另一个是 `PATH` 里同名命令的顺序）。想一次性看清某个名字到底是别名、函数、内建命令还是外部程序，用 `type -a 命令名`，它会把所有可能逐条列出来。

`which cd` 没有输出，原因是 `cd` 是 shell 的**内建命令**，不是一个独立的可执行文件，它存在于 bash 的代码里，不在 PATH 的任何目录中。这也是 `whereis` 找不到就说明它是内建命令的原因。

PATH 决定了 shell 去哪些目录里找命令，搜索顺序是从左到右：

```bash
echo $PATH
```

```text
/usr/local/bin:/usr/bin:/usr/sbin:/sbin
```

找到第一个匹配项就停止。这意味着如果 `/usr/local/bin` 里也有一个 `ls`，它会优先于 `/usr/bin/ls` 被执行。这是「为什么命令行为和预期不一样」的常见原因之一。

`find` 的基本格式是 `find [搜索范围] [搜索条件]`：

```bash
find / -name aaa.log
find . -name "ab[cdef]"
find / -iname A.log
find /root -user root
find /root -nouser
find /var/log -mtime +5
find /var/log -mtime -5
find . -size +8M
find . -inum 1310801
find /tmp -size +10k -a -size -20k
find /tmp -size +10k -a -size -20k -exec ls -lh {} \;
```

逐条说明：

- `-name` 按文件名匹配，支持通配符 `*`、`?`、`[]`，匹配的是完整文件名。
- `-iname` 忽略大小写。
- `-user` 按所有者查找，`-nouser` 查找没有对应用户的孤儿文件。
- `-mtime` 按修改内容的时间查找，`+5` 表示 5 天以前（不含第 5 天），`-5` 表示 5 天以内，`5` 表示恰好第 5 天。注意 `find` 的时间是按 24 小时为一天计算的。
- `-size` 按大小查找，`k` 小写、`M` 大写。`+8M` 大于 8M，`-8k` 小于 8k。
- `-inum` 按 inode 号查找，用于反查硬链接。
- `-a` 是逻辑与（默认），`-o` 是逻辑或。
- `-exec` 对每个搜索结果执行命令，`{}` 代表找到的文件，`\;` 表示命令结束。

原笔记里有一处注释写的是「查找 /etc 目录」，但命令实际搜索的是 `/tmp`。以命令为准，注释应为 `/tmp`。

`grep` 和 `find` 的区别，是面试和日常里都高频的一个点：

```bash
grep "10" access.log
grep -i "error" app.log
grep -v "healthcheck" access.log
```

`grep` 在文件**内部**搜索，匹配的是内容，支持正则，是包含匹配（只要行里有就行）。`find` 在目录树里搜索，匹配的是文件名或属性，通配符是完全匹配。`-i` 忽略大小写，`-v` 反向，排除匹配的行。

### 帮助：man、whatis、help

```bash
man ls
man -f ls
whatis ls
man 1 ls
man 1p ls
man -k passwd
help cd
```

`man` 手册分成 9 个 section，同一个名字可能在多个 section 出现：

| section | 内容 |
|---|---|
| 1 | 用户命令，如 `ls` |
| 2 | 系统调用，如 `open` |
| 3 | 库函数，如 `printf` |
| 4 | 特殊文件，如设备文件 |
| 5 | 文件格式和配置，如 `passwd` 的格式 |
| 6 | 游戏 |
| 7 | 杂项，如 `inode`、`hier`（FHS 概览） |
| 8 | 系统管理命令，如 `mount` |
| 9 | 内核相关 |

这一点很重要：`man passwd` 默认看的是 section 1（`passwd` 命令），而 `man 5 passwd` 看的是 `/etc/passwd` 文件的格式。写 `man 7 inode` 能看到 inode 的详细说明，这是前面讲的内容的权威来源。

`man -f ls` 和 `whatis ls` 都只显示一句话简介，`man -k passwd` 按关键字搜索所有手册。`help cd` 用来查 shell 内建命令，因为 `man cd` 通常找不到，`cd` 的文档在 bash 的 `help` 里。

`man 1p ls` 的 `p` 表示 POSIX 标准。POSIX（Portable Operating System Interface）定义了操作系统应提供的接口标准，`1p` 页面描述的是符合标准的行为，跨发行版时以它为准。

### 压缩与解压：zip、gzip、bzip2、tar

| 格式 | 工具 | 能压目录 | 备注 |
|---|---|---|---|
| `.zip` | `zip`、`unzip` | 能 | 跨平台，压缩率一般 |
| `.gz` | `gzip`、`gunzip` | 不能 | 速度快，压缩率中等 |
| `.bz2` | `bzip2`、`bunzip2` | 不能 | 压缩率更高，速度慢 |
| `.tar` | `tar` | 能 | 只打包，不压缩 |
| `.tar.gz` | `tar -z` | 能 | 先打包再 gzip |
| `.tar.bz2` | `tar -j` | 能 | 先打包再 bzip2 |

```bash
zip -r book.zip book
unzip book.zip

gzip a.txt
gzip -c yum.txt > yum.txt.gz
gzip -d yum.txt.gz

bzip2 -k a.txt
bzip2 -d a.txt.bz2

tar -cvf zip.tar zip
tar -xvf zip.tar

tar -zcvf zip.tar.gz zip
tar -zxvf zip.tar.gz
tar -jcvf zip.tar.bz2 zip
tar -jxvf zip.tar.bz2
```

`gzip a.txt` 压缩后会删除源文件，加 `-c` 输出到标准输出则保留源文件。`gzip -r` 对目录下的每个文件分别压缩，而不是把目录打成一个包。

为什么常见的是 `.tar.gz` 而不是单独的 `.gz`？**`gzip` 只能压缩单个文件，不能处理目录；`tar` 能把目录打成一个文件，但只打包不压缩。** 两者组合，先 `tar` 打包，再 `gzip` 压缩，就同时解决了「目录」和「压缩」两个需求。`-z` 调用 gzip，`-j` 调用 bzip2，这就是 `.tar.gz` 和 `.tar.bz2` 的由来。

`-c` 创建、`-x` 解压、`-v` 显示过程、`-f` 指定文件名、`-z` 或 `-j` 选择压缩算法。这五个选项的组合记住，基本够用。

补三个生产上高频、但笔记里没有的用法：

```bash
tar -tf app.tar.gz                  # 只看包里有什么，不解压
tar -zxf app.tar.gz -C /opt/release # 解压到指定目录，不要先 cd
tar -zcvf app.tar.gz --exclude=node_modules --exclude=.git .   # 打包时排除目录
```

- **`-t`（list）先看一眼再解压。** 接手一个来路不明的压缩包，`tar -tf` 是零风险的第一动作：能看清顶层目录结构，避免「解压出来一堆文件散在当前目录」或者「包里带着 `../` 路径覆盖了系统文件」（tar 历史上有过这类漏洞，现代 GNU tar 默认会拒绝绝对路径和 `..`）。
- **`-C` 指定解压目标。** 比 `cd` 过去再解压干净，因为 `-C` 只影响 tar 自己的路径解析，脚本里的当前目录不会被改变。
- **`--exclude` 打包时排除。** 只对 `-c` 创建时有效，且路径要**跟在被打包目录的写法后面**——`tar -czf a.tgz myapp --exclude=myapp/node_modules` 才不会连 `node_modules` 一起打进去。这一点踩坑率极高。

顺带纠正笔记里的一处笔误：`bzip2 -k 源文件` 那一行的示例写成了 `gzip -k a.txt`，正确是 `bzip2 -k a.txt`。`-k` 的含义是「保留源文件」，`gzip` 和 `bzip2` 都支持。

### 查看文件：cat、more、head、tail

```bash
cat -n textfile1
more textfile1
head -5 readme.txt
tail -5 readme.txt
tail -f access.log
head -10 file | tail -5
```

- `cat` 把文件内容输出到标准输出，适合短文件。`-n` 给每行编号。
- `more` 分页显示，空格翻页，`b` 回翻，`/` 搜索。
- `head -5` 显示前 5 行，`tail -5` 显示后 5 行。
- `tail -f` 持续读取文件末尾，文件有新内容就输出。它是排查日志的主力命令，`tail -f` 配合 `grep` 可以实时过滤关键字。
- `head -10 file | tail -5` 是管道的组合用法：先取前 10 行，再取其中的后 5 行，也就是第 6 到第 10 行。

注意：`cat` 读大文件会刷屏，线上大日志应该用 `less` 或 `tail`，不要直接 `cat`。

### 登录与用户信息：w、who、last、lastlog

```bash
w
who
last
lastlog
```

- `w`：当前登录的用户，以及他们正在执行的命令、闲置时间、CPU 占用。`TTY` 为 `tty1` 表示本地终端，`pts/0` 表示远程终端（SSH 通常是 `pts`）。
- `who`：当前登录用户的简要信息，只有用户名、终端和登录时间。
- `last`：历史登录记录，包括登录时间、来源 IP 和退出时间。排查「谁在什么时候登录过服务器」时首选它。
- `lastlog`：每个用户最后一次登录的时间和来源，适合快速检查长期没用的账号。

安全排查时，`last` 和 `w` 是第一道检查，发现陌生的 IP 或不认识的用户，要立即核实。

### 关机与重启

```bash
shutdown -r 06:00
shutdown -c
shutdown -h now
init 0
init 6
logout
```

- `shutdown -h` 关机，`-r` 重启，`-c` 取消一个已经排定的关机。原笔记里写的 `shotdown` 是拼写错误，正确的命令是 `shutdown`。
- `init 0` 关机，`init 6` 重启。这两个是 SysVinit 时代的写法，在 systemd 系统上 `init` 仍可用，但推荐直接用 `systemctl poweroff`、`systemctl reboot`。
- `logout` 退出当前登录会话，只对登录 shell 有效。

### 一节串起来：「线上 HIS 响应变慢」的 30 秒初筛

下面这套动线是把前面几章的内容串起来，不需要背，理解每一步在看什么就够了：

```bash
df -h
df -i
du -sh /var/log/* 2>/dev/null | sort -h | tail
tail -f /var/log/his-api/app.log
```

- `df -h`：磁盘空间是否写满。写满时，日志和数据库写入会失败，服务表现为卡顿或超时。
- `df -i`：inode 是否耗尽。有空间却写不进文件，就查这里。
- `du -sh /var/log/*`：哪个日志目录最大，结合 `sort -h` 从小到大排，最后几行就是最大的。
- `tail -f`：实时看应用日志，确认错误是否集中出现。

如果 `df` 正常，问题多半不在磁盘，那就继续排查 CPU、内存和网络，这些会在后续文章中展开。

> **面试官**：`find` 和 `grep` 有什么区别？
>
> **标准答案**：`find` 在目录树中按文件名、时间、大小、inode 等属性查找文件，是找「文件本身」；`grep` 在文件内部按内容匹配行，是找「文件里的字符串」。`find` 的通配符是完全匹配，`grep` 用正则做包含匹配。
>
> **加分答案**：能补一句「大范围 `find /` 会消耗大量 I/O，生产上要限定范围，或用 `-xdev` 避开其他分区」。这说明你考虑过命令对系统的影响。

> **面试官**：`which cd` 为什么没有输出？
>
> **标准答案**：`cd` 是 shell 内建命令，它的代码在 bash 内部，不对应 PATH 中的任何可执行文件。`which` 只能找到外部命令，所以没有输出。查内建命令要用 `help cd`。
>
> **加分答案**：能补一句 `type cd` 会告诉你它是 builtin、alias 还是外部命令，这是比 `which` 更可靠的判断方法。

---

## 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| 内核 vs 发行版 | 内核是发动机，发行版是整车，包管理和配置由发行版决定 | 高 |
| FHS 三问 | 数据会变吗、谁管理它、重启后还需要吗，据此决定目录 | 高 |
| 一切皆文件 | 设备、进程、内核参数都通过文件暴露，`/proc` 和 `/sys` 不占磁盘 | 中 |
| inode 不含文件名 | 文件名在目录项里，inode 只存元信息和数据块位置 | 高 |
| 硬链接 vs 软链接 | 硬链接共享 inode 不能跨分区；软链接存路径字符串，可跨分区但会悬空 | 高 |
| 目录的 x 权限 | 决定能否进入目录，r 决定能否列出文件名 | 高 |
| 权限短路检查 | 命中 owner 就不看 group 和 other | 中 |
| df 与 du 不一致 | 查 `lsof +L1`（已删除仍占用）和挂载点覆盖 | 高 |
| inode 耗尽 | `df -h` 有空间但写不进，查 `df -i` | 中 |
| 目录链接数 | 等于直接子目录数 + 2，`.` 和 `..` 就是硬链接 | 中 |
| 扇区 / 块 / 簇 | 扇区是硬件读写单位，块是文件系统分配单位，簇是 Windows 术语 | 中 |
| MBR vs GPT | MBR 最多 4 个主分区、单分区 2TB，GPT 更大更多 | 中 |
| BIOS+MBR vs UEFI+GPT | 新机器从 ESP 分区加载 `.efi`，不再经过 MBR 引导代码 | 中 |
| 大小写敏感 | `App.log` ≠ `app.log`，跨平台脚本与 MySQL 表名是重灾区 | 中 |
| 扩展名只是约定 | 能不能执行看 `x` 权限和 shebang，判断类型用 `file` | 中 |

---

## 留个问题

`rm -rf /var/log/his-api` 执行完，`df -h` 显示空间没有释放。你可能踩了哪个机制？

先别急着答「可能是 `rm` 没生效」。想一想：inode 的数据什么时候才会真正释放？如果你的答案包含「还有进程在打开这个文件」，那么接下来该用什么命令找到它？这个问题的答案会在后续文章中用 `lsof` 和 `systemctl` 的组合排查流程展开。

---

## 参考资料

- Filesystem Hierarchy Standard 3.0 规范，https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html
- `man 7 inode`，inode 的权威说明
- `man 1 ls`、`man 1 chmod`、`man 1 find`
- `man 5 proc`，`/proc` 文件系统说明
- `man 8 mount`，挂载命令与选项
- `man 5 fstab`，`/etc/fstab` 的字段格式
- `man 7 hier`，文件系统层次结构概览
- 《Linux 教程》，https://www.runoob.com/linux/linux-tutorial.html
- 《Linux 常用命令集合》，https://www.runoob.com/w3cnote/linux-common-command.html

---

> 这是「前端运维深度拆解」系列的第 1 篇。下一篇预告：《Vim 编辑器：三种模式切换、移动编辑命令、查找替换与配置定制》。
