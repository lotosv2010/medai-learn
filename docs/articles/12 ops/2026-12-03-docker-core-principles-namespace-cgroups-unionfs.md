# Docker 核心原理全解：容器与虚拟机、Namespace 隔离、Cgroups 限制与 UnionFS 分层（面试收藏级）

> **副标题**：容器不是「轻量级虚拟机」，而是宿主机内核提供的一组隔离与限制能力的组合

> 面试官问：「容器和虚拟机的区别是什么？」你答：「容器更轻，启动更快。」他点头，接着问：「那容器为什么更轻？容器里那个进程，在宿主机上 `ps` 能看到吗？容器内存超了，是谁把它杀掉的？」——三个追问，三个答不上来。你记住的是结论，缺的是机制。这篇文章就把机制一层一层拆开。

---

## 这篇文章解决什么问题

做了五到十年开发，`docker run` 敲了无数遍，但下面这几件事，很多人其实说不清：

- 容器启动为什么是「秒级」，虚拟机却是「分钟级」？到底省掉了哪一步？
- 容器里为什么能有一个独立的 IP 和独立的 `/` 目录？它明明没有自己的内核。
- 容器内存超限被杀了，是 Docker 干的，还是内核干的？
- 镜像为什么能「分层共享」？两个镜像的基础层一样，磁盘上到底存了几份？

这几个问题看起来分散，其实是一条线：

> **这台机器怎么来的（容器 vs 虚拟机）→ 进程能看见什么（Namespace）→ 进程能用多少（Cgroups）→ 文件从哪来（UnionFS 分层）→ 怎么在命令行里把它用起来（命令与排障）**

全篇按这条线展开。每一节都先讲透「为什么」，再落到「面试怎么答」，最后给一段你能在自己的机器上跑出来、看得见结果的实验。读完之后，你手里会有两样东西：一套能讲清楚的容器原理，以及一份可以现场演示的验证清单。

---

## 🧭 容器与虚拟机：不是「轻量」，是「没有虚拟化」

### 先回到「装个软件为什么这么难」

要让一个软件真正跑起来，远不止把可执行文件拷过去。操作系统的设置要对，各种库和组件的安装要正确，版本还得对得上。笔记里用了一个特别贴切的比喻：

> 热带鱼&冷带鱼。冷水鱼适应的水温在 5-30 度，而热带鱼只能适应 22-30 度水温，低于 22 度半小时就冻死了。

软件和它的运行环境就是这种关系。一个 Node.js 应用需要特定版本的 `glibc`、特定的环境变量、特定的系统工具，缺一样就跑不起来。这就是「在我机器上是好的」这句名言的物理来源——不是程序员不认真，是运行环境本身就是软件的一部分。

### 虚拟机：连同操作系统一起复制一份

虚拟机（Virtual Machine）的思路非常直白：既然环境这么难伺候，那就把**整个操作系统连同环境一起打包**。

Hypervisor（虚拟机监控器）在物理硬件之上虚拟出一套完整的硬件——虚拟的 CPU、虚拟的内存、虚拟的磁盘、虚拟的网卡。然后在这套虚拟硬件上，安装一个完整的操作系统，装好所有依赖，再跑你的应用。

代价写在笔记里，三条都很实在：

- **资源占用多**：每个虚拟机都要跑一份完整的内核 + 一整套系统服务，哪怕你只想跑一个几十 MB 的小程序
- **冗余步骤多**：装虚拟机等于装系统，要分区、要装系统、要配网络、要装依赖
- **启动速度慢**：启动虚拟机 = 启动一个操作系统的完整过程，从固件自检、加载引导程序、启动内核、挂载根文件系统到拉起一堆系统服务，分钟级很正常

![左侧虚拟机每个实例都带着自己的一整套 Guest OS，右侧容器共享宿主机内核，只把应用和依赖打包在上层](https://commons.wikimedia.org/w/thumb.php?f=Dockervsvm.jpg&w=900)

### 容器：只隔离进程，不虚拟硬件

Linux 走了另一条路：Linux 容器（Linux Containers，LXC）。

笔记里这句话是全文的关键，值得逐字读：

> Linux 容器不是虚拟一个完整的操作系统，而是对进程进行隔离，或者说，在正常进程的外面套了一个保护层。对于容器里面的进程来说，它接触到的各种资源都是虚拟的，从而实现与底层系统的隔离。

注意「**对进程进行隔离**」这六个字。容器里跑的东西，本质上和你在宿主机上直接敲 `node server.js` 启动的那个进程，是**同一类东西**——都是一个由内核调度的进程，用的是**同一个内核**。

区别只在于：这个进程被套了一层「保护层」，让它以为自己是系统里唯一的存在。它看到的是一个独立的进程列表、一套独立的网络、一棵独立的文件系统树。

![容器化应用在应用层之下共享同一个宿主内核，而虚拟机每个实例都需要自己的完整操作系统内核](https://commons.wikimedia.org/w/thumb.php?f=Docker-containerized-and-vm-transparent-bg.png&w=900)

于是笔记里容器相对虚拟机的三条优势，就都能推导出来了：

- **启动快**：不用启动操作系统，本质上是启动一个受限的进程
- **占用资源少**：不用为每个容器复制一份内核和系统服务
- **体积小**：镜像里只有应用和它的依赖，没有一整个系统

### 四个维度的正面对比

笔记里对 Docker 和 KVM（一种主流的虚拟机方案）做了四个维度的对比，这四条几乎覆盖了面试能问到的全部角度：

| 维度 | Docker 容器 | KVM 虚拟机 |
|---|---|---|
| 启动时间 | 秒级 | 分钟级 |
| 资源占用 | 镜像以 M 为单位，接近物理机性能 | 镜像/磁盘以 G 为单位，需虚拟化设备、有性能损耗 |
| 安全性 | 共享内核、进程级隔离，隔离性弱于虚拟机 | 独立内核、硬件级隔离，隔离性更强 |
| 使用要求 | 共享宿主内核，主流 Linux 发行版即可运行 | 基于硬件完全虚拟化，需 CPU 支持虚拟化（VT-x/AMD-V） |

把这张表再往下压一层，可以看到每一行背后都是同一个根源——**有没有一份自己的内核**：

- 启动时间 → 要不要启动内核与系统服务
- 资源占用 → 要不要为每个实例复制一份内核
- 安全性 → 内核漏洞的影响范围是一个容器，还是所有容器
- 使用要求 → 容器只依赖宿主机内核的版本，虚拟机还需要硬件虚拟化支持

### 关键澄清：快，不是因为「优化得好」

这是面试里最容易答偏的点。很多人会说「容器做了优化，所以比虚拟机快」。这个说法是错的。

容器快的真正原因是：**它根本没有虚拟化那一层**。

虚拟机启动时，Hypervisor 要建立虚拟硬件、要启动 Guest OS 的完整引导流程，这一步是省不掉的。而容器启动时，`runc` 只是做几件事：创建一组 namespace、创建一组 cgroup、把根文件系统切到镜像的那个目录、然后 `exec` 一个进程。这些操作全部是内核里的几个系统调用，毫秒级完成。

换句话说，**虚拟机的启动成本是「启动一个操作系统」，容器的启动成本是「启动一个进程」**。两者不是一个量级的事，谈不上「优化」。

### 查漏补缺：隔离性这块短板，真实代价是什么

「容器共享内核」这句话，在面试里说出来只是及格。真正能体现深度的是说清楚它带来的**具体后果**。

因为所有容器共用同一个内核，所以：

- **内核漏洞的影响范围是全部容器**：一个容器里如果通过内核提权漏洞拿到了宿主机的 root，那这台机器上其他容器也就一起沦陷了。这就是为什么生产环境要严格控制容器的运行权限（去掉 `--privileged`、禁止挂载敏感目录、开启 seccomp/AppArmor）。
- **内核版本是统一的**：容器里 `uname -r` 看到的永远是宿主机的内核版本，不是镜像里那个发行版的版本。所以「我要在 CentOS 7 镜像里跑一个需要 5.x 内核特性的程序」这种需求，容器满足不了——它得靠宿主机的内核。
- **多租户场景需要额外加固**：如果是给不同客户跑不可信代码（比如在线代码执行、CI 跑别人的 PR），单靠 namespace + cgroup 不够，业界常见做法是再叠一层——用 gVisor 拦截系统调用，或用 Kata Containers 给每个容器套一个轻量虚拟机。这也是「容器和虚拟机不是替代关系，而是可以叠加」的实际含义。

### 笔记里的应用场景，一句话对上号

笔记列了 Docker 的几个典型场景，每一条背后都能对应到一个具体的能力：

| 场景 | 对应能力 |
|---|---|
| 节省项目环境部署时间（单项目/整套项目/新开源技术） | 镜像即环境，一次构建到处运行 |
| 环境一致性 | 开发、测试、生产用同一份镜像 |
| 持续集成 | 构建环境可复现，不污染机器 |
| 微服务 | 每个服务独立容器、独立资源配额 |
| 弹性伸缩 | 容器启动快，扩容以秒计 |

> **面试官**：容器和虚拟机的本质区别是什么？为什么容器启动更快、资源开销更小？
>
> **标准答案**：虚拟机通过 Hypervisor 虚拟出完整硬件环境，每个虚拟机运行自己独立的操作系统内核，要启动完整的系统服务；容器直接运行在宿主机内核之上，所有容器共享同一个内核，只是通过内核的 namespace 和 cgroup 让每个容器「看起来」像独立环境。所以容器启动本质是启动一个受限的进程（毫秒级），虚拟机启动是启动一套操作系统（分钟级）；容器也不需要为每个实例复制一份内核，所以资源开销小。代价是隔离性弱于虚拟机，共享内核意味着内核层漏洞可能影响全部容器。
>
> **加分答案**：能补一句「这不是优化出来的差距，是架构上少了一层」——把「容器快」归因到「没有虚拟化」而不是「优化得好」，说明你理解的是机制而不是结论。再补一句「多租户跑不可信代码时，业界会在容器外再叠 gVisor 或 Kata，用轻量虚拟机补上隔离短板」，说明你知道这个技术选型的边界在哪。

---

## 👁 Namespace：让进程看到「局部真实」的世界

### 从一句容易背过的话说起

笔记里在「Docker 内部组件」一节，只用了一行介绍 namespace：

> namespaces：命名空间，Linux 内核提供的一种对进程资源隔离的机制，例如进程、网络、挂载等资源。

这句话本身没错，但它把最关键的机制压缩成了一个名词。要真正讲清楚「容器里的进程为什么看不到外面的进程」，得把这个机制展开。

Linux Namespace 的核心思想是：**把全局的系统资源划分成多个独立的视图，每个进程组只看得到自己所属的那个视图。**

注意「视图」这个词。资源本身没有真的被分隔开——CPU 还是那几个 CPU，内存还是那些内存，只是进程在「看」的时候，内核给它返回了一份经过过滤的结果。

### 六种 Namespace，各管一块「视野」

Linux 内核目前提供八种 namespace，Docker 默认会用到其中六种。这六种是面试最常问的：

| Namespace | 隔离什么 | 容器里最直观的体现 |
|---|---|---|
| PID | 进程号空间 | 容器内 `ps` 只看得到自己的进程，第一个进程编号是 1 |
| Network | 网卡、路由表、端口表 | 容器有自己的 IP，两个容器能同时监听 80 端口 |
| Mount | 挂载点树 | 容器有自己的 `/`，看不到宿主机的目录结构 |
| UTS | 主机名与域名 | 容器的 hostname 默认是容器 ID 的前 12 位 |
| IPC | 信号量、消息队列、共享内存 | 两个容器不能共用同一块 System V 共享内存 |
| User | 用户 ID 与组 ID 的映射 | 容器内的 root 可以映射成宿主机的普通用户 |

下面挑四个最常被追问的展开讲。

### PID Namespace：为什么容器里第一个进程是 1

PID namespace 做的事情是：让这个命名空间里的进程拥有**一套独立的进程编号**。

于是就有两个并行的事实：

- 在容器里执行 `ps aux`，看到的是从 1 开始编号的进程列表，而且只有容器自己的进程。容器里那个启动命令（比如 `nginx`）就是 PID 1。
- 在宿主机上执行 `ps aux`，看到的是**同一个进程**，但它有另一个编号——宿主机视角下的真实 PID，比如 `24817`。

`docker top <container>` 这条命令做了这件事的对照：它从宿主机视角列出容器内所有进程的**真实 PID**。所以你可以拿容器里的 PID 1 去和 `docker top` 输出的 PID 对上，证明它们说的是同一个进程。

![容器内的进程视图与宿主机进程视图指向同一批进程，只是编号与可见范围不同](https://cdn.nlark.com/yuque/0/2021/png/738210/1632323884831-301a419f-6ffa-46ab-93fa-ddd773110e4c.png)

**为什么容器里第一个进程必须是 1，这件事有实际后果。** PID 1 在 Linux 里有特殊待遇：它负责收养孤儿进程、负责回收僵尸进程。如果容器里把应用直接当 PID 1 跑，而应用本身没实现「回收子进程」的逻辑，那它 fork 出来的子进程退出后就会变成僵尸进程，越积越多。这就是容器里为什么要用 `tini`、`dumb-init` 这类极简 init 作为 PID 1 的原因——这个问题在《系统资源与进程管理》那篇讲僵尸进程时埋过伏笔，这里是它的落地场景。

### Network Namespace：容器网络的地基

Network namespace 让每个命名空间拥有**独立的网络设备、独立的 IP、独立的路由表、独立的端口表**。

最直观的验证方式是：启动两个容器，各自 `nginx` 监听 80 端口，它们互不冲突——因为「80 端口被占用」这件事，是**在每个网络命名空间内部独立判断的**，两个容器各自在自己的端口表里监听 80，互不干扰。

这一块在《Linux 网络配置与排查》那篇已经完整讲过网络命名空间的基础，包括 `-p` 端口映射的本质（在宿主机命名空间里监听，再转发进容器命名空间）。这里只需要把它和容器的关系串起来：**Docker 的 bridge 网络模式，本质就是给每个容器建一个网络命名空间，再用一对 veth 设备把它们接到宿主机上的一个虚拟网桥上。**

### Mount Namespace：容器「有自己的根目录」的前提

Mount namespace 让每个命名空间拥有**独立的挂载点树**。

这一条是「容器里 `/` 看起来像一个完整系统」的技术前提。镜像里的文件系统解压后放在宿主机某个目录下（`/var/lib/docker/overlay2/...`），容器启动时，内核在这个新的 mount namespace 里做一次「根的切换」，让容器进程看到的 `/` 指向镜像的那个目录，而不是宿主机的根。

这一步的经典系统调用是 `pivot_root`（更早的方式是 `chroot`）。切换之后，容器进程的所有路径解析都从镜像的根开始，宿主机上的 `/etc`、`/home` 在容器里**根本不存在**——不是被隐藏了，是在这个挂载树里就没有那些目录。

理解了这一条，「容器里改了配置，宿主机为什么没变」这个问题就自然有答案了：它们本来就是两棵不同的树。

### User Namespace：容器里是 root ≠ 宿主机 root

User namespace 做的是 **UID/GID 映射**：容器内的某个 UID，可以映射到宿主机上的另一个 UID。

默认情况下 Docker 不开启 user namespace，容器里的 root 就是宿主机的 root（UID 0），这也是「容器不安全」这条评价的主要来源之一。但如果开启 `--userns-remap`，就可以让容器内的 root（UID 0）映射成宿主机上一个普通用户（比如 UID 100000）。此时容器内的进程即使以 root 身份运行，在宿主机上看也只是一个普通权限的进程，越权能力被削掉一大截。

这一条在面试里常被用来区分「知道容器有 root」和「知道容器 root 可以被降权」两个层次。

### 一句话收口：Namespace 只改「视图」，不动「配额」

这是本节最重要的一句话，也是回答「Namespace 和 Cgroups 是什么关系」的引子：

> **Namespace 解决的是「看不见」，它让进程看到的世界变小了，但没限制它用多少资源。一个容器即使被隔离得再好，没有 Cgroups 的话，它照样可以吃光宿主机的 CPU 和内存，把别的容器一起拖死。**

所以光有 namespace 还不叫「容器隔离」，还得配上下面的 cgroup。这也是面试里最常见的失分点：只答 namespace，不答 cgroup，等于只答了一半。

> **面试官**：Namespace 隔离的是什么？它和 Cgroups 分别解决容器隔离的哪个方面？
>
> **标准答案**：Namespace 隔离的是「视图」——它把 PID、网络、挂载点、主机名、IPC、用户 ID 这些全局资源划分成多个独立命名空间，让每个容器里的进程只看到属于自己那一份。但它不限制资源用量，只改变可见性。Cgroups 解决的是「配额」——它限制和统计一组进程能使用的 CPU、内存、块设备 I/O 和进程数上限。两者合起来才是完整的容器隔离：namespace 让容器看不见别人，cgroup 让容器吃不掉别人。
>
> **加分答案**：能举一个具体对子——「两个容器能同时监听 80 端口，这是 Network namespace 的功劳；但其中一个容器把内存吃满会导致自己被 OOM Killer 杀掉，这是 memory cgroup 的功劳，两件事没有任何关系」。用一个具体场景把两个机制分清楚，比背定义有说服力得多。再补一句「PID namespace 里第一个进程编号是 1，会让它承担 init 的职责，所以容器里常见 tini/dumb-init 作为 PID 1」，说明你知道这套机制落到工程上的具体问题。

---

## 📊 Cgroups：给进程组划资源上限

### 从笔记那一行说起

笔记里对 cgroup 的介绍同样只有一行：

> cgroups：控制组，Linux 内核提供的一种限制资源的机制，例如 CPU、内存等资源。

这一句话里有个词特别重要：「**控制组**」。它说明 cgroup 管理的对象不是单个进程，而是**一组进程**。这在容器场景里正合适——一个容器里的所有进程天然就该被同一个配额约束。

### 四类核心资源，各管一种「吃法」

Docker 通过 cgroup 暴露的资源限制，常用的是这四类：

| 资源 | Docker 参数 | 含义 |
|---|---|---|
| CPU 配额 | `--cpus=1.5` | 相当于 1.5 个 CPU 核心的算力，按时间片比例分配 |
| CPU 权重 | `--cpu-shares=512` | 竞争时的相对份额，不设上限，只在同为忙时按比例分配 |
| 内存上限 | `--memory=100m` | 硬上限，超过即触发 OOM Killer |
| 进程数上限 | `--pids-limit=100` | 防止 fork 炸弹，超过后 fork 直接失败 |

内存这里还有个容易混淆的配套参数 `--memory-swap`，它控制的是「内存 + swap 的总量」。如果只设 `--memory=100m` 而不设 `--memory-swap`，Docker 默认让「内存 + swap 的总量」等于内存上限的两倍，也就是 200m——容器最多用满 100m 内存，之后还能再借用最多 100m 的 swap 续命。想彻底禁用 swap，反而要显式把 `--memory-swap` 设为和 `--memory` 一样的 100m。

### CPU 的两种限制，性质完全不同

这一条几乎每次都有人答混，值得单独说清楚：

**`--cpus` 是硬上限。** `--cpus=1.5` 意味着这个容器的所有进程加起来，每秒最多占用 1.5 秒的 CPU 时间。无论宿主机多空闲，它都超不过这个数。

**`--cpu-shares` 是相对权重，不是上限。** 默认值是 1024。如果容器 A 设 1024、容器 B 设 512，那么在两个都跑满时，A 分到的 CPU 时间是 B 的两倍。但如果 B 空闲着，A 可以独占整个 CPU——它不受 1024 这个数字的任何限制，那个数字只在「有竞争」的时候才有意义。

拿一个比喻：`--cpus` 是「你的饭量最多就这么大」，`--cpu-shares` 是「几个人抢同一锅饭时，你按什么比例盛」。前者是天花板，后者是分配规则。

### 内存超限：谁杀的，为什么是它

这是本节的核心，也是「容器内存超限会发生什么、由谁负责终止容器」这道题的标准答案。

内核在检测到某个 cgroup 的内存用量达到上限、并且无法通过回收页缓存来缓解时，会触发 **OOM Killer（Out of Memory Killer）**，在这个 cgroup 范围内选一个进程杀掉。

注意两个细节，它们都是面试里的加分点：

- **杀进程的是内核，不是 Docker daemon。** dockerd 只是一个「观察到进程死了，把容器状态更新成 exited」的旁观者。说「Docker 杀掉超内存的容器」是因果倒置。
- **被杀的不一定是「罪魁祸首」。** OOM Killer 会根据 `oom_score` 挑选目标，通常是内存占用最大的那个，但并不是严格精确。所以偶尔会出现「被杀的是个无关的小进程」的情况。

事后怎么确认是 OOM 导致的？`docker inspect` 输出的 `State.OOMKilled` 字段会是 `true`：

```bash
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' <container>
```

如果是 OOM，通常是 `true 137`。退出码 137 就是 `128 + 9`，即被 SIGKILL 杀掉的编码。这个数字值得记住——排查容器反复重启时，看到 137 就该往内存方向想。

### cgroup 在磁盘上长什么样

cgroup 不是抽象概念，它在 `/sys/fs/cgroup/` 下有实实在在的文件。这是「一切皆文件」的又一次体现。

cgroup v1 的写法是按子系统分目录：

```bash
ls /sys/fs/cgroup/memory/
# cgroup.procs  memory.limit_in_bytes  memory.usage_in_bytes  ...
```

cgroup v2 统一了层级，把各个控制器都挂在同一棵树的不同子目录下，容器的硬上限落在一个叫 `memory.max` 的文件里：

```bash
# 先拿到容器的完整 ID
docker inspect -f '{{.Id}}' his-api

# 再按 ID 找到它对应的 cgroup 目录（路径取决于 cgroup driver）
# systemd driver 下形如：
cat /sys/fs/cgroup/system.slice/docker-<完整容器ID>.scope/memory.max
cat /sys/fs/cgroup/system.slice/docker-<完整容器ID>.scope/memory.current
# cgroupfs driver 下形如：
cat /sys/fs/cgroup/memory/docker/<完整容器ID>/memory.max
cat /sys/fs/cgroup/memory/docker/<完整容器ID>/memory.current
```

`memory.max` 里的值就是 `--memory` 设的数字（单位字节），`memory.current` 是实时用量。

**用哪种 driver、路径长什么样，可以直接问 dockerd，不用猜：**

```bash
docker info | grep -i cgroup
```

能说出「cgroup 的限额最终落在 `/sys/fs/cgroup` 下的一个文件里，`echo` 一个数字进去就能改」，说明你理解的是机制而不是 API。也要记得补一句：生产上不要直接 `echo`，用 `docker update` 或 `systemctl set-property` 改，让运行时自己去写文件，否则下次容器重启配置就丢了。

### 回指上一章：systemd 用的是同一套东西

这一点能把整个系列串起来。

在《Linux 服务与 systemd》那篇讲过「systemd 天然基于 cgroup 管理每个服务的资源隔离和限制」。当时提到 `CPUQuota=`、`MemoryLimit=` 这些配置项。现在可以明确它的底层了：

**systemd 给服务设的内存上限，和 Docker 给容器设的内存上限，用的是同一个内核机制——cgroup。** 区别只在于谁来写这些文件：systemd 自己写，Docker 通过 containerd 写。

所以 `systemctl status <service>` 输出里那一行 `Memory: 12.3M`，就是 systemd 从该服务的 cgroup 里读出来的实时用量。而 `docker stats` 显示的内存用量，来源也是同一个地方。

![统一层级下的 cgroup 把所有控制器挂在同一棵树上，systemd 和容器运行时都在往这棵树上挂自己的子节点](https://commons.wikimedia.org/w/thumb.php?f=Linux_kernel_unified_hierarchy_cgroups_and_systemd.svg&w=900)

### 一句话收口：Namespace 管「看不看得见」，Cgroups 管「用不用得起」

把两节合在一起，就是回答「容器的隔离原理是什么」的完整话术：

- **Namespace**：划分视图。容器里的进程看不见宿主机的进程、看不见别的容器的网络、看不见别的容器的文件。
- **Cgroups**：划定配额。容器的进程最多能用多少 CPU、多少内存、多少个进程。

两者是正交的，缺一不可。只做 namespace，容器会互相抢资源；只做 cgroup，容器会互相看见对方的数据。

> **面试官**：容器内存超限会发生什么？由谁负责终止容器？
>
> **标准答案**：容器的内存上限是通过 memory cgroup 设置的（`--memory` 参数最终写进 `/sys/fs/cgroup` 下对应容器的 `memory.max`）。当容器内存用量达到上限且无法回收时，内核的 OOM Killer 会在该 cgroup 范围内选择进程杀掉，通常挑内存占用最大的。被杀的进程会收到 SIGKILL，容器退出码是 137。Docker daemon 不参与这个决策，它只是观察到进程退出后更新容器状态。事后可以用 `docker inspect` 看到 `OOMKilled: true`。
>
> **加分答案**：能补一句「OOM Killer 的选择不是严格按内存大小，它看的是 `oom_score`，所以偶尔会杀掉看起来无关的进程——排查时不要只盯着被杀的那个进程，要回到整个容器的内存上限」——这说明你见过真实的、不那么直觉的 OOM 现场。如果能再说出「退出码 137 = 128 + 9（SIGKILL）」，就是完整的一条排查链。

---

## 🧅 UnionFS 与镜像分层：文件是叠出来的

### 笔记里这段话要先读三遍

笔记「Image 镜像」一节，把镜像分层的核心讲得很清楚，原文照录：

> 镜像不是一个单一的文件，而是有多层。
>
> 容器其实就是在镜像的最上面加了一层读写层，在运行容器里做的任何文件改动，都会写到这个读写层里，如果容器删除了，最上面的读写层也就删除了，改动也就丢失了。
>
> 我们可以通过 `docker history <ID/NAME>` 查看镜像中各个层内容大小，每层对应着 Dockerfile 中的一条指令。

三句话，三个事实：**镜像是多层的**、**容器 = 镜像 + 一个可写层**、**容器删了可写层跟着没**。下面把这三句背后的机制补全。

### UnionFS：把多个目录「叠」成一个

Union 文件系统（UnionFS）是一种能把多个目录「联合挂载」到同一个挂载点的文件系统。叠上去之后，用户看到的是**一份合并后的视图**，看不到底下的分层结构。

这个家族里有几个成员：AUFS、OverlayFS、Btrfs 的子卷、ZFS 的克隆。**现代 Docker 在 Linux 上默认用的是 `overlay2`**，也就是基于内核的 OverlayFS。

一次 overlay 挂载需要的三个目录：

| 目录 | 角色 | 能否写 |
|---|---|---|
| lowerdir | 只读的下层，可以有多层 | 只读 |
| upperdir | 可写的上层 | 可写 |
| merged | 合并后呈现给用户的视图 | 表现为可读写 |

用户在 `merged` 目录里看到的文件，可能来自 lowerdir 的某一层，也可能来自 upperdir。写操作只落在 upperdir。

![OverlayFS 把只读的下层与可写的上层合并成一个 merged 目录，读到底层文件时先从上层找，写则只写上层](https://commons.wikimedia.org/w/thumb.php?f=OverlayFS_Image.png&w=900)

### Copy-on-Write：改文件时到底发生了什么

这是分层机制的核心动作，也是最容易被问倒的地方。

假设镜像里有一个 `/app/config.json`，来自最底层的只读镜像层。现在容器里的进程要修改它。整个过程是：

1. 内核发现这个文件在**可写层不存在**，但只在只读层存在。
2. 内核把这个文件**完整复制**一份到可写层。
3. 修改发生在可写层的这个副本上。

**只读层里的那个文件，从头到尾都没被动过。**

这个机制叫 Copy-on-Write（写时复制）——「只有要写的时候才复制」。

它带来两个后果，一好一坏：

- **好处**：多个容器可以共享同一份只读镜像层。你起十个 `nginx` 容器，磁盘上只存一份 nginx 镜像层，每个容器只多出一个很薄的可写层。这就是「镜像共享省磁盘」的原理。
- **坏处**：修改大文件有额外开销。第一次改一个 500MB 的大文件，要先把 500MB 复制到可写层，磁盘和 I/O 都会有明显抖动。这也是为什么容器里不该跑数据库——数据库文件会被频繁改写，CoW 的成本很高（数据卷的设计正是为了绕开这一点，详见下一篇）。

顺带一个工程上的推论：既然只读层不变，那**镜像层是不能被修改的，只能被新的层覆盖**。你在容器里 `apt install` 一个新包，新增的文件全部落在可写层，而不是修改镜像层。所以「手动改容器让它能跑起来」这种做法，容器一删就白干——正确的做法是改 Dockerfile 重建镜像。

### 分层带来的第二个好处：分发时按层去重

笔记里没提，但这在面试里很加分。

镜像推送到仓库、或从仓库拉取时，是以**层**为单位传输的。每一层有自己基于内容的哈希值（digest）。如果本地已经有了某一层，`docker pull` 就不会重复下载：

```bash
docker pull nginx
# 输出里会出现：
# 5eb5b503b376: Already exists
# 1ae07ab881bd: Already exists
# ...
```

这行 `Already exists` 就是「按层去重」的直接证据。两个不同版本的 `nginx` 镜像，如果基础层相同，拉第二个的时候只会下载差异的那几层。

这也解释了为什么 Dockerfile 的指令顺序会影响构建效率——这个问题在下一篇讲 Layer 缓存时会展开，这里先建立一个直觉：**一层对应一条指令，指令没变，层就能复用。**

### 现场看一眼分层目录

镜像是怎么「叠」出来的，去 `/var/lib/docker/overlay2/` 看一眼就明白了：

```bash
sudo ls /var/lib/docker/overlay2/
# 一堆以哈希命名的目录，例如：
# 3f1a...  a7c2...  b91d...  l/
```

每个目录对应一层。一个容器运行时，`docker inspect` 的 `GraphDriver.Data` 里能看到它的 `LowerDir`（多个只读层用冒号连起来）和 `UpperDir`（可写层）：

```bash
docker inspect -f '{{.GraphDriver.Data.UpperDir}}' <container>
docker inspect -f '{{.GraphDriver.Data.LowerDir}}' <container>
```

`LowerDir` 那一长串用 `:` 分隔的路径，就是「多层层叠」的字面呈现。

![原笔记里画出了完整的容器文件系统结构：只读的镜像层依次叠加，最上面是容器的读写层，宿主机文件被挂载进容器形成独立挂载点](https://cdn.nlark.com/yuque/0/2021/png/738210/1632326152939-70cfe779-b8a9-4ecf-9680-c72136612d5d.png)

### 一句话收口：镜像分层是「不可变」思想的落地

把这一节的逻辑收成一句话：

> **镜像的每一层都是不可变的（immutable），容器的一切修改都发生在最上面的可写层，容器一删，可写层就没了。**

这句话同时解释了三个现象：

- 为什么镜像能安全地被任意多个容器共享（因为只读层不会变）
- 为什么容器删了里面的数据就没了（因为数据在可写层）
- 为什么持久化数据要用数据卷（因为需要绕开「可写层随容器销毁」这条规则）

第三条是下一篇《Dockerfile 与生产实践》的起点。

> **面试官**：Docker 镜像的分层机制是怎么工作的？这种设计带来了什么好处？
>
> **标准答案**：镜像由多个只读层叠加而成，每层只记录相对上一层的文件系统变更，底层用 UnionFS（现代 Docker 默认是 OverlayFS）把它们联合挂载成一份完整视图。运行容器时在最上面再叠加一个可写层，容器的所有修改都通过 Copy-on-Write 落在可写层，只读层永远不变。好处有两个：一是多个容器可以共享同一份只读镜像层，节省磁盘；二是镜像分发时以层为单位、按内容哈希去重，已存在的层不会重复传输，`docker pull` 里的 `Already exists` 就是证据。代价是修改大文件有复制开销，数据也只存在可写层里，所以持久化要靠数据卷。
>
> **加分答案**：能补一句「因为只读层不可变，所以镜像层只能被新层覆盖，不能在原层上改——这就是为什么在容器里手改完一定要落到 Dockerfile 里，否则容器一删就白改」。这一句把「不可变」这个抽象概念落到了一个具体的操作习惯上，说明你不是背概念，而是用这个概念在指导实践。

---

## Docker 体系结构与运行时：Docker 不等于容器

### 笔记里的三行组件说明

笔记「Docker 体系结构」一节只有三行，但信息密度很高：

> containerd 是一个守护进程，使用 runc 管理容器，向 Docker Engine 提供接口
>
> shim 只负责管理一个容器
>
> runc 是一个轻量级工具，只用来运行容器

这三行在面试里的价值在于：**它证明你知道「Docker」和「容器」不是一回事**。

### 一条完整的调用链

用户敲下 `docker run nginx` 之后，请求实际经过这样一条链：

| 环节 | 进程 | 负责什么 |
|---|---|---|
| 1 | `docker`（CLI） | 解析命令，通过 REST API 把请求发给 dockerd |
| 2 | `dockerd`（Docker daemon） | 接收请求，管理镜像、网络、卷等高层资源 |
| 3 | `containerd` | 接收 dockerd 的指令，管理容器的生命周期 |
| 4 | `containerd-shim` | 每个容器一个，作为容器进程的父进程 |
| 5 | `runc` | 真正创建 namespace/cgroup、切根、exec 容器的工具 |
| 6 | 容器内的进程（如 `nginx`） | 实际业务进程 |

这里有个容易搞错的地方：**`runc` 是一次性的**。它建完容器就退出了，容器的父进程随即变成 `containerd-shim`。

### shim 存在的意义：让容器不依赖 dockerd

这一条是面试里区分深度的地方。

如果不经过 shim，容器进程的父进程就是 dockerd。那么一旦 dockerd 重启（升级、崩溃、配置重载），所有容器都会跟着受影响——父进程没了，进程树就乱了。

`containerd-shim` 的设计解决了这个问题：它作为容器进程的直接父进程常驻，`runc` 建完容器退出后，容器被 shim 接管。这样 dockerd 和 containerd 都可以重启，**运行中的容器完全不受影响**。

这也解释了一个很多人第一次遇到的怪现象：重启 Docker 服务后，容器还在跑。不是 Docker 保留了它们，是它们从来没真正依赖过 dockerd 的进程存活。

### OCI 规范：为什么 Docker 只是「其中一个实现」

再往上一层，就是笔记里没写但极其重要的一点：**OCI 规范**。

Open Container Initiative（OCI）定义了两份规范：

- **Runtime Specification**：定义一个容器的运行时应该做什么——给定一份包含 namespace、cgroup、挂载、进程参数的 JSON 配置，怎么把它变成一个运行中的进程。
- **Image Specification**：定义镜像的格式——一个镜像应该包含哪些文件、哪些元数据、怎么分层。

`runc` 就是 Runtime Spec 的一个实现。`dockerd`/`containerd` 也都是把这个规范落地。

这直接回答了一个高频问题：**「Docker 和 Kubernetes 里的 containerd 是什么关系？」**——它们都是同一套 OCI 规范的不同实现（或不同层次），所以 Kubernetes 可以不用 Docker 直接调 containerd（这就是 K8s 1.24 移除 dockershim 的技术前提）。Docker 不是容器的同义词，它是一套产品化的容器工具链。

### 镜像、容器、仓库三者的位置

把笔记里的那句架构描述展开，就是 Docker 的三层结构：

- **Client（客户端）**：`docker` 命令，负责发起请求
- **Host（宿主机）**：dockerd + containerd + runc，负责实际干活
- **Registry（仓库）**：Docker Hub 等，负责存放和分发镜像

`docker build` 在 Host 上构建镜像，`docker push` 把镜像推到 Registry，`docker pull` 从 Registry 拉下来。这三条路径覆盖了日常的绝大多数操作。

![Docker 客户端通过 daemon 管理镜像与容器，镜像从 Registry 拉取，容器在 Host 上运行](https://cdn.nlark.com/yuque/0/2021/png/738210/1632323922139-7b14c574-07e1-454f-b796-a2febd0d6f3d.png)

> **面试官**：从敲下 `docker run` 到容器进程真正跑起来，中间发生了什么？
>
> **标准答案**：CLI 把请求发给 dockerd，dockerd 从本地或仓库拿到镜像、准备网络和存储，然后调用 containerd；containerd 拉起一个 containerd-shim（每个容器一个），shim 再执行 runc；runc 依据 OCI runtime 规范创建 namespace、设置 cgroup、切换根文件系统、启动容器进程，然后 runc 自己退出，容器进程被 shim 接管。所以容器的父进程不是 dockerd 而是 shim，这也是 dockerd 可以重启而不影响运行中容器的原因。
>
> **加分答案**：能补一句「这一整套都遵循 OCI 的 runtime-spec 和 image-spec，所以 Kubernetes 可以绕开 Docker 直接对接 containerd，Docker 只是众多实现之一」——把「Docker 不等于容器」这件事放到生态层面说清楚，比只背调用链更能体现视野。

---

## 镜像与容器：类与实例

### 笔记对容器的原始定义

笔记「容器」一节的这几句，是最精准的类比来源：

> docker run 命令会从 image 文件，生成一个运行的容器实例。
>
> image 文件生成的容器实例，本身也是一个文件，称为容器文件。
>
> 容器生成，就会同时存在两个文件：image 文件和容器文件。
>
> 关闭容器并不会删除容器文件，只是容器停止运行。

从这四句可以直接提炼出一个类比：

**镜像就是「类」，容器就是「实例」。**

- 镜像是静态的、只读的模板：多层叠加的文件系统 + 一份元数据（启动命令、环境变量、暴露的端口）。
- 容器是这个模板被「运行」出来的实例：镜像的多层只读层 + 一个可写层 + 一组独立的 namespace/cgroup 配置。

一个「类」可以 `new` 出无数个「实例」，同一个镜像也可以 `docker run` 出任意多个相互独立的容器。它们共享同一份只读镜像层，但各有各的可写层、各有各的进程空间、各有各的网络。

### 容器退出：主线程结束 = 容器结束

笔记里这句话，是新手最常踩的坑：

> docker 容器的主线程（dockerfile 中 CMD 执行的命令）结束，容器会退出。

容器不是一个「常驻系统」，它**没有后台守护进程在替它撑着**。容器里 PID 1 那个进程退出，整个容器就退出了——这和虚拟机的行为完全不同，虚拟机里主程序崩了，操作系统还在，机器还开着。

三种运行方式和它们对应的场景：

| 参数 | 含义 | 什么时候用 |
|---|---|---|
| `-i` | 保持标准输入打开 | 需要往容器里喂输入，但不要终端界面 |
| `-it` | 交互式 + 分配伪终端 | 进容器敲命令调试 |
| `-d` | 后台运行 | 跑常驻服务（Web 服务、数据库） |

一个常见误用：`docker run -d nginx` 是合适的，因为 nginx 会前台常驻；但 `docker run -d ubuntu` 会立刻退出——`ubuntu` 镜像的默认命令是 `bash`，没有终端输入时 bash 立即结束，容器随之退出。这不是 bug，是「容器 = 一个前台进程」的必然结果。

### 停止 ≠ 删除

笔记的原话是「关闭容器并不会删除容器文件，只是容器停止运行」。这一条在运维里很关键：

- `docker stop` 停止容器，容器还在（`docker ps -a` 能看见），可写层还在，占磁盘。
- `docker rm` 删除容器，可写层被销毁，数据丢失。
- `docker run --rm` 在容器退出时自动删除，适合一次性任务（跑个脚本、跑个测试）。

所以「容器占了磁盘空间」，很大一部分来自停止但仍然存在的容器。清理命令是 `docker container prune`（这个笔记里有）。

### 一个补充：镜像和容器不能混着说

面试里常见的一种表述错误是「我镜像里改了配置」。镜像是只读的，改不了。准确的说法是「我在容器里改了配置，然后 `docker commit` 生成了一个新镜像」。

`docker commit` 确实存在，笔记里也有完整的命令示例，但它是一种**反模式**：commit 出来的镜像没有构建过程记录，层的大小和内容都不可控，也没法复现。生产上正确的做法是写 Dockerfile。这个概念差别在下一篇会展开。

---

## 命令与排障：容器生命周期操作

### 先按「你要干什么」分类，而不是按字母排序

命令表和 `man` 里的排列差不多，照着背记不住。这里按你的意图分成四组：**起停、进入、查看、排障**。

### 起停：生命周期四件套

```bash
docker run -d --name his-api -p 8080:3000 his/api:v1   # 从镜像启动容器
docker ps                     # 查看运行中的容器
docker ps -a                  # 查看所有容器（含已停止）
docker stop his-api           # 优雅停止
docker kill his-api           # 强制杀死
docker rm his-api             # 删除容器
```

`stop` 和 `kill` 的区别，笔记里解释得很精确：

> kill 是不管容器同不同意，直接执行 `kill -9`，强行终止；stop 的话，首先给容器发送一个 `TERM` 信号，让容器做一些退出前必须的保护性、安全性操作，然后让容器自动停止运行，如果在一段时间内，容器还是没有停止，再进行 kill -9，强行终止

这条规律和《系统资源与进程管理》那篇讲的 SIGTERM/SIGKILL 完全一致：**优先 SIGTERM 给进程清理机会，SIGKILL 是最后手段**。容器只是把这条规律包了一层。

### 进入容器：exec 和 attach 不是一回事

| 命令 | 行为 | 影响主进程吗 |
|---|---|---|
| `docker exec -it <name> sh` | 在容器内**新起一个进程**（shell） | 不影响 |
| `docker attach <name>` | 把当前终端**接到容器主进程**的 stdio | 影响：`Ctrl+C` 会杀掉主进程 |
| `docker run -it <image> sh` | 启动新容器并直接进 shell | — |

日常进容器看现场，一律用 `exec`。`attach` 只在你确实要盯着主进程输出、或者要给主进程喂 stdin 时才用——而且要知道 `Ctrl+C` 在这种模式下会直接把容器停掉。

还有一个高频坑：很多精简镜像（比如 `alpine` 基础镜像）里没有 `bash`，`docker exec -it xxx bash` 会报 `executable file not found`。换成 `sh` 就行。

### 查看配置：`docker inspect` 三块重点

`docker inspect` 输出是一大坨 JSON，全看没必要，记住三块就够应付 90% 的排查：

| 路径 | 看什么 |
|---|---|
| `.HostConfig.Memory` / `.HostConfig.NanoCpus` | 资源限制。`NanoCpus` 是纳秒单位，`1500000000` = `--cpus=1.5` |
| `.Mounts` | 挂载列表，含 `Type`（bind/volume）、`Source`、`Destination` |
| `.NetworkSettings.Networks` | 容器在哪个网络、IP 是多少、网关是哪个 |

```bash
docker inspect -f '{{json .HostConfig.Memory}}' his-api
docker inspect -f '{{range .Mounts}}{{.Type}} {{.Source}} -> {{.Destination}}{{"\n"}}{{end}}' his-api
docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}}: {{$v.IPAddress}}{{"\n"}}{{end}}' his-api
```

加 `-f` 用 Go 模板过滤，是排查时的标准姿势。`docker inspect` 不加 `-f` 输出几十上百行，在终端里翻找很费劲。

### 查看资源：`docker stats` 和 `docker top`

```bash
docker stats                  # 实时 CPU/内存/网络/块 I/O，类似容器版的 top
docker stats --no-stream      # 只打印一次，适合脚本里采数
docker top his-api            # 容器内进程在宿主机视角的 PID 列表
docker logs -f --tail 100 his-api
```

`docker stats` 的四个指标和《系统资源与进程管理》那篇的 `top`/`free` 一一对应：MEM USAGE 对应进程的 RSS，MEM LIMIT 就是 cgroup 里设的上限，NET I/O 是 veth 网卡上的收发字节数。

`docker top` 在这个系列里有两个用处：一是对照 PID namespace（容器里的 PID 1 在宿主机上是多少），二是确认「容器里到底在跑几个进程」——有的应用会 fork 出好几个 worker，`ps` 在容器里看可能漏掉，`docker top` 从宿主机看是全的。

### 镜像命令表（笔记原表完整保留）

| 命令 | 含义 | 示例 |
|---|---|---|
| `ls` | 查看全部镜像 | `docker image ls` |
| `search` | 查找镜像 | `docker search [imageName]` |
| `history` | 查看镜像历史（分层） | `docker history [imageName]` |
| `inspect` | 显示镜像详细信息 | `docker inspect [imageName]` |
| `pull` | 拉取镜像 | `docker pull [imageName]` |
| `push` | 推送镜像到仓库 | `docker push [imageName]` |
| `rmi` | 删除镜像 | `docker rmi [imageName]` |
| `prune` | 移除未被引用的镜像 | `docker image prune` |
| `tag` | 给镜像打标签 | `docker image tag [src] [user]/[repo]:[tag]` |
| `export` | 导出容器文件系统为 tar | `docker export -o mysqlv1.tar a404c6c174a2` |
| `import` | 从 tar 导入为镜像 | `docker import mysqlv1.tar test/mysql:v2` |
| `save` | 保存镜像为 tar | `docker save -o mysqlv2.tar test/mysql:v2` |
| `load` | 从 tar 载入镜像 | `docker load -i mysqlv2.tar` |
| `build` | 根据 Dockerfile 构建镜像 | `docker build -t name:tag .` |

`save/load` 和 `export/import` 的区别，笔记里有一段话讲得很到位，原文保留：

> 用户既可以使用 docker load 来导入镜像存储文件到本地镜像库，也可以使用 docker import 来导入一个容器快照到本地镜像库。这两者的区别在于容器快照文件将丢弃所有的历史记录和元数据信息(即仅保存容器当时的快照状态)，而镜像存储文件将保存完整记录，体积也要大，此外，从容器快照文件导入时可以重新指定标签等元数据信息。

翻成一句话：**`save/load` 保存的是「镜像」（带分层和历史），`export/import` 保存的是「容器快照」（只剩一个平铺的文件系统）**。所以 `export` 出来的 tar 通常小，但失去了分层结构，`import` 后所有层会被压成一层。

查看镜像时，`docker image ls` 的几列含义：

| 字段 | 含义 |
|---|---|
| `REPOSITORY` | 仓库名（如 `nginx`、`his/api`） |
| `TAG` | 标签（如 `latest`、`v1`） |
| `IMAGE ID` | 镜像 ID（内容哈希的前 12 位） |
| `SIZE` | 镜像大小 |

**一个常被误解的点**：`SIZE` 显示的是「这个镜像独有层 + 共享层」的展示值，不是它独占的磁盘占用。几个基于同一个 `ubuntu` 基础层的镜像，`SIZE` 看起来都很大，但磁盘上基础层只有一份。这就是分层共享的直观体现。

### 容器命令表（笔记原表完整保留）

| 命令 | 含义 | 示例 |
|---|---|---|
| `run` | 从镜像运行容器 | `docker run ubuntu /bin/echo 'hello-world'` |
| `ls` | 列出容器 | `docker container ls` |
| `inspect` | 显示容器详细信息 | `docker inspect <container>` |
| `attach` | 连接到运行中容器的 stdio | `docker attach 6d1a25f95132` |
| `stats` | 显示容器资源使用统计 | `docker container stats` |
| `top` | 显示容器中运行的进程 | `docker container top` |
| `update` | 更新容器资源限制 | `docker update -m 500m --memory-swap -1 6d1a25f95132` |
| `port` | 查看端口映射 | `docker container port` |
| `ps` | 查看容器列表 | `docker ps -a -l` |
| `kill` | 终止容器（SIGKILL） | `docker kill [containerId]` |
| `rm` | 删除容器 | `docker rm [containerId]` |
| `start` | 启动已停止的容器 | `docker start [containerId]` |
| `stop` | 优雅停止（SIGTERM） | `docker stop [containerId]` |
| `logs` | 查看容器输出 | `docker logs --follow [containerId]` |
| `exec` | 进入运行中的容器 | `docker exec -it f6a53629488b /bin/bash` |
| `cp` | 在容器与宿主机间拷贝文件 | `docker cp f6a53629488b:/root/toot.txt` |
| `commit` | 从容器创建新镜像 | `docker commit -a "test" -m "mytest" f6a53629488b mytest:v1` |

`docker ps -a` 的各列含义：

| 字段 | 含义 |
|---|---|
| `CONTAINER ID` | 容器 ID（前 12 位） |
| `IMAGE` | 使用的镜像 |
| `COMMAND` | 容器主进程的启动命令 |
| `CREATED` | 创建时间 |
| `STATUS` | 状态（`Up 3 hours` / `Exited (137) 2 minutes ago`） |
| `PORTS` | 端口映射（`0.0.0.0:8080->3000/tcp`） |
| `NAMES` | 容器名（未指定 `--name` 时自动生成） |

`STATUS` 那一列是排障的入口。`Exited (0)` 是正常退出，`Exited (1)` 是应用报错，`Exited (137)` 基本可以锁定是 OOM 或 `kill -9`，`Exited (143)` 是收到了 SIGTERM（`128 + 15`）。这几个数字值背下来，看一眼就知道往哪个方向查。

### 真实场景：一台服务器跑两个业务容器

假设一家医院的一台应用服务器上，用容器跑着两个服务：

```bash
docker run -d --name his-prescription --memory=1g --cpus=2 -p 8081:3000 his/prescription:v2
docker run -d --name his-patient     --memory=512m --cpus=1 -p 8082:3000 his/patient:v3
```

在这套部署里，前面几节的机制全都对得上号：

| 现象 | 对应的机制 |
|---|---|
| 在处方容器里 `ps aux`，看不到患者服务的进程 | PID namespace |
| 两个容器都监听各自的 3000，不冲突 | Network namespace |
| 两个容器各有自己的 `/app` 目录，互不影响 | Mount namespace + 各自的可写层 |
| 患者服务内存超过 512M 时被单独杀掉，处方服务不受影响 | memory cgroup |
| 两个容器 `uname -r` 输出的内核版本完全一样 | 共享宿主机内核 |
| 拉取 `his/patient:v3` 时，和 v2 共有的层显示 `Already exists` | UnionFS 分层去重 |

这张表就是这个系列为什么值得按「虚拟机 → namespace → cgroup → 分层 → 命令」这个顺序讲——**一条部署命令里的每个参数，背后都是一个可以独立讲十分钟的内核机制**。

### 排障动线：容器起不来的四步

遇到「容器启动失败」或「容器反复重启」，按这个顺序走，基本不会迷路：

```bash
docker ps -a                                   # ① 看状态和退出码
docker logs --tail 100 his-api                 # ② 看应用层报错
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' his-api   # ③ 是 OOM 吗
docker inspect -f '{{json .HostConfig}}' his-api                       # ④ 资源/挂载配错了吗
```

四步里最容易漏的是第③步：一个容器反复 `Exited (137)` 重启，看日志可能什么都看不出来（应用还没输出就被杀了），但 `OOMKilled: true` 一眼就能定性。这就是为什么前面要花一整节讲 cgroup 和 OOM。

### 数据卷、网络模式、Dockerfile、Compose：先知道有这回事

笔记后半部分还有大量内容——数据卷（volume 与 bind mount）、网络三模式（bridge/host/none）、Dockerfile、Compose 编排、LNMP 与 Tomcat 部署实战。这些属于**工程实践**，系列里安排在下一篇完整展开，这里只给出定位，便于你把知识挂到正确的位置：

| 主题 | 一句话定位 | 详见 |
|---|---|---|
| 数据卷 | 绕开「可写层随容器销毁」的限制，把数据放到容器外面 | 下一篇 |
| 网络三模式 | bridge（默认，独立网络栈）/ host（共用宿主机网络栈）/ none（无网络） | 下一篇 |
| Dockerfile | 镜像的构建脚本，每条指令对应一层 | 下一篇 |
| Compose | 用一份 YAML 编排多个容器及其网络、卷、依赖顺序 | 下一篇 |

这些内容之所以放到下一篇，是因为它们的每一个决策都依赖本篇的原理：为什么需要数据卷（可写层会丢）、为什么 host 模式性能更好（少一层网络栈翻译）、为什么 Dockerfile 指令顺序影响构建速度（Layer 缓存）、为什么 Compose 里的服务能用名字互相访问（自定义 bridge 网络自带 DNS）。**先把原理吃透，实践部分就是在原理上做选择题。**

---

## 🧪 实践演示：四个能讲出来的实验

这四个实验的共同特点是：**命令很短，但每一个都能在面试里当作「我验证过」的论据**。每个实验后面都附一句「它证明了什么」，可以直接说出口。

### 实验一：容器内 PID 1 vs 宿主机真实 PID

```bash
# 启动一个长期运行的容器
docker run -d --name pidtest nginx

# 容器内看进程
docker exec pidtest ps aux

# 宿主机看同一个容器里的进程
docker top pidtest
```

容器内 `ps aux` 大致会看到（worker 数量取决于 `worker_processes auto`，按 CPU 核心数生成）：

```text
USER  PID  COMMAND
root    1  nginx: master process nginx -g daemon off;
101     7  nginx: worker process
101     8  nginx: worker process
```

宿主机 `docker top pidtest` 大致会看到：

```text
UID   PID    PPID   CMD
root  24817  24801  nginx: master process nginx -g daemon off;
101   24901  24817  nginx: worker process
```

两个对照点：

- 容器内的 PID 1，在宿主机上是 24817。同一个进程，两套编号。
- 容器内的 7 与宿主机的 24901，是同一个 worker 进程。

**它证明了什么**：PID namespace 让同一个进程在两个命名空间里拥有不同的编号，容器内看到的是从 1 开始的「局部编号」，PID 1 的语义（负责收养和回收子进程）在容器里同样生效。

### 实验二：改容器里的文件，看 CoW 和分层

```bash
# 记录容器里某个文件的内容
docker exec pidtest cat /etc/nginx/nginx.conf | head -3

# 在容器里改它
docker exec pidtest sh -c 'echo "# changed in container" >> /etc/nginx/nginx.conf'

# 到宿主机的可写层去看，文件出现了
sudo ls -l $(docker inspect -f '{{.GraphDriver.Data.UpperDir}}' pidtest)/etc/nginx/

# 看镜像的分层历史
docker history nginx
```

`docker history nginx` 的输出会是一串层，每层对应 Dockerfile 里的一条指令（`ADD file:...` 是基础系统层，`CMD` 是启动命令，`ENV`、`EXPOSE` 之类也各占一层）。笔记里的原话在这里落地：

> 我们可以通过 docker history <ID/NAME> 查看镜像中各个层内容大小，每层对应着 Dockerfile 中的一条指令。

**它证明了什么**：容器内的修改只落在可写层（`UpperDir` 里多出了一个 `etc/nginx/nginx.conf`），底层只读镜像层完全没有被动。而 `docker history` 把「一个镜像有多少层、每层由哪条指令产生」直接摊开给你看。

### 实验三：`--memory=100m` 把容器撑爆

```bash
# 启动一个限制 100M 内存的容器，每轮申请 10MB 并一直持有
docker run -d --name memtest --memory=100m python:3-alpine python -c 'a = []
while True:
    a.append(bytearray(10 * 1024 * 1024))'

# 等它跑起来，观察它的状态变化
sleep 5
docker ps -a | grep memtest

# 确认是不是被 OOM Killer 杀的
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' memtest
```

预期输出：

```text
true 137
```

`true` 是 `OOMKilled` 字段，`137` 是退出码。

这个实验里，`--memory=100m` 把容器的内存上限写进了 cgroup；Python 脚本每轮申请 10MB 并保留引用，内存不会释放。申请到第 11 轮左右时，内核发现该 cgroup 已经顶到 100MB 上限，OOM Killer 便在这个 cgroup 范围内选中它，发 SIGKILL。

**它证明了什么**：容器的内存上限是内核 cgroup 在强制执行，超限由 OOM Killer 杀进程，Docker daemon 不参与这个决策。`OOMKilled: true` + 退出码 137 是事后确认的两条铁证。

### 实验四：两个容器互不可见，但内核版本一模一样

```bash
docker run -d --name n1 nginx
docker run -d --name n2 nginx

docker exec n1 ps aux     # 只看得到 n1 自己的进程
docker exec n2 ps aux     # 只看得到 n2 自己的进程

docker exec n1 uname -r
docker exec n2 uname -r
uname -r                  # 宿主机
```

最后三行输出的内核版本**完全相同**。

**它证明了什么**：这是「容器共享宿主机内核」最直接的证据——容器内 `uname -r` 反映的是宿主机内核，而不是镜像里那个发行版的版本。同时前两行证明了 namespace 把两套进程视图隔开了。**「共享内核」和「互相看不见」同时成立**，正是 namespace 只切「视图」、不切「内核本体」的精确写照。

### 四个实验的面试用法

| 实验 | 一句话论证 |
|---|---|
| 一 | 「容器里的 PID 1 在宿主机上是另一个号，同一个进程两套编号，这是 PID namespace」 |
| 二 | 「我在容器里改文件，只写到了 upperdir，镜像层没动过，这是 CoW 加 UnionFS」 |
| 三 | 「`--memory=100m` 的容器被撑爆，`OOMKilled` 是 true，退出码 137，是内核 OOM Killer 杀的」 |
| 四 | 「两个容器进程互相看不见，但 `uname -r` 完全一样，共享内核」 |

把这四句背下来，比背定义管用得多——每一句都带着「我跑过」的底气。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| 容器 vs 虚拟机 | 虚拟机每个实例一份内核；容器共享宿主内核，本质是受限进程 | 高 |
| 容器快的根本原因 | 不启动操作系统，只启动进程，不是优化出来的 | 高 |
| 安全边界 | 共享内核，内核漏洞影响全部容器；多租户需 gVisor/Kata | 中 |
| Namespace 隔离什么 | 隔离「视图」：PID/网络/挂载/UTS/IPC/User | 高 |
| Cgroups 限制什么 | 限制「配额」：CPU/内存/块 I/O/进程数 | 高 |
| 二者关系 | namespace 管看不见，cgroup 管吃不掉，缺一不可 | 高 |
| 容器内 PID 1 | 独立 PID 编号，容器内第一个进程为 1，需承担 init 职责 | 高 |
| 内存超限谁杀的 | 内核 OOM Killer，不是 Docker；`OOMKilled: true` + 退出码 137 | 高 |
| CPU 的两种限制 | `--cpus` 是硬上限，`--cpu-shares` 是竞争时的相对权重 | 中 |
| 镜像分层 | 多个只读层叠加，容器加一个可写层 | 高 |
| CoW 写时复制 | 改只读层的文件，先完整复制到可写层再改，原层不变 | 高 |
| 分层的两个好处 | 多容器共享只读层省磁盘；分发按层去重 | 高 |
| 容器删了数据没了 | 数据在可写层，随容器销毁；持久化靠数据卷 | 高 |
| Docker 架构 | CLI → dockerd → containerd → shim → runc → 容器进程 | 中 |
| shim 的意义 | 每容器一个，让 dockerd 重启不影响运行中容器 | 中 |
| OCI 规范 | runtime-spec + image-spec，Docker 只是实现之一 | 中 |
| 镜像与容器 | 镜像 = 类（只读模板），容器 = 实例（模板 + 可写层 + 隔离配置） | 中 |
| stop vs kill | stop 发 SIGTERM 给清理机会，kill 直接 SIGKILL | 中 |
| exec vs attach | exec 起新进程不影响主进程，attach 接管主进程 stdio | 中 |
| 退出码 | 0 正常、1 应用错、137 OOM/SIGKILL、143 SIGTERM | 高 |
| save/load vs export/import | 前者保存镜像（带分层），后者保存容器快照（压成一层） | 中 |

---

## 留个问题

`docker run --memory=100m` 的容器进程被 OOM Killer 杀了，但你在宿主机 `dmesg` 的输出里，看到的被杀进程名可能是 `sh` 或 `alpine` 里的某个名字，和你在 `docker ps` 里看到的容器名完全对不上——**为什么？**

先别急着说「因为容器里有别名」。想一想这两个问题：

- `dmesg` 里的进程名是从哪里取的？提示：内核记录 OOM 时读的是 `/proc/<pid>/comm`，那个值默认来自 exec 的可执行文件名。
- 容器里的进程，它在宿主机的 PID 是多少？PID namespace 只改变了「进程看到的编号」，它会改变「内核记账时用的 pid」吗？

把这两个小问串起来，你会发现「两套编号 + 一套内核记账」这件事，正是 PID namespace 影响力边界的一个绝好例证。这个问题的答案会在下一篇讲容器排障时收口。

---

## 附录：安装与镜像加速速查

这一节的命令属于「环境搭建」，面试不考，但实际开发每天都用。笔记里的完整内容收在这里，方便需要时直接抄。

### Docker 版本选择

Docker 分企业版（EE）和社区版（CE）。日常开发和本系列的所有示例，用社区版（CE）就够了。

### CentOS 安装

```bash
yum install -y yum-utils device-mapper-persistent-data lvm2
yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
yum install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

启动并验证：

```bash
systemctl start docker
docker version
docker info
```

卸载：

```bash
yum remove docker
rm -rf /var/lib/docker
```

注意末尾这条 `rm -rf /var/lib/docker` —— 所有镜像、容器、卷都在这个目录下，删掉之后数据全没了。卸载前一定要确认里面没有还需要的东西。

### Mac 安装

用 Homebrew 装：

```bash
brew install --cask docker
```

或者手动下载 `.dmg` 文件，双击后把鲸鱼图标拖进 Applications 文件夹。M1/M2（arm64）芯片和 Intel（amd64）芯片的安装包不同，下载时注意区分。

![Docker Desktop for Mac 的安装方式就是把鲸鱼图标拖进 Applications 文件夹](https://cdn.nlark.com/yuque/0/2021/png/738210/1632324524061-adc05837-88c5-418a-a321-e612c471bfe6.png)

装好后从应用里启动 Docker，菜单栏会出现一个鲸鱼图标，它的状态就是 Docker 的运行状态。

![Docker Desktop 启动后，右上角菜单栏出现鲸鱼图标，点击可以查看状态和操作菜单](https://cdn.nlark.com/yuque/0/2021/png/738210/1632324734066-f57248cd-b61c-40ac-835c-3b2b71ab1bcb.png)

卸载则是从菜单里选 Troubleshoot → Uninstall。

![Docker Desktop 的 Troubleshoot 菜单里有 Remove Docker、Clean / Purge data、Uninstall 等选项](https://cdn.nlark.com/yuque/0/2021/png/738210/1632325684901-bc9e9d19-1f4d-4825-99c6-55be345aa18e.png)

### 镜像加速

在国内拉 Docker Hub 的官方镜像经常超时，需要配置镜像加速器。Mac 上在 Docker Desktop 的 Settings → Docker Engine 里编辑 JSON：

```json
{
  "builder": {
    "gc": {
      "defaultKeepStorage": "20GB",
      "enabled": true
    }
  },
  "experimental": false,
  "registry-mirrors": [
    "https://mirror.aliyuncs.com",
    "https://docker.m.daocloud.io",
    "https://docker.nju.edu.cn",
    "https://docker.mirrors.ustc.edu.cn"
  ]
}
```

Linux 上的配置文件是 `/etc/docker/daemon.json`，内容结构一样，改完执行 `systemctl restart docker` 生效。

验证是否生效：

```bash
docker info
```

输出里如果能看到 `Registry Mirrors:` 一行以及你配置的地址，就说明生效了。

> 提示：镜像加速器的可用性变动频繁，上面几个地址只作示例，实际使用时以当前可用的为准。另外 `docker pull` 报 `manifest unknown` 有时不是加速器的问题，而是镜像名拼错了，先确认名称再怀疑网络。

---

## 参考资料

- `man 7 namespaces`，Linux man-pages —— 各类型 namespace 的作用与系统调用接口，https://man7.org/linux/man-pages/man7/namespaces.7.html
- Linux 内核文档 cgroup v2，https://docs.kernel.org/admin-guide/cgroup-v2.html —— 资源控制接口的权威定义
- Open Container Initiative Runtime Specification，https://github.com/opencontainers/runtime-spec —— 容器运行时规范的「怎么把配置变成进程」
- Docker 官方文档，https://docs.docker.com/ —— 命令参考与架构说明
- 容器与虚拟机对比示意图，https://commons.wikimedia.org/wiki/File:Dockervsvm.jpg
- 容器化与虚拟机架构对比，https://commons.wikimedia.org/wiki/File:Docker-containerized-and-vm-transparent-bg.png
- OverlayFS 分层结构图，https://commons.wikimedia.org/wiki/File:OverlayFS_Image.png
- Linux 内核统一层级 cgroup 与 systemd 关系图，https://commons.wikimedia.org/wiki/File:Linux_kernel_unified_hierarchy_cgroups_and_systemd.svg
- 原学习笔记《Docker 教程》，https://www.runoob.com/docker/docker-tutorial.html
- 原学习笔记《Docker — 从入门到实践》，https://vuepress.mirror.docker-practice.com/

---

> 🔖 这是「前端运维深度拆解」系列的第 10 篇。上一篇：《Linux 网络配置与排查全解：ip 命令、ss 端口监听、iptables 防火墙与分层排障》；下一篇预告：《Dockerfile 与生产实践：多阶段构建、Layer 缓存、Compose 编排与数据卷网络模式》。
