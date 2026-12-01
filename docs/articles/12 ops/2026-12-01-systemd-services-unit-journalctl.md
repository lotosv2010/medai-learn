# Linux 服务与 systemd 全解：init 演进、unit 文件与服务生命周期（面试收藏级）

> **副标题**：从「顺序执行启动脚本」到「并行化依赖管理」的系统初始化范式演进

> 面试官敲下 `systemctl status his-api`，指着输出里两行状态问你：「这个 `active` 和 `enabled` 各代表什么？服务器重启之后，你的服务到底能不能自己爬起来？」你盯着 `Active: active (running)` 和 `Loaded: loaded (enabled)`，发现两个词居然不是一个意思。原来「开机自启」这件每天在做的事，背后藏着一整套机制。这篇文章要做的，就是把它从「会敲命令」拆到「懂它为什么这么设计」。

---

## 这篇文章解决什么问题

很多做了五到十年开发的人，每天都在服务器上 `systemctl restart his-api`，却说不清三件事：

- `systemctl enable` 到底往磁盘上写了什么？为什么改完 unit 文件还要 `daemon-reload`？
- unit 文件里的 `Requires` 和 `Wants` 差在哪？写错了依赖，为什么服务起不来？
- 为什么现在看日志都用 `journalctl`，而不是去 `/var/log/` 下翻各个服务的日志文件？

这些问题看起来散，其实只有一条主线：

> **开机后是谁拉起服务（init 演进）→ 一个服务怎么用 unit 文件描述（声明式配置）→ systemctl 怎么管它的生命周期（启停 + 开机自启）→ systemd 顺带做了什么（cgroup 资源管控、journald 统一日志）→ 服务挂了怎么自愈（Restart 的边界）**

全篇按这条线展开。每一章都回答一个「为什么」，命令只是把答案落到手上的工具。读完之后，你会得到两样东西：一套「描述一个服务、管好一个服务」的完整能力，以及一份能直接拿去面试的标准答案。

---

## 🚀 init 系统演进：从顺序脚本到声明式依赖图

### 先回到开机那一刻

我们在第 1 篇讲过开机链路：内核启动之后，第一个进程是 **PID 1**。在 SysV 时代它是 `/sbin/init`，现在它是 `systemd`。PID 1 的职责，就是**把系统里所有该启动的服务一个个拉起来**——「服务管理」这个词，说的就是这件事。

问题在于，怎么拉？这一问，就区分了新旧两代 init 系统。

### SysV init：靠脚本编号排顺序

最早的 SysV init 的做法非常直白：`/etc/init.d/` 目录下放一堆 shell 脚本，每个脚本对应一个服务，文件名前面带数字（`S10network`、`S20postgres`、`S30his-api`）。开机时，init 按 runlevel 找到对应目录，**按数字从小到大顺序执行**这些脚本。

这套方案有三个致命问题，每一个都能直接解释成今天的面试答案：

- **启动慢，无法并行。** 顺序执行意味着 100 个服务就是串行启动 100 次，前面一个卡住，后面全堵着。开机要几分钟，就是这么来的。
- **依赖关系表达不了。** 顺序靠脚本编号硬编码。想表达「his-api 依赖 postgres」，只能手动把编号排得更大。一旦中间插入新服务，编号就得重排一遍，全靠人肉维护。
- **每个脚本重复造轮子。** 因为只是普通 shell 脚本，每个脚本都要自己写「检测服务是否已经运行」「处理 start/stop/restart 分支」「后台运行还是前台运行」这套重复逻辑，没有统一约定，质量参差不齐。

顺带补一段容易被忽略的历史：SysV 和 systemd 之间还隔着一辈 **Upstart**（Ubuntu 8.04 到 14.10 的默认 init）。它已经引入了「事件驱动」的思路（服务可以监听「网卡就绪」这类事件再启动），但配置仍然是脚本式的，描述能力有限。Ubuntu 16.04 换用 systemd 后，主流发行版就全部归于一统了。今天面试和实战里默认面向 systemd 即可，但在一些老机器、老教程里还会看到 `/etc/init.d/` 的痕迹。

### systemd：声明式 unit 文件 + 依赖图并行

systemd 换了一个完全不同的思路：**不再写「怎么启动」的脚本，而是写「这个服务是什么」的声明**。

unit 文件里只声明三件事——这个服务依赖哪些其他服务（`After=`/`Requires=`）、它的启动命令是什么（`ExecStart=`）、以什么身份运行（`User=`）。systemd 拿到所有 unit 文件后，自动构建出一张**依赖图**，然后**并行启动**所有没有依赖关系的服务，有依赖的按拓扑顺序依次拉起。

这就是副标题那句话：**从「顺序执行启动脚本」到「并行化依赖管理」的范式演进**。

如果你写过前端框架，这个转变很熟悉：手写 jQuery 逐个操作 DOM，就是「命令式」；写 React 声明 `UI = f(state)`，让框架去算怎么更新，就是「声明式」。SysV 是「你命令它一步步做」，systemd 是「你声明目标状态，它去收敛」。后端框架从手写流程代码转向声明式配置、Jenkins 从点选式配置转向 `Jenkinsfile` 声明式流水线（第 15 篇会讲），都是同一类设计权衡的迁移。

| 维度 | SysV init | systemd |
|---|---|---|
| 服务定义 | `/etc/init.d/` 下的 shell 脚本 | 声明式 unit 文件 |
| 启动顺序 | 脚本编号硬编码，串行 | 依赖图自动解析，并行 |
| 依赖表达 | 靠编号大小，隐式 | `After=`/`Requires=`/`Wants=` 显式 |
| 日志 | 各服务自己写文件 | journald 统一收集 |
| 资源管理 | 无 | 基于 cgroup 内建 |
| 进程监控 | 无 | 自动重启、状态追踪 |

> 💬 **面试官**：systemd 相比传统 SysV init 的核心改进是什么？
>
> ✅ **标准答案**：核心是把「命令式脚本」换成了「声明式 unit 文件」。SysV 靠脚本编号串行启动、无法并行、依赖关系表达弱、每个脚本重复造轮子；systemd 用 unit 文件声明依赖和启动命令，自动解析依赖图并行启动，还统一了日志、资源管理和进程监控。
>
> 🎁 **加分答案**：能补一句——systemd 已经不止是一个 init 进程，而是一整套服务管理栈：journald 统一日志、cgroup 资源管控、socket 激活、定时器 timer、甚至登录会话管理 logind 都在它里面。所以严格说它替代的不只是 init，而是 SysV 时代一整套零散工具。

🔧 **真实场景**：医院 HIS 部署里，挂号 API 依赖 PostgreSQL 和 Redis。SysV 时代运维要盯着脚本编号，确保数据库脚本排在应用前面；加一个服务就得重排一遍编号。systemd 下只用在 unit 里写 `After=postgresql.service redis.service`，systemd 自己保证顺序，甚至能并行启动互不依赖的部分。

---

## 📦 unit 文件核心结构：一个服务长什么样

这是全篇的重点。先把一个完整 unit 文件从头到尾读一遍，再拆开讲。

假设 HIS 的挂号接口是 Node.js 应用，程序放在 `/opt/his-api`，入口是 `server.js`，用 `his` 这个系统用户运行。对应的 unit 文件 `/etc/systemd/system/his-api.service` 长这样：

```ini
[Unit]
Description=HIS 挂号接口服务
After=network.target postgresql.service redis.service   # 👈 只声明启动顺序
Wants=redis.service                                     # 👈 弱依赖：redis 挂了不拖累我

[Service]
Type=simple
User=his
WorkingDirectory=/opt/his-api
EnvironmentFile=/etc/his-api/env
ExecStart=/usr/bin/node server.js                       # 👈 启动命令
Restart=on-failure                                      # 👈 崩溃自动拉起
RestartSec=3

[Install]
WantedBy=multi-user.target                              # 👈 开机自启挂到哪个 target
```

一个 unit 文件由三个段组成，职责清晰：

### `[Unit]` 段：我是谁、我依赖谁

- `Description=`：给人看的一句话描述，`systemctl status` 里会显示。
- `After=`：声明**启动顺序**——「等 network、postgres、redis 启动完，再启动我」。
- `Requires=` / `Wants=`：声明**依赖关系**，这是最容易出错的一对。

### `[Service]` 段：我的进程怎么跑

- `ExecStart=`：启动命令，unit 文件里唯一必填的核心。
- `Restart=`：崩溃后要不要自动拉起，取值策略在「服务自愈」一章展开。
- `User=`：以哪个系统用户身份运行，涉及安全和权限。

### `[Install]` 段：要不要开机自启

- `WantedBy=multi-user.target`：声明「执行 `systemctl enable` 时，把我挂到这个 target 下面」。没有这一段，服务能手动启动，但 `enable` 会失败——开机自启的开关就在这里。

### After、Requires、Wants 三者辨析：最容易踩的坑

这三个词都跟依赖有关，但管的是**两件完全不同的东西**：

- `After=` 只声明**顺序**，不建立依赖。写了 `After=postgresql.service`，只是说「等 postgres 先启动」，但 postgres 挂了，你照常启动，systemd 完全不管。
- `Requires=` 是**强依赖**。依赖服务启动失败，本服务也会跟着启动失败，甚至依赖服务中途被 stop 时，本服务也会被一并 stop。
- `Wants=` 是**弱依赖**。会尝试拉起依赖服务，但依赖服务失败了，本服务**照常启动**，互不牵连。

看一个具体差别：his-api 写 `Requires=postgresql.service`，某天 postgres 崩溃。systemd 会把 his-api 也一起停掉——因为「你强依赖的东西没了」。如果写的是 `Wants=postgresql.service`，postgres 挂了 his-api 还活着（只是业务上可能报错，因为数据库连不上）。

| 指令 | 管什么 | 依赖失败后 | 典型场景 |
|---|---|---|---|
| `After=` | 启动顺序 | 不影响，只是排序 | 等网络就绪 |
| `Requires=` | 强依赖 | 本服务启动失败/被停 | 数据库必须可用 |
| `Wants=` | 弱依赖 | 本服务照常启动 | 日志服务、可选组件 |

所以**生产上多服务依赖，宁可用 `After=` + `Wants=` 组合表达「顺序 + 弱依赖」，也不要随手 `Requires=`**——除非你真的希望「数据库没了，应用就该跟着停」。这一条是配置多服务依赖时翻车最多的地方。

### 查漏补缺：`After=network.target` 是一个善意的谎言

到这里必须拆穿一个几乎所有教程都含糊带过的细节。我们的 unit 里写了 `After=network.target`，但它的真实语义是：**网卡配置「开始了」我就启动，至于网卡有没有拿到 IP、网络通没通，它不保证。** `network.target` 的完成只代表网络栈初始化流程走完了，服务启动比静态 IP 就绪更早是常态。

如果应用一启动就要对外建 TCP 连接（比如启动时立刻连注册中心、连云上数据库），靠 `After=network.target` 排序是不够的，正确写法是换成：

```ini
[Unit]
After=network-online.target          # 👈 真正等到「网络可用」
Wants=network-online.target          # 👈 必须同时 Wants，两个要成对出现
```

`network-online.target` 才表示「网络真正就绪」。注意一个细节：`systemd-analyze` 是 systemd 自带的启动性能分析工具，`systemd-analyze critical-chain his-api.service` 能直接打出这个服务「在等谁」的完整链条，哪个依赖拖慢了启动一屏可见。以后遇到「服务总比网卡先起来、连接总是失败」的问题，第一反应应该是检查这两个 target 用对了没有。

### 查漏补缺：Type 决定 systemd 怎么判断「启动成功」

`[Service]` 段的 `Type=` 是新手最懵的字段之一，它决定 systemd 怎么判断「这个服务算不算启动完成」：

- `Type=simple`（默认）：认为 `ExecStart` 启动的进程**一直前台运行**，启动命令一执行就认为「已启动」。Node.js、Go 这类「前台常驻进程」都用它。
- `Type=forking`：认为进程会 `fork` 一个子进程后台运行、父进程退出，systemd 等父进程退出才算启动完成。老式守护进程（如 Nginx、PostgreSQL 的老配置）用它。
- `Type=notify`：进程自己通过 `sd_notify()` 通知 systemd「我准备好了」，systemd 收到信号才算启动完成。
- `Type=oneshot`：进程执行完就退出，systemd 等它退出才算完成。适合一次性初始化脚本。

为什么 Node.js 用 `simple`？因为 `node server.js` 就是前台常驻、不会 fork。如果你把 `Type=forking` 配给一个前台程序，systemd 会一直等那个不存在的「fork 后退出」信号，最后超时报错。反过来，给会 fork 的程序配 `simple`，systemd 会把「父进程退出」误判成「服务挂了」。

`notify` 是 `simple` 的升级版，专治一个模糊地带：`simple` 模式下 `ExecStart` 一执行 systemd 就认为「已启动」，但应用自己知道「我还要预热缓存、连数据库，再过 3 秒才能真正接流量」——`notify` 让应用亲自汇报这个时刻。对 Node.js 来说，引入 `sd-notify` 包、在就绪回调里调一次 `sd_notify('READY=1')` 就能用上；更底层的进程管理器 PM2 也是靠这个机制上报进程状态的。

### 查漏补缺：User 为什么不能默认 root

`User=` 默认是 root。用 root 跑应用，意味着应用一旦被攻破，攻击者就拿到了整个服务器的最高权限。最小权限原则（第 3 篇讲过）要求：**应用该用一个专属的低权限用户跑**，它只能访问自己 `/opt/his-api` 和 `/var/log/his-api` 的目录。

配套还有两个常用字段：`WorkingDirectory=` 指定工作目录（很多应用依赖相对路径，不设会报「找不到文件」）；`EnvironmentFile=` 从文件加载环境变量（数据库密码、第三方密钥，不硬编码进 unit 文件）。

### 查漏补缺：优雅停止与 SIGTERM

第 7 篇讲过 `kill -15`（SIGTERM）是「请你优雅退出」，`kill -9` 是「直接强杀」。`systemctl stop his-api` 默认就是先发 SIGTERM，给进程清理连接、保存状态的时间。配套两个字段：

- `KillMode=control-group`（默认）：停止时对 cgroup 里的**所有进程**发信号——因为 `node server.js` 可能拉起子进程，只杀父进程会留下孤儿。
- `TimeoutStopSec=90`：发完 SIGTERM 等 90 秒，还没退就上 SIGKILL 强杀。应用优雅关闭要写的收尾逻辑（如等待请求处理完），时间预算就来自这里。

对 Node.js 应用来说，优雅停止是真正要写进代码的收尾逻辑，一个最小实现是监听 SIGTERM、主动关 server、处理完存量请求再退出：

```javascript
// server.js —— 优雅停止：让 systemctl stop 的 SIGTERM 有意义
const server = http.createServer(handler);

process.on('SIGTERM', () => {          // 👈 systemctl stop 发来的就是这个信号
  server.close(() => process.exit(0)); // 👈 不再接新请求，存量请求处理完再退出
});
```

没有这段代码，`systemctl stop` 也能停掉进程（超时后强杀兜底），但正在处理中的请求会被拦腰截断——对 HIS 的「挂号提交」这类写操作，截断就意味着用户看到失败、后台却可能已落库。优雅停止的价值就在这里。

### 查漏补缺：别直接改包管理器装的 unit 文件

最后补一条工程习惯。`/usr/lib/systemd/system/` 下是包管理器装的 unit（`apt install nginx` 装出来的那份），你手改它之后，下次 `apt upgrade` 升级会直接把你的修改覆盖掉，且不提前打招呼。systemd 提供了两条正规通道：

- **drop-in 覆盖**：`systemctl edit his-api` 会创建 `/etc/systemd/system/his-api.service.d/override.conf`，你只写想改的字段，systemd 加载时合并原文件和你的覆盖片段。`systemctl edit --full his-api` 则是复制整份出来改。
- **目录优先级**：systemd 加载同名 unit 时，`/etc/systemd/system/` 的优先级高于 `/usr/lib/systemd/system/`，管理员配置永远压过包管理器。

自己部署的应用（如 his-api）unit 文件直接放 `/etc/systemd/system/` 下没问题；要改第三方软件包带的服务行为时，用 override 才是可持续的做法。

> 💬 **面试官**：unit 文件里 `Requires` 和 `Wants` 的区别是什么？
>
> ✅ **标准答案**：`Requires` 是强依赖，依赖服务启动失败会导致本服务启动失败，依赖服务被停时本服务也会被停；`Wants` 是弱依赖，会尝试启动依赖服务，但依赖失败不影响本服务继续启动。此外 `After=` 只声明启动顺序、不建立依赖关系，两者是不同维度的东西。
>
> 🎁 **加分答案**：能补一句——生产上常用 `After=` + `Wants=` 组合表达「顺序 + 弱依赖」，而不是动不动 `Requires=`，因为强依赖意味着依赖服务一挂，你的服务会被连带停掉，这未必是你想要的。能说清这层取舍，说明你真的配过多服务依赖。

---

## 🔄 服务生命周期管理：systemctl 与「开机自启」的真相

### start / stop / restart / status：日常四件套

```bash
systemctl start his-api      # 启动
systemctl stop his-api       # 停止（发 SIGTERM，超时强杀）
systemctl restart his-api    # 重启（stop + start）
systemctl status his-api     # 查看状态
```

`status` 的输出是面试和排障的核心，值得逐行读懂：

```text
● his-api.service - HIS 挂号接口服务
     Loaded: loaded (/etc/systemd/system/his-api.service; enabled)
     Active: active (running) since Mon 2026-12-01 09:00:00 CST; 2h ago
   Main PID: 1234 (node)
```

这里藏着两套**完全独立**的状态，是「服务器重启后服务没起来」类问题的钥匙：

- `Active: active (running)` —— 说的是**运行时**状态：进程现在是不是活着。取值有 `active`（运行中）、`inactive`（没在跑）、`failed`（启动失败或崩溃）。
- `Loaded: ... enabled` —— 说的是**开机自启**状态：这次开机要不要自动拉起。取值有 `enabled`（自启）、`disabled`（不自启）、`static`（没有 `[Install]` 段，不能 enable）、`masked`（被彻底禁止）。

**`active` 和 `enabled` 是两码事。** 一个服务可以 `active` 但 `disabled`（现在跑着，但下次重启不会自己起来——这正是「重启后服务消失」的头号原因），也可以 `enabled` 但 `inactive`（配了自启但当前没在跑）。

### enable / disable 到底往磁盘写了什么

这是本章最值得记住的一句话：**`systemctl enable` 的本质，是在 `/etc/systemd/system/` 下创建符号链接。**

`[Install]` 段的 `WantedBy=multi-user.target` 声明了「要挂到 multi-user.target 下」。执行 `enable` 时，systemd 就在 `/etc/systemd/system/multi-user.target.wants/` 目录里，创建一个指向 `his-api.service` 的符号链接：

```bash
systemctl enable his-api
ls -l /etc/systemd/system/multi-user.target.wants/
```

```text
lrwxrwxrwx 1 root root 44 Dec  1 09:00 his-api.service -> /etc/systemd/system/his-api.service
```

`disable` 就是删掉这个链接。这一下就串回了第 1 篇的软链接知识——**开机自启的「开关」，本质就是一个软链接的有无**。开机时 systemd 启动 `multi-user.target`，会把 `multi-user.target.wants/` 下所有链接指向的服务一并拉起。

理解了这个，你就理解了为什么「我明明写了 unit 文件、也手动 start 成功了，重启后却没自启」——十有八九是没 `enable`（链接没建），或者 `[Install]` 段写错（链接建到了错误的 target 下）。

### 查漏补缺：mask、daemon-reload、list-units

- `systemctl mask his-api`：把服务软链接改成指向 `/dev/null`，彻底禁止启动（连手动 `start` 都会被拒绝）。比 `disable` 更强硬，用于封禁那些「不该在这个环境启动」的服务。`unmask` 恢复。
- `systemctl daemon-reload`：**改完 unit 文件后必须执行**。systemd 不会盯着文件实时更新，改了 unit 不 reload，系统里运行的还是旧配置——这是「我改了 ExecStart 为什么不生效」的常见原因。
- `systemctl list-units --type=service`：列出所有已加载的服务单元及状态，一屏看清这台机器上跑了什么。
- target 取代 runlevel：`multi-user.target` 对应老的 runlevel 3（多用户文本模式），`graphical.target` 对应 runlevel 5（图形界面）。第 1 篇讲 boot 链路时提过，这里落到具体：一个服务「开机自启」，就是挂到 `multi-user.target` 下。

### 排障动线：「重启后应用没自动起来」

把上面的知识串成一条排查链：

```bash
systemctl status his-api        # 第一步：看 enabled 了吗
systemctl is-enabled his-api    # 直接回答 enabled/disabled
ls -l /etc/systemd/system/multi-user.target.wants/  # 第二步：链接还在吗
systemctl cat his-api           # 第三步：看 [Install] 段和依赖写得对不对
systemctl list-dependencies his-api   # 第四步：依赖链上有没有断掉的
```

顺序是：**先看自启状态（enabled 没）→ 再看软链接（`[Install]` 生效没）→ 再看依赖（`[Unit]` 段有没有被某个挂掉的依赖阻断）**。三步走下来，绝大多数「没自启」都能定位到具体环节。

> 💬 **面试官**：`systemctl enable` 做了什么？`active` 和 `enabled` 有什么区别？
>
> ✅ **标准答案**：`enable` 会根据 `[Install]` 段的 `WantedBy=`，在对应 target 的 `.wants/` 目录下创建指向 unit 文件的符号链接，开机时 target 会拉起这些链接指向的服务。`active` 是运行时状态（进程是否在跑），`enabled` 是开机自启状态（有没有这个软链接），两者独立，所以会出现「正在运行但没配自启」或「配了自启但当前没跑」的情况。
>
> 🎁 **加分答案**：能补一句——这解释了「改了 unit 手动 start 成功、重启却没自启」的经典现象：问题几乎都在 `enable` 没做或 `[Install]` 段写错，而不是 unit 文件本身。再补一句 `mask` 是指向 `/dev/null`、比 `disable` 更强硬，就更有区分度了。

---

## 💾 cgroup 与资源管控：systemd 不只是启停管理器

### 先认识 cgroup

cgroup（control groups，控制组）是 Linux 内核的一项机制：把一组进程**归到一个组里**，然后对这个组统一做两件事——**记账**（这组进程用了多少 CPU、内存）和**限额**（最多能用多少 CPU、内存）。它是「容器资源隔离」的地基，第 10 篇讲 Docker 时会展开。

systemd 的巧思在于：**它给每个服务自动创建一个 cgroup**。你 `start his-api` 的时候，systemd 顺手把 `node server.js` 连同它日后 fork 的所有子进程，都放进一个叫 `his-api.service` 的 cgroup 里。

这个动作一箭双雕：

- 启停时，`KillMode=control-group` 能一次性给组里**所有**进程发信号（前面讲的优雅停止，靠的就是 cgroup 能精确圈出「这个服务的所有进程」）。
- 资源管控时，能直接对整个服务设限额。

### 给服务设 CPU/内存限额

unit 文件里直接声明，或者运行时动态调整：

```ini
[Service]
CPUQuota=200%      # 最多用 2 个核的算力
MemoryMax=512M     # 内存上限 512M，超了会被 OOM
```

```bash
systemctl set-property his-api MemoryMax=1G   # 运行时动态改，无需重启
```

`CPUQuota=200%` 意思是「最多用满 2 个 CPU 核心」，`MemoryMax=512M` 是「内存吃到 512M 就触发 OOM」。底层实现就是往这个服务对应的 cgroup 里写限额值——**systemd 的资源管理能力，本质是对 cgroup 的一层封装**。

顺带说明字段名：老教程和 cgroup v1 时代常见的是 `MemoryLimit=`，systemd 新版本（v230+，cgroup v2 统一控制器之后）推荐改用 `MemoryMax=`，两者含义相同。你在不同公司的服务器上会同时见到这两种写法，知道是同一件事就行。

这条能力解决的是真实的「邻居抢资源」问题：一台机器上如果除了 his-api 还跑着批处理脚本，不做限制时 Node.js 的 V8 堆可以一路膨胀，把批处理和其他服务挤进 swap 甚至触发 OOM Killer（第 7 篇讲过它专挑内存大户下手）。给每个服务挂上 CPUQuota/MemoryMax，等于给同一台机器上的邻居划好了地盘。

这句话点破了 systemd 的定位：它同时是「进程经理」（管启停）和「资源会计」（管配额）。这也是它和「只会启停脚本」的 SysV init 最本质的差别之一。

下图展示了 cgroup 与 systemd 的关系：内核通过 cgroup 把进程按组记账和限额，systemd 为每个服务创建独立 cgroup，从而把「服务」这个抽象直接映射到内核的资源管控单元上。

![cgroup 与 systemd 的关系：内核用 cgroup 对进程组做记账与限额，systemd 为每个服务自动创建独立 cgroup，把服务管理与资源管控统一起来](https://commons.wikimedia.org/w/thumb.php?f=Linux_kernel_unified_hierarchy_cgroups_and_systemd.svg&w=640)

> 💬 **面试官**：systemd 的资源管理能力和 cgroup 是什么关系？
>
> ✅ **标准答案**：cgroup 是 Linux 内核提供的「进程组记账与限额」机制，systemd 的资源管理能力就是对它的封装——systemd 为每个服务自动创建一个独立 cgroup，把该服务及其子进程归组，`CPUQuota=`/`MemoryMax=` 这些配置最终就是写入对应 cgroup 的限额值。所以 systemd 既能圈出「这个服务的所有进程」用于启停，也能对这个组设资源上限。
>
> 🎁 **加分答案**：能补一句——这正是容器资源隔离和 systemd 资源管控共用的底层地基（第 10 篇 Docker 的 cgroup 也是这套机制），说明你理解的是内核能力，而不只是 systemd 这个工具。

---

## 📜 journald 与 journalctl：统一日志入口

### 传统日志的痛点

SysV 时代，每个服务各自决定「日志写到哪」：Nginx 写 `/var/log/nginx/`，应用写 `/var/log/his-api/`，MySQL 写 `/var/log/mysql/`。要查一次「刚才系统里发生了什么」，你得知道每个服务的日志路径，挨个翻纯文本文件——分散、无统一格式、时间对不上。

systemd 自带一个组件 **journald**，把这件事统一了：它收集**内核日志、systemd 自身日志、以及所有服务的标准输出和标准错误**，统一存成**二进制结构化格式**。

关键是「结构化」三个字：每条日志不再是纯文本一行，而是带着**字段**的记录——属于哪个服务（`_SYSTEMD_UNIT`）、什么时间（`__REALTIME_TIMESTAMP`）、什么优先级（`PRIORITY`）、哪个进程（`_PID`）。有了字段，查询就变成了「按字段过滤」，而不是 `grep` 猜关键词。

这也意味着：**只要你的应用往 stdout/stderr 打印，journald 就能自动收集**，不需要应用去关心日志文件路径。Node.js 的 `console.log` 输出，天然就进了 journald。

下图是 systemd 的组件架构：journald 作为独立组件统一接收内核、systemd 和各服务进程的日志，`journalctl` 只是它的查询入口。

![systemd 组件架构：journald 统一收集内核、systemd 与各服务进程的日志，journalctl 是它的查询入口](https://commons.wikimedia.org/w/thumb.php?f=Systemd_components.svg&w=640)

### journalctl 的核心用法

```bash
journalctl -u his-api              # 只看 his-api 服务的日志
journalctl -u his-api -f           # 实时跟踪，类似 tail -f
journalctl --since "1 hour ago"    # 最近一小时
journalctl -u his-api --since "09:00" --until "10:00"  # 精确时间段
journalctl -p err                  # 只看 error 及以上优先级
journalctl -b                      # 只看本次启动以来的日志
journalctl -u his-api -n 50        # 最近 50 行
journalctl -o json-pretty          # 结构化输出，看字段
```

`-u` 按服务过滤、`-f` 实时跟踪、`--since`/`--until` 按时间、`-p` 按优先级（`emerg`/`alert`/`crit`/`err`/`warning`/`notice`/`info`/`debug`）、`-b` 按启动次数、`-o` 选输出格式。查「崩溃前后发生了什么」，一句 `journalctl -u his-api -n 50` 就够了，不用再满世界找日志文件。

### 查漏补缺：默认只存内存，重启就没了

这是 journald 最容易踩的坑：**默认情况下，journal 只存在内存（或 `/run/log/journal`）里，服务器一重启，日志全清空。**

要持久化，需要改 `/etc/systemd/journald.conf`：

```ini
[Journal]
Storage=persistent        # 持久化到 /var/log/journal，重启不丢
```

改完 `systemctl restart systemd-journald` 生效。生产环境排查「上次崩溃前发生了什么」，靠的就是持久化后的 journal。这也是为什么「要查重启前的日志却查不到」时，先怀疑 `Storage` 是不是没配成 `persistent`。

### 查漏补缺：磁盘满时 journald 会主动自我设限

持久化之后，journal 二进制文件会持续增长（默认上限是磁盘空间的 10%），但磁盘告警时它不会把盘写满把你锁在系统外面——它自动轮转删除最旧的日志文件，同时把速率从每次写一条日志上限缩到每 30 秒一条。当你想查上周的日志发现「怎么只剩这么点」时，先想到的应该是这套自我保护机制，而不是怀疑丢了日志。也可以主动控制保留量：`SystemMaxUse=500M` 把 journal 占用封顶在 500M。

### 查漏补缺：journal 和 rsyslog 是并存，不是取代

一个高频疑问：都有了 journal，为什么 `/var/log/messages`、`/var/log/syslog` 还在？因为 journald 的定位是**收集和索引层**，不是长期存储层。多数发行版默认同时跑着 rsyslogd，它在启动时从 journald 把日志**再读出来**写成传统文本文件，供那些还不认二进制 journal 的老工具使用。所以两条日志体系是上下游关系：应用 stdout → journald → journalctl（二进制，结构化查询），同时 journald → rsyslog → `/var/log/messages`（文本，给老工具和异地采集用）。生产上集中采集日志（ELK、Loki 一类）走哪条路都行，但要清楚自己接的是哪一层。

> 💬 **面试官**：journald 相比传统的 syslog / 文本日志，核心改进是什么？
>
> ✅ **标准答案**：核心是把「各服务各自写文本日志文件」统一成「journald 集中收集，二进制结构化存储」。每条日志带服务名、时间、优先级、进程号等字段，查询变成按字段精确过滤，而不是去不同路径下挨个翻纯文本再 grep。应用只要往 stdout/stderr 输出，就能被自动收集。
>
> 🎁 **加分答案**：能补一句——默认 journal 只存内存、重启即丢，生产要配 `Storage=persistent` 持久化到 `/var/log/journal`。这个「默认易失」的坑，能体现你真的在线上用过 journalctl 而不是只背过命令。

---

## 🔁 Restart=on-failure 与服务自愈：能治什么、治不了什么

### Restart 的全部取值

`Restart=` 决定进程异常退出后 systemd 是否拉起、怎么拉起，取值有五种：

- `Restart=no`（默认）：不自动重启。
- `Restart=always`：无论怎么退出都重启，包括正常 `systemctl stop` 之后的退出。
- `Restart=on-success`：只有退出码为 0（正常退出）才重启。
- `Restart=on-failure`：**非正常退出**才重启——退出码非 0、被信号杀死、超时、watchdog 触发。
- `Restart=on-abnormal`：比 `on-failure` 更窄，只有被信号杀死、超时、watchdog 触发才重启，退出码非 0 不重启。

生产上最常用的是 `on-failure`：进程因为 bug 崩溃（退出码非 0、段错误被 SIGSEGV 打死）时自动拉起，但你主动 `systemctl stop` 正常退出时**不会**被拉起来——这是它和 `always` 的关键差别，也是推荐它的原因：管理员要停服务时，它不会「阴魂不散」地自动复活。

### 它治不了的三种情况

`Restart=on-failure` 能解决「进程崩了，把它拉起来」，但有三类问题它**无能为力**：

- **进程卡死无响应。** 进程还活着（`active (running)`），但业务逻辑已经死锁，比如死循环、等待一个永远不会来的锁。systemd 只盯着「进程是否退出」，看不到「进程是否健康」，所以不会重启。这类问题需要应用层健康检查——比如第 18 篇 Kubernetes 的 liveness probe 会主动探测「应用是否还能响应」，探到无响应才杀进程重启。
- **依赖服务挂了。** 如果问题根源在数据库，拉起重启应用 100 次也没用，应用还是连不上库。
- **配置错误导致的启动即失败。** 进程启动时因为配置错了、端口被占而立刻退出，`Restart=on-failure` 确实会重启，但会陷入「启动→失败→重启」的死循环。

### 查漏补缺：防重启风暴

上面第三种情况引出一个必须配套的配置——**重启风暴**。一个坏进程如果无限快速崩溃又重启，会刷爆日志、耗尽 CPU。systemd 用两个参数兜底：

```ini
[Service]
Restart=on-failure
RestartSec=3                 # 两次重启之间等 3 秒
StartLimitBurst=5            # 10 秒内最多重启 5 次
StartLimitIntervalSec=10
```

超过限制后，systemd 放弃重启，把服务标记为 `failed`，等你人工介入。没有这套防护，「自动重启」就会从「自愈手段」变成「资源黑洞」。

> 💬 **面试官**：`Restart=on-failure` 能解决进程崩溃后的自动恢复，但解决不了什么问题？
>
> ✅ **标准答案**：它只能应对「进程异常退出」这一种故障，解决不了「进程活着但业务卡死无响应」的场景——systemd 只看进程是否退出，看不到进程是否健康，这种情况需要应用层健康检查配合（如 Kubernetes 的 liveness probe）。此外也解决不了「依赖服务故障」和「配置错误导致启动即失败」这两类问题。
>
> 🎁 **加分答案**：能补一层——重启不是无脑的，需要 `RestartSec` 和 `StartLimitBurst` 配合防止重启风暴，否则坏进程会无限崩溃重启刷爆资源。能把这句补上，说明你不仅知道「要自动重启」，还知道「自动重启也要有刹车」。

---

## 🧪 实践演示：注册一个会崩溃的 Node.js 服务并观察自愈

下面这套流程可以在任何有 systemd 的 Linux 机器上复现，把前面讲的全部落到手上。

**第一步，写一个会崩溃的服务。** 一个最简单的 HTTP 服务，访问 `/crash` 路由时抛未捕获异常，让进程退出：

```javascript
// /opt/his-api/server.js
const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/crash') {
    throw new Error('模拟进程崩溃');   // 👈 未捕获异常，进程直接退出
  }
  res.end('his-api ok');
});

server.listen(3000, () => console.log('his-api listening on 3000'));
```

**第二步，写 unit 文件。** 注意 `Restart=on-failure` 是关键：

```ini
# /etc/systemd/system/his-api.service
[Unit]
Description=HIS 挂号接口服务
After=network.target

[Service]
Type=simple
User=his
WorkingDirectory=/opt/his-api
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
```

**第三步，加载并启动：**

```bash
systemctl daemon-reload     # 改完 unit 必须 reload
systemctl enable --now his-api   # enable 并立即 start
systemctl status his-api
```

**第四步，触发崩溃并观察自愈。** 访问 `/crash` 让进程崩溃，然后立刻看状态：

```bash
curl http://localhost:3000/crash
systemctl status his-api
```

```text
● his-api.service - HIS 挂号接口服务
     Active: active (running) since ... 2s ago
   Main PID: 5678 (node)     # 👈 PID 变了，说明是重启后的新进程
```

PID 从 1234 变成了 5678——进程确实崩溃后又被 systemd 自动拉起来了，而且只用了 `RestartSec=2` 两秒。

**第五步，看崩溃前后的完整日志：**

```bash
journalctl -u his-api -n 30
```

```text
Dec 01 09:05:00 server node[1234]: his-api listening on 3000
Dec 01 09:05:30 server node[1234]: Error: 模拟进程崩溃        # 👈 崩溃现场
Dec 01 09:05:30 server systemd[1]: his-api.service: Main process exited, code=exited, status=1/FAILURE
Dec 01 09:05:32 server systemd[1]: his-api.service: Scheduled restart job, restart counter is at 1
Dec 01 09:05:32 server node[5678]: his-api listening on 3000   # 👈 新进程已拉起
```

日志清楚记录了一条链：**进程崩溃 → systemd 判定 FAILURE → 触发 on-failure 重启 → 新进程上线**。这就是「服务自愈」在你眼前发生的完整过程。你还可以反复 `curl /crash` 几次，观察 `restart counter` 一路累加，直到撞上 `StartLimitBurst` 上限后服务被标记为 `failed`——直观体会「重启风暴刹车」的作用。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| SysV vs systemd | 命令式脚本换成声明式 unit，依赖图并行启动 | 高 |
| After / Requires / Wants | After 管顺序，Requires 强依赖，Wants 弱依赖 | 高 |
| network.target 陷阱 | 它只表示网卡初始化流程走完，等网络就绪用 network-online.target | 中 |
| Type=simple/forking/notify/oneshot | 决定 systemd 怎么判断「启动完成」，前台程序用 simple | 中 |
| enable 的真相 | 在 target 的 `.wants/` 下建符号链接，开机自启就是链接有无 | 高 |
| active vs enabled | 运行时状态 vs 开机自启状态，两者独立 | 高 |
| mask / daemon-reload | mask 指向 /dev/null 彻底禁启；改 unit 必须 reload | 中 |
| systemctl edit | 改包管理器的 unit 用 drop-in 覆盖，防升级被冲掉 | 中 |
| cgroup 资源管控 | systemd 为每服务建 cgroup，CPUQuota/MemoryMax 就是写 cgroup | 中 |
| journald 结构化日志 | 统一收集、按字段查询，默认仅内存需配 persistent | 高 |
| journald 与 rsyslog | 收集索引层 vs 传统文本层，并存而非取代 | 中 |
| Restart=on-failure | 只治「进程崩溃」，不治「卡死无响应」 | 高 |
| 重启风暴刹车 | RestartSec + StartLimitBurst 防坏进程无限重启 | 中 |

---

## 留个问题

你的 his-api 服务里写了 `Requires=postgresql.service`。某天半夜 PostgreSQL 因为磁盘写满被 OOM 杀了。请问：systemd 会自己把 postgres 拉起来吗？如果 postgres 起不来，你的 his-api 会怎么样？再想想：如果把 `Requires=` 换成 `Wants=`，同样的场景下行为会有什么不同？把 `Requires`/`Wants` 的强弱依赖、`Restart` 的边界、还有 cgroup 资源限额这三件事串起来想，这一篇的核心你就真正打通了。

---

## 参考资料

- systemd.service — 服务单元配置字段规范，https://www.freedesktop.org/software/systemd/man/systemd.service.html
- systemd.unit — 通用单元文件与依赖字段（After/Requires/Wants）规范，https://www.freedesktop.org/software/systemd/man/systemd.unit.html
- journalctl — 日志查询命令与选项，https://www.freedesktop.org/software/systemd/man/journalctl.html
- systemd 项目文档 System and Service Manager — 整体架构设计说明，https://www.freedesktop.org/wiki/Software/systemd/
- systemd 组件架构图，https://commons.wikimedia.org/wiki/File:Systemd_components.svg
- cgroup 与 systemd 关系图，https://commons.wikimedia.org/wiki/File:Linux_kernel_unified_hierarchy_cgroups_and_systemd.svg

---

> 🔖 这是「前端运维深度拆解」系列的第 8 篇。上一篇：《Linux 系统资源与进程管理全解：CPU 负载、内存指标与进程生命周期》；下一篇预告：《网络配置与排查：网络命名空间基础、ip-ss-curl 与端口排查实战》。
