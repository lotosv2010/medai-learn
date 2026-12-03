# Dockerfile 与生产实践：多阶段构建、Layer 缓存与 Compose 编排（面试收藏级）

> **副标题**：怎么写出体积小、构建快、可复现的生产级镜像

> 面试官看着你的简历问：「你们前端项目的 Docker 镜像多大？」你回「大概 1 个多 G」。他接着问：「那每次改一行代码重新构建要多久？」你顿了一下：「三分钟，因为要重新 npm install。」他没有再问，只是笑了笑。其实这两个数字暴露的是同一件事：**你写了一份能跑的 Dockerfile，但不是一份生产级的 Dockerfile。**

---

## 这篇文章解决什么问题

很多做了五到十年开发的人，`docker run`、`docker compose up` 都用得很熟，却写不出一份像样的 Dockerfile。具体表现是：

- 镜像动辄 1GB 以上，推送一次要等半天，回滚一次也要等半天
- 每次改一行业务代码，构建都要重新装一遍全部依赖
- 数据库数据跟着容器一起删了，因为不知道数据卷该怎么挂

这些问题看起来散，其实是一条主线：

> **一条能跑的 Dockerfile（基础）→ 让它构建快（Layer 缓存）→ 让它体积小（多阶段构建 + 瘦身）→ 让数据不被删（数据卷）→ 让服务互相连得上（网络 + Compose）**

全篇按这条线展开。每一章都回答一个「为什么」，命令只是把答案落到手上的工具。读完之后，你会得到两样东西：一套「怎么写生产级镜像」的判断思路，以及四个高频面试问的标准答案和加分答案。

这篇文章是「前端运维深度拆解」系列的第 11 篇，承接上一篇讲的 Docker 核心原理（Namespace 隔离、Cgroups 资源限制、UnionFS 镜像分层）。上一篇回答了「容器为什么能隔离、镜像为什么分层」，这一篇回答「分层机制怎么被我们利用，来写出生产级镜像」。

---

## 🐳 一条能跑的 Dockerfile：六个指令与镜像分发

先写一份最简单的。假设你手上有一个 express 应用（医院 HIS 系统的一个挂号接口，先不管它多复杂），目录里是 `package.json` 和 `server.js` 这类文件。要把它打包成镜像，你写这样一份 Dockerfile：

```dockerfile
FROM node
COPY ./app /app
WORKDIR /app
RUN npm install
EXPOSE 3000
CMD npm start
```

六条指令，逐条拆开看：

| 指令 | 含义 | 什么时候执行 |
|---|---|---|
| `FROM` | 继承的基础镜像，这里是 `node` | 构建期（决定起点） |
| `COPY` | 把宿主机 `./app` 目录拷到镜像里的 `/app` | 构建期 |
| `WORKDIR` | 指定工作目录，等价于先 `cd /app` | 构建期（也影响运行期） |
| `RUN` | 在构建时执行命令，这里装依赖 | 构建期 |
| `EXPOSE` | 声明容器要暴露的端口 | 构建期（只是声明） |
| `CMD` | 容器启动后执行的命令 | 运行期 |

这里有一个最容易被搞混的分界，必须先说清：**`RUN` 和 `CMD` 执行时机不同**。`RUN npm install` 是在 `docker build` 时执行的，装好的依赖直接打进镜像里，成为镜像的一部分；`CMD npm start` 是在 `docker run` 时执行的，是容器起来之后才跑的命令。所以：

- 一个 Dockerfile 可以有多个 `RUN`，每一条都在构建时跑一次
- `CMD` 只能有一个，它定义的是「这个容器默认跑什么」

笔记里的原话很到位：`RUN` 命令的执行结果都会打包进 image 文件，`CMD` 命令则是容器启动后执行。

### 用 docker build 把镜像造出来

```bash
docker build -t express-demo .
```

两个点：

- `-t express-demo` 给镜像起名字，后面还能加冒号指定标签，比如 `express-demo:v1`，不写默认是 `latest`。
- 末尾的 `.` 是**构建上下文（build context）**，不是「Dockerfile 所在目录」这么简单。它表示「把哪个目录发给 Docker daemon 作为构建现场」，`COPY ./app /app` 里的 `./app` 就是相对这个上下文找的。

这一点在讲 `.dockerignore` 时会变得很关键，先记住：**`.` 决定了哪些文件有资格被打进镜像**。

### 把镜像跑起来

```bash
docker run -d -p 3030:3000 -it express-demo
```

`-p 3030:3000` 把容器的 3000 端口映射到宿主机的 3030 端口，这样外面访问 `localhost:3030` 就能到容器里的服务。注意这里映射的是运行期端口，`EXPOSE 3000` 那条指令本身**不会**真的把端口暴露出去——它只是一条写进镜像元数据的文档性声明，真正的端口映射靠的是 `docker run -p`。

### 两个高频易混点，先在这里讲清

**`CMD` 和 `ENTRYPOINT` 有什么区别？** `CMD` 是「默认命令」，可以被 `docker run` 后面的参数整个覆盖；`ENTRYPOINT` 是「固定入口」，`docker run` 后面跟的参数会作为它的追加参数，而不是覆盖它。所以笔记里有一条很关键的提醒：**一旦指定了 `CMD`，`docker run` 就不能再附加命令（比如 `/bin/sh`），否则会覆盖 `CMD`**。生产上常用 `ENTRYPOINT` 固定主程序、`CMD` 提供默认参数，这样既保证入口不被意外替换，又留了传参空间。

**`COPY` 和 `ADD` 有什么区别？** `ADD` 比 `COPY` 多了两个能力：源文件是 tar 包时自动解压，源文件可以是远程 URL。这两个能力恰恰是坑的来源——远程 URL 下载的内容没有校验、不保证可复现，自动解压又会引入意外行为。所以 Docker 官方明确建议：**除非确实要解压本地 tar 包，一律用 `COPY`**。笔记里那份 PHP 镜像的 `ADD php-5.6.31.tar.gz` 就是「ADD 解压 tar 包」这个正当用途。

> **面试官**：`RUN` 和 `CMD` 的区别是什么？
>
> **标准答案**：`RUN` 在镜像构建阶段执行，执行结果会固化进镜像层；`CMD` 在容器启动阶段执行，定义容器默认跑什么。一个 Dockerfile 可以有多个 `RUN`，但只能有一个 `CMD`。
>
> **加分答案**：能补一句「`CMD` 会被 `docker run` 后面的参数覆盖，`ENTRYPOINT` 不会被覆盖而是把参数追加进去」，再说明 `EXPOSE` 只是文档性声明、真正的端口映射靠 `docker run -p`。这三点合起来，说明你不是背指令清单，而是理解每条指令在「构建期 / 运行期」这条分界线上各站哪边。

### .dockerignore：构建之前先拦一道

笔记里给了个最朴素的 `.dockerignore`：

```text
.git
node_modules
```

它的作用是：**这些路径不打包进镜像上下文**。为什么重要？因为 `docker build` 的第一步，是把整个构建上下文（那个 `.` 目录）发给 daemon，然后才逐条执行指令。如果 `node_modules` 有几百 MB，它会被先整个传过去，哪怕 Dockerfile 里根本没 COPY 它——白白拖慢构建、还可能让 `COPY . .` 把本机的 `node_modules` 覆盖进镜像，污染环境。

**真实场景**：HIS 前端的 `node_modules` 动辄几百 MB，`git` 历史也可能很大。加一行 `.git`、一行 `node_modules`，构建上下文从几百 MB 缩到几 MB，`docker build` 的第一步快了一个数量级。这行配置和后面第五章「镜像瘦身」是同一件事的两个侧面：一个在构建前拦，一个在构建后省。

### 镜像分发：tag、push、pull

镜像构建出来，要分享给别人或推上生产，走的是「打标签 → 登录 → 推送」这条链路：

```bash
docker login
docker login --username=yourname --password=xxx    # 也可不带密码，交互式输入更安全
docker image tag [imageName] [username]/[repository]:[tag]
docker image build -t [username]/[repository]:[tag]

docker tag express-demo yourname/express-demo:v1
docker push yourname/express-demo:v1

docker search yourname/express-demo                # 推完在 Hub 上搜得到，验证发布成功
```

`docker tag` 的本质是给同一个镜像 ID 再起一个名字，不是复制一份。推送前镜像名必须带仓库前缀（`用户名/仓库名:标签`），这样 `docker push` 才知道推到 Docker Hub 上哪个仓库；推送前要先 `docker login` 登录，带 `--username`/`--password` 是非交互式写法、适合 CI 流水线，但密码会留在 shell 历史里，人肉操作时交互式输入更安全。推完用 `docker search` 确认镜像已能在 Hub 上搜到。别人要用，就 `docker pull` 拉下来。

**真实场景**：HIS 前端每次发版，构建产出的镜像打上 `his-frontend:20261202-1030` 这种带时间戳的标签再 push，回滚时只需要 `docker pull` 旧标签的镜像重新拉起，不用重新构建。这就是「可复现」在镜像分发这一环的具体含义。

### 另一条造镜像的野路子：docker commit（知道但别用）

除了 Dockerfile，还有一种「从容器生成镜像」的方式——`docker commit`：把一个跑过的容器，连同它可写层里的所有改动，一起固化成一个新镜像。笔记第 14 章给了完整命令：

```bash
docker commit [OPTIONS] CONTAINER [REPOSITORY[:TAG]]
# -a：作者（如 -a 'yourname'）
# -m：提交说明（如 -m 'custom nginx'）
# -c：附加一条 Dockerfile 指令，如 -c 'CMD ["nginx","-g","daemon off;"]'
# -p：commit 前先暂停容器

docker ps -a                          # 先找到那个容器 ID
docker container commit -m 'custom nginx' -a 'yourname' 08438a59cce3 yourname/mynginx:v1
docker container run -d -p 8090:8090 yourname/mynginx:v1   # 用新镜像再跑一个
```

为什么说它是反模式？上一篇在「镜像与容器」章节点过一句，这里把三条代价说透：

- **没有构建记录，不可复现。** Dockerfile 是一份可版本控制、可 review、可 diff 的文本，三个月后回来还能看懂镜像怎么来的；commit 出来的镜像没有任何「来源」，`docker history` 里只有孤零零一条 commit，没人知道里面装了什么。
- **层不可控。** commit 会把容器可写层整包压进镜像，装了什么、删了什么、留了什么垃圾全部不可见，`docker history` 看到的是一大坨无法拆解的层。
- **进不了 CI。** Dockerfile 可以进流水线自动构建、自动测试、自动打标；commit 依赖「有人手动进容器敲命令」，天然排斥自动化。

所以正确姿势是：**容器里怎么改的，回填到 Dockerfile，重建镜像**。commit 只适合两种临时场景——紧急排查时快速打个快照留证据，或快速验证「改完能不能跑」；验证通过后，最终仍要落回 Dockerfile。

---

---

## 🧱 Layer 缓存：为什么改一行代码要重装依赖

这是本篇第一个重点，也是面试最常问的「Dockerfile 指令顺序」问题的根源。

### 每条指令都是一层，每层都有缓存

上一篇讲 UnionFS 时说过：镜像不是单一文件，而是多个只读层叠加而成。Dockerfile 里**每一条指令，构建时都会生成一个新的层**，一层摞在一层上面，最终形成一个完整的镜像。

Docker 官方文档这张图把这件事画得很直接：

![Docker 构建缓存：每条指令形成一层，逐层堆叠成一个完整镜像](https://docs.docker.com/build/images/cache-stack.png)

构建时，Docker 并不是每次都老老实实从头执行。它会为每一层算一个「缓存键」，下次构建时先拿这个键去本地缓存里找：**找到了，直接复用这一层，不再执行这条指令**；找不到，才执行。

那这个缓存键由什么决定？由三样东西：这条指令的内容、它的父层、以及（对 `COPY`/`ADD` 这类指令来说）所拷贝文件的**内容哈希**。注意最后一点——`COPY` 的缓存判定看的是文件内容，不是文件名，也不是修改时间。文件内容一模一样，就命中缓存。

### 失效是连锁的

关键在第二张图：

![缓存失效：某一层内容变化后，它之后的所有层都必须重新构建](https://docs.docker.com/build/images/cache-stack-invalidated.png)

一旦中间某一层失效了（比如 `COPY` 的文件内容变了），那么**从这一层开始，后面的所有层全部失效**，都得重新执行一遍。缓存的复用是「从头开始连续命中」，中间断一处，后面的就全白搭。

### 一个反模式，拖垮每次构建

理解了上面这条规则，再回头看开头那个「每次构建三分钟」的问题，根源就清楚了。很多人写 Node 项目的 Dockerfile 是这样的：

```dockerfile
FROM node
COPY . /app
WORKDIR /app
RUN npm install
CMD npm start
```

看起来没问题，但把 `COPY . /app` 放在了 `RUN npm install` 前面。后果是：**你只要改一行业务代码，`COPY . /app` 这一层的内容哈希就变了，这一层失效，后面 `RUN npm install` 跟着失效，于是每次都重新跑一遍完整的依赖安装。**

`npm install` 往往是整个构建里最耗时的一步（几分钟起步），而它本可以整层缓存住。你把最频繁变化的操作（拷源码）排在了最昂贵操作（装依赖）的前面，等于亲手废掉了缓存。

### 正确顺序：先装依赖，再拷源码

把顺序调过来，让「不常变的」排前面、「常变的」排后面：

```dockerfile
FROM node
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY . .
CMD npm start
```

为什么这样就有用？因为 `package.json` 和 `package-lock.json` 只有在依赖真正变化时才变，业务代码怎么改都不影响它们。于是：

- 改业务代码 → `COPY package.json` 命中缓存、`RUN npm install` 命中缓存，只有最后的 `COPY . .` 重新执行
- 只有改了依赖版本，`package.json` 内容变了，才触发一次完整的 `npm install`

**真实场景**：HIS 前端团队把 Dockerfile 重排后，日常改一行业务代码的构建从三分多钟降到十几秒，因为那三分钟的 `npm install` 全部命中缓存跳过了。这就是指令顺序优化带来的直接收益。

### 用 docker history 看层，用 --no-cache 强制重来

笔记里那条 `docker history [imageName]` 在这里派上用场——它能列出镜像里每一层的大小和来源，每一层正好对应 Dockerfile 的一条指令：

```bash
docker history express-demo
```

你会看到 `RUN npm install` 那一层占了绝大部分体积。这既是排查「镜像为什么这么大」的入口，也是下一篇「多阶段构建」要解决的对象。

有时候你会怀疑「缓存是不是出问题了、用了旧的东西」，想强制全量重建，加 `--no-cache`：

```bash
docker build --no-cache -t express-demo .
```

> **面试官**：Docker 的 Layer 缓存机制是怎么工作的？Dockerfile 指令顺序应该怎么安排来最大化利用缓存？
>
> **标准答案**：每条指令生成一个层，每层有缓存键，由指令内容、父层、以及 COPY 文件的**内容哈希**共同决定。构建时逐层匹配缓存，命中就复用，不命中就执行；一旦某一层失效，它后面的所有层都要重新执行。所以要把「不常变化」的指令（如装系统依赖、装项目依赖）放前面，把「频繁变化」的指令（如 COPY 源码）放后面。
>
> **加分答案**：能举出反模式——把 `COPY . .` 放在 `RUN npm install` 前面，会导致每次改源码都让依赖安装层失效、重新全量安装。再补一句「Node 项目应该先单独 `COPY package.json package-lock.json` 装依赖，再 `COPY . .`」，并说明 `docker history` 能验证每层体积、`--no-cache` 能强制全量重建。这才说明你真正调过构建，而不是背过概念。

---

## 🎭 多阶段构建：把构建现场和运行现场分开

### 单阶段的问题：镜像里装了一堆运行时用不到的东西

上一篇讲过，镜像 = 多层文件系统 + 元数据。单阶段构建（一个 `FROM` 到底）意味着：**构建期用到的所有东西，都会原封不动留在最终镜像里**——编译工具链、开发依赖、源代码、中间产物。它们运行时根本用不上，却结结实实地撑大了镜像，还扩大了攻击面。

多阶段构建（Multi-stage Build）就是来拆开这件事的。一个 Dockerfile 里写多个 `FROM`，每一段是一个独立阶段；前面的阶段负责「构建」，最后的阶段只把**构建产物**拷过去，作为最终镜像。中间那些构建工具、开发依赖、源码，都不进入最终镜像。

### Next.js 的多阶段实战

以一个 HIS 前端（Next.js 应用）为例。它的构建链路是：装依赖 → `next build` 产出 `.next/` → 运行时只要 `.next/standalone` 和静态资源。

先让 Next.js 支持独立部署产物，在 `next.config.js` 里开一行：

```javascript
module.exports = {
  output: 'standalone',
}
```

这样 `next build` 会在 `.next/standalone/` 下生成一个自包含的 Node 服务器目录，运行时不再需要 `node_modules`。

然后写多阶段 Dockerfile：

```dockerfile
# 第一阶段：构建（builder）
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 第二阶段：运行（runner），只保留产物
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
```

几个关键点：

- **两个 `FROM`，两个阶段**。`AS builder` 给它起了名字，后面 `COPY --from=builder` 就是「从这个阶段拷东西」。
- **构建产物只有三样**：`public`、`.next/standalone`、`.next/static`。第二阶段的镜像里没有源码、没有 `node_modules`、没有构建工具链。
- 还顺手做了两件生产上的事：**用非 root 用户运行**（`USER nextjs`），**监听 `0.0.0.0`**（`HOSTNAME=0.0.0.0`，否则容器外访问不到，这正是上一篇网络章节埋过的坑）。

### 体积对比：SIZE 列不会说谎

用 `docker images` 看 `SIZE` 列，单阶段和多阶段的差距非常直观：

```text
REPOSITORY      TAG       SIZE
his-frontend    single    912MB
his-frontend    multi     178MB
```

同样一个应用，单阶段镜像里装着完整 `node_modules`、源码、构建缓存，900MB 起步；多阶段镜像只保留运行时必需的三样产物，降到 180MB 左右。**体积缩小的本质，是「构建现场」和「运行现场」被彻底分开了**——构建需要的，运行时不带；运行时需要的，构建期先做好。

这同时意味着更小的攻击面（镜像里没有编译器、没有开发依赖，可被利用的东西更少），以及更快的分发和回滚（推拉 180MB 和推拉 900MB 是两回事）。

> **面试官**：多阶段构建解决了什么问题？为什么能显著减小最终镜像体积？
>
> **标准答案**：它把「构建环境」和「运行环境」拆成两个阶段。前面的阶段（如 `FROM node AS builder`）装完整构建依赖、执行编译打包；最后一个阶段用 `COPY --from=builder` 只把构建产物拷进一个精简的基础镜像。最终镜像不含编译工具链、开发依赖和源码，所以体积大幅缩小，攻击面也随之减小。
>
> **加分答案**：能结合一个具体栈（如 Next.js `output: 'standalone'` 只拷 `.next/standalone`），再补一句「最终镜像里没有 `node_modules`，运行时用的是 standalone 产物自带的依赖」。如果能再提到「更小的镜像也意味着更快的分发、更快的回滚」，说明你把体积优化落到了工程收益上。

**真实场景**：HIS 前端镜像从单阶段切到多阶段后，镜像仓库的存储压力降了、CI 里 push 和 pull 的耗时减半，回滚速度也上来了。对「出问题要能快速回退」的医疗系统来说，这层收益是实打实的。

---

## 📦 镜像瘦身三板斧：alpine、合并 RUN、.dockerignore

多阶段构建解决了「构建现场」的冗余，但运行镜像本身还能再瘦。三板斧，逐个看。

### 第一板斧：选更小的基础镜像

`node`（基于 Debian 的完整镜像）几百 MB，`node:alpine` 只有几十 MB，`node:alpine` 才是生产常见选择。alpine 是一个极度精简的 Linux 发行版，用 `musl libc` 取代了主流发行版的 `glibc`，包管理器是 `apk`（第一篇讲发行版谱系时提到过）。

但精简是有代价的，这里要回收第一篇埋下的伏笔：**`musl libc` 和 `glibc` 不完全兼容**。很多 Node 原生模块（比如 `sharp`、`bcrypt` 这类需要 `node-gyp` 编译 C/C++ 代码的包），预编译产物是针对 `glibc` 的，放到 alpine 上要么重新编译、要么直接跑不起来，报「找不到动态链接库」或行为异常。

所以选型时的判断是：**如果项目里的原生依赖有成熟的 musl 预编译版本或能顺利重新编译，用 alpine；如果原生依赖只能在 glibc 下跑，退而用 `node:20-slim`（Debian 的精简版）**，在「体积小」和「兼容性」之间取平衡。

### 第二板斧：合并 RUN，减层数、清缓存

一条 `RUN` 就是一层，层是只读的、删不掉。如果你这么写：

```dockerfile
RUN apt-get update
RUN apt-get install -y curl
RUN rm -rf /var/lib/apt/lists/*
```

问题在于：`apt-get update` 拉下来的包索引，在第二层安装之后，第三层才删。但第一、二层已经固化成只读层了——**你在后面删掉的东西，前面的层里仍然留着，占的体积一分不少**。删除动作只是在新层里做了个「标记为删除」，总镜像体积反而更大。

正确做法是把它们合并成一条，在同一层里装完、清理完：

```dockerfile
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
```

这条指令执行完，包索引缓存在这个层内就被清掉了，不会残留。**合并 RUN 不是为了「层数少好看」，而是为了让「用完即删」的清理动作和被清理的对象待在同一个层里**，这样删除才真正生效。

### 第三板斧：.dockerignore 拦在源头

这一板斧第二章已经埋下：`.dockerignore` 排除 `node_modules`、`.git`，缩小构建上下文。它的价值在瘦身语境下更完整——**不让 `node_modules`、`.git`、构建产物、本地环境文件进入构建上下文**，既加快 `docker build` 第一步（发送上下文），也避免 `COPY . .` 把本机环境的东西污染进镜像。

```text
.git
node_modules
.next
dist
.env
*.log
```

`node_modules` 尤其要排除：本机装的依赖和镜像里要装的（可能平台不同、版本锁定不同）不是一回事，让 `COPY . .` 把它带进去，等于用本机状态覆盖了镜像该有的干净状态。

> **面试官**：为什么 alpine 镜像里有些 Node.js 包跑不起来？
>
> **标准答案**：alpine 用的是 `musl libc`，不是主流发行版的 `glibc`。一些需要编译原生 C/C++ 代码的 Node 模块，其预编译产物是针对 `glibc` 链接的，在 alpine 上会因动态库不兼容而加载失败或行为异常，需要重新编译或换有 musl 预编译版本的包。
>
> **加分答案**：能补一句「合并 `RUN` 的本质是让 `rm` 清理动作和被清理的文件待在同一个层，否则后面层删前面层的东西删不干净、体积反而更大」，再补一句 `.dockerignore` 排除 `node_modules`/`.git`。这三点合起来，说明你理解的是镜像分层的机制，而不是三条孤立的技巧。

**真实场景**：HIS 前端用了 `sharp` 做图片处理，在 alpine 上第一次构建直接报 `Error: /lib/ld-musl-x86_64.so.1: bad ELF interpreter`。排查后换用 `node:20-slim` 基础镜像，多花几十 MB，换来了稳定运行。这就是「体积不是唯一目标」的活例子。

---

## 💾 数据卷：让数据活过容器的一次删除

### 容器的可写层，删了就没了

回到上一篇的 UnionFS：运行中的容器在只读镜像层之上还有一层**可写层（容器层）**，容器里所有的文件修改都写在这一层。这一层的生命周期跟着容器走——**容器一删，可写层跟着删，里面的改动全部消失**。

对无状态的应用这没问题，但对数据库、对日志、对用户上传的文件，这就是灾难。笔记里的原话点得很准：删除容器的时候，容器层里创建的文件也会被删除掉，如果你有些数据想永久保存，比如数据库管理系统中的数据，就需要为容器创建一个数据盘。

这就是数据卷（Volume）存在的意义：**把数据从「随容器生死的可写层」搬到「独立于容器的持久存储」里**。

### 三种挂载方式，一张图说清

![Docker 数据挂载的三种方式：volume、bind mount 和 tmpfs 各自连接宿主机文件系统与容器文件系统的位置不同](https://cdn.nlark.com/yuque/0/2021/png/738210/1632488810953-3bb5925b-6b81-4511-a0b6-83f97499f7eb.png)

- **volume（数据卷）**：由 Docker 管理，存在宿主机 `/var/lib/docker/volumes/` 下，是最推荐的方式。
- **bind mount（绑定挂载）**：直接挂宿主机上的任意路径，适合开发时挂源码、挂配置。
- **tmpfs**：挂在内存里，容器一停就没了，适合存临时敏感数据。

### volume：Docker 托管的数据卷

创建、挂载、验证、删除一条龙：

```bash
docker volume create nginx-vol
docker volume ls
docker volume inspect nginx-vol
```

```bash
# 把 nginx-vol 挂到容器的 /usr/share/nginx/html，容器内的文件会同步到数据卷
docker run -d --name=nginx1 --mount src=nginx-vol,dst=/usr/share/nginx/html nginx
docker run -d --name=nginx2 -v nginx-vol:/usr/share/nginx/html -p 3000:80 nginx
```

`--mount` 和 `-v` 都能挂卷，笔记建议优先用 `--mount`（语法更显式、更通用）。挂载之后，容器内这个目录的读写都会落到数据卷上。

验证「容器删了、数据还在」这条关键结论：

```bash
docker container stop nginx1
docker container rm nginx1
docker volume ls          # nginx-vol 还在
docker volume rm nginx-vol  # 只有显式删除，卷才会消失
```

**数据卷的生命周期独立于容器**：容器可以被删除、重建、换镜像，只要还挂着同一个卷，数据就在。这正是「容器应该被当作无状态、随时可丢弃重建」这条设计原则的直接支撑——**把有状态的部分（数据）抽到卷里，剩下的容器本体就可以随便删了重来**。

### bind mount：直接挂宿主机目录

和 volume 的区别是：路径由你指定，Docker 不管它。笔记里的演示：

```bash
docker run -v /home/user/code/docker/mnt:/mnt -it --name logs centos
```

```bash
docker inspect logs
```

```json
"Mounts": [
  {
    "Type": "bind",
    "Source": "/home/user/code/docker/mnt",
    "Destination": "/mnt",
    "Mode": "",
    "RW": true,
    "Propagation": "rprivate"
  }
]
```

`Source` 是宿主机上的目录，`Destination` 是容器里的挂载点。bind mount 有几个要注意的坑：

- 源目录不存在不会自动创建，直接报错（volume 不存在则会自动创建，这是两者一大区别）。
- 挂到容器的非空目录，会**隐藏**该目录原有的内容（unmount 后还原）。
- 适合开发环境「改宿主机代码、容器里即时生效」的场景，不适合生产持久化（生产用 volume，交给 Docker 统一管理）。

### --volumes-from：共享另一个容器的卷

还有一种从「数据卷容器」继承挂载的写法，笔记里有完整演示：

```bash
docker create -v /home/user/code/docker/data:/mnt --name logger centos /bin/sh
docker run --volumes-from logger --name logger3 -i -t centos /bin/sh
```

`--volumes-from logger` 让新容器直接继承 `logger` 这个「数据卷容器」的挂载配置。这是一种早年的数据共享套路，在 Compose 里已经可以用 `volumes:` 统一声明替代，了解它的存在即可，新项目不必再用。

### 孤立卷的清理

容器删了但卷没删，时间久了会积累一堆没人用的「孤立卷（dangling volume）」。笔记给了清理入口：

```bash
docker volume ls
docker volume ls -f dangling=true
docker volume rm xxx
```

> **面试官**：数据卷解决了什么问题？为什么说容器应该被设计成「无状态、可丢弃」？
>
> **标准答案**：容器的可写层随容器删除而消失，数据库这类需要持久化的数据必须放到独立于容器生命周期的数据卷里，才能做到「容器删了数据还在」。把有状态的数据抽到卷里之后，容器本身就可以被当作无状态、随时丢弃重建的对象——这正是容器能支持快速扩缩容、滚动升级、故障自愈的前提：丢了就再起一个，数据不受影响。
>
> **加分答案**：能补一句「volume 和 bind mount 的区别——前者 Docker 托管、源不存在会自动创建，后者挂宿主机任意路径、源不存在报错」，再点一句「无状态设计是十二要素应用的核心原则之一，有状态部分用外部存储承担」。这说明你把数据卷放在了一套更大的设计原则里理解。

**真实场景**：HIS 的 PostgreSQL 容器把数据目录挂到命名卷上。某天容器因为 OOM 被杀、整个容器被删掉重建，因为数据在卷里，数据库起来后数据完好无损。如果当时没挂卷，一次故障就是一次数据丢失事故。

---

## 🌐 容器网络：bridge、host 与服务名互访

### 三个默认网络

装好 Docker，它会自动创建三个网络：

| 网络 | 隔离性 | 适用场景 |
|---|---|---|
| `bridge` | 每个容器独立 IP，容器间互通，外网需端口映射 | 默认选择，绝大多数场景 |
| `host` | 直接共享宿主机网络命名空间，无隔离 | 追求极致性能、不做隔离 |
| `none` | 完全关闭网络 | 纯离线计算的容器 |

```bash
docker network ls
```

默认情况下 `docker run` 不指定 `--network`，容器就连到 `bridge`。

### bridge：默认的桥接网络

bridge 模式让 Docker 创建一块虚拟网桥，每个容器连上去分到一个独立 IP，容器之间通过网桥互通。但**这个网络是隔离在宿主机内部的**——外网要访问容器，必须显式做端口映射：

```bash
docker run -d --name nginx_port -p 8080:80 nginx
docker container port nginx_port
```

`-p 8080:80` 把宿主机的 8080 映射到容器的 80。上一篇网络章节讲过的「监听 `127.0.0.1` 和 `0.0.0.0` 的区别」，在容器里同样成立：应用在容器内要监听 `0.0.0.0`，端口映射才能从外部进来。

### host：直接借宿主的网络

`host` 模式下，容器不虚拟自己的网卡、不分配自己的 IP，直接使用宿主机的网络命名空间：

```bash
docker run -d --name nginx_host --net host nginx
```

好处是**没有 NAT 转发损耗，性能最好**；代价是**失去网络隔离**——容器和宿主机共享端口空间，容器里监听 80 就是宿主机监听 80，多容器会端口冲突。所以 host 模式只在「要极致性能、且不介意放弃隔离」时用。

### 自定义网络与服务名互访

默认 bridge 里容器互相访问，早期要靠 `--link`（笔记里的 `docker run -d --name nginx2 --link nginx1 nginx`，已过时），现在标准做法是**建自定义网络**：

```bash
docker network create --driver bridge myweb
docker run -d --name mynginx1 --net myweb nginx
docker run -d --name mynginx2 --net myweb nginx
docker exec -it mynginx2 bash
ping mynginx1
```

注意 `ping mynginx1`——**直接 ping 容器名**。这就是服务名互访：同一自定义网络里的容器，可以用容器名（在 Compose 里是服务名）作为主机名互相访问。

背后的机制是 **Docker 内置的 DNS 服务**。加入自定义网络的容器，Docker 会把「容器名 → 容器 IP」的映射写进内部 DNS，容器里的应用把容器名当主机名发起请求，DNS 解析成对应的容器 IP。所以那句「数据库连接串里写服务名而不是 IP」能生效——**IP 会变（容器重建就换），服务名由 DNS 实时解析，永远指向当前的容器**。

顺带把网络管理剩下的几条命令补全。运行中的容器可以随时接入或退出网络，用 `connect`/`disconnect`；不再用的网络用 `rm` 删掉：

```bash
docker run -d --name mynginx3 nginx        # 先起一个默认 bridge 里的容器
docker network connect myweb mynginx3      # 接进自定义网络
docker network disconnect myweb mynginx3   # 从自定义网络断开
docker network rm myweb                    # 删除网络（须先断开所有容器）
```

端口映射还有两个便捷写法，笔记里也列了：`-P`（`--publish-all`）会把镜像 `EXPOSE` 声明的所有端口随机映射到宿主机高位端口，不用一个个 `-p` 指定；`docker port <container>` 能反查某个容器实际被映射到了宿主机哪个端口。适合「端口不重要、能用就行」的场景，要固定端口还是得用 `-p`。

> **面试官**：Compose 里多个服务之间怎么通过服务名互相访问？背后的网络机制是什么？
>
> **标准答案**：Compose 会为这一组服务自动创建一个自定义 bridge 网络，并把所有服务接进去。Docker 内置的 DNS 维护「服务名 → 容器 IP」的映射，服务之间直接用服务名当主机名访问，DNS 实时解析到当前容器的 IP。因为容器重建后 IP 会变，而服务名稳定，所以连接串里写服务名而不是写死 IP。
>
> **加分答案**：能补一句「默认 bridge 网络下容器之间其实也能通过 IP 互通，但不支持自动 DNS 服务名解析，所以才要自定义网络」，再点一句「bridge 与 host 的区别是前者有独立网络命名空间、需端口映射，后者共享宿主机网络、无隔离但性能最好」。这说明你理解的不只是「怎么写」，还有「为什么这样设计」。

**真实场景**：HIS 应用容器连数据库，连接串写 `host: db`（服务名）而不是 `127.0.0.1`。数据库容器因为故障被重建、换了个 IP，应用不用改任何配置，靠 DNS 自动指向新 IP。这就是服务名互访在真实故障里兜住的那一层。

---

## 用一个 Compose 文件把 HIS 全家桶编排起来

前面所有东西，最终要在一个文件里落地：HIS 前端应用 + 数据库 + 缓存，一条命令全部拉起。这就是 Compose。

### Compose 的定位：把一堆 docker run 写进一个文件

Compose 用一份 `docker-compose.yml` 声明式地描述「这个应用由哪几个容器组成、它们之间的依赖顺序、网络和数据卷怎么配」。本质是**把多条 `docker run` 的参数集中成一份可版本控制的配置文件**。

它适合单机多容器场景——本地开发环境、小规模部署，一键起一键停。当业务大到要多台机器、要自动调度、要故障迁移时，就该交给 Kubernetes 了（本系列 16-18 篇）。

Compose 编排的整体图景，笔记里这张图画得很清楚：每个服务对应一个镜像、对应一个容器，最后被一条命令统一拉起。

![Docker Compose 编排：每个服务对应一个镜像和一个容器，数据库、缓存、反向代理与 Web 应用被统一编排成一个整体](https://cdn.nlark.com/yuque/0/2025/png/738210/1752114084226-3adfa588-fbdf-4e8c-879c-81386d67e78f.png)

### 三段结构：services、networks、volumes

笔记里给了一个最简示例，三层结构清晰：

```yaml
version: "3"
services:
  nginx1:
    image: nginx:latest
    ports:
      - "8090:80"
  nginx2:
    image: nginx:latest
    ports:
      - "8091:80"
```

- `services`：定义每个服务，对应一个镜像、一个容器。
- `networks`：声明自定义网络。
- `volumes`：声明数据卷。

带网络和数据卷的完整形态，笔记里也有：

```yaml
version: "3"
services:
  nginx1:
    image: nginx:latest
    networks:
      - "myweb"
      - "default"
    ports:
      - "8090:80"
    volumes:
      - "data:/data"
      - "./nginx1:/usr/share/nginx/html" # 宿主机目录:docker目录
  nginx2:
    image: nginx:latest
    ports:
      - "8091:80"
    volumes:
      - "data:/data"
      - "./nginx2:/usr/share/nginx/html"
  nginx3:
    image: nginx:latest
    ports:
      - "8092:80"
    volumes:
      - "data:/data"
      - "./nginx3:/usr/share/nginx/html"
volumes:
  data:
    driver: local
networks:
  myweb:
    driver: bridge
```

`volumes:` 下声明一个叫 `data` 的卷，服务里 `data:/data` 挂载它；`networks:` 下声明 `myweb`，服务里 `networks: - "myweb"` 接入它。同一 Compose 里的服务默认就在同一个网络里，可以互用服务名访问——上一章讲的 DNS 机制，在 Compose 里是开箱即用的。

### 一个完整的 Node 项目编排（笔记原例）

笔记里有一个完整的 Node + 数据库 + 反向代理编排，目录结构如下：

```text
├─docker-compose.yml
├─images
├───nginx
├─────config
├───────default.conf
├───node
├─────Dockerfile
├─────web
├───────package.json
├───────public
├─────────index.html
└───────server.js
```

它的 `docker-compose.yml`：

```yaml
version: "3"
services:
  db:
    image: mariadb
    environment:
      MYSQL_ROOT_PASSWORD: "123456"
      MYSQL_DATABASE: "nodeapp"
      MYSQL_USER: "nodeapp"
      MYSQL_PASSWORD: "123456"
    volumes:
      - dbdata:/var/lib/mysql
  node:
    build:
      context: "./images/node"
      dockerfile: Dockerfile
    depends_on:
      - db
  web:
    image: nginx
    ports:
      - "8090:80"
    volumes:
      - "./images/nginx/config/default.conf:/etc/nginx/conf.d/default.conf"
      - "./images/node/web/public:/public"
    depends_on:
      - node
volumes:
  dbdata:
    driver: local
```

这里能看到 Compose 的几个典型能力：

- `environment` 给数据库容器注入初始化用的环境变量（密码、库名、用户）。
- `build` 让某个服务不是拉现成镜像，而是用指定的 Dockerfile 现场构建。
- `depends_on` 声明启动顺序：`node` 依赖 `db`，`web` 依赖 `node`。
- `dbdata:/var/lib/mysql` 把数据库数据目录挂到命名卷，呼应上一章「数据库必须挂卷」。

Node 服务的 Dockerfile 和代码：

```dockerfile
FROM node
LABEL author=yourname
COPY ./web /web
WORKDIR /web
RUN npm install
CMD npm start
EXPOSE 3000
```

```javascript
const Koa = require('koa');
const mysql = require('mysql');
const app = new Koa();

const connection = mysql.createConnection({
  host: 'db',
  user: 'nodeapp',
  password: '123456',
  database: 'nodeapp'
});

connection.connect();

app.use(async (ctx) => {
  connection.query('SELECT 1+1 AS solution', (error, result) => {
    if(error) throw error;
    console.log('the solution is: ', result[0].solution);
  })
  connection.end();
  ctx.body = `welcome docker app`
})

app.listen(3000, () => {
  console.log(`the port 3000 is started`);
})
```

注意 `host: 'db'`——**应用代码里直接写服务名 `db` 连接数据库**，没有写任何 IP。这正是前两章「服务名互访」落地的样子：Compose 的 DNS 会把 `db` 解析到 mariadb 容器。

Nginx 的反代配置也是同样逻辑，`proxy_pass http://node:3000` 直接用服务名 `node`：

```nginx
server {
  listen 80;
  server_name localhost;
  location / {
    root /public;
    index index.html;
  }
  location /api {
    proxy_pass http://node:3000;
  }
}
```

### 查漏补缺：这套老写法，现在要改三处

笔记里的示例来自早期 Docker，有几处今天已经变了，写新项目时要注意：

**一、命令从 `docker-compose` 变成了 `docker compose`。** 老版本是独立的 `docker-compose` 命令（带连字符），新版本 Compose V2 把它并入了 Docker CLI，统一用 `docker compose`（空格）调用。老命令仍在很多机器上兼容，但新写法是标准。笔记里的命令表，V2 对应如下：

| 命令（V1） | 命令（V2） | 作用 |
|---|---|---|
| `docker-compose up --build` | `docker compose up --build` | 启动所有服务 |
| `docker-compose up -d --build` | `docker compose up -d --build` | 后台启动 |
| `docker-compose ps` | `docker compose ps` | 列出容器 |
| `docker-compose stop` | `docker compose stop` | 停止服务 |
| `docker-compose logs -f` | `docker compose logs -f` | 跟踪日志 |
| `docker-compose down` | `docker compose down` | 删除网络和容器 |

**二、`version: "3"` 字段已经废弃。** 早期 Compose 靠 `version` 声明文件格式版本，Compose V2 之后这个字段被官方标记为过时，写了也不报错，但推荐直接去掉。新文件从 `services:` 开头即可。

**三、`depends_on` 只保证启动顺序，不保证「服务就绪」。** 这是最容易踩的坑：`depends_on` 的意思是「先启动 db，再启动 node」，但 mariadb 容器「起来了」不等于「数据库进程已经能接受连接」——它可能还在初始化。所以 node 一启动就连库，很可能连不上。真正的解法是给数据库加 `healthcheck`，让依赖方等它就绪：

```yaml
services:
  db:
    image: mariadb
    environment:
      MYSQL_ROOT_PASSWORD: "123456"
      MYSQL_DATABASE: "nodeapp"
      MYSQL_USER: "nodeapp"
      MYSQL_PASSWORD: "123456"
    volumes:
      - dbdata:/var/lib/mysql
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 5s
      timeout: 5s
      retries: 10
  node:
    build:
      context: "./images/node"
      dockerfile: Dockerfile
    depends_on:
      db:
        condition: service_healthy
volumes:
  dbdata:
    driver: local
```

`condition: service_healthy` 让 node 等 db 的 healthcheck 通过后才启动，这才是真正的「依赖就绪」。

### HIS 前端 + PostgreSQL + Redis 实战

把前面的 Next.js 多阶段镜像，和 PostgreSQL、Redis 编排到一起，就是一个完整的 HIS 前端生产骨架：

```yaml
services:
  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://his:hispass@db:5432/his
      REDIS_URL: redis://cache:6379
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: his
      POSTGRES_PASSWORD: hispass
      POSTGRES_DB: his
    volumes:
      - dbdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U his"]
      interval: 5s
      timeout: 5s
      retries: 10

  cache:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  dbdata:
```

一条命令，全家桶起来：

```bash
docker compose up -d
```

三个容器：`frontend`（Next.js 多阶段镜像，通过服务名 `db`、`cache` 连数据库和缓存）、`db`（PostgreSQL，数据挂卷持久化）、`cache`（Redis）。这就是「体积小、构建快、可复现」三条目标在编排层的最终落地：**镜像小（多阶段）、构建快（Layer 缓存）、可复现（Compose 文件 + 服务名互访 + 数据挂卷）**。

> **面试官**：`depends_on` 能保证数据库在应用之前就绪吗？如果不能，正确做法是什么？
>
> **标准答案**：不能。`depends_on` 只保证容器的**启动顺序**，不保证依赖服务的**就绪状态**——数据库容器可能启动了但还在初始化，此时应用连库会失败。正确做法是给依赖服务加 `healthcheck`，再用 `depends_on` 的 `condition: service_healthy` 等它就绪后再启动应用。
>
> **加分答案**：能补一句「Compose V2 用 `docker compose`（空格）命令，`version` 字段已废弃」，再点一句「Compose 定位是单机多容器编排，多机调度要交给 Kubernetes」。这说明你的知识是跟得上版本的，而不是停留在老教程。

---

## 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| `RUN` vs `CMD` | `RUN` 构建期执行、结果进镜像；`CMD` 运行期执行、定义默认命令 | 高 |
| Layer 缓存 | 每条指令一层，命中复用、失效连锁；不常变的放前面 | 高 |
| 多阶段构建 | 多个 `FROM`，末阶段只拷产物，构建现场不进最终镜像 | 高 |
| alpine 的坑 | `musl libc` 与 `glibc` 不兼容，原生模块可能跑不起来 | 中 |
| 合并 RUN | 让 `rm` 清理和被清对象同层，删掉才真省体积 | 中 |
| `.dockerignore` | 拦在构建上下文之前，排除 `node_modules`/`.git` | 中 |
| 数据卷 | 数据脱离容器可写层，容器删了数据还在 | 高 |
| 无状态容器 | 有状态数据抽到卷，容器才能随时丢弃重建 | 高 |
| bridge vs host | bridge 有独立网络命名空间、需端口映射；host 共享宿主、无隔离 | 中 |
| 服务名互访 | Docker 内置 DNS 把服务名解析为容器 IP，所以连接串写服务名 | 高 |
| Compose 定位 | 单机多容器的声明式编排，多机交给 K8s | 中 |
| `depends_on` 局限 | 只保证启动顺序，不保证就绪，需配 `healthcheck` | 中 |

---

## 留个问题

`depends_on` 声明了 `db` 在前、`node` 在后，可 `node` 容器起来后第一次连数据库还是报「connection refused」。这时候你会改哪里？

先别急着答「重启 node」。想一想：mariadb 容器「启动」和「能接受连接」是不是同一件事？如果你的答案里出现了 `healthcheck` 和 `condition: service_healthy`，那么再往前想一层——为什么「写服务名而不是 IP」能让你在数据库容器重建后不用改任何配置？这两个问题的答案，一个是「就绪不等于启动」，一个是「名字比地址稳定」，它们合起来才是容器编排里「依赖」和「服务发现」的完整图景。

---

## 参考资料

- Docker 官方文档 Dockerfile reference，https://docs.docker.com/reference/dockerfile/
- Docker 官方文档 Multi-stage builds，https://docs.docker.com/build/building/multi-stage/
- Docker 官方文档 Compose file reference，https://docs.docker.com/reference/compose-file/
- Docker 官方文档 Build cache，https://docs.docker.com/build/cache/
- Docker 教程（菜鸟教程），https://www.runoob.com/docker/docker-tutorial.html
- Docker — 从入门到实践，https://vuepress.mirror.docker-practice.com/
- YAML 语言教程（阮一峰），http://www.ruanyifeng.com/blog/2016/07/yaml.html

---

> 这是「前端运维深度拆解」系列的第 11 篇。上一篇：《Docker 核心原理：容器与虚拟机对比、Namespace 隔离与镜像分层》；下一篇预告：《Nginx 核心与反向代理配置：master-worker 进程模型与配置结构》。
