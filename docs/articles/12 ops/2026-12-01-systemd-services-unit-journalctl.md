# 服务与 systemd 全解：init 演进、unit 文件与服务生命周期（面试收藏级）

> **副标题**：从「顺序执行启动脚本」到「并行化依赖管理」，以及为什么服务器重启后你的应用没起来

> 面试官问：「`systemctl start` 和 `systemctl enable` 有什么区别？」九成人的答案是「一个启动、一个开机自启」，然后他追问一句：「那我现在 `start` 了，重启之后为什么没了？」屏幕前的人就答不上来了。这两个问题的答案其实是同一件事：**systemd 把「服务是什么」和「服务什么时候被拉起」拆成了两条完全独立的轴**。这篇文章要补的，就是这条被大多数人跳过的轴，以及它背后一整套从「命令式脚本」到「声明式配置」的范式演进。

---

## 这篇文章解决什么问题

很多做了五到十年开发的人，每天都敲 `systemctl restart xxx`，却说不清几件事：

- 为什么服务器开机只要十几秒，而十几年前的老服务器要等三五分钟？
- 我 `systemctl start` 了服务，为什么重启之后它不见了？
- 改了 unit 文件，`systemctl restart` 了，为什么配置还是没生效？
- 服务的日志到底在哪个文件里？为什么 `/var/log/` 下找不到？
- 配了 `Restart=on-failure`，为什么进程卡死了 systemd 也不知道？

这些问题看起来散，其实只有一条主线：

> **PID 1 是什么（谁对系统里所有进程负责）→ 老 init 怎么做的、卡在哪（SysV 命令式脚本）→ systemd 凭什么更好（声明式 unit + 依赖图并行）→ unit 文件三段怎么写（重点）→ 服务怎么被管起来（start/enable/reload 的语义差异）→ 日志怎么查（journalctl 统一入口）→ 自愈的边界（Restart 能救什么、救不了什么）→ 落成一条排障动线**

全篇按这条线展开。每一章都回答一个「为什么」，命令只是把答案落到手上的工具。读完你会得到两样东西：一套判断「这个服务该怎么配、为什么起不来」的思路，以及一份能直接拿去面试的答案模板。

---

## 🧭 开机之后谁在管事：PID 1 与 init 的职责

### 承接上一棒：内核启动完之后把控制权交给谁

第 01 篇讲过完整的开机链路，这里只收起最后一段：

```text
通电 → BIOS/UEFI 固件 → POST 自检 → 读取引导设备
     → GRUB 加载内核 vmlinuz 与 initramfs
     → 内核接管硬件，挂载真正的根文件系统
     → 内核执行 /sbin/init（或 /lib/systemd/systemd），它成为 PID 1
     → PID 1 按配置拉起各项系统服务
     → 最后拉起登录程序，出现登录界面
```

内核做到「挂载好根文件系统」这一步就撒手了。它不会去关心 Nginx 有没有启动、数据库有没有监听端口、SSH 有没有准备好——**这些事全部交给了内核启动后的第一个用户空间进程，也就是 PID 1**。

来个现场验证。这条命令能直接告诉你「这台机器的 PID 1 是谁」：

```bash
ps -p 1 -o pid,comm,args
```

在老一点的系统上，你会看到 `init`；在现代发行版上，你会看到 `systemd`：

```text
    PID COMMAND         COMMAND
      1 systemd         /sbin/init splash
```

注意 `COMMAND` 那列显示 `systemd`，而 `COMMAND`（完整命令行）显示 `/sbin/init`——这是因为在 usrmerge 之后的系统里，`/sbin/init` 是一个指向 `/lib/systemd/systemd` 的软链接（第 01 篇讲过的 `bin -> usr/bin` 同一套机制）。**名字叫什么不重要，PID 1 这个身份才重要**。

### PID 1 的三项职责，最后一项常被忽略

PID 1 不是「启动服务的脚本」，它是一个长期驻留的进程，身兼三职：

| 职责 | 具体含义 | 生活中的类比 |
|---|---|---|
| 第一个用户空间进程 | 内核启动后由内核直接创建，其余所有进程都是它的后代 | 一栋楼的总物业 |
| 所有进程的祖先 | 服务、登录 shell、你的 `npm run dev` 都在它的进程树里 | 所有住户的「上家」 |
| **孤儿进程的收养者** | 任何父进程先退出的子进程，都会被 PID 1 接管 | 没人管的孩子由物业接手 |

第三项最容易被忽略，但它连接着上一篇讲过的内容。第 07 篇讲过「孤儿进程」和「僵尸进程」：

- **孤儿进程**：父进程先退出，子进程还活着——内核会把它的新父进程改成 PID 1，由 PID 1 负责在它退出时回收，本身不是问题。
- **僵尸进程**：子进程已经退出，父进程没有调用 `wait()` 读它的退出状态——这个已死但没被回收的进程会一直占着进程表项。

孤儿变僵尸这件事，本质上是「谁来调用 `wait()`」的问题。普通进程由自己的父进程回收；**没有父进程的，就由 PID 1 回收**。这就是 PID 1 存在的制度性理由：它必须是一个永不退出的「兜底进程」。

```bash
# 看 PID 1 收养了哪些进程（父 PID 为 1 的所有进程）
ps -eo pid,ppid,comm | awk '$2 == 1'
```

正常系统上你会看到一堆 `PPID` 为 1 的服务进程——它们不是被 systemd「启动」的，而是被 systemd「收养」的。区别在于：systemd 启动的服务，systemd 自己就是那个父进程；而孤儿进程是被「过继」给它。

### 这一条，直接解释「容器里为什么要 tini」

如果你写过容器，会发现一个现象：容器里 `ps aux` 看到的第一个进程 PID 是 1，但它是你的 Node 应用，不是 systemd。那么问题来了：**你的 Node 应用当了 PID 1，它知道怎么回收孤儿和僵尸吗？**

绝大多数应用不知道。它们没有实现「收到 `SIGCHLD` 后循环调用 `waitpid(-1)`」这套逻辑。于是容器里派生出来的子进程一旦退出就成了僵尸，无人回收。

这就是 `docker run --init`、`tini`、`dumb-init` 这类「极简 init」存在的理由——它们本身不做服务管理，只干一件事：**当 PID 1，收信号、回收子进程**。容器部分（第 10-11 篇）还会回到这里，现在只要记住：**PID 1 是一个有特殊职责的身份，不是一个可选的装饰**。

> **面试官**：为什么容器里 `ps aux` 看到的第一个进程 PID 是 1？它和宿主机的 PID 1 是同一个东西吗？
>
> **标准答案**：不是同一个东西。PID 1 是「每个 PID 命名空间里的第一个进程」，宿主机和每个容器各有各的 PID 命名空间，各自都有一个 PID 1。宿主机的 PID 1 通常是 systemd，容器里的 PID 1 默认就是 `ENTRYPOINT` 指定的那个应用进程。它们共享「第一个进程 + 收养孤儿 + 回收僵尸」这个制度性角色，但不是同一个进程实例。
>
> **加分答案**：能补一句「应用当 PID 1 时通常不实现子进程回收，所以要用 `--init` 或 `tini`」。这说明你理解的是 PID 1 的**职责**，而不是「PID 1 很特殊」这种背来的结论。

### 服务的特征，以及为什么必须有个人替它看管

系统里跑的进程分两类：

- **前台进程**：你敲 `npm start` 跑在终端里，终端一关（收到 `SIGHUP`）它就死了。它依附在你的登录会话上。
- **守护进程（daemon）**：脱离终端、后台常驻、开机自启、崩溃重启。它不依附任何登录会话，所以必须有另一个东西替它「看管」——启停、状态、日志、失败处理。

在看管这件事上，`systemd` 的定位就清楚了：**它不是一个「更快的启动脚本」，而是一个常驻的服务管理器**。它本身就是 PID 1，永远活着，所以它可以持续监视、持续重启、持续记录。理解这一点，「为什么 systemd 能自动拉起崩溃的服务」就不需要背了——因为管事的人一直坐在那儿。

---

## 🕰️ SysV init 与 runlevel：命令式脚本的尽头

要理解 systemd 好在哪，得先看它替代的东西糟在哪。这段历史不是考古，因为**面试里问「systemd 相比 SysV 的核心改进」时，答不出来的人往往是没见过 SysV**。

### runlevel：用数字表达「系统处在哪个阶段」

SysV init 的核心概念叫 **运行级别（runlevel）**，用一个 0-6 的数字表示系统当前的「状态档位」：

| runlevel | 含义 | 说明 |
|---|---|---|
| 0 | 关机 | `init 0` 就是关机 |
| 1 | 单用户模式 | 只挂根分区，不启网络，用于救援 |
| 2 | 多用户，无 NFS | 部分发行版用，Debian 系常与 3 合并 |
| 3 | 多用户，文本界面 | 服务器最常用的档位 |
| 4 | 未分配 | 保留，某些发行版自定义 |
| 5 | 多用户，图形界面 | 桌面系统默认 |
| 6 | 重启 | `init 6` 就是重启 |

`/etc/inittab` 里有一行 `id:3:initdefault:`，表示「系统默认启动到 runlevel 3」。这是老系统「我想开机进图形界面还是文本界面」的配置项，等价于今天的 `systemctl set-default`。

### 启动顺序：藏在文件名里的数字

进入某个 runlevel，SysV 会去执行 `/etc/rc.d/rcN.d/`（N 是运行级别）下的脚本，而这些脚本的**文件名本身就编码了执行顺序**：

```bash
ls /etc/rc.d/rc3.d/
```

```text
K10network   S10network   S20nginx   S25sshd   S99local
```

- 字母 `S`（start）表示启动，`K`（kill）表示停止。
- 后面的两位数就是执行顺序，`S10` → `S20` → `S25` → `S99`，从小到大一个一个执行。
- `rc3.d/` 目录里的这些文件，实际上都是指向 `/etc/init.d/` 下真实脚本的**软链接**（第 01 篇讲过的软链接，在这里第一次遇到它的大规模应用）。这样「同一份启动脚本」可以被不同 runlevel 复用，只是执行时机不同。

对应的操作命令，两条谱系还不太一样：

```bash
# RHEL 系
chkconfig --add nginx      # 把脚本注册进 runlevel 体系
chkconfig nginx on         # 设为开机自启（在各 runlevel 下创建 S 开头的链接）
chkconfig --list nginx     # 查看各 runlevel 下的启停状态
service nginx start        # 启动服务（本质是执行 /etc/init.d/nginx start）

# Debian 系
update-rc.d nginx defaults # 设为开机自启
update-rc.d nginx remove   # 移除
service nginx start
```

### 每个启动脚本都要手写这四件事

真正的 `/etc/init.d/nginx` 脚本长这样（简化版）：

```bash
#!/bin/bash
# /etc/init.d/nginx
case "$1" in
  start)
    echo "Starting nginx..."
    /usr/sbin/nginx            # 启动
    ;;
  stop)
    echo "Stopping nginx..."
    kill $(cat /var/run/nginx.pid)   # 靠 PID 文件杀进程
    ;;
  restart)
    $0 stop
    $0 start
    ;;
  status)
    if [ -f /var/run/nginx.pid ] && kill -0 $(cat /var/run/nginx.pid); then
      echo "nginx is running"
    else
      echo "nginx is not running"
    fi
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|status}"
    exit 1
    ;;
esac
```

注意这几点：**每个服务都要自己写一遍这套 `case` 结构**、**每个服务都要自己管理 PID 文件**、**「是否在运行」的判断要自己写**、**日志往哪儿写要自己决定**。Nginx 有，MySQL 有，Redis 有，你写的每一个服务都有——一千份脚本，一千份重复的模板代码。

### 四个根本缺陷：不是脚本写得好不好的问题

| 缺陷 | 具体表现 | 后果 |
|---|---|---|
| **顺序靠编号硬编码** | 想插一个服务在 `S20` 和 `S25` 之间，只能重编号 | 依赖关系一旦变化，全部重排 |
| **无法并行** | 一个跑完才跑下一个，即使彼此毫无关系 | 开机时间线性累加，几百个服务要等几分钟 |
| **依赖只有「先后」，没有「强弱」** | `S20` 代表「在 S25 之前」，但不代表「S20 失败则 S25 也失败」 | 数据库没起来，应用照样启动，然后连不上数据库 |
| **没有统一的状态、日志、失败处理** | 每个脚本自己决定怎么打印、怎么写日志、崩溃了怎么办 | 出问题时一台机器查一套，排查成本极高 |

第二条的代价，十几年前是实实在在的。一台装了 LAMP + 各种中间件的服务器，开机三到五分钟是常态。原因不是磁盘慢，而是**明明可以同时启动的服务，被命令式的脚本逼成了一个接一个的串行队列**。

### 现场看一眼活化石

如果你的笔记里还留着 Jenkins 的安装步骤，里面有一行 `vi /etc/init.d/jenkins`——这就是 SysV 时代的脚本。在老版本 Jenkins 的 rpm 包里，它同时提供了 `/etc/init.d/jenkins`（SysV）和 `jenkins.service`（systemd），用哪套取决于系统。这正好是一个「一个服务两种时代并存」的活样本：

```bash
ls /etc/init.d/jenkins        # SysV 脚本（老安装方式才装）
ls /usr/lib/systemd/system/jenkins.service   # systemd unit（现代安装方式）
```

一个文件，两种启动范式。懂了这套历史，你再看新老文档里那些「这个命令在 CentOS 7 上不生效」的疑惑，就知道是踩在哪个时代的分界线上了。

> **面试官**：SysV init 为什么启动慢？它慢在「脚本写得不好」，还是「模型本身有缺陷」？
>
> **标准答案**：模型本身有缺陷。SysV 的启动顺序由脚本文件名里的数字硬编码，`S20` 必须在 `S25` 之前跑，于是系统只能串行执行，即使两个服务毫无依赖关系也必须排队。这不是写得优不优化的问题，而是「顺序只有一个维度」这个模型决定的：它无法表达「这两个服务没有依赖，可以同时启动」。
>
> **加分答案**：能补一句「SysV 的依赖表达只有先后，没有强弱，所以数据库没起来应用也照样起，问题延后到运行时才暴露」。这说明你不仅知道「慢」，还知道「慢的代价」和「依赖语义的缺失」是同一个模型的两个症状。

---

## ⚡ systemd 的范式转变：声明式 unit 与依赖图

### 从「怎么启动」到「它是什么」

systemd 和 SysV 的关系，不是「同一个东西做得更快」，而是**换了一套编程范式**。用一句话概括：

- **SysV 是命令式的**：我告诉你「先执行 `S10`，再执行 `S20`，再执行 `S25`」——你按我给的步骤走。
- **systemd 是声明式的**：我只告诉你「Nginx 这个服务依赖网络，启动命令是 `nginx`」——你自己去算该什么时候启动、和谁并行。

这个转变和前端从命令式 DOM 操作到 React 声明式 UI 是同一件事，和 Kubernetes 的声明式 API 也是同一件事。核心权衡都一样：**牺牲「控制感的清晰」换取「系统的自动化」**。命令式的每一步你都看得见、可以插进去加分号、可以随意改变顺序；声明式你只描述结果，具体怎么执行由系统算——省了心，但出问题时「为什么它这么做」需要额外的调试工具才能看见。

这个代价是真实存在的，也是 systemd 当年争议极大的原因（社区甚至有人专门做了「不使用 systemd」的发行版）。**面试时能耿直讲出这个代价，比背一堆好处更能体现你是真的用过**。

### target 取代 runlevel

systemd 用 **target（目标）** 替代了 runlevel。target 本身也是一种 unit，只是它的职责是「把一组其他 unit 拉起来」，充当「阶段目标」：

| runlevel | 对应的 systemd target | 含义 |
|---|---|---|
| 0 | `poweroff.target` | 关机 |
| 1 | `rescue.target` | 单用户 / 救援模式 |
| 2、3、4 | `multi-user.target` | 多用户文本模式（服务器常用） |
| 5 | `graphical.target` | 多用户图形界面 |
| 6 | `reboot.target` | 重启 |

```bash
systemctl get-default          # 查看当前默认启动目标
systemctl set-default multi-user.target   # 设为文本模式（等价老系统的 inittab 改 3）
systemctl isolate graphical.target        # 切换到图形模式（不重启）
systemctl list-dependencies multi-user.target  # 看这个目标依赖了哪些 unit
```

对比一下就能看出差别：runlevel 只是一个数字，系统内部并不知道「3 意味着什么服务」；而 `multi-user.target` 是**一个真实的 unit 文件**，你 `cat` 它就能看到它依赖了哪些东西。**阶段目标从「魔法数字」变成了「可读、可查询、可扩展的对象」**，这是声明式带来的第一个直接好处。

### systemd 不是一个进程，是一组组件

很多人以为 systemd 就是「PID 1 那个进程」，实际上 systemd 是一套由几十个组件构成的系统，它们各管一摊、由 PID 1 调度：

| 组件 | 职责 | 命令 / 配置 |
|---|---|---|
| `systemd`（PID 1） | 服务管理器本体，读 unit、建依赖图、拉起服务 | `systemctl` |
| `systemd-journald` | 统一日志收集（第 8 章主角） | `journalctl` |
| `systemd-udevd` | 设备热插拔事件处理 | `udevadm` |
| `systemd-logind` | 用户登录会话管理 | `loginctl` |
| `systemd-networkd` | 网络配置（可选，很多发行版用 NetworkManager） | `networkctl` |
| `systemd-resolved` | DNS 解析（可选） | `resolvectl` |
| `systemd-oomd` | 新版的内存压力管理（OOM 提前干预） | — |
| `systemd-tmpfiles` | 按规则清理 `/tmp`、`/var/tmp` | `tmpfiles.d/` |

![systemd 的组件构成：PID 1 作为服务管理器本体，串联 journald 日志、udevd 设备、logind 会话等多个子系统](https://commons.wikimedia.org/w/thumb.php?f=Systemd_components.svg&w=820)

这张图值得看两分钟。它的关键信息是：**PID 1 不再是一个「启动脚本」，而是整个系统用户空间的中枢**，所有子系统都挂在它下面。这也回答了上一个问题：「为什么 systemd 能自动重启服务」——因为管理服务的组件（PID 1）和记录日志的组件（journald）是同一套系统里的同事，它们之间不需要靠「猜」来协作。

### 依赖图并行启动：把「串行队列」变成「有向无环图」

并行启动的机制，拆开只有四步：

1. **扫描**：systemd 扫描 `/usr/lib/systemd/system`、`/run/systemd/system`、`/etc/systemd/system` 三个目录，把所有 unit 文件读进来，构建一个全量的「服务清单」。
2. **建图**：根据每个 unit 里的 `After=`、`Before=`、`Requires=`、`Wants=` 等信息，构建一张**有向图**——节点是服务，边是依赖或顺序关系。
3. **拓扑排序 + 并行**：找出所有「没有前置依赖」的服务，**同时**启动它们；某个服务启动完成后，检查它后面的服务是否所有前置都已就绪，就绪的立刻并行启动。
4. **收敛**：一直推进到目标 target 的所有依赖都被满足，启动完成。

下面这张图就是一个真实的 unit 依赖图——每个圆圈是一个 unit，连线是 `Requires`/`Wants`/`After` 建立的关系。systemd 的全部启动智能，都建立在这张图上：

![systemd 单元依赖图：节点是各个 unit，连线表示依赖与顺序关系，无依赖相连的分支会被并行拉起](https://commons.wikimedia.org/w/thumb.php?f=Systemd_unit_dependency_graph.svg&w=760)

举个例子，`multi-user.target` 依赖 `network.target`、`sshd.service`、`nginx.service`、`mysql.service`、`his-api.service`。其中：

- `nginx` 和 `mysql` 都只依赖 `network.target`，彼此没有顺序关系 → **并行启动**。
- `his-api` 写的是 `After=mysql.service`、`Wants=mysql.service` → 必须等 `mysql` 启动完，才轮到它。
- `sshd` 只依赖 `network.target` → 和 `nginx`、`mysql` 一起并行启动。

结果：原来是 `network → sshd → mysql → nginx → his-api` 一条龙串行，现在变成 `network` 完成后 `sshd / mysql / nginx` 三路并行，只有 `his-api` 必须等 `mysql`。**开机时间从「所有服务之和」变成了「最长依赖链」**。

```bash
# 看一次真实开机的耗时分布
systemd-analyze
```

```text
Startup finished in 2.154s (kernel) + 6.821s (userspace) = 8.976s
graphical.target reached after 6.512s in userspace
```

```bash
# 看最长的那条依赖链，一眼定位「哪个服务拖慢了开机」
systemd-analyze critical-chain
```

```text
The time after the unit is active is shown in white.
multi-user.target @6.512s
└─his-api.service @6.450s +58ms
  └─mysql.service @4.120s +2.330s       ← 元凶在这里
    └─network.target @4.100s
```

```bash
# 把所有服务按启动耗时从大到小排，前 10 名
systemd-analyze blame | head -10
```

这三条命令是「开机慢」排查的完整工具箱：`systemd-analyze` 看总时长，`critical-chain` 看关键路径（**真正决定开机时间的不是最慢的服务，而是最长的那条依赖链**），`blame` 看谁最耗时间。

### socket activation：按需启动的补充机制

systemd 还有一个 SysV 想都想不到的能力。假设 `sshd` 平时没人连，它却一直占着内存和文件描述符。systemd 的做法可以是：**先由 systemd 自己监听 22 端口，把 socket 交给内核持有**；等真的有人连进来，systemd 再临时把 `sshd` 拉起来，并把已经建立好的连接「递」给它。

这就是 **socket activation（套接字激活）**，对应 unit 类型是 `xxx.socket`。它带来两个效果：

- **省资源**：不用的服务平时不占进程。
- **启动提速**：开机时不需要真的把服务跑起来，只要 systemd 接管端口，开机瞬间就「看起来已经可用」。

这也解释了一个现象：为什么在 `systemctl list-units` 里你会看到一些 `inactive (dead)` 的服务，但端口依然是通的——它背后有一个 `.socket` 单元在替它守着。这个机制在 systemd 之外也有巨大影响：**容器里 `docker run -d` 启动慢的问题，Kubernetes 里 Pod 就绪探针（第 18 篇）的设计思路，本质上都是「端口先通、服务后到」的同一个问题**。

> **面试官**：systemd 相比 SysV init 的核心改进是什么？
>
> **标准答案**：三个层面。① **并行启动**：SysV 用文件名里的数字硬编码串行顺序，systemd 把所有 unit 读进来构建依赖图，无依赖关系的服务并行启动，开机时间从「服务之和」变成「最长依赖链」。② **声明式配置**：SysV 每个服务都要手写 `start/stop/restart/status` 和 PID 文件管理，systemd 只需要一个声明「我依赖谁、启动命令是什么」的 unit 文件，其余由系统自动处理。③ **统一的状态、日志与失败处理**：`systemctl status` 统一查状态，`journalctl` 统一查日志，`Restart=` 统一做崩溃重启。
>
> **加分答案**：能补一句「代价是命令式的控制感消失了，出问题时要知道 `systemd-analyze`、`journalctl` 这些调试工具才看得见系统在做什么」。再补一句「声明式不是 systemd 独有的思路，React 的声明式 UI、K8s 的声明式 API 都是同一类权衡」——这样就把一个运维问题讲成了架构问题。

---

## 📦 systemctl 与服务生命周期：start 和 enable 不是一回事

### 命令全谱：从 service 到 systemctl

老笔记里有一张很实用的对照表，它把 SysV 时代的 `service` 命令和 systemd 时代的 `systemctl` 一一对上：

```text
启动：service nginx start   →  systemctl start   nginx.service
停止：service nginx stop    →  systemctl stop    nginx.service
重启：service nginx restart →  systemctl restart nginx.service
状态：service nginx status  →  systemctl status  nginx.service
开机自启：chkconfig nginx on →  systemctl enable nginx.service
```

后缀 `.service` 可以省略——`systemctl start nginx` 完全等价于 `systemctl start nginx.service`。systemd 会根据后缀名推断 unit 类型，不写后缀时默认按 `.service` 找。

完整的生命周期命令，按「你想干什么」分组：

| 你想干什么 | 命令 |
|---|---|
| 现在启动 | `systemctl start nginx` |
| 现在停止 | `systemctl stop nginx` |
| 重启（停止再启动） | `systemctl restart nginx` |
| 重载配置（不重启进程） | `systemctl reload nginx` |
| 重载配置，如果不支持则重启 | `systemctl reload-or-restart nginx` |
| 查看状态 | `systemctl status nginx` |
| 设开机自启 | `systemctl enable nginx` |
| 取消开机自启 | `systemctl disable nginx` |
| 启动并设自启（一步到位） | `systemctl enable --now nginx` |
| 是否已设自启 | `systemctl is-enabled nginx` |
| 是否正在运行 | `systemctl is-active nginx` |
| 是否启动失败 | `systemctl is-failed nginx` |
| 彻底禁用（连手动启动都不许） | `systemctl mask nginx` |
| 解除禁用 | `systemctl unmask nginx` |
| 列出所有运行中的服务 | `systemctl list-units --type=service` |
| 列出所有已安装的服务 | `systemctl list-unit-files --type=service` |
| 看日志 | `journalctl -u nginx` |

### 核心纠偏：start 和 enable 是两条独立的轴

这是本篇最重要的一张表。请把 `start` 和 `enable` 想成两个独立的开关，而不是「一个现在、一个以后」的递进关系：

| 状态组合 | 现在是否在跑 | 重启后是否自动起来 | 典型误用 |
|---|---|---|---|
| 只 `start` | ✅ 在跑 | ❌ 不会 | **「我明明启动了，重启就没了」** |
| 只 `enable` | ❌ 不在跑 | ✅ 会 | 「我设了自启，怎么现在没动静」 |
| `enable --now` | ✅ 在跑 | ✅ 会 | 推荐用法，一步到位 |
| 都没有 | ❌ 不在跑 | ❌ 不会 | 纯手动管理 |

**`start` 只管「NOW」，`enable` 只管「NEXT BOOT」，谁都不管对方。** 这两件事唯一的关系是：`enable` 决定了「下次开机时，系统会不会执行一次 `start`」。

`systemctl status` 的输出同时展示这两个轴，注意看那几行：

```text
● his-api.service - HIS API Service
     Loaded: loaded (/etc/systemd/system/his-api.service; enabled; preset: disabled)
     Active: active (running) since Tue 2026-12-01 09:12:04 CST; 2h ago
```

- `Loaded: ... ; enabled` —— 这是 `enable` 那一轴，表示「开机时会启动」。
- `Active: active (running)` —— 这是 `start` 那一轴，表示「现在正在运行」。

**这两行可以自由组合。** 看到 `Loaded: ... ; disabled` + `Active: active (running)`，就是「现在跑着，但重启后没了」——这正是「重启后应用没自启」问题最常见的现场。

### enable 到底做了什么：一段软链接的诞生

`enable` 不是一个「设置一个布尔值」的操作，它做的事情具体到你能看见：**读取 unit 文件里的 `[Install]` 段，然后在目标 wants 目录下创建一个软链接**。

```bash
systemctl enable his-api
```

```text
Created symlink /etc/systemd/system/multi-user.target.wants/his-api.service
        → /etc/systemd/system/his-api.service.
```

看一眼就明白：

```bash
ls -l /etc/systemd/system/multi-user.target.wants/
```

```text
lrwxrwxrwx 1 root root 39 Dec  1 09:10 his-api.service -> /etc/systemd/system/his-api.service
lrwxrwxrwx 1 root root 36 Nov 20 14:02 nginx.service -> /usr/lib/systemd/system/nginx.service
lrwxrwxrwx 1 root root 39 Nov 20 14:02 sshd.service -> /usr/lib/systemd/system/sshd.service
```

这个 `multi-user.target.wants/` 目录的含义，直接对上了 SysV 的 `rcN.d/`：**「启动到 multi-user.target 时，把 wants 目录下的东西都拉起来」**。区别在于，SysV 靠文件名前缀 `S20` 排顺序，systemd 靠依赖图算顺序——**软链接只表达「要启动谁」，不表达「什么顺序」**。

这也带来一个非常实用的推论：**如果 unit 文件里没有 `[Install]` 段，`enable` 会直接失败**。

```bash
systemctl enable my-custom.service
```

```text
Failed to enable unit: Unit file my-custom.service does not exist.
```

或者更常见的一种：

```text
The unit files have no installation config (WantedBy=, RequiredBy=, Also=,
Alias= settings in the [Install] section, and DefaultInstance= for template
units of this type). This means they are not meant to be enabled using
systemctl enable.
```

看到这段提示，就说明 unit 文件缺了 `[Install]` 段。第 5 章会讲怎么补上。

### is-enabled 的五种输出，每种都有含义

`systemctl is-enabled` 不是只会返回 `enabled` 或 `disabled`：

| 输出 | 含义 | 怎么变成这样 |
|---|---|---|
| `enabled` | 已设自启，wants 目录里有链接 | `systemctl enable` |
| `disabled` | 没设自启，但可以设 | `systemctl disable` |
| `masked` | 被彻底屏蔽，手动启动都不行 | `systemctl mask` |
| `masked-runtime` | 临时屏蔽（重启后自动解除） | `systemctl mask --runtime` |
| `static` | 没有 `[Install]` 段，**不能** enable | unit 文件本身如此 |
| `generated` | 由生成器动态产生（如 SysV 脚本转换来的） | 来自 `/run/systemd/generator/` |

**`static` 是最容易被误解的一个。** 它不是「被禁用了」，而是「设计上就不需要 enable」——因为它的启动由其他服务拉起来，不靠开机目标。比如 `systemd-journald.service` 就是 `static`，它由 `systemd-journald.socket` 和 `systemd-journald-dev-log.socket` 拉起来，不需要（也不应该）对目标 enable。

### mask 与 disable：一个能救命的区别

`disable` 只是「删掉开机链接」，服务还能手动 `start`。`mask` 是**在 `/etc/systemd/system/` 下建一个指向 `/dev/null` 的软链接**，让 systemd 认为这个 unit 文件是空的——**任何启动尝试都会失败**：

```bash
systemctl mask firewalld    # 彻底屏蔽
```

```text
Created symlink /etc/systemd/system/firewalld.service → /dev/null.
```

```bash
systemctl start firewalld
```

```text
Failed to start firewalld.service: Unit firewalld.service is masked.
```

什么时候需要 `mask`？**当某个服务会被别的服务「顺手」拉起来的时候。** 比如你把 firewalld 关掉了，但装了 Docker 之后，Docker 的 unit 里有 `Wants=firewalld.service`（某些发行版的包会这么写），下次启动 Docker 就把 firewalld 一起拉起来了。`disable` 挡不住这种情况——因为这不是「开机自启」，而是「被别人当依赖拉起来」。只有 `mask` 能挡住。

> ⚠️ 生产上操作前想清楚：`mask` 之后如果哪天需要恢复，必须 `unmask`，光 `enable` 是没用的。

### daemon-reload：「改了配置没生效」的第一号原因

这个问题值得单独一节，因为它是最常见、也最让人抓狂的坑。

**systemd 会缓存已加载的 unit 文件内容。** 你修改了 `/etc/systemd/system/his-api.service`，但没有告诉 systemd「文件变了」，那么它执行 `start`/`restart` 时，用的依然是**内存里的旧版本**。

```bash
# 修改了 unit 文件之后，正确顺序是：
systemctl daemon-reload      # ① 让 systemd 重新读取所有 unit 文件
systemctl restart his-api    # ② 再用新配置重启服务
```

只写第 ② 步，改的 `ExecStart`、`Environment`、`Restart` 全都不生效——但 `status` 看起来一切正常，因为没有报错。这种「静默地用了旧配置」是最难查的。

`daemon-reload` 的触发时机，一条规则：**只要你在磁盘上改动了 unit 文件本身，就 reload。** 包括：

- 新建、删除、修改 `.service`/`.socket`/`.target` 文件
- 修改 `xxx.service.d/*.conf` drop-in 覆盖文件
- `systemctl enable`/`disable` 之后（一般不用手动，但如果顺序混乱，reload 一次最保险）

不触发 `daemon-reload` 的操作：`start`、`stop`、`restart`、`reload`、`status`——这些只是执行动作，不重新读文件。

### reload 与 restart：能不能「不中断」是关键

- `restart` = stop + start，**进程会被杀掉重建**，正在处理的请求会断，内存状态全丢。
- `reload` = 给进程发一个信号（通常是 `SIGHUP`），**让进程自己重新读配置**，进程本身不重启，连接不断。

`reload` 能不能用，取决于 **unit 文件里有没有定义 `ExecReload=`**：

```ini
[Service]
ExecStart=/usr/sbin/nginx -g 'daemon on; master_process on;'
ExecReload=/usr/sbin/nginx -g 'daemon on; master_process on;' -s reload
```

Nginx 的 unit 有 `ExecReload=`，所以 `systemctl reload nginx` 能生效，这和第 12 篇讲的 `nginx -s reload` 是**同一件事的两种入口**——一个是命令行直接调 nginx，一个是通过 systemd 调。后者更好，因为它会被 systemd 记录在案（成功/失败都进 journal）。

如果 unit 里没有 `ExecReload=`，执行 `systemctl reload xxx` 会报：

```text
Job for xxx.service invalid.
```

这时候只能用 `restart`。而 `reload-or-restart` 是两者兼顾的写法——有 `ExecReload` 就 reload，没有就 restart，适合写进自动化脚本。

### 配置目录的三个优先级：笔记里这三行有笔误

老笔记里列了 systemd 的配置目录，但路径写错了三处。正确的版本是：

| 目录 | 用途 | 优先级 |
|---|---|---|
| `/usr/lib/systemd/system/` | 发行版/软件包安装的 unit，**软件升级会覆盖** | 最低 |
| `/run/systemd/system/` | 运行时动态生成的 unit，重启即消失 | 中 |
| `/etc/systemd/system/` | 管理员自定义的 unit 和 override，**升级不会动** | **最高** |

笔记里写的 `/run/system/system`、`/etc/system/system` 各少了一个 `d`，`/etc/initd.d` 应为 `/etc/init.d`。这类笔误在排查「我明明改了配置」时会让人抓狂——因为改的根本不是 systemd 读的那个目录。

**同名 unit 出现在多个目录时，优先级高的覆盖低的。** 这在实践中的正确用法是：**不要直接改 `/usr/lib/systemd/system/` 下的文件**，因为下次 `apt upgrade`/`yum update` 会把你改的内容覆盖掉。正确做法是用 **drop-in 覆盖**：

```bash
# 用一条命令创建 override 目录和文件
systemctl edit his-api
```

这会打开一个空文件，你只写需要改的部分：

```ini
[Service]
Restart=always
RestartSec=5
```

保存后，systemd 会在 `/etc/systemd/system/his-api.service.d/override.conf` 下创建这个文件。**运行时，systemd 把原 unit 和所有 drop-in 合并**，后者覆盖前者——原文件一个字节都没动，升级也不会丢。

看合并后的最终结果：

```bash
systemctl cat his-api     # 显示所有 source 和最终合并内容
systemctl show his-api    # 显示所有生效的属性值（含默认值）
```

这两个命令是排查「这个配置到底生效了没」的终极武器。`systemctl cat` 看「定义了什么」，`systemctl show` 看「最终值是什么」。

### list-units 与 list-unit-files：一个查活的，一个查死的

这两个命令长得像，回答的问题完全不同：

```bash
systemctl list-units --type=service          # 当前已加载（active/failed）的 unit
systemctl list-unit-files --type=service     # 磁盘上存在的所有 unit 文件及其自启状态
```

| 命令 | 数据来源 | 回答的问题 |
|---|---|---|
| `list-units` | 内存中已加载的 unit | 「现在有哪些服务在跑 / 挂过」 |
| `list-unit-files` | 磁盘上的 unit 文件 | 「这台机器装了哪些服务、哪些设了自启」 |

所以：**一个服务 `enable` 了但从来没启动过，它不会出现在 `list-units` 里，但一定在 `list-unit-files` 里。** 反过来，一个已经被删除的 unit 文件，可能还以「not-found」状态出现在 `list-units` 里，直到 reload 才消失。

```bash
# 只看失败的
systemctl list-units --type=service --state=failed
# 只看运行中的
systemctl list-units --type=service --state=running
# 列出所有 unit 文件，按状态汇总
systemctl list-unit-files --state=enabled
```

### 状态五态：status 输出里的 Active 行怎么读

`systemctl status` 的 `Active:` 行有五种典型取值，理解它们的差别才能准确判断「服务到底好没好」：

| 状态 | 含义 | 常见原因 |
|---|---|---|
| `active (running)` | 进程活着，正在运行 | 正常 |
| `active (exited)` | 主进程正常退出，但服务算「成功」 | `Type=oneshot` 的任务型服务 |
| `active (waiting)` | 在等待某个事件 | `socket` 激活、`timer` 触发前的服务 |
| `inactive (dead)` | 没在运行，正常停止 | 手动 stop，或从未启动 |
| `failed` | 最后一次运行失败退出 | 启动报错、崩溃、依赖失败 |
| `activating` | 正在启动 | 卡在这里说明启动慢或卡住 |
| `deactivating` | 正在停止 | 卡在这里说明进程不响应 SIGTERM |

**`active (exited)` 经常被误判成「有问题」。** 它其实是正常的：像「挂载一个目录」「初始化一次数据库」这类一次性任务，跑完就该退出，`Type=oneshot` 的语义就是「退出即成功」。看到它不要慌，看 `ExecStart` 是不是本来就是一次性命令。

**`activating` 卡住**是另一个高频现场。原因通常有三类：`ExecStart` 里的命令迟迟不返回（比如在等网络）、`Type=notify` 但程序从不发 ready 通知、依赖的 `Requires=` 服务还在启动。第 5 章讲 `Type=` 时会回到这一点。

![systemd 组件与状态管理示意：systemctl 通过 PID 1 操作各个服务的生命周期，状态变化与日志统一记录](https://commons.wikimedia.org/w/thumb.php?f=Systemd_manager.png&w=700)

> **面试官**：`systemctl start` 和 `systemctl enable` 是同一个概念吗？「start 之后重启就没了」怎么排查？
>
> **标准答案**：不是。`start` 只管「现在把进程拉起来」，是一次性动作；`enable` 只管「登记开机自启」，具体做法是读取 unit 的 `[Install]` 段，在 `/etc/systemd/system/multi-user.target.wants/` 下建一个软链接。两条轴互不影响，所以 `start` 了但没 `enable`，重启后必然消失。排查走三步：`systemctl is-enabled xxx` 看是否 enabled → `systemctl status xxx` 的 `Loaded` 行看是否是 `disabled` → 检查 unit 文件有没有 `[Install]` 段（没有就 enable 不了，会报 no installation config）。
>
> **加分答案**：能补一句「`enable` 本质是建软链接，所以它有 `[Install]` 段的硬前提；`static` 状态就是没有 `[Install]` 段的 unit」。再补一句「改完 unit 文件必须 `daemon-reload`，否则 systemd 用的还是内存里的旧配置」——这两个点合起来，就是「配置不生效」问题的完整答案。

---

## 📝 unit 文件三段解剖

这是本篇的核心章节。前面讲的并行、依赖、状态，最终都落在一个几 KB 的文本文件上。

### 先给三段各定一个性

一个 unit 文件用 `[段名]` 分成三块，每块只回答一个问题：

```ini
[Unit]
# 回答：我和别人是什么关系？
# —— 描述、依赖谁、在谁之前/之后启动

[Service]
# 回答：我自己怎么活？
# —— 用什么命令启动、以什么用户跑、崩了怎么办

[Install]
# 回答：开机时把我挂在哪儿？
# —— enable 时在哪个 target 下创建软链接
```

这个三段式不是随意的排版，它对应了三个**独立的责任维度**：关系（图论）、行为（进程生命周期）、注册（开机钩子）。理解这个划分，你写 unit 时就不容易把字段放错段——**把 `Restart=` 写到 `[Unit]` 里，systemd 会直接忽略并报警告，不报错，也就是说「看起来没生效」而不是「报错了」**。

### `[Unit]` 段：依赖关系的完整表达

`[Unit]` 段是所有 unit 类型共用的（`.service`、`.socket`、`.target` 都有），它描述的是「元信息 + 关系」：

| 字段 | 作用 |
|---|---|
| `Description=` | 人类可读的描述，`systemctl status` 的第一行就是它 |
| `Documentation=` | 文档链接（`man:` / `file:` / `https:`），`systemctl status` 里能看到 |
| `After=` | **启动顺序**：在本单元列出的 unit 之后启动 |
| `Before=` | **启动顺序**：在列出的 unit 之前启动 |
| `Requires=` | **强依赖**：被依赖者启动失败，本单元也失败；被依赖者停止，本单元也停止 |
| `Wants=` | **弱依赖**：尝试拉起，起不来不影响本单元 |
| `BindsTo=` | 比 `Requires` 更强：被依赖者消失（不只是停止），本单元也停止 |
| `PartOf=` | 反向传播：被依赖者重启/停止时，本单元跟着重启/停止（不在启动时反向拉） |
| `Conflicts=` | 冲突：两者不能同时运行，启动一个就停另一个 |

### 三组组合，把「顺序」和「依赖」彻底分开

这是全篇最容易出错的一点，也是面试最爱问的一点。**`After` 和 `Requires` 是两条正交的轴**：

| 你写的 | 建立了顺序？ | 建立了依赖？ | 效果 |
|---|---|---|---|
| `After=db.service` | ✅ 在 db 之后启动 | ❌ 不拉 db | **db 没启动时，systemd 也可能先启动你**（因为 db 根本不在同一个事务里） |
| `Requires=db.service` | ❌ 没有顺序保证 | ✅ 强依赖 | 拉 db，但如果没写 `After`，可能同时启动，顺序随机 |
| `Requires=db.service` + `After=db.service` | ✅ | ✅ | **标准的「先起 db，db 失败我就不起」** |
| `Wants=db.service` + `After=db.service` | ✅ | 弱 | 先尝试起 db，db 失败了我也照常启动 |

**只写 `After=` 的错误示范**，这是实践中最常见的一种：

```ini
[Unit]
After=postgresql.service
```

作者的本意是「等数据库起来了再启动我」。但这里有一个关键的误解：**`After=` 只是一条排序约束，它不会把 `postgresql` 拉进本次启动的事务**。

结果分两种情况，两种都不符合作者的预期：

- **`postgresql` 本来就会启动**（比如它自己有 `WantedBy=multi-user.target` 或者被别的服务 `Requires` 了）：排序确实生效，但如果它启动失败了，你的服务**照样会启动**，然后连不上数据库。
- **`postgresql` 本次不会被启动**：排序约束没有可作用的对象，被直接忽略——你的服务启动时数据库根本没起来。

第一种情况可以在日志里看到 systemd 的提示，第二种情况则悄无声息。正确写法永远是两个一起写：

```ini
[Unit]
Requires=postgresql.service
After=postgresql.service
```

**「`Requires` 管拉不拉，`After` 管先不先后」**，一句话记住。

还有一个升级版细节值得知道：如果 `postgresql` 本身是 `static` 的一类 unit（没有 `[Install]`），那么 `Wants=`/`Requires=` 依然能把它拉起来——**拉取关系是「这次启动的事务」，和开机的 `enable` 是两回事**。这也是为什么 `enable` 和 `Wants` 要分开理解。

### `Requires` 与 `Wants`：强依赖与弱依赖的真正差别

写差别的定义很容易，难的是理解「为什么依赖方失败会导致自己失败」的实际表现。

**`Requires=db.service`**：

- 启动本服务时，systemd 先启动 `db.service`。
- `db` 启动失败 → **本服务直接标记为 `failed`，连 `ExecStart` 都不会执行**。
- 运行期间 `db` 被 `stop` → 本服务也被连带停止。

**`Wants=db.service`**：

- 启动本服务时，systemd **尝试**启动 `db.service`。
- `db` 启动失败 → **本服务照常启动**（这是绝大多数场景想要的）。
- 运行期间 `db` 被 `stop` → 本服务不受影响。

那什么时候该用 `Requires`？**只有当「没有它，我的服务完全不可能工作」时才用。** 比如一个「需要挂载某个 NFS 目录才能读写数据」的服务，NFS 挂不上时它启动也没意义，用 `Requires` 让它早点失败、日志更清晰，比它启动后卡在读写错误上更好查。

**绝大多数情况应该用 `Wants`**，原因很实在：**依赖服务偶发启动失败时，用 `Requires` 会连锁把整个业务拖下水；用 `Wants` 至少你自己的服务能起来，日志里能留下「我启动了，但依赖不在」的现场**。生产环境的容错，往往就差这一个字母。

### `BindsTo` 与 `PartOf`：更细粒度的绑定

这两个字段的差别，用一句话概括：

| 字段 | 启动时反向拉？ | 停止时传播？ | 依赖方「消失」时？ | 典型场景 |
|---|---|---|---|---|
| `Requires` | ✅ | ✅ | ❌ 只在「停止」时传播，进程被 kill 不算 | 通用强依赖 |
| `BindsTo` | ✅ | ✅ | ✅ 进程消失就停止本服务 | 「设备/服务消失就没法工作」 |
| `PartOf` | ❌ | ✅ | ❌ | 「被依赖者重启，我也重启」 |

- **`BindsTo`** 用于「对方一旦消失，本服务也会出错」的情况。比如一个 VPN 隧道服务，依赖它的网络接口设备——接口没了，隧道服务就该停。
- **`PartOf`** 用于「重启传播」。最典型的场景是：一堆业务服务 `PartOf=network.target`，网络重启时它们跟着重启，但网络本身启动时不会把它们拉起来。

### `[Service]` 段：服务本身的行为

`[Service]` 只对 `.service` 类型的 unit 有意义。字段很多，按用途分五组来看。

**第一组：启动命令（必填）**

| 字段 | 说明 |
|---|---|
| `ExecStart=` | 启动命令。**必须写绝对路径**，不支持 shell 语法 |
| `ExecStop=` | 停止命令。不写时默认发送 `SIGTERM` |
| `ExecReload=` | 重载命令。不写时 `systemctl reload` 会失败 |
| `ExecStartPre=` / `ExecStartPost=` | 启动前/后的钩子命令 |
| `ExecStopPost=` | 不管成功失败都会执行的清理命令 |

`ExecStart` 有三个坑，每个都能让人卡半小时：

**坑一：必须绝对路径。** 写 `ExecStart=node /opt/his-api/server.js` 会报 `Executable "node" not found`——因为 systemd 不查 `PATH`（准确说，只查 `standard_system_paths` 里那几个固定目录）。正确写法是用 `which node` 查出来的完整路径：`ExecStart=/usr/bin/node ...`。

**坑二：不支持 shell 语法。** 管道、重定向、`&&`、变量展开，全都不认。

```ini
# ❌ 错误：这个 > 会被当成参数，不是重定向
ExecStart=/usr/bin/echo "started" > /tmp/log

# ✅ 正确：套一层 shell
ExecStart=/bin/bash -c '/usr/bin/echo "started" > /tmp/log'

# ✅ 但其实更好：直接用 systemd 自己的输出重定向
StandardOutput=append:/var/log/his-api/startup.log
```

**坑三：环境变量要单独声明。** `ExecStart` 里的 `$NODE_ENV` 不会自动从 shell 继承——systemd 不读你的 `.bashrc`。必须显式给：

```ini
[Service]
Environment=NODE_ENV=production
Environment=PORT=3001
# 或者从文件读
EnvironmentFile=/etc/his-api/env
```

`EnvironmentFile` 有一个**权限硬要求**：文件权限必须是 `600`（或更严），否则 systemd 拒绝读取，报 `Failed to load environment files: Permission denied`，而且这个错误经常被忽略，表现为「环境变量根本没生效」。这是第 9 章实战会复现的一个坑。

**第二组：`Type=` —— 最影响启动判断的字段**

`Type=` 告诉 systemd「怎么判断这个服务已经启动好了」：

| Type | 判断「启动完成」的时机 | 典型使用 |
|---|---|---|
| `simple`（默认） | **`ExecStart` 一执行就认为启动完成** | 前台运行的 Node/Python 应用 |
| `exec` | `execve()` 成功后就认为启动完成（比 simple 晚一点点） | 同上，更精确一点 |
| `forking` | 父进程 fork 出子进程后退出，才认为启动完成 | 传统 daemonize 的服务（老式 Java 服务、Nginx 的老写法） |
| `oneshot` | `ExecStart` 执行完退出，才认为启动完成 | 一次性任务（初始化、挂载） |
| `notify` | 服务主动调用 `sd_notify(READY=1)` 才认为启动完成 | 支持 systemd 通知的服务 |
| `idle` | 等其他任务都启动完，再认为启动完成 | 非关键的后台任务 |

**`Type=simple` 的诅咒**，值得讲透。这是默认值，也是最容易踩的：

```ini
[Service]
Type=simple
ExecStart=/usr/bin/node /opt/his-api/server.js
```

systemd 在 `fork + exec` 的瞬间就认为服务「已启动」，于是 `systemctl status` 立刻显示 `active (running)`。但此时你的 Node 进程可能还在加载依赖、连数据库——**端口根本没监听**。

这会带来两个后果：

1. **上位系统认为服务可用，实际不可用。** 如果你在这台机器前面挂了 Nginx，Nginx 会立刻把流量打过来，然后得到一堆 `502 Bad Gateway`，直到 Node 真正醒过来。
2. **`After=` 的依赖判断是错的。** 别的服务写在 `After=his-api.service` 后面，以为「his-api 起来了我就起」，实际上 his-api 只是「进程创建了」，业务还没 ready。

`Type=notify` 就是为这个场景准备的——但要求应用**主动通知** systemd。Node 应用可以用 `sd-notify` 这类 npm 包，在 `listen()` 成功之后调一下。这样 systemd 才真正知道「业务已经可以接流量了」。这也是为什么 K8s 里要单独设计 `readinessProbe`（第 18 篇）——**「进程活着」和「服务可用」是两个不同的状态，所有编排系统都要面对这个区分**。

**`forking` 为什么是老 Java 服务的标配**：传统的 daemon 程序会「父进程 fork 出子进程，父进程退出，子进程继续跑」。如果用 `simple`，父进程一退出 systemd 就以为服务挂了，立刻触发重启，于是无限循环。用 `forking`，systemd 会等父进程退出，然后去读 `PIDFile=` 指定的文件找到真正的子进程 PID，以这个为准。

**第三组：运行身份与工作目录**

| 字段 | 说明 |
|---|---|
| `User=` / `Group=` | 以哪个用户/组运行（这是最小权限原则的直接落地，第 03 篇） |
| `WorkingDirectory=` | 工作目录。Node 应用读相对路径配置文件时必须有它 |
| `UMask=` | 新建文件的默认权限掩码，默认 `0022` |
| `LimitNOFILE=` | 文件描述符上限。**高并发服务的必调项** |
| `Nice=` / `OOMScoreAdjust=` | 进程优先级 / OOM 时的被杀倾向 |

`LimitNOFILE=` 特别值得说：Nginx 的 `worker_connections` 配得再大，如果 systemd 层面的 `LimitNOFILE` 还停在默认的 1024，连接数一样上不去。第 13 篇讲 Nginx 调优时提到过「要配合 `ulimit -n`」，在 systemd 管理的服务里，**这个 `ulimit` 就是通过 `LimitNOFILE=` 设置的，不是通过 shell 的 `ulimit` 命令**——因为服务的进程不是从你的 shell 里 fork 出来的。

**第四组：重启策略**

| 字段 | 说明 |
|---|---|
| `Restart=` | 何时重启：`no` / `always` / `on-success` / `on-failure` / `on-abnormal` / `on-abort` / `on-watchdog` |
| `RestartSec=` | 重启前等多久，默认 100ms（太激进，生产建议 3-5s） |
| `StartLimitIntervalSec=` / `StartLimitBurst=` | 启动频率限制（第 6 章详讲） |
| `TimeoutStopSec=` | 发送 `SIGTERM` 后等多久才发 `SIGKILL`，默认 90s |
| `KillSignal=` / `KillMode=` | 停止时发什么信号 / 杀进程组的哪个范围 |

这部分第 6 章会整章展开，这里先记住 `Restart=on-failure` + `RestartSec=3` 是生产的基本配置。

**第五组：日志输出**

| 字段 | 说明 |
|---|---|
| `StandardOutput=` | `journal`（默认）/ `null` / `file:路径` / `append:路径` / `tty` |
| `StandardError=` | 同上 |

**默认值是 `journal`**——这意味着**服务往 stdout/stderr 打印的任何东西，都会自动进 journald**。这解释了第 8 章会讲的一个现象：为什么你在 unit 里没配置任何日志路径，`journalctl -u xxx` 却能看到应用的 `console.log`。

如果你确实想把日志写到文件（比如为了兼容现有的日志采集），可以：

```ini
[Service]
StandardOutput=append:/var/log/his-api/app.log
StandardError=append:/var/log/his-api/error.log
```

但**不推荐这么做**。理由：绕开了 journald 的统一时间戳、优先级、轮转管理，还得自己配 `logrotate`。除非有明确的采集需求，否则**保持默认的 `journal`，让 journald 统一管**。

### `[Install]` 段：开机自启的注册表

这段只有三个字段，但决定 `enable` 能不能用：

| 字段 | 说明 |
|---|---|
| `WantedBy=multi-user.target` | enable 时在 `multi-user.target.wants/` 下建软链接（弱） |
| `RequiredBy=multi-user.target` | enable 时在 `multi-user.target.requires/` 下建软链接（强） |
| `Alias=` | 给这个 unit 起别名，`enable` 时在 `/etc/systemd/system/` 下建同名软链接 |

`WantedBy` 和 `RequiredBy` 的区别，和 `Wants`/`Requires` 一一对应：前者是「尽量拉起」，后者是「必须拉起」。**99% 的服务用 `WantedBy=multi-user.target`。**

有个细节容易困扰人：**`[Install]` 只在 `enable`/`disable` 时被读取，运行时完全不看**。所以：

- 没有 `[Install]` 段的 unit，`enable` 会失败（第 4 章讲过），但 `start` 完全正常。
- 改了 `[Install]` 段之后，**必须重新 `enable` 一次**才会更新软链接——`daemon-reload` 不会替你重新建链接。

### 一个完整可用的 unit：HIS 的 Node 应用

把上面所有内容拼起来，这是生产环境可以直接用的模板：

```ini
[Unit]
Description=HIS API Service (Node.js)
Documentation=https://internal.his.example/api
# 需要数据库：强依赖 + 顺序
Requires=postgresql.service
After=network-online.target postgresql.service
# 需要网络就绪（弱依赖，避免 network-online 卡住整体启动）
Wants=network-online.target

[Service]
Type=simple
User=his
Group=his
WorkingDirectory=/opt/his-api
EnvironmentFile=/etc/his-api/env
ExecStart=/usr/bin/node /opt/his-api/server.js
ExecReload=/bin/kill -HUP $MAINPID

# 崩溃自愈
Restart=on-failure
RestartSec=3s

# 优雅停止：先 SIGTERM，20 秒不退才 SIGKILL
KillSignal=SIGTERM
TimeoutStopSec=20s
KillMode=mixed

# 高并发必备
LimitNOFILE=65535

# 日志（默认就是 journal，这里写出来只是显式声明）
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

这份配置里，**每一行都对应前面讲过的一个知识点**：

- `Requires` + `After`：强依赖加顺序，数据库没起来就不启动（第 5 章）。
- `Wants=network-online.target`：网络在线只是「希望」，不因它失败而失败。
- `Type=simple`：Node 前台运行，但**注意它不具备「ready 判断」能力**，这是它的局限（本章）。
- `User=his`：非 root 运行（第 03 篇最小权限）。
- `EnvironmentFile`：配置外置到 `/etc`（第 01 篇 FHS）。
- `Restart=on-failure` + `RestartSec=3s`：崩溃自愈，且不疯狂重启（第 6 章）。
- `KillMode=mixed`：`SIGTERM` 只发给主进程，由主进程自己优雅关闭，超时才整组 `SIGKILL`。
- `LimitNOFILE=65535`：突破默认 1024 的文件描述符限制。

**逐行批注这个文件的能力，就是面试时判断「你配过还是抄过」的分水岭。**

> **面试官**：`Requires` 和 `Wants` 的区别是什么？只写 `After=` 会有什么问题？
>
> **标准答案**：`Requires` 是强依赖——被依赖的 unit 启动失败，本 unit 也直接失败；运行时被停止，本 unit 也被停止。`Wants` 是弱依赖——systemd 会尝试启动被依赖的 unit，但它失败不影响本 unit 启动。只写 `After=` 的问题在于：`After` **只建立启动顺序，不建立依赖**，它不会把对方拉进依赖图。如果对方根本不会被启动，那么本 unit 的 `After` 约束形同虚设，实际表现可能是对方没起来、本 unit 却按原计划启动了。正确写法是 `Requires`（或 `Wants`）与 `After` 成对使用。
>
> **加分答案**：能补一句「`Requires` + `After` 是标准组合，一个管拉不拉、一个管先先后」，再补一句「生产里大多数依赖应该用 `Wants` 而不是 `Requires`，因为 `Requires` 的失败会连锁传播，依赖方偶发启动失败会把整个业务拖下水」。

> **面试官**：`Type=simple` 和 `Type=forking` 的区别？为什么 Node 应用一般用 `simple`，老 Java 服务常用 `forking`？
>
> **标准答案**：区别在于「systemd 什么时候认为服务启动完成」。`simple` 是默认值，`ExecStart` 一执行就认为启动完成，适合前台运行的程序；`forking` 要等父进程 fork 出子进程并退出后，systemd 去读 `PIDFile=` 找到真正的守护进程 PID，才认为启动完成。Node 应用是前台运行的（进程不 fork 不退出），所以用 `simple`；传统 Java 服务常用 `nohup java ... &` 或 wrapper 脚本 daemonize，父进程会退出、子进程继续跑，如果用 `simple` 会被误判为「服务已挂」触发重启，所以要用 `forking`。
>
> **加分答案**：能补一句「`simple` 的代价是 systemd 无法区分『进程创建了』和『业务可用了』，`Type=notify` 才是精确方案」，再补一句「K8s 的 `readinessProbe` 解决的是同一个问题：进程活着不等于能接流量」。

---

## 🩺 Restart 与自愈：能救崩溃，救不了卡死

### 先看它到底按什么条件重启

`Restart=` 的完整取值，逐个说清「什么情况下会重启」：

| 取值 | 重启条件 | 说明 |
|---|---|---|
| `no` | 永不重启 | 默认值 |
| `always` | 任何退出都重启 | **包括你手动 `systemctl stop`**，很容易踩 |
| `on-success` | 只有正常退出（退出码 0）才重启 | 用于「跑完就该再来一次」的场景 |
| `on-failure` | 非正常退出才重启 | **最常用**，覆盖崩溃/被杀/超时 |
| `on-abnormal` | 被信号杀死、超时、看门狗超时才重启 | 不含「退出码非 0」 |
| `on-abort` | 只有收到未捕获的终止信号才重启 | 很窄 |
| `on-watchdog` | 只有看门狗超时才重启 | 需要配 `WatchdogSec=` |

### `on-failure` 的准确定义：「非正常退出」包括哪些

这是最需要说清的一点，因为它决定了你用 `on-failure` 时到底能救什么。

**「非正常退出」= 以下任意一种**：

1. 退出码非 0（`exit(1)`、未捕获异常导致进程以非零码退出）
2. 被信号杀死（`SIGKILL`、`SIGSEGV` 段错误、`SIGABRT`）
3. 启动或停止超时（`TimeoutStartSec=` / `TimeoutStopSec=` 触发）
4. 看门狗超时（配了 `WatchdogSec=` 但进程没按时喂狗）

**「正常退出」= 以下任意一种**：

- 退出码为 0
- **`systemctl stop` 主动停止**（systemd 会把它识别为「因停止请求而退出」，不算失败）

最后这一条是关键，也是 `on-failure` 比 `always` 更值得推荐的原因：

```ini
Restart=always
```

这样配置的服务，你执行 `systemctl stop his-api`，systemd 会立刻把它拉起来——**你根本停不下来它，除非先 `disable` 再 `stop`，或者 `mask`**。这在排查问题时极其烦人。

```ini
Restart=on-failure
```

这样配置，`systemctl stop` 就是真的停，符合直觉。**崩溃了自动拉起，手动停了就是停了——这才是「自愈」应该有的边界。**

### 重启风暴防护：StartLimit 是保护，不是障碍

设想一个服务，因为代码有 bug，启动后 100ms 就崩溃。如果 `Restart=always` + `RestartSec=0.1`，systemd 会在一秒钟内重启它十次，把 CPU 打满、把 journal 刷爆——**这比服务挂掉更糟糕，因为它还可能拖垮同机器上的其他服务**。

systemd 对此有内置保护：

| 字段 | 默认值 | 含义 |
|---|---|---|
| `StartLimitIntervalSec=` | 10s（新版本） | 统计窗口的时长 |
| `StartLimitBurst=` | 5（新版本） | 窗口内允许的最大启动次数 |

超过限制后，systemd 会放弃重启，服务进入 `failed` 状态，日志里留下：

```text
his-api.service: Start request repeated too quickly.
his-api.service: Failed with result 'start-limit-hit'.
```

**看到 `start-limit-hit` 时，正确反应不是调大限制，而是去看为什么它反复崩溃。** 调大限制只会把问题延后，还会掩盖真实现象。

如果确实需要调整（比如某个服务启动就需要 30 秒，重试间隔应该更长），正确写法：

```ini
[Unit]
# 注意：StartLimit* 写在 [Unit] 段，不是 [Service] 段
StartLimitIntervalSec=60s
StartLimitBurst=3

[Service]
Restart=on-failure
RestartSec=10s
```

这里有一个**极易踩的段位置坑**：`StartLimitIntervalSec=` 和 `StartLimitBurst=` 在**新版本 systemd 里属于 `[Unit]` 段**（旧版本曾在 `[Service]` 段），写在 `[Service]` 里会被忽略且不报错。验证当前生效值的方法：

```bash
systemctl show his-api | grep -i startlimit
```

### 手动重置失败计数

有时候服务已经进入 `start-limit-hit`，你改好了代码，但 systemd 还在「计数冷却」中。此时：

```bash
systemctl reset-failed his-api
systemctl start his-api
```

`reset-failed` 清空某个 unit 的失败状态和启动计数。**排查「我明明修好了还是起不来」时，这一步经常被忽略。**

### 自愈的边界：Restart 看不到「卡死」

这一节是本章最有价值的部分，也是面试题「`Restart=on-failure` 解决不了什么」的完整答案。

systemd 对服务的监控，建立在**进程是否还存在**这个信号上。它能看到：

- 进程退出（任何退出码）
- 进程被信号杀死
- 启动/停止超时

它**看不到**：

- 进程还活着，但业务逻辑死锁了
- 进程还活着，但数据库连接池耗尽了，所有请求都在等
- 进程还活着，但内存里有个 `while(true)` 在空转
- 进程还活着，但监听的端口不再返回响应

对 systemd 来说，这些情况全是 `active (running)`，一切「正常」。**这才是生产事故里最难的一种：监控全绿，用户全崩。**

三种解法，逐层递进：

**方案一：`WatchdogSec=` + `sd_notify`（systemd 原生方案）**

```ini
[Service]
Type=notify
WatchdogSec=30s
```

配置后，systemd 要求服务每隔 30 秒（可以更频繁）主动「报到」一次。如果超过 30 秒没报到，systemd 认为服务卡死了，**杀掉并按 `Restart=` 策略处理**。

服务侧要做的，是定期调用 `sd_notify(WATCHDOG=1)`。Node 生态里有 `sd-notify` 等包，可以在定时器里调用。**核心逻辑是：应用自己知道「我还健康吗」，把判断结果主动告诉 systemd。**

**方案二：旁路健康检查脚本**

用一个定时任务（systemd timer 或 cron）定期 `curl http://localhost:3001/health`，失败就 `systemctl restart`。这是「土办法」，但它绕开了「应用必须支持 `sd_notify`」的限制，适合改造不了的老应用。缺点是「谁来监控监控者」需要自己兜住。

**方案三：交由编排层（K8s `livenessProbe`）**

K8s 的 `livenessProbe` 做的是同一件事：定期发 HTTP 请求到 `/health`，失败超过阈值就重启 Pod。第 18 篇会详细讲。**它和 `WatchdogSec` 是同一个设计思想的两种实现：存活判断的责任，最终落在应用层。**

理解这一点的价值：**面试里问「Restart 解决不了什么」，答「卡死」只到一半；答「因为它只看进程是否存在，而『可用』是应用才知道的事，所以需要 `WatchdogSec` 或 `livenessProbe` 让应用主动证明自己」，才是完整答案。**

> **面试官**：`Restart=on-failure` 能解决进程崩溃后自动恢复，但解决不了什么问题？
>
> **标准答案**：解决不了「进程存活但业务卡死」的场景，包括死锁、连接池耗尽、事件循环被阻塞、端口不再响应等。原因是 systemd 的存活判断只基于「进程是否还存在」这个信号，进程没退出它就一直认为服务正常（`active (running)`）。这类问题需要应用层健康检查：systemd 侧可以配 `WatchdogSec=` 配合应用主动调用 `sd_notify(WATCHDOG=1)` 喂狗，超时未喂狗就杀掉重启；K8s 侧对应的是 `livenessProbe`。
>
> **加分答案**：能补一句「`on-failure` 和 `always` 还有个区别：`systemctl stop` 是正常退出，`on-failure` 不会误解它，`always` 会让服务停不下来」。再补一句「`start-limit-hit` 出现时应该去查崩溃原因，而不是调大 `StartLimitBurst`」——这两个细节都说明你在生产上真配过。

---

## 🗂️ 资源管控：systemd 与 cgroup 的关系

### 先分清：systemd 不是 cgroup 的发明者

这是面试题「systemd 的资源管理能力和 cgroup 是什么关系」里最容易答偏的地方。准确的说法是：

- **cgroup（Control Groups）是 Linux 内核提供的机制**，负责「把一组进程归拢起来，限制/统计它们能用的 CPU、内存、IO 等资源」。它是内核能力，不依赖 systemd。
- **systemd 是 cgroup 的一个使用者和管理者**，它把每个 service 自动放进一棵 cgroup 树的一个节点里，从而让「给服务配资源限制」变得和「给服务配 `Restart=`」一样简单。

打个比方：cgroup 是高速公路的限速设施（内核建的），systemd 是给你车的仪表盘加了个「限速 80」的旋钮（用户态接口）。**没有 systemd 也能用 cgroup**（手动写 `/sys/fs/cgroup/` 或使用 `cgcreate` 工具），但有了 systemd，你不需要知道 cgroup 在哪、怎么建，直接在 unit 里写一行就行。

这也回答了「为什么 systemd 的 unit 里有 `MemoryMax=` 这种字段」——因为它就是这个 cgroup 节点的配置界面。

### 三种 unit 类型，构成一棵资源树

systemd 管理的所有东西都在这棵 cgroup 树里，树的节点分三类：

| 类型 | 后缀 | 作用 | 例子 |
|---|---|---|---|
| **slice** | `.slice` | 资源分组，可嵌套，构成树的中间层 | `system.slice`、`user.slice`、`machine.slice` |
| **service** | `.service` | 一个服务，cgroup 树的叶子 | `nginx.service` |
| **scope** | `.scope` | 由外部创建的进程组（不是 systemd 启动的，但被纳入管理） | `session-1.scope`、`docker-xxxx.scope` |

```bash
# 看这棵树的实际结构
systemd-cgls
```

```text
├─system.slice
│ ├─nginx.service
│ │ ├─1234 nginx: master process /usr/sbin/nginx
│ │ └─1235 nginx: worker process
│ ├─mysql.service
│ │ └─2100 /usr/sbin/mysqld
│ └─his-api.service
│   └─3300 /usr/bin/node /opt/his-api/server.js
├─user.slice
│ └─user-1000.slice
│   └─session-3.scope
│     └─4500 -bash
└─machine.slice
  └─docker-abc123.scope
    └─6700 /usr/bin/node
```

![Linux 统一 cgroup 层级与 systemd 的关系：systemd 把 slice、service、scope 映射成 cgroup 树的节点，资源限制施加在节点上](https://commons.wikimedia.org/w/thumb.php?f=Linux_kernel_unified_hierarchy_cgroups_and_systemd.svg&w=780)

这张图解释了「为什么给一个服务配 `MemoryMax=` 就能限制它」——**服务本身就是 cgroup 树上的一个节点，限制写在这个节点上，节点下的所有进程自动受影响**。

`system.slice` 是所有系统服务的父节点，所以你也能给整个 `system.slice` 设总量，让它下面的所有服务共享。这是「先给一组服务限总量，再给单个服务限上限」这种分层管控的基础。

### 常用资源限制字段

| 字段 | 作用 | 单位 / 示例 |
|---|---|---|
| `CPUQuota=` | CPU 时间配额（相对于单核的百分比） | `50%`（半个核）、`200%`（两个核） |
| `CPUWeight=` | CPU 相对权重（竞争时按比例分配） | `100`（默认） |
| `MemoryMax=` | **硬**内存上限，超了触发 OOM Kill | `512M`、`2G` |
| `MemoryHigh=` | **软**内存上限，超过后让内核开始回收该组内存（不是杀进程） | `400M` |
| `MemorySwapMax=` | swap 使用上限 | `0` 表示禁用 swap |
| `TasksMax=` | 最大进程 / 线程数 | `512` |
| `IOWeight=` | 块设备 IO 相对权重 | `100`（默认） |
| `IOReadBandwidthMax=` | 块设备读带宽上限 | `/dev/sda 10M` |
| `DeviceAllow=` | 允许访问的设备 | `/dev/sda rw` |

一个实际配置：

```ini
[Service]
# CPU 最多用 2 个核
CPUQuota=200%
# 内存软限 800M，硬限 1G
MemoryHigh=800M
MemoryMax=1G
# 禁用 swap
MemorySwapMax=0
# 最多 256 个进程/线程
TasksMax=256
```

### 字段名的时代坑：MemoryLimit 还是 MemoryMax

这是**排查「我配了内存限制但没生效」的第一号原因**。

| 字段 | 适用版本 | 现状 |
|---|---|---|
| `MemoryLimit=` | cgroup v1 / systemd < 244 | **在新系统上被忽略** |
| `MemoryMax=` | cgroup v2 / systemd ≥ 244 | 当前标准 |
| `CPUShares=` | cgroup v1 | 被 `CPUWeight=` 替代 |
| `BlockIOWeight=` | cgroup v1 | 被 `IOWeight=` 替代 |

很多老教程、老博客写的还是 `MemoryLimit=`，贴到新系统上 systemd **不报错、也不生效**——因为它不认识这个字段，静默忽略了。验证方法：

```bash
# 看当前系统用的是 v1 还是 v2
stat -fc %T /sys/fs/cgroup/
```

```text
cgroup2fs          ← v2（现代系统，用 MemoryMax）
```

```text
tmpfs              ← v1（老系统，用 MemoryLimit）
```

再看某个服务实际生效的限制：

```bash
systemctl show his-api | grep -E "MemoryMax|MemoryHigh|CPUQuota"
```

如果显示 `MemoryMax=infinity`，说明你写的字段没被识别。

### 观察实际用量

三个命令，覆盖「看谁在吃资源」的三种粒度：

```bash
# 树形展示，带实时资源
systemd-cgls

# 类似 top 的实时视图，按 cgroup 分组
systemd-cgtop
```

```text
Control Group              Tasks  %CPU   Memory  Input/s Output/s
system.slice                 312  12.3   1.2G      0B/s   1.1M/s
├─nginx.service                2   0.1    25M       0B/s     12K/s
├─mysql.service                8   9.8   820M       0B/s    920K/s
└─his-api.service              3   2.4   310M       0B/s    190K/s
```

```bash
# 直接看 cgroup 文件（第 01 篇「一切皆文件」）
cat /sys/fs/cgroup/system.slice/his-api.service/memory.current
cat /sys/fs/cgroup/system.slice/his-api.service/memory.max
```

**最后这条是关键**：systemd 的 `MemoryMax=` 最终就是写进 `/sys/fs/cgroup/.../memory.max` 这个文件。你在 unit 里写的每个资源字段，都能在这棵目录树里找到对应的文件。**这是「systemd 是 cgroup 的管理者」这个关系最直接的证据**，也是第 10 篇讲 Docker 的 `--memory` 时同一个机制的更底层视角。

### OOM 与 MemoryMax：超了谁杀谁

配了 `MemoryMax=1G` 的服务，如果内存持续增长超过 1G，会发生什么？

- **cgroup v2**：内核先尝试回收（page cache 等），回收不动就触发 **cgroup 级别的 OOM Killer**，杀掉**该 cgroup 内**占用最多的进程。
- 注意：**这是 cgroup 内的 OOM，不是整机 OOM**。其他服务不受影响——这正是 cgroup 限制的意义：一个服务的内存泄漏不会拖垮整台机器。

日志里能看到：

```bash
journalctl -k | grep -i oom
```

```text
Memory cgroup out of memory: Killed process 3300 (node) total-vm:2100000kB,
anon-rss:1050000kB, file-rss:...
```

`MemoryHigh=` 是更温和的一档：超过后内核开始主动回收内存，但**不杀进程**。所以最佳实践是 `MemoryHigh < MemoryMax`，给它一个「先压制、再强杀」的缓冲带。

**这和第 07 篇讲的 `free`/`available` 是同一套内存管理逻辑**：内核总是优先回收可回收的部分，回收不回来才动手杀。cgroup 只是把这个逻辑限定在一个进程组的范围内。

> **面试官**：systemd 的资源管理能力和 cgroup 是什么关系？
>
> **标准答案**：cgroup 是 Linux 内核提供的资源限制和统计机制，本身不依赖 systemd；systemd 是 cgroup 的使用者和管理者，它把每个 service 放进 cgroup 树的一个节点，所以 unit 文件里配置的 `MemoryMax=`、`CPUQuota=` 等字段，最终就是通过 cgroup 落在内核上的。这解释了「为什么 systemd 不只是进程启停管理器」：它顺带承担了轻量级的资源管控职责。要注意字段名有版本差异，老系统的 `MemoryLimit=` 在新系统（cgroup v2）上要改用 `MemoryMax=`，否则会被静默忽略。
>
> **加分答案**：能补一句「配了 `MemoryMax=` 的服务超限时，是 cgroup 内的 OOM 杀掉该组内进程，不影响其他服务——这是资源隔离的意义」。再补一句「可以直接看 `/sys/fs/cgroup/.../memory.max` 验证限制是否生效」，说明你理解的是机制而不是配置项。

---

## 📜 journalctl：把所有日志收进一个入口

### 老世界的痛苦：七个地方，七种格式

systemd 之前，查日志是一件非常考验记忆力的事：

| 来源 | 日志位置 | 格式 |
|---|---|---|
| 内核 | `/var/log/kern.log`、`dmesg` | 内核自己的格式 |
| 系统启动 | `/var/log/boot.log`、`/var/log/messages` | syslog 格式 |
| Nginx | `/var/log/nginx/access.log`、`error.log` | Nginx 自己的格式 |
| MySQL | `/var/log/mysqld.log` | MySQL 自己的格式 |
| 认证 | `/var/log/secure`（RHEL）/ `/var/log/auth.log`（Debian） | syslog 格式 |
| 定时任务 | `/var/log/cron` | syslog 格式 |
| **你的应用** | **你自己决定写哪** | **你自己决定的格式** |

**最要命的是最后一行**。你的应用日志写在哪、什么格式、怎么轮转，全看你当初怎么写的。于是排查一个跨组件的请求链路时，你要在七个不同的文件里用三种不同的时间格式对时间戳。

journald 要解决的就是这个。它提供一个**统一的时间线**：不管是内核、系统服务还是你的应用，只要进了 journal，**都在同一个流里，用同一种格式，带统一的时间戳和优先级**。

### journald 收什么：服务的 stdout 自动进去

这是写 unit 时最大的福利，也是第 5 章提过的一点：**`StandardOutput=` 的默认值是 `journal`**。

意思是：你的应用往 `console.log`（Node）、`println`（Java）、`print`（Python）打的东西，**不需要配置任何路径，自动进 journald**。

```bash
# 你的应用日志，就这么查
journalctl -u his-api
```

对比一下：SysV 时代，你要么让应用自己写文件（然后配 logrotate），要么在启动脚本里重定向 `>> /var/log/xxx.log 2>&1`。现在这两件事都被 systemd 接管了。

journald 收集的完整来源：

| 来源 | 说明 |
|---|---|
| 内核 | `printk()` 的输出，对应以前的 `dmesg`、`kern.log` |
| systemd 自身 | unit 的启动/停止/失败事件 |
| 服务的 stdout / stderr | 默认走 journal |
| syslog 协议 | 老的 syslog 调用（`syslog(3)`）会被转发进来 |
| 审计日志 | auditd 相关 |
| `systemd-journald` 的 socket | `/dev/log`、`/run/systemd/journal/stdout` |

### 存储位置：为什么重启后查不到昨天的日志

这是 journalctl 的**第一号困惑**。答案在存储位置：

| 路径 | 类型 | 特点 |
|---|---|---|
| `/run/log/journal/` | 内存（tmpfs） | **重启即丢失** |
| `/var/log/journal/` | 磁盘 | 持久化保存 |

**判定规则**：`journald.conf` 里的 `Storage=` 配置决定用哪个。
| `Storage=` 取值 | 行为 |
|---|---|
| `volatile` | 只用 `/run`（内存），重启丢 |
| `persistent` | 用 `/var`（磁盘），持久化 |
| `auto`（默认） | **如果 `/var/log/journal/` 目录存在就用磁盘，不存在就用内存** |
| `none` | 全关，不保存任何日志 |

所以「重启后查不到昨天的日志」的根源通常是：**`/var/log/journal/` 这个目录不存在**，或 `Storage=volatile`。

修复：

```bash
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix /var/log/journal
sudo systemctl restart systemd-journald
```

或者改配置：

```bash
sudo mkdir -p /etc/systemd/journald.conf.d
sudo tee /etc/systemd/journald.conf.d/persistent.conf <<'EOF'
[Journal]
Storage=persistent
EOF
sudo systemctl restart systemd-journald
```

```bash
# 确认当前生效的 Storage 值
journalctl --header | grep -i storage
```

有一个重要的历史细节：**很多发行版（如 Ubuntu 桌面版）默认用 `auto`，而 `/var/log/journal/` 默认不存在**，所以「日志重启就没了」在这些系统上是正常行为。服务器发行版通常预创建了这个目录。这就是「同样的 journalctl 命令，在我机器上能查到昨天的日志、在服务器上不行」的原因。

### 主力查询命令

`journalctl` 的参数很多，但日常用到的就是下面这十几个：

```bash
# 查看某个服务的日志（最常用）
journalctl -u his-api

# 实时跟踪，等价于 tail -f
journalctl -u his-api -f

# 最近 30 条
journalctl -u his-api -n 30

# 不翻页，直接输出（适合管道）
journalctl -u his-api --no-pager

# 今天以来的日志
journalctl --since today

# 时间范围（相对时间）
journalctl --since "1 hour ago" --until "10 minutes ago"

# 绝对时间
journalctl --since "2026-12-01 09:00:00" --until "2026-12-01 10:00:00"

# 只看错误级别以上（emerg/alert/crit/err）
journalctl -p err

# 本次开机以来的所有日志
journalctl -b

# 上一次开机的日志（排查「重启后起不来」的关键）
journalctl -b -1

# 内核日志（等价 dmesg）
journalctl -k

# 磁盘占用
journalctl --disk-usage
```

**优先级（`-p`）的完整等级**，从高到低：

| 数字 | 名称 | 含义 |
|---|---|---|
| 0 | `emerg` | 系统不可用 |
| 1 | `alert` | 必须立即处理 |
| 2 | `crit` | 严重 |
| 3 | `err` | 错误 |
| 4 | `warning` | 警告 |
| 5 | `notice` | 正常但重要 |
| 6 | `info` | 信息 |
| 7 | `debug` | 调试 |

`-p err` 表示「**err 及以上**」，不是「只有 err」。这是很多人误解的一点：`journalctl -p err` 的输出里会包含 `crit`、`alert`、`emerg`，因为它们优先级更高。

### 字段过滤：比 grep 精确得多

`journalctl` 的日志是**结构化的**，每条记录都带一批字段。这让你可以按「哪个进程、哪个 PID、哪个 unit」精确过滤，而不是靠文本匹配：

```bash
# 按 systemd unit 过滤（-u 的底层就是 _SYSTEMD_UNIT=）
journalctl _SYSTEMD_UNIT=his-api.service
journalctl _SYSTEMD_UNIT=his-api.service _PID=3300

# 按进程名
journalctl _COMM=node

# 按优先级字段
journalctl PRIORITY=3

# 按可执行文件路径
journalctl _EXE=/usr/bin/node

# 组合条件（多个条件是 AND）
journalctl _COMM=node PRIORITY=3 --since "1 hour ago"
```

先看看某条日志到底有哪些字段：

```bash
journalctl -u his-api -n 1 -o verbose
```

```text
Sun 2026-12-01 09:12:04.123456 CST [...]
    _SYSTEMD_UNIT=his-api.service
    _COMM=node
    _EXE=/usr/bin/node
    _PID=3300
    _UID=1001
    _GID=1001
    PRIORITY=6
    MESSAGE=Server listening on 3001
    _BOOT_ID=7c2f1a...
    _TRANSPORT=stdout
```

这些字段就是 journald「结构化日志」的全部价值：**每一条日志不是一个字符串，而是一个带属性的记录**。你甚至可以用 `journalctl -o json` 拿到完整 JSON，喂给日志分析工具。

### 输出格式：同一份日志的六种看法

```bash
journalctl -u his-api -o short      # 默认：时间 + 主机 + 进程[PID] + 消息
journalctl -u his-api -o short-precise  # 带微秒
journalctl -u his-api -o cat        # 只要消息，适合管道处理
journalctl -u his-api -o verbose    # 所有字段完整列出
journalctl -u his-api -o json       # JSON（每行一个对象）
journalctl -u his-api -o json-pretty # 格式化 JSON
journalctl -u his-api -o export     # 二进制导出格式
```

`-o cat` 是最实用的一个：它去掉所有元信息，只输出消息体，这样你就能直接接 `grep`、`awk`：

```bash
journalctl -u his-api -o cat --since "1 hour ago" | grep -i "timeout" | wc -l
```

**注意顺序**：如果先 `grep` 再 `journalctl` 是不行的（journal 不是文本文件）。必须让 `journalctl` 先输出，再管道给 `grep`。

### 磁盘治理：journald 不做无限增长

很多人担心「统一日志会不会把磁盘写满」。journald 自带治理，配置在 `/etc/systemd/journald.conf`：

| 配置项 | 默认值 | 含义 |
|---|---|---|
| `SystemMaxUse=` | 磁盘总量的 10% | `/var/log/journal` 的总上限 |
| `SystemKeepFree=` | 磁盘剩余空间的 15% | 至少保留多少空闲空间 |
| `SystemMaxFileSize=` | `SystemMaxUse` 的 1/8 | 单个日志文件的大小上限 |
| `SystemMaxFiles=` | 100 | 最大文件数 |
| `RuntimeMaxUse=` | 内存的 10% | `/run/log/journal` 的上限 |
| `MaxRetentionSec=` | 0（不限） | 日志保留的最长时间 |

这两个上限的关系：journald 会同时遵守 `SystemMaxUse` 和 `SystemKeepFree`，**哪个先触发就按哪个执行**——即「不用超过磁盘的 10%，也不让磁盘剩余低于 15%」。

手动清理：

```bash
# 看当前占用
journalctl --disk-usage
```

```text
Archived and active journals take up 1.2G in the file system.
```

```bash
# 只保留最近 7 天
journalctl --vacuum-time=7d

# 只保留总共 500M
journalctl --vacuum-size=500M

# 只保留最近 5 个文件
journalctl --vacuum-files=5
```

```text
Vacuuming done, freed 800.0M of archived journals from /var/log/journal/xxx.
```

**注意 `vacuum` 只清理归档文件（archived），不删当前正在写的活动文件。** 所以执行后占用不会立刻降到目标值以下，这是正常的。

### 与 logrotate 的分工：别搞混

这是最容易混淆的一点：

| 日志类型 | 归谁管 | 轮转方式 |
|---|---|---|
| 进了 journal 的（服务 stdout、内核、systemd 事件） | **journald** | `journalctl --vacuum-*` + `journald.conf` 配置 |
| 应用自己写文件到 `/var/log/xxx/` 的 | **logrotate** | `/etc/logrotate.d/xxx` 配置 |
| Nginx 的 `access.log`/`error.log` | **logrotate**（Nginx 自己不做轮转） | `/etc/logrotate.d/nginx` |

所以「journald 和 logrotate 是替代关系吗」——**不是，是分工关系**。你的应用如果坚持自己写文件（第 5 章讲的 `StandardOutput=append:`），那就还在 logrotate 的地盘；如果保持默认的 `journal`，那就归 journald 管。

这也是为什么推荐保持默认：**统一在一处管，比两套并行简单。**

![systemd 体系中 journald 的日志采集与查询路径：内核与服务输出统一汇入 journal，再由 journalctl 按 unit、时间、优先级过滤](https://commons.wikimedia.org/w/thumb.php?f=Systemd-on-fedora.svg&w=760)

> **面试官**：journald 和传统 `/var/log/*.log` 的区别是什么？服务往 stdout 打印的日志去哪了？
>
> **标准答案**：传统方式是每个服务各自写文件，路径和格式都不统一，排查时要分别去找；journald 把所有来源（内核、systemd 自身、各服务的 stdout/stderr、syslog 协议）统一收集成一份带结构化字段的日志，用 `journalctl` 一个入口按 unit、时间、优先级、进程等条件精确过滤。服务往 stdout 打印的日志，因为 service 的 `StandardOutput=` 默认就是 `journal`，所以会自动进 journald，不需要在 unit 里配置任何日志路径，这正是 systemd 管理服务的福利。
>
> **加分答案**：能补一句「存储位置分 `/run/log/journal`（内存，重启丢失）和 `/var/log/journal`（磁盘，持久化），`Storage=auto` 时由 `/var/log/journal` 目录是否存在决定——这是『重启后查不到昨天日志』的根本原因」。再补一句「journald 和 logrotate 不是替代关系：进了 journal 的归 journald 的 `--vacuum` 管，应用自己写的文件仍归 logrotate 管」。

---

## 🔧 实战：把 HIS 的 Node.js 应用注册成系统服务

前面七章讲的都是「零件」。这一章把它们装成一台能跑的车，并且**故意让它出两次故障**，看看 systemd 怎么表现。

### 第 0 步：先看看手工守护长什么样

笔记里有几个实际用过的监控脚本，它们代表「systemd 之前」的守护方式：

```bash
# 监控 Nginx 是否存活
function nginx_status() {
  local nginx
  nginx=`ps -ef | grep nginx | grep -v "grep" | wc -l`
  if [ $nginx -gt 2 ]; then
    echo "your nginx is running"
    exit 0
  else
    /bin/systemctl start nginx.service
    exit 1
  fi
}
```

```bash
# 监控 MySQL 端口是否监听
PortNum=`netstat -lnt | grep 3306 | wc -l`
if [ $PortNum -eq 1 ]; then
  echo "mysqld is running."
else
  echo "mysqld is stoped."
fi
```

这两个脚本很典型，也很能说明问题。**它们各有三个致命缺陷**：

| 缺陷 | 表现 |
|---|---|
| **判断不可靠** | `ps -ef \| grep nginx \| wc -l` 会数到 `grep` 自己（虽然已经用 `grep -v` 排掉）、会数到 `nginx -s reload` 这种临时进程；`netstat` 在 `ss` 时代已经过时（第 09 篇） |
| **没有日志** | 「重启了」这件事只 `echo` 到终端，脚本跑完终端一关，什么都没留下 |
| **自己要被守护** | 这个脚本本身得挂在 cron 里定期跑，于是「谁来守护守护者」成了新问题 |

systemd 把这三点全接过去了：**`is-active` 是内核级的准确判断，所有重启事件自动进 journal，systemd 本身就是那个常驻的守护者**。所以下面的实战，用 systemd 替换掉这类脚本。

### 第 1 步：准备目录和专用用户

按第 01 篇的 FHS 分工和第 03 篇的最小权限原则：

```bash
# 专用用户（不能登录、没有家目录）
sudo useradd --system --no-create-home --shell /usr/sbin/nologin his

# 程序本体
sudo mkdir -p /opt/his-api
sudo chown -R his:his /opt/his-api

# 配置目录
sudo mkdir -p /etc/his-api
sudo chown root:his /etc/his-api
sudo chmod 750 /etc/his-api

# 日志目录（如果坚持写文件）
sudo mkdir -p /var/log/his-api
sudo chown his:his /var/log/his-api
```

应用本体就一个最简的 Node 服务，方便第 4 步制造崩溃：

```javascript
// /opt/his-api/server.js
const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200);
    return res.end('ok');
  }
  // 故意制造一次未捕获异常，用来验证 Restart 策略
  if (req.url === '/crash') {
    throw new Error('boom! 这是一次故意的崩溃');
  }
  res.writeHead(200);
  res.end('his-api running');
});

server.listen(3001, () => {
  console.log(`his-api listening on 3001, pid=${process.pid}`);
});
```

这个文件里的 `/crash` 路由是关键：**抛出的异常没有被 `try/catch`,Node 会直接让进程以非零码退出**——这正是 `Restart=on-failure` 要接住的那种「非正常退出」。

### 第 2 步：写环境变量文件（注意权限）

```bash
sudo tee /etc/his-api/env <<'EOF'
NODE_ENV=production
PORT=3001
DB_HOST=127.0.0.1
EOF

# 关键：权限必须是 600，否则 systemd 拒绝读取
sudo chown root:his /etc/his-api/env
sudo chmod 640 /etc/his-api/env
```

**权限这里有两个层次的坑**，第 5 章提过一次，这里把它复现出来：

- 文件必须能被 `User=` 指定的用户读到。`640` + `root:his` 是可行的（组可读）。
- 但如果你用 `EnvironmentFile=`,systemd 会对权限做额外检查——**如果文件是 `world-readable`（比如 644），某些发行版会拒绝加载**，报 `Failed to load environment files: Permission denied`。

推荐组合：`chown root:his` + `chmod 640`。

### 第 3 步：写 unit 文件

```bash
sudo tee /etc/systemd/system/his-api.service <<'EOF'
[Unit]
Description=HIS API Service (Node.js)
Documentation=https://internal.example/his-api
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=his
Group=his
WorkingDirectory=/opt/his-api
EnvironmentFile=/etc/his-api/env
ExecStart=/usr/bin/node /opt/his-api/server.js

Restart=on-failure
RestartSec=3s

TimeoutStopSec=20s
KillMode=mixed

LimitNOFILE=65535
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF
```

`ExecStart` 里的 `/usr/bin/node` 必须是绝对路径，用 `which node` 确认真实位置（用 nvm 装的 Node 通常在 `~/.nvm/versions/node/vX/bin/node`，这种路径在 systemd 里用起来更麻烦，生产建议用系统包管理器或 `nvm install --no-use` 之外的方式安装）。

### 第 4 步：加载、启动、设自启

```bash
# ① 让 systemd 读取新文件
sudo systemctl daemon-reload

# ② 设自启 + 立即启动（一步到位）
sudo systemctl enable --now his-api
```

```text
Created symlink /etc/systemd/system/multi-user.target.wants/his-api.service
        → /etc/systemd/system/his-api.service.
```

```bash
# ③ 看状态
systemctl status his-api
```

```text
● his-api.service - HIS API Service (Node.js)
     Loaded: loaded (/etc/systemd/system/his-api.service; enabled; preset: disabled)
     Active: active (running) since Tue 2026-12-01 09:12:04 CST; 3s ago
       Docs: https://internal.example/his-api
   Main PID: 3300 (node)
      Tasks: 7 (limit: 4915)
     Memory: 42.1M
        CPU: 120ms
     CGroup: /system.slice/his-api.service
             └─3300 /usr/bin/node /opt/his-api/server.js
```

```bash
# ④ 验证端口和接口
curl -s localhost:3001/health
```

```text
ok
```

```bash
# ⑤ 跟踪日志
journalctl -u his-api -f
```

```text
Dec 01 09:12:04 his-server node[3300]: his-api listening on 3001, pid=3300
```

**注意最后一行日志**：应用里只写了 `console.log`，没配任何日志路径，但它出现在 `journalctl -u his-api` 里——因为 `StandardOutput=journal`。这就是第 8 章讲的机制在实战里的样子。

### 第 5 步：故意制造崩溃，看 Restart 怎么接

```bash
curl -s localhost:3001/crash
```

```text
curl: (52) Empty reply from server
```

进程抛了未捕获异常，直接死掉。等 3 秒（`RestartSec=3s`），再看状态：

```bash
systemctl status his-api
```

```text
● his-api.service - HIS API Service (Node.js)
     Loaded: loaded (/etc/systemd/system/his-api.service; enabled; preset: disabled)
     Active: active (running) since Tue 2026-12-01 09:12:31 CST; 2s ago
   Main PID: 3345 (node)
     Restarts: 1
```

**关键看两处**：

- `Active: ... 09:12:31` —— 时间变了，说明是新进程。
- `Main PID: 3345` —— PID 变了（原来是 3300）。
- `Restarts: 1` —— systemd 记录了这次重启。

再 `curl` 一次 `/health`，确认服务已经恢复。这就是「自愈」在实战里的样子：**没有监控脚本、没有 cron、没有人介入，3 秒后自己回来了。**

然后用 journalctl 复盘崩溃前后的完整过程：

```bash
journalctl -u his-api --since "5 minutes ago"
```

```text
Dec 01 09:12:04 his-server node[3300]: his-api listening on 3001, pid=3300
Dec 01 09:12:28 his-server node[3300]: Error: boom! 这是一次故意的崩溃
Dec 01 09:12:28 his-server node[3300]:     at Server.<anonymous> (/opt/his-api/server.js:7:11)
Dec 01 09:12:28 his-server node[3300]:     at Server.emit (node:events:513:28)
Dec 01 09:12:28 his-server systemd[1]: his-api.service: Main process exited, code=exited, status=1/FAILURE
Dec 01 09:12:28 his-server systemd[1]: his-api.service: Failed with result 'exit-code'.
Dec 01 09:12:31 his-server systemd[1]: his-api.service: Scheduled restart job, restart counter is at 1.
Dec 01 09:12:31 his-server systemd[1]: Started HIS API Service (Node.js).
Dec 01 09:12:31 his-server node[3345]: his-api listening on 3001, pid=3345
```

**这八行日志，完整讲清了一次自愈的全过程**：

1. 应用自己打印了错误堆栈（`Error: boom!`），这是 `StandardError=journal` 接住的。
2. systemd 记录了退出事件：`Main process exited, code=exited, status=1/FAILURE`。
3. systemd 判定一次性重启：`Failed with result 'exit-code'`。
4. systemd 安排重启：`Scheduled restart job, restart counter is at 1`。
5. systemd 拉起新进程、应用重新监听。

**这段日志的能力，就是面试里「服务崩了你怎么排查」的答案。** 它把「应用报错」「进程退出」「systemd 判定」「重启调度」「新进程启动」串成了一条时间线。

### 第 6 步：制造一次启动失败（这个坑比崩溃更常见）

把环境变量文件的权限改成 644，重启服务：

```bash
sudo chmod 644 /etc/his-api/env
sudo systemctl restart his-api
systemctl status his-api
```

```text
● his-api.service - HIS API Service (Node.js)
     Loaded: loaded (/etc/systemd/system/his-api.service; enabled; preset: disabled)
     Active: activating (auto-restart) (Result: exit-code) since Tue 2026-12-01 ...
    Process: 3400 ExecStart=/usr/bin/node /opt/his-api/server.js (code=exited, status=1/FAILURE)
```

看到 `activating (auto-restart)` ——这不是「正在启动成功」，而是「正在等下一次重启」。查日志：

```bash
journalctl -u his-api -n 20 --no-pager
```

```text
Dec 01 09:20:00 his-server systemd[1]: Starting HIS API Service (Node.js)...
Dec 01 09:20:00 his-server systemd[1]: his-api.service: Failed to load environment files: Permission denied
Dec 01 09:20:00 his-server systemd[1]: his-api.service: Failed to run 'start-pre' task: Permission denied
```

**看到 `Failed to load environment files: Permission denied`，就知道是 `EnvironmentFile` 的权限问题**。改回去：

```bash
sudo chown root:his /etc/his-api/env
sudo chmod 640 /etc/his-api/env
sudo systemctl restart his-api
```

这类错误的排查价值在于：**`status` 里的 `Result:` 和 `Process:` 行，往往比日志更早给出方向**。`Result: exit-code` 说明是应用自己退出的；`Result: start-limit-hit` 说明是启动次数超限；`Result: timeout` 说明是启动超时。先看 `Result`，再去看日志，比盲目翻日志快。

### 第 7 步：排查「服务器重启后应用没自启」

这是本篇开头 hook 里的那个问题，现在给它一个完整动线。**五步，从最容易的查起：**

**第一步：看是否 enabled**

```bash
systemctl is-enabled his-api
```

```text
enabled
```

如果返回 `disabled`，问题就找到了——它从来没被登记过开机自启。执行 `systemctl enable --now his-api` 即可。如果返回 `masked`，先 `unmask` 再 `enable`。

**第二步：看 unit 有没有 `[Install]` 段**

```bash
systemctl cat his-api | grep -A3 "\[Install\]"
```

```ini
[Install]
WantedBy=multi-user.target
```

如果没有这段输出，说明 unit 缺了 `[Install]` 段，那么 `enable` 根本不会成功（第 4 章讲过的 `no installation config` 错误）。补上后要重新 `enable`。

**第三步：确认 enable 的软链接真的存在**

```bash
ls -l /etc/systemd/system/multi-user.target.wants/his-api.service
```

```text
lrwxrwxrwx 1 root root 39 Dec  1 09:10 his-api.service -> /etc/systemd/system/his-api.service
```

如果这个链接不存在但 `is-enabled` 显示 `enabled`，说明状态和实际不一致（可能是手动删了链接），重新 `disable` + `enable` 即可。

**第四步：查上次开机到底发生了什么**

这是最有价值的一步，**大多数人不知道 `-b -1` 这个参数**：

```bash
# -b -1 表示「上一次开机」
journalctl -b -1 -u his-api --no-pager
```

```text
-- No entries --
```

如果上次开机完全没有这个服务的记录，说明**它压根没有被尝试启动**——问题在 enable 侧。
如果看到：

```text
Dec 01 08:00:01 his-server systemd[1]: his-api.service: Failed to start...
Dec 01 08:00:01 his-server systemd[1]: his-api.service: start-limit-hit
```

那就说明它是被尝试启动过的，但启动失败了——问题在依赖或配置侧。

**第五步：看依赖服务的状态**

```bash
# 看这个 unit 依赖哪些服务，及其状态
systemctl list-dependencies his-api
```

```text
his-api.service
● ├─network-online.target
● └─system.slice
```

```bash
# 看目标本身有没有到
systemctl get-default
systemctl is-active multi-user.target
```

如果 `his-api` 里写了 `Requires=postgresql.service`，而 postgresql 在启动时失败了，那么 `his-api` 会被标记为失败甚至不被尝试——这个链路在 `journalctl -b -1 -u postgresql -u his-api` 一起看最清楚。

### 第 8 步：用 `systemd-analyze` 验证真实启动耗时

最后，回头验证第 3 章讲的「并行启动」：

```bash
systemd-analyze
systemd-analyze blame | head -5
```

**如果 `his-api` 出现在 `blame` 的前几名**，说明它的启动拖慢了开机——常见的优化方向是：`ExecStart` 里别做耗时的初始化、把能并行的依赖从 `Requires` 改成 `Wants`、考虑 `Type=notify` 缩短误判。

### 收尾：systemd 到底替掉了什么

| 手工脚本时代 | systemd 时代 |
|---|---|
| `ps -ef \| grep xxx \| wc -l` 判断存活 | `systemctl is-active xxx`，退出码准确 |
| 自己写 `start/stop/restart` 四件套 | `systemctl start/stop/restart`，一个命令 |
| 自己写 `while true; do ...; done` 守护循环 | `Restart=on-failure`，声明式 |
| 日志 `echo >> /var/log/xxx` | `journalctl -u xxx`，自动收 |
| cron 里挂一个监控脚本 | systemd 本身就是常驻守护者 |
| 三个服务靠 `sleep 5` 排顺序 | `After=` + `Requires=`，依赖图算 |

> **面试官**：服务挂了怎么自动拉起？服务起不来你怎么排查？
>
> **标准答案**：自动拉起配 `Restart=on-failure` + `RestartSec=3s`，崩溃（非零退出、被信号杀、超时）后 systemd 会按策略重启，`systemctl stop` 是正常退出不会被误解。排查起不来分两段：① **看状态**——`systemctl status` 的 `Loaded` 行看是否 enabled、`Active` 行看是 `failed` 还是 `activating`、`Result:` 行看失败原因（`exit-code` / `timeout` / `start-limit-hit`）；② **看日志**——`journalctl -u xxx --since "5 minutes ago"` 看启动报错，如果是「重启后没起来」则用 `journalctl -b -1 -u xxx` 看上次开机的记录。
>
> **加分答案**：能补出「五步排障动线」：`is-enabled` → 检查 `[Install]` 段 → 检查 `.wants/` 软链接是否存在 → `journalctl -b -1` 看上次开机是否尝试启动 → `list-dependencies` 看依赖服务是否失败。再补一句「改了 unit 文件记得 `daemon-reload`，这是『配置不生效』的第一号原因」。

---

## 📋 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| PID 1 的职责 | 第一个用户空间进程、所有进程祖先、**孤儿进程的收养者** | 高 |
| 容器里的 PID 1 | 每个 PID 命名空间各有一个，应用当 PID 1 要 `--init` 回收子进程 | 高 |
| SysV 为什么慢 | 顺序由文件名数字硬编码，**模型上无法并行**，不是写法问题 | 高 |
| runlevel vs target | runlevel 是魔法数字，target 是**可读可查的 unit** | 中 |
| start vs enable | `start` 管现在，`enable` 管开机；**两条正交的轴** | **极高** |
| enable 做了什么 | 读 `[Install]` 段，在 `.wants/` 下**建软链接** | 高 |
| 没有 `[Install]` 段 | `enable` 直接失败；`is-enabled` 显示 `static` | 高 |
| `mask` vs `disable` | `disable` 删开机链接；`mask` 链到 `/dev/null`，**手动也起不来** | 中 |
| `daemon-reload` | **改了 unit 文件必须执行**，否则用的还是内存里的旧配置 | **极高** |
| `After` 建立依赖吗 | **不建立**。只排顺序，不拉对方；要配 `Requires`/`Wants` 一起用 | **极高** |
| `Requires` vs `Wants` | 强依赖失败会连锁失败；弱依赖起不来不影响自己（**生产多用 Wants**） | **极高** |
| `Type=simple` 的问题 | `ExecStart` 一执行就报 ready，**进程活着 ≠ 服务可用** | 高 |
| `on-failure` 精确含义 | 非零退出、被信号杀、超时、看门狗超时；**`systemctl stop` 不算失败** | 高 |
| Restart 的边界 | 只能救「进程消失」，**救不了「进程活着但卡死」**，需 `WatchdogSec`/`livenessProbe` | **极高** |
| systemd 与 cgroup | cgroup 是内核机制，systemd 是**管理者和配置界面**，限制写在 cgroup 节点上 | 高 |
| `MemoryLimit` vs `MemoryMax` | 老字段在 cgroup v2 系统上被**静默忽略**，要用 `MemoryMax` | 中 |
| journald 存储位置 | `/run`（重启丢）vs `/var`（持久）；`Storage=auto` 看目录是否存在 | 高 |
| 服务 stdout 去哪了 | `StandardOutput=` 默认 `journal`，**自动进 journald** | 高 |
| journald 与 logrotate | **分工不是替代**：进 journal 的归 `--vacuum`，自己写文件的归 logrotate | 中 |
| 重启后没自启 | 五步：`is-enabled` → `[Install]` → `.wants` 软链 → `journalctl -b -1` → `list-dependencies` | **极高** |

---

## 留个问题

服务器重启后，`his-api` 没起来。你用三步确认了状态：

```bash
systemctl status his-api
```

```text
● his-api.service - HIS API Service (Node.js)
     Loaded: loaded (/etc/systemd/system/his-api.service; enabled; preset: disabled)
     Active: inactive (dead)
```

```bash
systemctl is-enabled his-api
```

```text
enabled
```

```bash
ls -l /etc/systemd/system/multi-user.target.wants/his-api.service
```

```text
lrwxrwxrwx 1 root root 39 Dec  1 09:10 his-api.service -> /etc/systemd/system/his-api.service
```

**`enabled`，软链接也在，`status` 显示 `inactive (dead)`。**

先别急着说「可能没 `daemon-reload`」——`Loaded` 那一行已经告诉你 unit 文件是被正常读取的，说明 reload 不是问题。

想一想：`inactive (dead)` 和 `failed` 有什么区别？如果 systemd **尝试过**启动但失败了，`Active` 行应该显示什么？如果它**压根没被尝试启动**，又会显示什么？这两种情况，分别该用哪条命令去看上一次开机的真实记录？

（答案在第 9 章第五步：`inactive (dead)` 往往意味着「没被尝试启动」，而 `failed` 才是「尝试过但失败了」——这就把问题定位到了「为什么目标没拉它」，而不是「它为什么启动失败」。一条 `journalctl -b -1 --no-pager \| grep -i his-api` 就能看清它到底有没有被尝试。）

---

## 参考资料

**官方规范（unit 文件与 journald 的第一权威来源）**

- systemd.unit(5) — `[Unit]` 段所有字段的完整规范，https://www.freedesktop.org/software/systemd/man/systemd.unit.html
- systemd.service(5) — `[Service]` 段所有字段（含 `Type=`、`Restart=`、`ExecStart=`），https://www.freedesktop.org/software/systemd/man/systemd.service.html
- systemd.exec(5) — `ExecStart` 的执行环境、`User=`、`WorkingDirectory=`、`EnvironmentFile=` 等 https://www.freedesktop.org/software/systemd/man/systemd.exec.html
- systemd.resource-control(5) — `CPUQuota=`、`MemoryMax=`、`TasksMax=` 等资源控制字段 https://www.freedesktop.org/software/systemd/man/systemd.resource-control.html
- journalctl(1) — 日志查询的全部选项，https://www.freedesktop.org/software/systemd/man/journalctl.html
- journald.conf(5) — `Storage=`、`SystemMaxUse=` 等存储策略 https://www.freedesktop.org/software/systemd/man/journald.conf.html
- systemd-analyze(1) — 启动耗时分析，https://www.freedesktop.org/software/systemd/man/systemd-analyze.html

**整体架构**

- freedesktop.org *System and Service Manager* — systemd 项目概览与设计说明，https://www.freedesktop.org/wiki/Software/systemd/
- *systemd for Administrators* 系列 — 从 SysV 迁移到 systemd 的官方视角说明

**Linux 内核**

- cgroup v2 文档，https://docs.kernel.org/admin-guide/cgroup-v2.html — 第 10 篇 Docker 部分会回到这里
- `man 7 namespaces`，https://man7.org/linux/man-pages/man7/namespaces.7.html — 解释容器 PID 1 的命名空间基础

**配图来源**

- systemd 组件构成图，https://commons.wikimedia.org/wiki/File:Systemd_components.svg
- systemd unit 依赖图，https://commons.wikimedia.org/wiki/File:Systemd_unit_dependency_graph.svg
- cgroup 统一层级与 systemd，https://commons.wikimedia.org/wiki/File:Linux_kernel_unified_hierarchy_cgroups_and_systemd.svg

---

> 🔖 这是「前端运维深度拆解」系列的第 8 篇。上一篇：《Linux 系统资源与进程管理全解：CPU 负载、内存指标与进程生命周期》；下一篇预告：《网络配置与排查：网络命名空间基础、ip-netstat-ss-curl 与端口排查实战》。
