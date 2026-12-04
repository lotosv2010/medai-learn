# Nginx 核心与反向代理全解：进程模型、配置结构与负载均衡（面试收藏级）

> **副标题**：为什么 Nginx 能用少量进程扛住海量并发连接，以及怎么把它配置成流量入口

> 面试官问：「说说 Nginx 为什么能扛高并发？」你脱口而出：「因为它快。」他点点头，又问：「那它为什么快？比 Apache 快在哪？」你盯着屏幕，脑子里只有一句「我每天都配，但我没想过」。过一会儿，他又补一刀：「你们后端日志里，客户端 IP 为什么全是 Nginx 服务器的 IP？」这三连问，其实都指向同一件事——**你每天都在用 Nginx，但从没把它的底层机制讲清过。**

---

## 这篇文章解决什么问题

做了五到十年的开发，Nginx 几乎是每个人简历上的标配。但绝大多数人停留在「会抄配置」的层面：

- `proxy_pass` 反代到 Node 服务，配了能通，却说不清后端为什么拿不到真实 IP
- `location` 规则写了好几段，明明该命中的没命中，却讲不清匹配优先级
- `upstream` 挂了好几个后端，只知道「轮询」一个词，说不出 `ip_hash`、`least_conn` 各自解决什么
- 看到 `nginx -s reload` 就敲，却不知道它凭什么能做到「不断连更新配置」

这些问题看起来散，其实只有一条主线——**一条请求从进入 Nginx 到被转发出去，中间经过了什么**：

> **Nginx 是什么（场景与优势）→ 怎么装起来（安装与目录）→ 谁来接请求（进程模型）→ 怎么换配置（reload）→ 怎么配（配置文件）→ 怎么匹配（location）→ 怎么转发（反向代理）→ 怎么分发（负载均衡）→ 动手验证**

全篇按这条线展开。每一章都回答一个「为什么」，命令只是把答案落到手上的工具。读完之后，你会得到两样东西：一套能画在纸上的 Nginx 工作原理图，以及一份面试时能直接说出口的完整答案。

---

## 🧭 Nginx 是什么：三大场景与五大优势

### 一个入口，三种角色

打开 Nginx 官网，第一句话就说它是个「HTTP 和反向代理服务器」。落到工程里，它主要扮演三个角色：

- **静态资源服务器**：直接吐 HTML、CSS、JS、图片，代替 Node 或应用服务器去扛静态文件的流量
- **反向代理服务**：把请求转发到后面的应用服务，客户端永远只看到 Nginx，看不到真正的后端
- **API 接口服务**：通过 Lua、JavaScript（`njs`）模块，在网关层直接处理一些轻量逻辑，比如权限校验、请求改写

下面这张图把三种角色画在了一起：外部 HTTP 请求进来，静态资源直接返回，API 请求反代到后端，中间还有权限控制、负载均衡、缓存这些能力。

![Nginx 的三大应用场景：静态资源直接返回，API 请求反向代理到后端应用服务，中间叠加权限控制、负载均衡与缓存](https://cdn.nlark.com/yuque/0/2021/png/738210/1634098124960-7cbc2c38-06cb-4941-8c07-21be591760b7.png)

这三个角色不是三种独立的软件，而是**同一份配置里可以同时存在的三个能力**。下一章讲配置时你会看到，一个 `server` 块既能 `root` 指到静态目录，又能 `proxy_pass` 反代到后端，两种角色在一台 Nginx 上共存，这是它最常见的用法。

### 它凭什么胜出：五大优势

Nginx 被选为流量入口，靠的不是某一个魔法，而是五条叠加起来的能力：

- **高并发高性能**：单机就能扛住数万并发连接，这是本文第三章要重点讲透的
- **可扩展性好**：核心只保留最基础的能力，其余功能全部以模块形式挂载，按需加载
- **高可靠性**：一个 worker 进程挂了不影响其他 worker，master 会自动拉起新的
- **热部署**：`nginx -s reload` 不中断服务就能换配置、升版本
- **开源许可证**：BSD 协议，商用友好，这也是它被各云厂商内置的原因

其中「热部署」这条值得单独点一下——它不是事后补的优化，而是**架构设计时就为「不停机升级」留好了口子**。第四章讲 reload 机制时你会看到，这个能力根植在 master-worker 的进程模型里。

### 先埋一个对比：它和 Apache 差在哪

讲到 Nginx 就绕不开 Apache。这里先给一个直觉上的对比，第三章会用底层原理把它彻底讲透。

Apache 传统上采用的是**每个连接一个进程（或线程）**的模型，来一个连接就 fork 一个进程去处理。这在连接数不多时没问题，但并发一上来，进程（线程）数量跟着暴涨，上下文切换的开销、内存的占用会迅速吃掉机器的资源。

Nginx 走的是完全相反的路：**少量固定的 worker 进程，每个 worker 单线程，靠事件驱动同时管理海量连接**。同样扛一万个连接，Apache 可能要一万个进程/线程，Nginx 可能只要几个 worker。

> 💬 **面试官**：Nginx 相比 Apache 的核心优势是什么？为什么说它「轻量」？
>
> ✅ 标准答案：核心优势是高并发下的资源效率。Apache 传统模型是每连接一个进程或线程，并发上去后进程数和内存占用线性增长；Nginx 用少量固定 worker 进程 + 事件驱动，单机就能扛数万连接，内存占用几乎不随连接数暴涨。
>
> 🎁 加分答案：补一句「轻量」的具体含义——Nginx 源码只保留核心模块，其他能力全部以可选模块挂载，编译时可以裁剪；再加上 BSD 协议、热部署能力，是它成为流量入口标配的原因。

🔧 **真实场景**：一家医院的 HIS 系统从单机改造成微服务后，挂号、处方、患者档案几个服务各自独立部署，前端只有一个入口域名。Nginx 在这里充当唯一网关：静态资源自己吐，`/api/*` 反代到 Node 服务，几个服务实例组成 `upstream` 池做负载均衡。如果没有这层统一入口，前端就要记住多个端口，跨域、证书、负载均衡都会散落到各个服务里各搞一套。

---

## 安装与环境准备：先把 Nginx 跑起来

这一章是「使用与实践」的落地。老教程大多以 CentOS 为例，本文沿用这套命令（RHEL 系），Debian/Ubuntu 用 `apt install nginx` 即可，配置文件路径基本一致，差异只在个别目录。

### 环境准备：网卡、防火墙、SELinux

三件事，前两件让网络能通，第三件是为了避免后续配置被 SELinux 拦下。

**启动网卡**。虚拟机装完系统后，网卡默认可能没随开机启动，先改配置：

```shell
vi /etc/sysconfig/network-scripts/ifcfg-ens33
```

把 `ONBOOT` 改成 `yes`，重启网络后网卡才生效。这里注意原笔记里文件名写的是 `cens33`，正确是 `ens33`——`ens` 是内核新版网卡命名规则的前缀，多数 CentOS 7+ 的网卡叫 `ens33` 或 `ens192`。

**关闭防火墙**。学习环境为了方便验证端口连通，常直接停掉 firewalld：

| 功能 | 命令 |
| --- | --- |
| 停止防火墙 | systemctl stop firewalld.service |
| 永久关闭防火墙 | systemctl disable firewalld.service |

要说明的是，这只是**学习环境的做法**。生产环境不应该一关了之，而是按需放通端口，这个话题在系列第 09 篇（网络配置与排查）已经展开过。

**关闭 SELinux**。SELinux（Security-Enhanced Linux）是 Linux 内核的安全子系统，核心作用是按最小权限原则限制服务进程能访问的资源。它默认会拦截很多「非预期」的操作，学习环境常先临时关掉，避免干扰：

| 功能 | 命令 |
| --- | --- |
| 检查状态 | getenforce |
| 检查状态 | /usr/sbin/sestatus -v |
| 临时关闭 | setenforce 0 |
| 永久关闭 | 编辑 /etc/selinux/config，把 SELINUX=enforcing 改为 SELINUX=disabled |

同样，生产环境应当理解 SELinux 的策略再决定是否关闭，而不是遇到报错就关。

### 安装依赖模块

源码编译 Nginx 需要编译工具和正则库，这里用 yum 一次性装齐：

```shell
yum -y install gcc gcc-c++ autoconf pcre pcre-devel make automake
yum -y install wget httpd-tools vim
```

这些包各有分工，面试里偶尔会被问到「为什么 Nginx 依赖 pcre」：

| 软件包 | 描述 |
| --- | --- |
| gcc | C 编译器工具集，Nginx 用 C 写的，编译离不开它 |
| gcc-c++ | C++ 编译前端，部分模块需要 |
| autoconf | 生成跨平台构建脚本的工具 |
| pcre / pcre-devel | Perl 兼容正则库，Nginx 的 `location`、`rewrite` 正则匹配都靠它 |
| make / automake | 读 Makefile 执行编译，自动生成 Makefile |
| wget | 命令行下载工具 |
| httpd-tools | 自带 `ab` 压力测试命令，验证并发时会用到 |
| vim | 编辑器，改配置用 |

### 三种版本与 yum 安装

Nginx 官网提供三种版本：**Mainline**（开发版，功能最新）、**Stable**（稳定版，生产首选）、**Legacy**（历史版本）。装之前先配官方源：

```shell
vi /etc/yum.repos.d/nginx.repo
```

```nginx
[nginx-stable]
name=nginx stable repo
baseurl=http://nginx.org/packages/centos/$releasever/$basearch/
gpgcheck=1
enabled=1
gpgkey=https://nginx.org/keys/nginx_signing.key
module_hotfixes=true

[nginx-mainline]
name=nginx mainline repo
baseurl=http://nginx.org/packages/mainline/centos/$releasever/$basearch/
gpgcheck=1
enabled=0
gpgkey=https://nginx.org/keys/nginx_signing.key
module_hotfixes=true
```

stable 源默认启用（`enabled=1`），mainline 默认关闭（`enabled=0`）。想切开发版就 `yum-config-manager --enable nginx-mainline` 再装：

```shell
sudo yum-config-manager --enable nginx-mainline
yum install nginx -y
nginx -v   # 查看安装的版本
nginx -V   # 查看编译时的参数
```

`nginx -v` 只看版本号，`nginx -V` 会把编译参数、模块列表全部打出来——排查「某个模块到底装没装」时，`-V` 是唯一的一手证据。

### 装完后，文件都散落在哪

用一条命令看一个 rpm 包装了哪些文件：

```shell
rpm -ql nginx
```

这份清单对应到日常会接触的几类路径，值得建立一个整体印象：

| 路径 | 用途 |
| --- | --- |
| /etc/nginx/nginx.conf | 核心配置文件 |
| /etc/nginx/conf.d/default.conf | 默认 HTTP 服务器配置 |
| /etc/nginx/mime.types | 扩展名与 Content-Type 的对应关系 |
| /etc/nginx/fastcgi_params 等 | CGI 相关协议的参数配置 |
| /etc/nginx/modules | 最基本的共享库与内核模块 |
| /var/cache/nginx | 缓存目录 |
| /var/log/nginx | 日志目录（access.log / error.log） |
| /usr/sbin/nginx | 可执行命令 |

还有三个编码转换文件 `/etc/nginx/koi-utf`、`koi-win`、`win-utf`，用于输出时做 koi8-r（斯拉夫文字编码，俄语用）与 utf-8、windows-1251 的转换。它们存在的原因是 Nginx 作者是俄国人，这是历史遗留，看到时知道来历即可，日常用不到。

systemd 的管理单元在 `/usr/lib/systemd/system/nginx.service`，所以既能用 `systemctl restart nginx.service` 管理，也能用 `nginx -s reload` 直接发信号，两条路最终都回到「控制 Nginx 进程」这件事上。

### 编译参数：一眼看懂安装路径

`nginx -V` 打出的那一长串 `--xxx` 参数，其实就是「这个 Nginx 是怎么编译出来的」。常用的几组：

```shell
--prefix=/etc/nginx                       # 安装目录
--sbin-path=/usr/sbin/nginx               # 可执行文件
--modules-path=/usr/lib64/nginx/modules   # 安装模块
--conf-path=/etc/nginx/nginx.conf         # 配置文件路径
--error-log-path=/var/log/nginx/error.log # 错误日志
--http-log-path=/var/log/nginx/access.log # 访问日志
--pid-path=/var/run/nginx.pid             # 进程 ID 文件
```

还有一组临时文件路径，是执行代理、CGI 等模块时保留的临时性文件：

```shell
--http-client-body-temp-path=/var/cache/nginx/client_temp
--http-proxy-temp-path=/var/cache/nginx/proxy_temp
--http-fastcgi-temp-path=/var/cache/nginx/fastcgi_temp
```

以及指定进程运行用户、编译优化参数的 `--user=nginx`、`--with-cc-opt`、`--with-ld-opt` 等。你不需要背，只要明白：**目录结构不是拍脑袋定的，而是编译时通过这一串参数写死的**，所以不同发行版、不同安装方式的 Nginx，路径会有差异。

---

## ⚙️ master-worker 进程模型：少量进程扛住海量并发

这是全篇最重要的一章，也是「Nginx 为什么高并发」这个面试题的真正答案所在。

### 启动后，发生了什么

启动 Nginx 后，用 `ps aux | grep nginx` 会看到两类进程：

```shell
ps aux | grep nginx
```

```text
root      1234  ... nginx: master process /usr/sbin/nginx
nginx     1235  ... nginx: worker process
nginx     1236  ... nginx: worker process
```

一个 **master** 进程，加若干个 **worker** 进程。它们的分工非常明确，工作流程分三步：

- master 进程负责**读取配置文件、管理 worker 进程的生命周期**，本身不处理任何请求
- 接收来自外界的信号（reload、stop 等），再向各个 worker 转发信号
- master 时刻监控 worker 的运行状态，某个 worker 异常退出后，会自动拉起新的 worker 补上

下面这张图把这个关系画得很清楚：管理员通过信号控制 master，master 再向 worker 转发信号，客户端连接由多个 worker 分别处理。

![Nginx 的 master-worker 架构：管理员向 master 发信号，master 管理多个 worker 进程，客户端连接由 worker 分别处理](https://cdn.nlark.com/yuque/0/2021/png/738210/1634108987107-53c7042b-5bef-4908-ad1f-2329fcd22d80.png)

「master 不处理请求」这一点，是理解后续所有机制（reload、平滑升级、进程崩溃恢复）的钥匙。

### worker 数为什么等于 CPU 核数

配置里有个 `worker_processes`，决定启动几个 worker 进程：

```nginx
worker_processes  auto;   # 自动设为 CPU 核数
```

一般建议设成机器 CPU 核数（`auto` 就是让 Nginx 自己数核数）。为什么不是越多越好？因为每个 worker 是单线程的，真正干活靠 CPU——**worker 数超过核数，只会让多个进程争抢同一个 CPU，带来不必要的上下文切换**，反而拖慢速度。

补充一个可量化的事实：一个 worker 能扛的连接数由 `events` 块里的 `worker_connections` 决定，所以整机的最大并发连接数大致是：

```text
最大连接数 ≈ worker_processes × worker_connections
```

但注意，Nginx 做反向代理时，一个客户端请求要占用两条连接——客户端到 Nginx 一条，Nginx 到后端一条。所以**反向代理场景下的实际并发上限，通常要在这个乘积上再打个对折**。这也是「为什么压测出来的 QPS 和理论值差一截」的一个常见原因。

### 单线程事件循环：用一个线程管一万个连接

这才是 Nginx 的核心。每个 worker 是一个**单线程的事件循环**，它不阻塞地同时「监听」大量连接上的事件，哪个连接有数据可读了、可写了，就去处理哪个。

关键在于：**传统模型里，处理一个连接要占用一个线程（进程）在那儿等着；Nginx 的模型里，一个线程通过 I/O 多路复用，同时看着成千上万个连接，哪个有事件就处理哪个**。

这张图是 I/O 多路复用的本质：多个通道（连接）的数据，通过一个复用器（MUX）汇总到一个线程里交替处理。

![I/O 多路复用：多个文件描述符的 I/O 操作通过复用器在一个线程里并发交替完成，复用一个线程](https://cdn.nlark.com/yuque/0/2021/png/738210/1634109104958-22bc5754-95c7-423c-809d-d6e92deeac24.png)

如果你做过 Node.js，会觉得这套描述似曾相识——没错，**Nginx 的 worker 模型和 Node.js 的事件循环是同一套思想**：单线程 + 非阻塞 I/O + 事件通知。Node.js 在用户空间用 libuv 做事件循环，Nginx 在服务器侧用内核的 `epoll` 做事件通知，原理同源。

> 💬 **面试官**：Nginx 的 master-worker 进程模型是怎么支撑高并发的？和传统的每连接一个进程/线程模型相比，优势在哪？
>
> ✅ 标准答案：Nginx 启动后有一个 master 进程负责读配置、管理 worker 生命周期，不处理请求；若干 worker 进程真正处理请求，数量通常等于 CPU 核数。每个 worker 是单线程事件循环，通过 epoll 这样的 I/O 多路复用机制同时监听大量连接，哪个连接就绪就处理哪个，所以一个 worker 能非阻塞地并发处理数千上万个连接。相比 Apache 传统的一连接一进程/线程模型，进程数不随连接数增长，内存和上下文切换开销都低得多。
>
> 🎁 加分答案：补一句「master 不处理请求」的意义——它让配置重载、平滑升级、崩溃恢复都变得可控；再补一句 worker 数设成核数的原因（超过核数只会争抢 CPU 徒增切换）。

### 底层原理：为什么 epoll 能让一个线程管一万个连接

上一段反复提到「I/O 多路复用」「epoll」，这些词要真懂，得补几块地基。这几块面试里常被连着追问。

**用户空间与内核空间**。操作系统把虚拟地址空间分成两块：内核空间（32 位系统是最高 1G，从 `0xC0000000` 到 `0xFFFFFFFF`）供内核使用，可以访问受保护的内存和底层硬件；用户空间（低 3G）给各个进程用。**进程不能直接操作硬件和内核数据，网络数据的收发只能由内核代劳**——这是理解后面所有 I/O 模型的前提。

**文件描述符**。进程要读文件、收发网络数据，先通过 `open` 拿到一个整数句柄，这就是文件描述符（File Descriptor）。网络连接本质也是文件描述符，一个 socket 对应一个 fd。所以「一个线程管一万个连接」，翻译过来就是「一个线程要同时盯着一万个 fd」。

**进程阻塞与上下文切换**。进程等待某事件没发生（比如数据还没从网卡读上来），会主动变成阻塞状态，不占 CPU。内核为了在多个进程间轮转，需要不断做「保存当前进程上下文、恢复另一个进程上下文」的切换，每次切换都有开销——**连接数一大，传统模型里每个连接一个线程，线程之间疯狂切换，CPU 大量时间浪费在切换上，而不是干活上**。

**一次 I/O 的两个阶段**。以 read 为例，数据先被拷进内核缓冲区，再从内核缓冲区拷到应用缓冲区。所以一次读操作分两段：等数据就绪、把数据从内核拷到进程。按这两段怎么等、谁来做，I/O 分成四类：

| 模式 | 描述 |
| --- | --- |
| 同步阻塞 I/O | 一直等着，数据就绪才返回，期间线程啥也干不了 |
| 同步非阻塞 I/O | 不阻塞，隔一会儿来问一次「好了没」，轮询 |
| I/O 多路复用（同步） | 交给 epoll/select 统一监听一批 fd，就绪后再由进程自己完成读写 |
| 异步非阻塞 I/O | 完全交给内核，内核完成两段后回调通知 |

Nginx 用的就是第三类——**I/O 多路复用**：一个进程通过 epoll 监视一大批描述符，哪个就绪了，内核通知它，再由进程自己完成读写。注意它和「异步非阻塞」的区别——后者把「等就绪」和「拷贝数据」两段都交给内核、完成后再回调通知；而多路复用只解决了「等就绪」，真正的读写还是进程自己做，所以它本质上是**同步 I/O**，不是异步。

**select、poll、epoll 怎么选**。三者都是 I/O 多路复用的系统调用，但实现差异很大：

| 事件模型 | 描述 |
| --- | --- |
| select | 单进程最大 1024 个连接（fd_set 位图限制），且每次要线性遍历所有 fd，连接多了性能差 |
| poll | 和 select 基本一样，但用链表存 fd，没有 1024 上限 |
| epoll | 在 fd 上注册回调，fd 就绪才触发回调，活跃连接少时性能极高 |

epoll 的关键改进是**事件驱动**：select/poll 每次都要把全部 fd 从头扫一遍，epoll 只关心「谁就绪了」，内核直接把就绪的 fd 塞回来。所以「活跃连接占比低」的场景（典型如 Web 服务器，大量连接其实是空闲长连接），epoll 优势最大——这正好是 Nginx 面对的场景。

> 💬 **面试官**：select、poll、epoll 的区别是什么？为什么 Nginx 用 epoll？
>
> ✅ 标准答案：三者都是 I/O 多路复用。select 有 1024 连接上限且每次线性遍历全部 fd；poll 用链表去掉了上限但遍历方式不变；epoll 基于事件回调，只返回就绪的 fd，不用全量遍历。Nginx 面对的是大量空闲连接、少量活跃连接的 Web 场景，epoll 的事件驱动模型最合适。
>
> 🎁 加分答案：补一句「epoll 在活跃连接很多时优势会下降」，以及三者在「读写就绪后仍需自己完成读写」这点上都是同步 I/O——这能体现你理解的是机制，不是背的结论。

### CPU 亲和与 sendfile：两个锦上添花的性能手段

除了进程模型，Nginx 还有两个性能优化点，常被一起问。

**CPU 亲和**。把某个 worker 进程绑定到固定的 CPU 核上，让它一直在那个核上执行，能减少 CPU 调度时的迁移、提高缓存命中率。多核机器上，让 worker 各占一核、不来回漂移，性能更稳。

**sendfile 零拷贝**。默认的文件发送路径是「读进应用缓冲区 → 再写到 socket」，数据在内核和用户空间之间来回拷贝。`sendfile` 让数据**直接从内核的页缓存送到 socket 缓冲区，不经过用户空间**，少了一次拷贝。下面这张图画的就是这个差异：

![sendfile 零拷贝：数据从内核页缓存直接送入 socket 缓冲区，绕开应用程序缓冲区，减少一次拷贝](https://cdn.nlark.com/yuque/0/2021/png/738210/1634122532098-c3a63203-e222-4aee-8aab-deb919b6f6e2.png)

静态文件服务里这个配置几乎必开。具体的 `sendfile on;` 配置写法放在下一篇（生产实战）的 gzip 与性能调优里展开，这里先理解概念。

---

## 🔥 reload 热更新：零停机换配置

改完配置，怎么让它生效？这是每个用过 Nginx 的人都干过的事，但没几个人想过它为什么能不断连。

### 两条命令，一个信号

标准动作是两步：先校验语法，再重载：

```shell
nginx -t                 # 检查配置文件语法
nginx -s reload          # 不中断服务，重新加载配置
```

`nginx -t` 会先做一次语法校验，`syntax is ok` 加上 `test is successful` 才放心。`-s` 是「发信号」的意思，`reload` 就是给 master 进程发一个「重载配置」的信号。

对应的 systemd 写法是 `systemctl reload nginx.service`，效果一样，底层都是给 master 发信号。

### 新旧 worker 交替，请求一个不丢

reload 的完整过程是这样的：

- master 进程收到 reload 信号，**重新读取并校验配置文件**
- 校验**通过**，master 启动一批**新的 worker 进程**（加载新配置）
- 同时给**旧的 worker 进程**发信号：不再接收新连接，把手头已有的连接处理完
- 旧 worker 处理完存量连接后优雅退出，此后所有流量由新 worker 接管

这个「新旧 worker 交替」的过程，就是**配置更新时不丢正在处理的请求**的关键设计。正在进行的请求，由旧 worker 继续服务到结束；新来的请求，由新 worker 按新配置处理。

还有两个重要的边界行为值得记住：

**配置校验失败怎么办？** 如果新配置有语法错误，master 会拒绝加载，**旧配置继续生效，进程不崩**。这是 `nginx -t` 被建议「重载前必跑」的原因——它提前帮你把「reload 失败导致配置卡在半途」的风险挡掉了。即使忘了跑 `-t`，reload 本身也不会因为配置错误而中断服务。

**reload 和 restart 的区别。** `systemctl restart` 是**先停后起**，中间有一瞬间服务是断的；`reload` 是**新旧交替、平滑过渡**，全程无中断。所以生产环境改配置，永远优先 `reload`。

> 💬 **面试官**：`nginx -s reload` 是怎么做到不中断现有连接的情况下更新配置的？
>
> ✅ 标准答案：reload 信号发给 master 后，master 重新读配置并校验；校验通过就启动一批加载了新配置的 worker，同时让旧 worker 停止接收新连接、处理完存量连接后再退出。新旧 worker 交替的这段时间里，正在处理的请求由旧 worker 服务完，新请求由新 worker 接管，所以不丢连接、不停机。
>
> 🎁 加分答案：补一句「配置校验失败时 reload 不会生效，旧配置继续运行」——这说明你知道 reload 是「校验通过才切换」，而不是无条件生效；再补一句它和 restart「先停后起、会瞬断」的本质区别。

🔧 **真实场景**：HIS 系统上线高峰期，运维要临时给某个 `location` 加一个限流规则。如果直接 `systemctl restart`，正在挂号、正在查处方的用户会全部断连。正确的做法是改完配置 `nginx -t` 校验，然后 `nginx -s reload`——几十毫秒内新旧 worker 完成交替，用户毫无感知。

---

## 📐 配置文件结构与 location 匹配：规则为什么没生效

配置文件是 Nginx 的「话术」，这一章先建立整体结构，再讲最容易踩坑的 location 匹配优先级。

### 三层结构：http → server → location

打开主配置文件，会看到 Nginx 配置是层层嵌套的：

```nginx
# 用 # 可以添加注释，用 $ 符号可以使用变量
# 配置文件由指令与指令块组成，指令块用 {} 将多条指令组织在一起
http {
  include       mime.types;
  default_type  application/octet-stream;
  sendfile        on;
  keepalive_timeout  65;
  server {
    listen       80;
    server_name  localhost;
    location / {
      root   html;
      index  index.html index.htm;
    }
    error_page   500 502 503 504  /50x.html;
    location = /50x.html {
      root   html;
    }
  }
}
```

几个语法要点：

- 每条指令以 `;` 分号结尾，指令与参数之间以空格分隔
- 指令块用 `{}` 把多条指令组织在一起
- `include` 允许把多个配置文件组合起来，提升可维护性
- 有些指令（如 `location`）支持正则表达式

层级关系是：**`http`（全局 HTTP 配置）→ `server`（一个虚拟主机，靠 `server_name` 匹配域名）→ `location`（一类 URL 路径规则）**。子级默认继承父级，也可以覆盖。一个 `http` 下可以有多个 `server`，一个 `server` 下可以有多个 `location`。

### 一份完整的 nginx.conf 长什么样

把一份典型的 nginx.conf 拆开看，能对上前面说的所有概念：

```nginx
user  nginx;                           # 设置 nginx 服务的系统用户
worker_processes  1;                   # 工作进程数，一般和 CPU 数量相同

error_log  /var/log/nginx/error.log warn;   # 错误日志
pid        /var/run/nginx.pid;              # 进程 ID 文件

events {
  worker_connections  1024;            # 每个进程允许的最大连接数
}

http {
  include       /etc/nginx/mime.types; # 文件后缀和类型的对应关系
  default_type  application/octet-stream; # 默认 content-type

  log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
    '$status $body_bytes_sent "$http_referer" '
    '"$http_user_agent" "$http_x_forwarded_for"';  # 日志记录格式

  access_log  /var/log/nginx/access.log  main;  # 默认访问日志

  sendfile        on;                  # 启用 sendfile
  keepalive_timeout  65;               # 超时时间是 65 秒
  #gzip  on;                           # 启用 gzip 压缩

  include /etc/nginx/conf.d/*.conf;    # 包含的子配置文件
}
```

四大块的职责，记这张表就够：

| 分类 | 配置项 | 作用 |
| --- | --- | --- |
| 全局 | user / worker_processes / error_log / pid | 进程运行用户、工作进程数、错误日志、PID 文件 |
| events | worker_connections / use | 每个进程最大连接数、事件模型（select/poll/epoll） |
| http | include / log_format / sendfile / keepalive_timeout | HTTP 全局配置，可含多个 server |
| server | listen / server_name / location | 一个虚拟主机，监听端口、匹配域名、路径规则 |

注意 `events` 里的 `use` 一般不用手动指定，让 Nginx 自动选择即可——Linux 内核 2.6 以上通常会自动用上 epoll。

### 目录结构：配置都散落在哪

前面装完时列过目录，这里从「改配置时会碰到哪些文件」的角度再理一遍：

| 路径 | 用途 |
| --- | --- |
| /etc/nginx/nginx.conf | 主配置文件 |
| /etc/nginx/conf.d/*.conf | 通过 include 引入的所有子配置 |
| /etc/nginx/conf.d/default.conf | 默认 server 配置 |

一个常见的坑：主配置文件里有 `include /etc/nginx/conf.d/*.conf;` 这一行，所以你新加的配置既可以写进 nginx.conf，也可以丢一个 `.conf` 文件到 conf.d 目录里。**Debian 系还多了 `sites-enabled/` 这层目录**，两套路径容易混——在 Ubuntu 上改 `conf.d` 没生效，很可能是默认加载的是 `sites-enabled` 下的文件。

### server 块：一个虚拟主机

一个 `server` 对应一个网站（虚拟主机），靠 `listen` 指定端口、`server_name` 匹配域名：

```nginx
server {                         # 每个 server 对应一个网站
  listen       80;               # 监听的端口号
  server_name  localhost;        # 用域名方式访问的地址

  location / {                   # 匹配所有的路径
    root   /usr/share/nginx/html;  # 静态文件根目录
    index  index.html index.htm;   # 首页的索引文件
  }

  error_page   500 502 503 504  /50x.html;
  location = /50x.html {
    root   /usr/share/nginx/html;
  }
}
```

一个请求进来，Nginx 先按 `listen` 端口找到 server，再用 `server_name` 匹配域名（同一个端口可以挂多个域名，各走各的 server），最后在 server 内用 `location` 匹配路径。

### location 匹配优先级：为什么配了规则没生效

这是全章最容易踩坑、也是面试必考的部分。`location` 的匹配规则有几种类型，**优先级不是按配置文件里出现的顺序**：

| 符号 | 含义 |
| --- | --- |
| `=` | 精确匹配。命中后立即停止搜索，优先级最高 |
| `^~` | 前缀匹配。命中后不再检查正则表达式 |
| `~` | 区分大小写的正则匹配 |
| `~*` | 不区分大小写的正则匹配 |
| `!~` / `!~*` | 区分/不区分大小写的正则「不匹配」 |

完整的匹配顺序是这样的：

- **精确匹配 `=`** 优先级最高，一旦命中，立即处理，不再看其他规则
- 其次是**前缀匹配 `^~`**：如果最长的前缀匹配项带 `^~`，直接用，跳过正则
- 再次是**正则匹配 `~` / `~*`**：按它们在配置文件中出现的顺序，**第一个匹配的正则生效**
- 最后才是**普通前缀匹配**：取「最长前缀」的那个

这里要纠正原笔记的一处说法：笔记里写「多个 location 的正则匹配时，使用正则表达式最长的那个」，这是**不准确**的。Nginx 官方的行为是——正则 location **按书写顺序**检查，**第一个匹配的生效**，不是「最长」。所以正则的书写顺序会直接影响结果，这正是「我明明写了规则却总被前面那个正则抢走」的根源。

最容易翻车的两类场景，一个是「配了 `location /` 想兜底，结果某个正则把它抢了」，另一个是「以为 `/api` 会精确匹配，结果命中的是更长的前缀」。看一个具体的坑：

```nginx
location / {
  root /usr/share/nginx/html;
}
location ~ \.php$ {
  fastcgi_pass 127.0.0.1:9000;
}
```

请求 `/index.php` 时，虽然 `/` 是前缀能匹配，但正则 `~ \.php$` 优先级更高，会先命中正则——如果这不是你想要的结果，就要用 `^~` 或 `=` 把某些路径「锁死」，让它跳过正则。

> 💬 **面试官**：location 块的匹配优先级规则是怎样的？为什么配置了一个 location 规则却没生效？
>
> ✅ 标准答案：优先级从高到低是——精确匹配 `=` 最高；其次是带 `^~` 的前缀匹配（命中后跳过正则）；再次是正则匹配 `~`/`~*`（按书写顺序，第一个匹配的生效）；最后是普通前缀匹配（取最长前缀）。规则没生效，通常是「被优先级更高的规则先匹配走了」，尤其是正则抢走了想用前缀兜底的路径。
>
> 🎁 加分答案：能准确说出「多个正则按书写顺序、第一个匹配生效，而不是最长匹配」——这是大多数人答错的地方；再补一句 `^~` 和 `=` 的作用就是「提前终止匹配流程」，说明你理解的不只是排序表，还有流程。

---

## 🔀 反向代理 proxy_pass：把请求送出去，还要把身份带过去

进程模型和配置结构都通了，现在看 Nginx 最核心的「转发」能力。

### 正向代理 vs 反向代理：代的是谁

两种「代理」，方向相反，别混。

**正向代理**，代理的是**客户端**。客户端通过代理服务器去访问外部网络，真正的服务端看不到客户端是谁。典型场景是公司内网统一代理上网，或浏览器里手动配置代理来访问外部网络。

![正向代理：客户端通过代理服务器访问外部网络，服务端看不到真正的客户端](https://cdn.nlark.com/yuque/0/2021/png/738210/1634479353666-25b0c7d8-e41a-4a0d-8a13-2b20dee3e184.png)

**反向代理**，代理的是**服务端**。客户端访问的是 Nginx，Nginx 再把请求转发到后面的应用服务器，客户端看不到真正的服务端。这才是我们日常配的「Nginx 反代 Node 服务」。

![反向代理：客户端访问 Nginx，Nginx 把请求转发到后端服务器集群，客户端看不到真正的服务端](https://cdn.nlark.com/yuque/0/2021/png/738210/1634479506099-ec0773fd-1937-448f-a5aa-b0c5baf491e5.png)

### proxy_pass 配置：HIS 的统一入口

反向代理的核心指令是 `proxy_pass`，把请求转发到指定地址。一个医院 HIS 系统的典型配置长这样——Nginx 统一入口，`/api/*` 反代到 Node 服务，其余路径返回前端静态资源：

```nginx
location ~ ^/api {
  proxy_pass http://localhost:3000;
  proxy_redirect default;                 # 重定向

  proxy_set_header Host $http_host;       # 向后传递头信息
  proxy_set_header X-Real-IP $remote_addr; # 把真实 IP 传给应用服务器

  proxy_connect_timeout 30;               # 连接后端超时
  proxy_send_timeout 60;                  # 发送超时
  proxy_read_timeout 60;                  # 读取超时
}
# curl http://localhost/api/users.json
```

`proxy_pass` 后面的地址就是要转发到的后端。`proxy_connect_timeout`/`proxy_send_timeout`/`proxy_read_timeout` 三兄弟分别控制「连后端、发数据、读响应」的超时时间，是防止后端拖死网关的常用手段。

### 代理缓冲：为什么流式响应要关掉 proxy_buffering

超时管的是「连不上、传不动」这类硬故障，还有一类更隐蔽的配置，直接影响「响应多久能到客户端」——**代理缓冲**。

默认 `proxy_buffering on`，Nginx **不会把后端的响应「边收边发」**，而是先把后端返回的内容读进自己的缓冲区（内存 buffer，满了再落盘临时文件），攒够一定量才一次性转发给客户端。这样做的本意是好的：后端慢、客户端快时，Nginx 先把数据接住，避免长期占用后端连接；同时，对响应做「后处理」的能力（比如后面会讲的 `sub_filter` 内容替换）也依赖先把内容读全。

但它对**流式响应是致命的**。SSE、大模型逐字输出这类场景，后端是「生成一点吐一点」，靠的就是每吐一点客户端立刻渲染一点。如果 `proxy_buffering on`，Nginx 会把后端吐出的字节先扣在缓冲区里，攒到 `proxy_buffers` 填满才发——用户看到的就是「卡半天，突然蹦出一大段」，流式体验全毁。

所以反代流式接口的标准配置是：

```nginx
location /api/chat {
  proxy_pass http://ai-engine;
  proxy_buffering off;    # 关闭缓冲：后端吐多少，立刻转发多少
  proxy_cache off;        # 流式响应也不要走代理缓存
  proxy_read_timeout 300s; # 流式可能长时间没有「完整读完」，读超时要放宽
}
```

`proxy_buffering off` 让 Nginx 收到后端的字节就立刻转发，不做攒包。顺带一提，这和下一篇会讲的 `tcp_nodelay` 是同一类取舍：**追求吞吐就攒（buffering / nopush），追求实时就发（buffering off / nodelay）**。对 AI 流式输出这类「实时优先」的场景，答案永远是「关掉缓冲、立即转发」。

> 💬 **面试官**：反向代理里 `proxy_buffering` 是干嘛的？SSE 流式接口为什么要把它关掉？
>
> ✅ 标准答案：`proxy_buffering on`（默认）时，Nginx 先把后端响应读进缓冲区、攒够再转发，目的是减少后端连接占用、支持内容后处理。但流式响应靠的是「生成一点就吐一点」的实时性，缓冲会把它攒成一大段再发，破坏流式体验。所以流式接口要 `proxy_buffering off`，让后端吐出的字节立刻转发。
>
> 🎁 加分答案：能点出「缓冲的本质是吞吐换实时」这个取舍，并知道流式接口通常还要配合放宽 `proxy_read_timeout`、关掉 `proxy_cache`，而不是只关一个 buffering 就完事。

### proxy_pass 结尾斜杠的坑

这里有一个高频坑，几乎每个配过反代的人都踩过：**`proxy_pass` 后面的 URL 结尾带不带 `/`，决定了 URI 怎么拼**。

```nginx
# 不带斜杠：原样转发完整 URI
location /api {
  proxy_pass http://127.0.0.1:3000;
}
# 请求 /api/users → 转发到 /api/users

# 带斜杠：替换掉 location 前缀
location /api/ {
  proxy_pass http://127.0.0.1:3000/;
}
# 请求 /api/users → 转发到 /users
```

简单说：**`proxy_pass` 结尾有 `/`，就替换掉 `location` 匹配到的前缀；没有 `/`，就原样拼上完整 URI**。这个差异直接决定后端收到的是 `/api/users` 还是 `/users`，配错了后端接口 404，前端一脸懵。下一篇生产实战还会回到这个点。

### 为什么后端看到的客户端 IP 是假的

这是本文开头那个「后端日志 IP 全是 Nginx 的」问题的答案，也是面试必考。

当请求经过 Nginx 转发后，**后端看到的 TCP 连接来源，是 Nginx 这台机器**——因为真正跟后端建立连接的是 Nginx，不是客户端。所以后端如果直接读连接层的 IP，拿到的永远是 Nginx 的地址，客户端 IP 就「失真」了。

解决办法，是在 Nginx 转发时，把真实客户端信息**通过约定的请求头传给后端**：

```nginx
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header Host $http_host;
```

三个头各管一件事：

- `X-Real-IP`：直接存客户端的真实 IP（`$remote_addr` 是 Nginx 看到的连接来源地址）
- `X-Forwarded-For`：记录完整的代理链路。`$proxy_add_x_forwarded_for` 会把「客户端已有的 XFF」和「本次的来源 IP」拼起来，所以多级代理时它是 `Client IP, Proxy1 IP, Proxy2 IP` 这样的链
- `Host`：把原始请求的 Host 头原样传给后端，否则后端看到的是 Nginx 配置里的地址

这里要讲清 `X-Real-IP` 和 `X-Forwarded-For` 的区别：

- `X-Real-IP` 是**单个值**，存「最近一跳代理看到的客户端地址」，多级代理时会被覆盖成上一级代理的地址
- `X-Forwarded-For` 是**一条链**，`$proxy_add_x_forwarded_for` 会一路追加，能看出完整的代理路径

所以**生产环境更推荐用 `X-Forwarded-For`**，因为多级代理（比如还有 CDN、还有第二层网关）时它能保留完整链路。但要注意它的**可信度问题**：XFF 是请求头，客户端自己可以伪造，所以后端不能盲目信任 XFF 的第一个值，要结合「哪些代理是你信任的」来取——通常做法是只信任「最近一跳可信代理写入的 `X-Real-IP`」，或者从 XFF 的右边（离你最近的代理）往前数。

后端拿到真实 IP 后，还要**读这些头而不是读连接 IP**。以 Node.js 为例，通常是用 `x-forwarded-for` 头、配合应用自身的「可信代理」配置来解析真实客户端 IP，而不是直接看 socket 的连接地址。

> 💬 **面试官**：反向代理场景下，为什么后端应用看到的客户端 IP 会失真？怎么正确获取真实客户端 IP？
>
> ✅ 标准答案：因为请求经过 Nginx 转发后，与后端建立 TCP 连接的是 Nginx，不是客户端，所以后端读连接层的来源 IP 只能拿到 Nginx 的地址。正确做法是让 Nginx 转发时通过请求头传递真实信息——`X-Real-IP` 存客户端真实 IP，`X-Forwarded-For` 用 `$proxy_add_x_forwarded_for` 记录完整代理链路，后端读这些头而不是读连接 IP。
>
> 🎁 加分答案：补一句「多级代理时 XFF 是链、X-Real-IP 会被覆盖，所以更推荐 XFF」；再补一句「XFF 可被客户端伪造，后端要配合可信代理列表来取」，这能体现你考虑过安全边界，而不是只会配头。

🔧 **真实场景**：HIS 系统上了 Nginx 反代后，后端审计日志里所有登录操作的用户 IP 都变成了 `127.0.0.1`，安全合规检查直接不通过。排查发现后端读的是连接层 IP。加上 `X-Real-IP`、`X-Forwarded-For` 两个头后，后端改成读 `X-Forwarded-For` 的首个可信值，日志里终于能对应到真实用户 IP。

---

## ⚖️ 负载均衡 upstream：从轮询到 ip_hash

反向代理解决了「把请求送出去」，负载均衡解决「送给谁」。

### 为什么要负载均衡

用集群应对高并发是网站的常用手段：一台服务器扛不住，就加服务器分担。Nginx 的 `upstream` 块，就是定义「这一组后端服务器」的地方，然后把请求按某种策略分发到池子里的某一台。

### upstream 基础配置

`upstream` 定义一组后端，`proxy_pass` 指向这个组名：

```nginx
upstream golderbrother {
  server 127.0.0.1:3000 weight=10;
  server 127.0.0.1:4000;
  server 127.0.0.1:5000;
}

server {
  location / {
    proxy_pass http://golderbrother;
  }
}
```

后端服务可以是任意的 HTTP 服务，比如一个最简的 Node 服务，返回不同标识便于观察：

```javascript
var http = require('http');
var server = http.createServer(function (request, response) {
  response.end('server3 000');
});
server.listen(3000, function () {
  console.log('HTTP服务器启动中，端口：3000');
});
```

### 五种分配方式：各解决什么问题

| 类型 | 说明 |
| --- | --- |
| 轮询（默认） | 每个请求按时间顺序逐一分配到不同后端，某台 down 了会自动剔除 |
| weight 加权轮询 | 指定轮询权重，weight 和访问比率成正比，用于后端性能不均 |
| ip_hash | 按客户端 IP 的 hash 分配，同一访客固定落到同一后端，解决 session 问题 |
| least_conn | 哪个机器连接数少就分给谁 |
| hash 自定义 key | 按自定义 key（如 `$request_uri`）做 hash，同一 key 固定同一后端 |

配置写法：

```nginx
upstream golderbrother {
  ip_hash;
  server 127.0.0.1:3000;
}
upstream golderbrother {
  least_conn;
  server 127.0.0.1:3000;
}
upstream golderbrother {
  hash $request_uri;
  server 127.0.0.1:3000;
}
```

另外两个是**第三方模块**提供的：`url_hash`（按 URL 分配，同一 URL 固定同一后端，用于缓存命中）、`fair`（按后端响应时间分配，快的优先）。

**`ip_hash` 值得单独讲透**：它解决的核心问题是 **session 会话保持**。默认轮询下，同一个用户的多个请求可能落到不同后端，如果 session 存在后端本机内存里，用户就会「一会儿登录态、一会儿掉线」。`ip_hash` 让同一个客户端 IP 的请求始终落在同一台后端，session 就不用做分布式改造。

但它有局限：**客户端 IP 变了（如换网络、走多出口），落点就变**；而且 **ip_hash 与 weight 不兼容**（用了 ip_hash 就不能再用 weight）；如果中间还有一层代理，Nginx 看到的是代理 IP，所有用户都「同一 IP」，hash 就失效了。现代架构更推荐「后端 session 外置（Redis）」，让后端无状态，从而摆脱对 ip_hash 的依赖。

### 后端服务器的状态控制

`upstream` 里的每台 server 还能标记状态：

| 状态 | 描述 |
| --- | --- |
| down | 当前服务器不参与负载均衡 |
| backup | 备份服务器，其他节点都不可用时才顶上 |
| max_fails | 允许请求失败的次数，达到后进入休眠 |
| fail_timeout | 达到 max_fails 后服务暂停的时间，默认 10 秒 |
| max_conns | 限制每个 server 最大连接数，性能高的可以多给 |

```nginx
upstream golderbrother {
  server localhost:3000 down;
  server localhost:4000 backup;
  server localhost:5000 max_fails=1 fail_timeout=10s;
}
```

`max_fails` + `fail_timeout` 合起来是 Nginx 的**被动健康检查**：某台后端连续失败 `max_fails` 次，就被标记为不可用，暂停 `fail_timeout` 时间后再试。这比「手动把宕机节点摘掉」自动化了一步，但要注意它只是「失败到一定次数才摘」，不是主动探测存活。

> 💬 **面试官**：Nginx 的负载均衡策略有哪些？`ip_hash` 解决什么问题，它的局限是什么？
>
> ✅ 标准答案：默认轮询、weight 加权轮询、ip_hash、least_conn，以及第三方模块的 url_hash、fair。ip_hash 按客户端 IP 做 hash，让同一用户固定落在同一后端，解决后端本机 session 无法共享时的会话保持问题。
>
> 🎁 加分答案：能说出 ip_hash 的三个局限——客户端 IP 变化导致落点变化、与 weight 不兼容、多级代理下所有用户同一 IP 导致 hash 失效；再补一句「更推荐 session 外置 Redis 让后端无状态」，这体现了你知道 ip_hash 只是过渡方案。

🔧 **真实场景**：HIS 系统的处方服务从单实例扩到 3 个实例，上线后用户反馈「隔一会儿就要重新登录」。排查发现是默认轮询把同一用户的请求打到了不同实例，而 session 还存在本机内存。短期方案是切 `ip_hash` 先止血，长期方案是把 session 迁到 Redis，让后端无状态，这样再扩缩容、再重启都不影响登录态。

---

## 🧩 完整配置案例：HIS 网关怎么把反代和负载均衡串起来

前面每一章都是「一个机制」，这一章把它们拼成一份**能上生产的 HIS 网关配置**。场景是：医院 HIS 系统前端只有一个入口域名 `his.example.com`，后端处方服务两个实例（`127.0.0.1:3000` 和 `127.0.0.1:4000`），其中 3000 这台机器性能更强；session 已经外置到了 Redis，后端无状态。前端静态资源由 Nginx 直接吐，`/api/*` 反代到 upstream 池。

```nginx
http {
  include       /etc/nginx/mime.types;
  default_type  application/octet-stream;

  # ── 负载均衡池（对应「负载均衡」章节）──
  upstream his-api {
    server 127.0.0.1:3000 weight=3;   # 3000 性能强，权重给 3，扛更多流量
    server 127.0.0.1:4000;            # 不写 weight 默认 1
    # server 127.0.0.1:5000 down;      # 临时下线的节点，标 down 不参与分发
    # server 127.0.0.1:6000 backup;    # 备用节点，其他都挂了才顶上
  }

  server {
    listen 80;
    server_name his.example.com;

    # ── 前端静态资源（对应「三大角色」里的静态资源服务器）──
    location / {
      root  /usr/share/nginx/html;
      index index.html index.htm;
    }

    # ── API 反代到 upstream 池（对应「反向代理 + 负载均衡」章节）──
    location ~ ^/api {
      proxy_pass http://his-api;   # 结尾不带斜杠，原样转发完整 URI

      # 三个头，把客户端身份带过去（对应「为什么后端看到的 IP 是假的」）
      proxy_set_header Host $http_host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

      # 三个超时，防止后端拖死网关（对应「proxy_pass 配置」章节）
      proxy_connect_timeout 30;
      proxy_send_timeout 60;
      proxy_read_timeout 60;
    }
  }
}
```

这份配置里的每一行，都能在前面的正文里找到出处。挑两处值得「再想一层」的决策讲透：

**为什么用加权轮询，而不是 ip_hash？** 前面讲过，ip_hash 是为「后端本机内存存 session」的场景做会话保持。而这个 HIS 系统已经把 session 外置到了 Redis，后端本身无状态，任何一台都能服务任何用户——所以不需要 ip_hash 的「绑 IP」，反而用 `weight` 让性能强的 3000 多扛一点流量，更均衡。**记住这个判断顺序：先看后端有没有状态；无状态就优先考虑 weight、least_conn 这类性能策略，有状态才需要 ip_hash 做会话保持。**

**`location ~ ^/api` 为什么用正则前缀、`proxy_pass` 结尾不带斜杠？** `^/api` 能命中 `/api`、`/api/users`、`/api/orders` 所有以 `/api` 开头的路径，不用为每个子路径单独写 location。而 `proxy_pass http://his-api;` 结尾不带斜杠，意味着**原样转发完整 URI**——前端请求 `/api/users`，后端收到的就是 `/api/users`，路由前缀保持原样，后端接口不用因为「被 Nginx 剥了一层前缀」而改路由。

🔧 **真实场景**：这份配置和下面「动手验证」章节里那份最小 upstream 的区别，就是「演示」和「上生产」的区别。最小那份用两个后端交替返回字符串，验证的是「轮询是不是真的轮询」；这份补上了静态资源、加权、健康检查参数、代理头、超时，才是真正能挂到域名后面对外服务的形态。

---

## 动手验证：两个后端、轮询、ip_hash、reload

光看配置是记不住的，这一章把前面的机制串起来，用最少的命令亲手验证一遍。环境要求：一台装了 Nginx 的机器，本机能跑 Node。

### 起两个后端，返回不同标识

先起两个 Node 服务，端口 3000 和 4000，分别返回不同字符串：

```javascript
var http = require('http');
http.createServer(function (req, res) {
  res.end('server-3000');
}).listen(3000);

http.createServer(function (req, res) {
  res.end('server-4000');
}).listen(4000);
```

### 默认轮询：交替命中

配置 `upstream` 不加任何策略，用默认轮询：

```nginx
upstream his-api {
  server 127.0.0.1:3000;
  server 127.0.0.1:4000;
}

server {
  listen 80;
  location / {
    proxy_pass http://his-api;
  }
}
```

`nginx -t` 校验后 `nginx -s reload`，然后连续请求几次：

```shell
for i in 1 2 3 4 5 6; do curl -s http://127.0.0.1/; echo; done
```

```text
server-3000
server-4000
server-3000
server-4000
server-3000
server-4000
```

响应交替来自两个后端，这就是轮询。

### 改 ip_hash：同一客户端固定命中

把 `upstream` 加上 `ip_hash`：

```nginx
upstream his-api {
  ip_hash;
  server 127.0.0.1:3000;
  server 127.0.0.1:4000;
}
```

重新 reload，再连续请求：

```shell
for i in 1 2 3 4; do curl -s http://127.0.0.1/; echo; done
```

```text
server-3000
server-3000
server-3000
server-3000
```

从同一个客户端（同一 IP）发出的请求，始终落在同一台后端。这就是会话保持的效果。

### reload 零停机验证

最后验证热更新不中断服务。开一个窗口持续压请求，另一个窗口改配置后 reload：

```shell
# 窗口一：持续请求，记录有没有失败
while true; do curl -s http://127.0.0.1/ > /dev/null || echo "FAIL"; done

# 窗口二：改配置，然后
nginx -t
nginx -s reload
```

观察窗口一：reload 前后，请求持续成功，没有输出 `FAIL`。这说明新旧 worker 交替期间，请求一个都没丢。

> 💬 **面试官**：怎么验证你的 Nginx 配置改完后是「零停机」生效的？
>
> ✅ 标准答案：用两个窗口——一个持续 `curl` 压请求并记录失败，另一个执行 `nginx -t` 校验后 `nginx -s reload`。观察压测窗口无失败输出，就能证明 reload 期间新旧 worker 交替没有丢请求。
>
> 🎁 加分答案：补一句「如果改成 `systemctl restart`，压测窗口会立刻看到连接失败」——用对比实验把 reload 和 restart 的差异坐实，这比背结论更有说服力。

---

## 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
| --- | --- | --- |
| master-worker 模型 | master 管配置与进程生命周期不接请求，worker 单线程事件循环接请求 | 高 |
| worker 数设核数 | 超过核数只会争抢 CPU、徒增上下文切换 | 高 |
| epoll 与多路复用 | 事件驱动，只返回就绪 fd，不线性遍历，适合空闲连接多的场景 | 高 |
| reload 热更新 | master 校验新配置→起新 worker→旧 worker 处理完存量连接再退 | 高 |
| location 优先级 | `=` > `^~` > 正则（按书写顺序） > 前缀（最长匹配） | 高 |
| proxy_pass 斜杠 | 结尾带 `/` 替换前缀，不带则原样拼完整 URI | 中 |
| proxy_buffering | 默认缓冲攒够再发，流式/SSE 接口要 `off` 立即转发 | 中 |
| X-Real-IP / XFF | X-Real-IP 存单值真实 IP，XFF 是完整代理链，后端读头不读连接 IP | 高 |
| 轮询 vs ip_hash | 轮询均衡但丢 session，ip_hash 会话保持但有局限 | 高 |
| max_fails + fail_timeout | 被动健康检查，失败 N 次摘除、暂停 T 秒 | 中 |

---

## 留个问题

`upstream` 里配了 `server 127.0.0.1:3000 max_fails=1 fail_timeout=10s;`，某天这台后端进程崩了。客户端连续发来 3 个请求，Nginx 会分别怎么处理它们？第 4 个请求呢？

想一想：`max_fails=1` 意味着第一次失败后就会被摘除，那「摘除」是立刻生效，还是要等这一个请求彻底失败？被摘除后，接下来 10 秒内的请求会打到哪台后端？`fail_timeout` 结束后，Nginx 会不会主动去「探测」这台后端是否恢复了？

---

## 参考资料

- Nginx 官方文档，https://nginx.org/en/docs/
- ngx_http_core_module（server/location 匹配规则与优先级），https://nginx.org/en/docs/http/ngx_http_core_module.html
- ngx_http_proxy_module（proxy_pass 与代理头处理），https://nginx.org/en/docs/http/ngx_http_proxy_module.html
- ngx_http_upstream_module（负载均衡策略配置），https://nginx.org/en/docs/http/ngx_http_upstream_module.html
- Nginx 中文官方文档，https://wizardforcel.gitbooks.io/nginx-doc/content/index.html
- 《Nginx 安装配置》，https://www.runoob.com/linux/nginx-install-setup.html

---

> 🔖 这是「前端运维深度拆解」系列的第 12 篇。上一篇：《Dockerfile 与生产实践：多阶段构建、Layer 缓存与 Compose 编排》；下一篇预告：《Nginx 生产实战：SPA history 路由、gzip 与缓存头、HTTPS 证书配置与性能调优》。
