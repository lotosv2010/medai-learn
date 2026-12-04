# Jenkins Pipeline 实战：Jenkinsfile 声明式语法、多分支流水线与集成 Docker 构建（面试收藏级）

> **副标题**：把流水线定义写成代码，让 CI/CD 配置和业务代码一起接受版本控制与 code review

> 面试官问你：「你写的 Jenkinsfile 是声明式还是脚本式？」你回答：「就是 `node { stage }` 那种。」他点点头，追问：「那 `post` 块什么时候触发？多分支流水线怎么自动管理分支？Agent 是个容器时你怎么在里面跑 `docker build`？」你盯着屏幕，第一问还能蒙混，后三问全露怯了。这四个问题的答案其实是同一条线：**把流水线从「点选配置」升级成「代码」，是 Jenkins 真正进入生产级的门槛**。这篇文章要补的，就是这条被大多数人跳过的线。

---

## 🎯 这篇文章解决什么问题

上一篇文章《Jenkins 核心概念全解》结尾留了一个钩子：自由风格任务（Freestyle）的配置存在 Jenkins 内部，和代码分离，无法版本控制、无法 code review、多环境复用麻烦——**Pipeline 就是来解决这个问题的**。上篇讲透了「为什么需要 Pipeline」，这一篇讲「Pipeline 怎么写、怎么落地」。

很多做了五到十年开发的人，能写一个能跑的 `node { stage }`，却卡在几个问题上：

- 声明式（Declarative）和脚本式（Scripted）到底有什么区别？各该在什么时候用？
- `Jenkinsfile` 放在代码仓库里，具体带来了什么好处，值得把构建配置从界面搬到文件里？
- 多分支流水线（Multibranch Pipeline）是怎么自动管住「每建一个分支就配一个新任务」这个麻烦的？
- 在流水线里跑 `docker build`，Agent 自己就是个容器时，有哪些方案和坑？
- `post` 块是干嘛的？它解决了脚本式写法里的什么痛点？

这些问题看起来散，其实只有一条主线：

> **脚本式 Pipeline 为什么不够用（Groovy 的自由与代价）→ 声明式 Pipeline 怎么结构化解决（语法骨架 + Pipeline as Code）→ 多分支流水线如何自动管理 → 在 Pipeline 里集成 Docker 构建（含 Agent 容器内跑 Docker 的方案权衡）→ `post` 块如何结构化处理构建结果 → 一个 HIS 前端项目的完整声明式流水线落地**

全篇按这条线展开。每一章都回答一个「为什么」，代码只是把答案落到手上的工具。读完你会得到两样东西：一份能直接拿去写生产级 `Jenkinsfile` 的能力，以及一套能应对「声明式 vs 脚本式」「DinD vs socket」「post 块」这些追问的分层答案。

---

## 🧭 脚本式 Pipeline：Groovy 的自由，也是它的代价

先回到最原始的那一种写法。Jenkins Pipeline 其实有两套语法，而大多数人上手学的、笔记里记录最多的，是**脚本式（Scripted）Pipeline**。

### 语法结构：node + stage，本质是 Groovy 脚本

脚本式 Pipeline 的核心就两个关键字：`node` 和 `stage`。

`node` 用来声明「在哪个节点上执行」，括号里可以传标签指定具体的 Agent，不传就表示任意节点。`stage` 用来给一段构建步骤命名，让界面上的可视化能按阶段显示。里面套 `echo`、`sh` 这些步骤执行真正的构建动作。

笔记里记录了一个最简的脚本式 Pipeline：

```groovy
node {
    stage ('checkout'){
       echo "checkout"
    }
    stage ('build'){
        echo "build"
    }
    stage ('deploy'){
        echo "deploy"
    }
    stage ('test'){
        echo "test"
    }
}
```

再看一个绑定到从节点的版本——`node('slave')` 表示这条流水线只在标签为 `slave` 的 Agent 上执行，里面还能用 Groovy 的 `sleep` 直接写休眠逻辑：

```groovy
node('slave') {
    stage ('checkout'){
        echo "checkout2"
        sleep time: 10, unit: 'SECONDS'
    }
    stage ('build'){
        echo "build"
    }
    stage ('deploy'){
        echo "deploy"
    }
    stage ('test'){
        echo "test"
    }
}
```

注意这里的关键：**脚本式 Pipeline 本质上就是一段 Groovy 脚本**。`node`、`stage` 是 Jenkins 提供的 DSL，但除此之外，`sleep`、`if`、`for`、定义变量、写函数——所有 Groovy 语言的能力你都能直接用。这正是脚本式名字的由来：它就是一个脚本。

下面这张图是笔记里「流水线定义」界面中直接粘贴脚本式 Pipeline 的样子，可以看到左侧就是一段 `node` + 四个 `stage` 的 Groovy 代码：

![流水线定义界面：在 Pipeline Script 里直接粘贴 node 加多个 stage 的 Groovy 脚本式流水线](https://cdn.nlark.com/yuque/0/2025/png/738210/1751685087948-0cc2ea97-aac2-44cf-abe6-2ff2d43d2464.png)

### 阶段可视化：脚本式和声明式共享的产物

无论哪种写法，只要用了 `stage`，Jenkins 界面就能生成一张「阶段视图」（Stage View）——每个 `stage` 一列，按时间轴显示每次构建里每个阶段的耗时和成败状态。下面两张就是笔记里的 Stage View，第一张是「UnitTest / Builddocker」这类构建镜像的场景，第二张是「Build / Test / Deploy / Promote」这类部署场景：

![阶段视图之一：UnitTest、Builddocker 等多个 stage 按列展示每次构建的阶段耗时与成败](https://cdn.nlark.com/yuque/0/2021/png/738210/1633948009799-03f7eef8-c51d-41f7-a1dd-e5567470e485.png)

![阶段视图之二：Build、Test、Deploy、Promote 四个 stage 的阶段耗时与历史构建状态](https://cdn.nlark.com/yuque/0/2021/png/738210/1633948043178-4b2b6650-c9cc-4f77-a396-746eb56f9a50.png)

这个可视化能力是 Pipeline 相比 Freestyle 任务的一个直观优势：Freestyle 的构建日志是一整块，看不出「卡在哪一步」；而 Pipeline 里每一列就是一个 `stage`，哪一步红了、哪一步耗时异常，一眼就能看出来。

### 脚本式的真实案例：发布 PHP 项目

脚本式 Pipeline 在实际项目里的样子，笔记里记录了一套完整的「发布 PHP 项目」流水线。它绑定到标签为 `webserver` 的节点，用 `checkout` 步骤从 Git 拉代码，`build` 阶段把代码备份、拷贝到 Nginx 目录，`test` 阶段用 `curl` 探测服务是否正常：

```groovy
node('webserver') {
    stage ('checkout'){
        checkout([$class: 'GitSCM', branches: [[name: '*/master']], doGenerateSubmoduleConfigurations: false, extensions: [], submoduleCfg: [], userRemoteConfigs: [[credentialsId: '8e8e63f9-4806-4f2e-8633-c92badbdefd7', url: "git@192.168.20.131:/home/git/repos/${JOB_NAME}.git"]]])
    }
    stage ('build'){
        sh '''rm -rf ${WORKSPACE}/.git
       [ -e /data/backup ] ||  mkdir -p /data/backup
       [ -e /usr/share/nginx/html/${JOB_NAME} ] || mkdir /usr/share/nginx/html/${JOB_NAME}
       mv /usr/share/nginx/html/${JOB_NAME} /data/backup/${JOB_NAME}"-$(date +%F_%T)"
       cp -rf ${WORKSPACE} /usr/share/nginx/html'''
    }
    stage ('test'){
        sh "curl http://www.${JOB_NAME}.com/status"
    }
}
```

这段代码很有代表性，值得逐段读：

- `checkout` 是一个 Jenkins 内置步骤，参数是一大串 `GitSCM` 配置，指定了分支 `*/master`、SSH 地址和 `credentialsId`（凭据 ID，用于免密拉代码）。
- `build` 阶段是一段 shell 脚本：先删掉工作区里的 `.git`，再建备份目录，把当前线上版本备份一份（带时间戳），最后把新代码拷贝到 Nginx 的站点目录。`${WORKSPACE}` 和 `${JOB_NAME}` 是 Jenkins 内置的环境变量。
- `test` 阶段用 `curl` 访问站点的 `/status` 接口，验证部署后服务可用。

### 脚本式的真实案例：发布 Java 项目

再复杂一点的，是「发布 Java 项目」——它多了 `maven build`（编译打包）和 `deploy`（解包到 Tomcat 并重启）两个阶段：

```groovy
node ("webserver") {
    stage('git checkout') { 
        checkout([$class: 'GitSCM', branches: [[name: '*/master']], doGenerateSubmoduleConfigurations: false, extensions: [], submoduleCfg: [], userRemoteConfigs: [[credentialsId: '8e8e63f9-4806-4f2e-8633-c92badbdefd7', url: "git@192.168.20.131:/home/git/repos/${JOB_NAME}.git"]]])
    }
    stage('maven build') {
        sh '''export JAVA_HOME=/usr/java/jdk1.8.0_211
        /usr/bin/mvn clean package'''
    }
    stage('deploy') {
        sh '''
        JENKINS_NODE_COOKIE=dontkillme
        export JAVA_HOME=/usr/java/jdk1.8.0_211
        TOMCAT_NAME=tomcat
        TOMCAT_HOME=/usr/local/$TOMCAT_NAME
        WWWROOT=$TOMCAT_HOME/webapps/ROOT

        if [ -d $WWWROOT ]; then
           mv $WWWROOT /data/backup/${TOMCAT_NAME}-$(date +"%F_%T")
        fi
        unzip ${WORKSPACE}/target/*.war -d $WWWROOT
        PID=$(ps -ef |grep $TOMCAT_NAME |egrep -v "grep|$$" |awk '{print $2}')
        [ -n "$PID" ] && kill -9 $PID
        /bin/bash $TOMCAT_HOME/bin/startup.sh'''
    }
    stage('test') {
        sh "curl http://www.de-java.com/status.html"
    }
}
```

这段脚本式的 deploy 阶段已经很典型地暴露了问题：**为了完成「备份旧版本 → 解包 → 杀进程 → 重启 → 验证」这一套动作，你手写了一大段和构建逻辑纠缠在一起的 shell**。里面 `JENKINS_NODE_COOKIE=dontkillme` 这种写法（告诉 Jenkins 别因为这个 shell 里杀了进程就判定构建失败）是脚本式时代特有的「黑话」，新人接手往往一头雾水。

### 脚本式的最大代价：状态处理靠 try/catch

上面两个例子都只处理了「成功」这一条路径。但真实构建里，更常见的是「失败时怎么办」——失败了要发告警、要标记构建状态、要清理临时文件。脚本式 Pipeline 里，这些得靠手写 Groovy 的 `try / catch / finally` 来兜：

```groovy
node {
    try {
        stage('build') {
            sh 'npm run build'
        }
    } catch (err) {
        echo "构建失败：${err}"
        // 这里还得手动发告警、手动设置构建结果
        currentBuild.result = 'FAILURE'
    } finally {
        echo "收尾清理"
    }
}
```

问题随之而来：**判断「成功 / 失败 / 不稳定」的状态处理逻辑，和「检出 / 构建 / 部署」的业务逻辑，全都揉在同一段 Groovy 代码里**。流水线一长，`try/catch` 嵌套得越来越深，可读性急剧下降。而且脚本式没有结构化的校验，语法写错往往要等真的跑起来、跑到那一行才报错。

这就是脚本式 Pipeline 最大的代价：**它给你 Groovy 的全部自由，但不给你任何结构上的约束**。自由对写复杂动态逻辑是好事，但对「表达一条流水线的常规结构」来说，却是灾难。

> 💬 **面试官**：声明式 Pipeline 和脚本式 Pipeline 的区别是什么？各自的适用场景是什么？
>
> ✅ **标准答案**：脚本式 Pipeline 本质是一段 Groovy 脚本，通过 `node` + `stage` 组织，灵活性最高，可以用 if/for/函数等任意 Groovy 语法，但语法复杂、学习门槛高、缺乏结构化校验；声明式 Pipeline 提供一套固定语法骨架 `pipeline { agent {} stages { stage('name') { steps {} } } }`，牺牲部分灵活性换取可读性和结构化校验（内置语法检查、更清晰的阶段可视化）。目前官方推荐主流用声明式。
>
> 🎁 **加分答案**：能补一句「声明式内部允许嵌入 `script {}` 块执行任意 Groovy 逻辑，作为应对声明式覆盖不到的复杂场景的逃生舱」。这句话能把「什么时候用脚本式」这个问题答到点子上——不是二选一，而是「默认声明式，遇到复杂动态逻辑时局部用 `script {}` 兜底」。

---

## 📜 声明式 Pipeline：结构化的语法骨架

脚本式的问题，催生了声明式（Declarative）Pipeline。它不再是一段自由的 Groovy 脚本，而是一套**有固定骨架的声明式语法**——你只负责「声明」这条流水线有什么，Jenkins 负责按结构去执行。

### 骨架逐层拆解

一个最简的声明式 Pipeline 长这样：

```groovy
pipeline {
    agent any
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build') {
            steps {
                sh 'npm install && npm run build'
            }
        }
    }
}
```

从外到内，每个关键字都有固定含义：

- `pipeline {}`：最外层，声明「这是一条声明式流水线」，所有内容都写在里面。
- `agent`：声明这条流水线（或某个 stage）跑在哪个节点上。`agent any` 表示任意可用节点。
- `stages {}`：一个容器，里面是这条流水线的全部阶段。
- `stage('名称')`：一个阶段，名字会显示在 Stage View 的列头上。
- `steps {}`：这个阶段里要执行的步骤，里面是 `sh`、`echo`、`checkout` 这些具体动作。

对照脚本式，能明显看出差异：**声明式把「节点、阶段、步骤」都变成了有名字、有层级、有固定位置的语法元素**，而不是散落在 Groovy 代码里。你看到 `pipeline` 就知道这是流水线，看到 `stages` 就知道下面是阶段列表，结构一目了然。

### 常用指令：agent、environment、tools、options、when

骨架之上，声明式提供了一批「指令（directive）」，这是它区别于脚本式的核心。理解这几个指令，声明式就掌握了一大半。

**`agent`** 有三种常见取值：

- `agent any`：任意节点。
- `agent { label 'webserver' }`：只在带指定标签的节点上跑，等价于脚本式的 `node('webserver')`。
- `agent { docker { image 'node:18' } }`：在一个指定的 Docker 容器里跑（容器即执行环境），这是声明式对「环境隔离」的原生支持。

**`environment`** 声明环境变量，作用域覆盖整条流水线（写在 `pipeline` 下）或单个 stage：

```groovy
pipeline {
    agent any
    environment {
        IMAGE_REPO = 'registry.his-hospital.com/his-web'
    }
    stages {
        stage('Build') {
            steps {
                sh "docker build -t ${IMAGE_REPO} ."
            }
        }
    }
}
```

**`tools`** 声明这个 stage 要用哪个工具（需要先在 Jenkins 全局配置里配好工具），比如指定 Node 版本：

```groovy
stage('Build') {
    tools {
        nodejs 'Node 18'
    }
    steps {
        sh 'npm run build'
    }
}
```

**`options`** 声明一些流水线级别的行为开关，比如 `options { timeout(time: 1, unit: 'HOURS') }` 设置整体超时、`options { skipDefaultCheckout() }` 跳过默认检出。

**`when`** 是最实用的一个——**条件执行某个 stage**。这是「不同分支走不同流水线逻辑」的语法基础，后面多分支那一章要重点用：

```groovy
stage('Deploy') {
    when {
        branch 'main'
    }
    steps {
        sh './deploy.sh'
    }
}
```

这段的意思很直白：只有当前构建的是 `main` 分支时，这个 `Deploy` 阶段才执行；其他分支直接跳过。`when` 还能按环境变量、参数、表达式等条件判断。

### `input`：人工审批卡点

`when` 解决「不同分支走不同逻辑」，而 `input` 解决另一个问题——**在发布前停下来等人确认**。这正是第 14 篇「持续交付」那条判断线的直接落地：持续交付的定义是「自动化到随时可发布，但发布到生产这一步通常需要人工确认」，而 `input` 就是把那个「人工确认点」写进流水线的语法。

```groovy
stage('部署到生产') {
    input {
        message '确认要部署到生产环境吗？'
        ok '确认部署'
        submitter 'ops-admin'
    }
    steps {
        sh './deploy.sh'
    }
}
```

这段的意思是：流水线跑到这个 `stage` 会挂起，等一个被 `submitter` 指定的用户（这里是 `ops-admin`）在 Jenkins 界面上点「确认部署」后才继续执行 `steps`。如果一直没人确认，这个 stage 会一直挂起，所以生产上通常会再包一层 `timeout`，超时自动中止。

一个很直观的对照：**加了 `input` 的流水线是持续交付，去掉 `input`、让部署全自动跑完的才是持续部署**。判断一条流水线做到 CI 还是 CD，看它有没有这个「等人点头」的 `input` 块就够了。

### 逃生舱：script {} 块

声明式也不是万能的。遇到声明式语法覆盖不了的复杂 Groovy 逻辑（比如动态生成一批 stage、复杂的循环计算），声明式允许在 `steps` 里嵌入 `script {}` 块，里面就回到了自由的 Groovy 世界：

```groovy
stage('动态构建') {
    steps {
        script {
            // 这里可以写任意 Groovy，声明式管不到
            def modules = ['patient', 'prescription', 'registration']
            for (m in modules) {
                echo "构建模块：${m}"
            }
        }
    }
}
```

所以「声明式 vs 脚本式」不是非此即彼——**生产上的标准姿势是：主体用声明式保证结构和可读性，个别复杂逻辑局部用 `script {}` 逃生舱兜底**。这也是上一章面试加分点的出处。

### 对比：声明式 vs 脚本式

| 维度 | 脚本式 Scripted | 声明式 Declarative |
|---|---|---|
| 本质 | Groovy 脚本，自由度高 | 固定语法骨架，结构化 |
| 核心结构 | `node { stage {} }` | `pipeline { agent {} stages {} }` |
| 语法校验 | 无，跑到才报错 | 内置校验，保存/加载时可查 |
| 阶段可视化 | 有 | 有，且更结构化 |
| 灵活性 | 高，任意 Groovy | 中，靠 `script {}` 兜底 |
| 学习门槛 | 高（要懂 Groovy） | 低（记住骨架和指令即可） |
| 官方态度 | 可用但非推荐 | 主流推荐写法 |

### Jenkinsfile 从哪来：Pipeline Script from SCM

无论是脚本式还是声明式，把流水线写进文件、放进仓库，都比贴在 Jenkins 界面的「Pipeline Script」文本框里强。笔记里记录了「Pipeline Script from SCM」的配置——选 Git，填仓库地址和分支，再指定脚本路径 `Jenkinsfile`，Jenkins 构建时就从仓库里把这个文件取出来执行：

![流水线定义方式：选择 Pipeline Script from SCM，指定 Git 仓库和脚本路径 Jenkinsfile](https://cdn.nlark.com/yuque/0/2025/png/738210/1751685119823-a2391825-ddd5-4cd6-a824-9e3cf8893b53.png)

这个「把流水线定义放进代码仓库根目录的文件」的做法，正是下一章要讲的 Pipeline as Code 的核心。

> 💬 **面试官**：什么时候该用脚本式，什么时候该用声明式？
>
> ✅ **标准答案**：默认用声明式——它结构清晰、有语法校验、可读性好，是官方推荐的主流写法，适合绝大多数「检出 → 构建 → 测试 → 部署」这种常规流水线。脚本式适合需要大量动态 Groovy 逻辑的场景，比如按参数动态生成 stage、复杂的条件分支和循环。
>
> 🎁 **加分答案**：能补一句「生产上通常不是二选一，而是声明式为主体、`script {}` 块做局部逃生舱」——主体结构清晰，个别复杂逻辑不失灵活性。这比简单地回答「声明式好」要成熟得多。

---

## 🧬 Pipeline as Code：把流水线变成代码（重点）

理解了声明式的语法，还要理解它背后的一个更重要的理念——**Pipeline as Code**。这是 Jenkins 从「能用」到「生产级」的关键一跃，也是本篇文章的题眼。

### Jenkinsfile：一个普通的代码文件

声明式 Pipeline 写好后，放在代码仓库根目录，文件名约定叫 `Jenkinsfile`。它就是一个普通的文本文件，和 `package.json`、`Dockerfile` 平级，跟着业务代码一起被 Git 管理。

「流水线定义是一个受版本控制的文件」这件事，看起来平平无奇，但它带来三个 Freestyle 任务永远做不到的能力。

### 三个直接价值

**第一，变更历史可追溯。** Freestyle 任务的配置改了什么、谁改的、什么时候改的，Jenkins 内部没有历史记录，改错了也没法回退。而 `Jenkinsfile` 在 Git 里，每一次改动都是一次 commit——`git log Jenkinsfile` 就能看到「谁在什么时候改了构建流程、改了什么」。构建流程本身有了和代码同等的可追溯性。

**第二，可以 code review。** 代码要过 PR 评审，`Jenkinsfile` 也可以走同一套流程。一个「把测试阶段删掉」「把部署目标改成生产」的流水线改动，不再能悄悄上线——它得像改业务代码一样，经过同事评审才能合并。这对医疗这类高稳定要求系统的意义尤其大。

**第三，分支可以有各自的流水线逻辑。** 这是最有意思的一点：因为 `Jenkinsfile` 是跟着分支走的，所以 `main` 分支的 `Jenkinsfile` 可以包含生产部署步骤，而 feature 分支的 `Jenkinsfile` 只跑到测试阶段。同一个仓库，不同分支的构建策略天然隔离。

### 从「点选配置」到「配置即代码」的范式升级

把这三条合起来，Pipeline as Code 的本质就很清楚了：**它把流水线配置从「Jenkins 内部的界面数据」升级成了「仓库里的代码」，让构建流程享受代码工程化的一切好处——版本控制、评审、复用、回滚。**

这和 Terraform 的「基础设施即代码（IaC）」是同一类设计理念：Terraform 把「基础设施配置」从云控制台的点点点，变成可版本控制的代码文件，解决了基础设施配置不可追溯、不可评审的问题；`Jenkinsfile` 把「CI/CD 配置」从 Jenkins 界面的点点点，变成可版本控制的代码文件，解决的是同一类问题。理解了这一层，面试里被问「Pipeline as Code 解决了什么」时，你就能从一个更高的视角回答，而不是只背「方便版本控制」这一句。

### 用 when 实现分支差异化

「不同分支不同流水线」具体怎么写？靠上一章讲的 `when` 指令。一个 HIS 前端项目的 `Jenkinsfile` 可以这样组织：

```groovy
pipeline {
    agent any
    stages {
        stage('Checkout') { steps { checkout scm } }
        stage('Lint & Test') { steps { sh 'npm run lint && npm run test' } }
        stage('Build') { steps { sh 'npm run build' } }
        stage('Deploy to Prod') {
            when { branch 'main' }
            steps { sh './deploy-prod.sh' }
        }
    }
}
```

同一个文件，在 `main` 分支上会执行到 `Deploy to Prod`，在 `feature/xxx` 分支上则到 `Build` 就结束了——**一份代码，两种行为，边界由 `when` 声明出来，而不是藏在 Groovy 的 if 里**。

> 💬 **面试官**：「Pipeline as Code」相比传统点选式配置流水线，解决了什么实际问题？
>
> ✅ **标准答案**：传统 Freestyle 任务的配置通过界面点选，存储在 Jenkins 内部，与代码仓库分离，导致三个问题：变更历史不可追溯、无法像代码一样 code review、多环境复用麻烦。Pipeline as Code 把流水线写成仓库里的 `Jenkinsfile`，让构建流程随代码一起版本控制、评审、复用、回滚。
>
> 🎁 **加分答案**：能点出「这是配置即代码（Configuration as Code）理念，和 Terraform 的基础设施即代码是同一类设计思想」——把不可追溯、不可评审的界面配置，升级成可评审、可回滚、可复用的代码。再补一句「不同分支可以有不同流水线逻辑（main 含部署、feature 只测试），由 `when` 声明」，说明你真正用过这个能力。

---

## 🌿 多分支流水线：分支级的自动管理

理解了「每个分支可以有各自的 Jenkinsfile」，下一个自然的问题是：团队有几十个分支在并行开发，难道每个分支都要手动建一个任务吗？多分支流水线（Multibranch Pipeline）就是来回答这个问题的。

### 问题：分支越多，任务配置越是一场灾难

没有多分支流水线时，团队每开一个功能分支，就得去 Jenkins 里手动建一个任务、配 Git 地址、指定分支、关联 Jenkinsfile——分支合并删掉后，还得手动把这个任务删掉，否则它就变成一堆无人维护的死任务。几十个人的团队、几十个并行分支，这套重复劳动会迅速失控。

### 方案：Multibranch Pipeline 自动扫描

Multibranch Pipeline 是一种专门的任务类型。你只创建一个 Multibranch 任务，配置一次「扫描哪个 Git 仓库」，之后 Jenkins 会**自动扫描这个仓库的所有分支**，为每个包含 `Jenkinsfile` 的分支自动创建一个子任务，分支被删除后自动清理对应子任务。

下面这张笔记里的「新建任务」截图，红框里那个「多分支流水线（Multibranch Pipeline）」选项，描述写得很清楚——「仓库中检测到的分支创建一系列流水线」：

![新建任务界面：选择多分支流水线类型，Jenkins 会自动为仓库中检测到的分支创建一系列流水线](https://cdn.nlark.com/yuque/0/2021/png/738210/1634012311097-79e37603-e504-44c1-b8eb-ff9deedbd98a.png)

创建 Multibranch 任务后，配置里填好 Git 仓库地址和凭据，Jenkins 会周期性扫描分支。新建一个 `feature/xxx` 分支并推送后，下次扫描（或手动点「立即扫描」）就会自动在任务里出现这个分支的子流水线；合并删除这个分支后，对应的子流水线也会被自动清理。

### 自动管理的机制

多分支流水线之所以能自动化，是因为它把「任务」和「分支」绑定起来了：

- **发现分支**：Jenkins 定期（可配置）访问 Git 仓库，拿到当前所有分支和 PR 列表。
- **筛选**：只对包含 `Jenkinsfile` 的分支建子任务，没有 Jenkinsfile 的分支会被跳过。
- **建任务**：为每个符合条件的分支自动创建一个子流水线任务，逻辑就来自该分支的 `Jenkinsfile`。
- **清理**：分支合并/删除后，Jenkins 在扫描时发现分支不存在了，自动移除对应子任务。

这套机制消除的正是「每建一个分支就手动配一个新任务」的重复劳动。它和 `when` 指令配合，就成了团队多分支并行开发的标准实践：**所有分支共用一份 `Jenkinsfile`，靠 `when { branch }` 区分不同分支该跑到哪一步，靠 Multibranch 自动管理每个分支的子任务**。

一个实际的医疗场景：HIS 前端团队同时有 `main`（生产）、`develop`（集成分支）、若干个 `feature/xxx` 和 `bugfix/xxx` 分支。配一个 Multibranch 任务后，开发者的每次提交都在自己的分支上自动构建测试，`develop` 分支额外做集成测试，`main` 分支才走完整构建 + 镜像推送 + 部署。没有任何人工「配任务」环节。

> 💬 **面试官**：多分支流水线是怎么自动管理多个分支各自的构建任务的？
>
> ✅ **标准答案**：Multibranch Pipeline 是一种任务类型，只配置一次 Git 仓库，Jenkins 会周期性扫描该仓库的所有分支，为每个包含 `Jenkinsfile` 的分支自动创建子流水线任务，分支删除后自动清理对应子任务。它消除了「每新建一个分支就手动配一个新任务」的重复劳动，是团队多分支并行开发的标准实践。
>
> 🎁 **加分答案**：能补一句「多分支通常配合 `when { branch }` 使用——所有分支共用一份 Jenkinsfile，用 `when` 声明不同分支跑到哪一步」，再提一句「分支扫描可以手动触发（立即扫描），也可以配置周期自动扫描」。这体现你把多分支和分支差异化两个能力串起来了。

---

## 🐳 在 Pipeline 里集成 Docker 构建

CI/CD 和容器化几乎是绑定的。上一篇结尾提到容器化流程「一次打包、到处运行」，这一章讲怎么在 Jenkins 流水线里完成「打包成镜像、推送到仓库」这一步。

### 破除迷思：docker build 就是普通 shell 命令

先说一个重要的认知：**在 Jenkins 里执行 `docker build` / `docker push`，本质上就是普通的 shell 命令调用，不存在什么「Jenkins 专属 Docker 集成魔法」。** 只要 Agent 机器上装了 Docker，你在 `steps` 里 `sh 'docker build ...'`，它就是在调 Agent 机器上的 Docker 客户端，和你在自己电脑终端敲 `docker build` 一模一样。

笔记里记录了一套完整的「Jenkins+Docker 实现持续集成」流水线，正是这么干的——四个 stage：检出代码、Maven 打包、构建并推送镜像、部署容器：

```groovy
node ("webserver") { 
    stage('Git Checkout') { 
        checkout([$class: 'GitSCM', branches: [[name: '$Tag']], doGenerateSubmoduleConfigurations: false, extensions: [], submoduleCfg: [], userRemoteConfigs: [[url: 'git@192.168.0.219:/home/git/solo.git']]])
    }
    stage('Maven Build') {
        sh '''
        export JAVA_HOME=/usr/local/jdk1.8
        /usr/local/maven3.5/bin/mvn clean package -Dmaven.test.skip=true
        '''
    }
    stage('Build and Push Image') {
        sh '''
        REPOSITORY=192.168.0.2/project/dev-docker:${Tag}
        cat > Dockerfile << EOF
        FROM 192.168.0.2/library/tomcat-85:latest
        RUN rm -rf /usr/local/tomcat/webapps/ROOT
        COPY target/*.war /usr/local/tomcat/webapps/ROOT.war
        CMD ["catalina.sh", "run"]
        EOF
        docker build -t $REPOSITORY .
        docker login -u registry-user -p <password> 192.168.0.2
        docker push $REPOSITORY
    '''
    }
    stage('Deploy to Docker') {
        sh '''
        REPOSITORY=192.168.0.2/project/dev-docker:${Tag}
        docker rm -f dev-docker || true
        docker image rm $REPOSITORY || true
        docker login -u registry-user -p <password> 192.168.0.2
        docker container run -d --name dev-docker -v /usr/local/jdk1.8:/usr/local/jdk -p 88:8080 $REPOSITORY
        '''
    }
}
```

（笔记原文里 `docker login` 的账号密码是明文写死的，这里替换成了占位符——这正是下面要讲的「凭证安全」问题的反面教材。）

这段流水线把「集成 Docker 构建」的完整动作都串起来了：`Build and Push Image` 阶段先现场生成一个 `Dockerfile`（基于 tomcat 基础镜像，拷入 war 包），再 `docker build`、`docker login`、`docker push`；`Deploy to Docker` 阶段在目标机器上拉镜像、删旧容器、`docker run` 起新容器。全程都是普通 shell，没有魔法。

### 两个真实的工程问题

脚本本身简单，但生产上真正要解决的是两个工程问题。

**问题一：Agent 自己就是个容器时，怎么在里面跑 Docker？**

如果 Jenkins Agent 是宿主机上的一台裸机/虚拟机，那上面的 `docker build` 没有任何障碍。但现代很多 Jenkins 部署是容器化的——Jenkins Master 跑在 Docker 容器里，Agent 也是动态拉起的容器。这时问题就来了：**容器里没有 Docker 守护进程，`docker build` 会报「连不上 Docker daemon」。** 要在「容器里跑 Docker」，主流有两套方案：

- **挂载宿主机 Docker socket（socket mount）**：把宿主机的 `/var/run/docker.sock` 挂载进 Agent 容器，容器里的 Docker 客户端直接操作宿主机的 Docker 守护进程。优点是**快、简单**——因为本质就是宿主机在构建，没有额外的守护进程开销。缺点是**安全性差**——`docker.sock` 是宿主机 root 权限 Docker 守护进程的入口，挂载它就等于给了构建容器「宿主机 root 等价权限」，任何能在构建里执行的代码都可以起一个特权容器、挂载宿主机文件系统，把整台机器拿下。
- **Docker-in-Docker（DinD）**：在容器里再跑一个独立的 Docker 守护进程（通常用 `docker:dind` 镜像做 sidecar），构建操作全在这个内层 Docker 里进行。优点是**隔离性好**——构建不再直接接触宿主机的守护进程，内层容器相互隔离。缺点是**慢、配置复杂**——内层守护进程需要特权模式（`--privileged`）才能跑，而且存储驱动、缓存、清理都是额外的坑，老派观点（Docker 官方团队也说过）不推荐把 DinD 当 CI 默认方案，它最初是为了「构建 Docker 自己」才造的。

两者的权衡一句话总结：**socket 挂载快但等于交出宿主机 root，DinD 隔离好但慢且要特权模式。** 具体怎么选，取决于你对「构建速度」和「安全隔离」的取舍。还有一条更现代的第三条路——用 Kaniko、Buildah 这类「无守护进程」的镜像构建工具，它们不依赖 Docker daemon，在受限环境（比如 Kubernetes Pod 里）也能构建镜像，是「既要隔离又不想要特权容器」时的选择。

**问题二：镜像仓库的登录凭证怎么安全传给构建脚本？**

注意上面笔记流水线里的 `docker login -u registry-user -p <password>`——如果真把密码明文写进 `Jenkinsfile`，那这个密码就进了 Git 仓库，所有能看到代码的人都能看到它。这正是「密钥硬编码」的反面教材。

正确做法是用 **Jenkins Credentials 机制**：把镜像仓库的用户名密码存成一条凭据（Credentials），在流水线里用 `withCredentials`（来自 Credentials Binding 插件）把它注入成环境变量，构建脚本只读环境变量，密码本身永远不落进代码：

```groovy
stage('推送镜像') {
    steps {
        withCredentials([usernamePassword(
            credentialsId: 'his-registry',
            usernameVariable: 'REGISTRY_USER',
            passwordVariable: 'REGISTRY_PASS'
        )]) {
            sh '''
                echo "$REGISTRY_PASS" | docker login -u "$REGISTRY_USER" --password-stdin registry.his-hospital.com
            '''
            sh 'docker push registry.his-hospital.com/his-web:latest'
        }
    }
}
```

这样 `Jenkinsfile` 里只有凭据 ID（`his-registry`），真正的账号密码存在 Jenkins 的凭据库里，构建时由 Jenkins 注入环境变量，脚本用完即弃。这呼应了上一篇讲插件体系时说的 Credentials 插件的作用：**统一管理登录凭据，避免密钥明文写进配置。**

> 💬 **面试官**：在 Jenkins Agent 容器里执行 Docker 构建，有哪些常见的技术方案和权衡？
>
> ✅ **标准答案**：有两套主流方案。一是挂载宿主机 Docker socket——把 `/var/run/docker.sock` 挂进 Agent 容器，容器里的 Docker 客户端直接操作宿主机守护进程，优点是快、简单，缺点是安全性差，等于给构建容器宿主机 root 等价权限；二是 Docker-in-Docker——在容器里再跑一个独立 Docker 守护进程，优点是隔离性好，缺点是慢、需要特权模式、配置复杂。此外还有 Kaniko、Buildah 这类无守护进程的构建工具，适合受限环境。
>
> 🎁 **加分答案**：能点出「docker build 本质就是普通 shell 命令，没有 Jenkins 专属魔法，难的是容器内跑 Docker 和凭证安全这两个工程问题」，再补一句「镜像仓库凭证应该用 Jenkins Credentials + withCredentials 注入环境变量，而不是硬编码进 Jenkinsfile」。这体现你分得清「会用命令」和「懂生产工程」的区别。

---

## 📮 `post` 块：把结果处理与构建流程分离

回到脚本式最大的痛点——状态处理靠 `try/catch` 和业务逻辑纠缠。声明式 Pipeline 用 `post` 块优雅地解决了这个问题。

### 条件：在不同构建结果下执行

`post` 块写在 `pipeline {}` 里（也可以写在单个 `stage` 里），它内部按「构建结果」分成若干条件子块，每个子块只在对应结果出现时执行：

```groovy
pipeline {
    agent any
    stages {
        stage('Build') { steps { sh 'npm run build' } }
    }
    post {
        success {
            echo '构建成功，触发后续动作'
        }
        failure {
            echo '构建失败，发送告警通知'
        }
        always {
            echo '无论成功失败，收尾清理临时文件'
        }
    }
}
```

常用的条件有这几个，各自触发时机不同：

| 条件 | 触发时机 |
|---|---|
| `always` | 无论结果如何，最后都执行（收尾清理的固定选择） |
| `success` | 构建成功时执行 |
| `failure` | 构建失败时执行（发告警的固定选择） |
| `unstable` | 构建结果「不稳定」时（如测试失败但构建本身成功） |
| `aborted` | 构建被手动中止时执行 |
| `unsuccessful` | 构建结果为失败、不稳定或中止时执行（非 success 的并集） |
| `changed` | 当前结果和上次构建结果不同时执行 |
| `cleanup` | 无论结果如何，在其他 `post` 之后执行（最晚的收尾） |

### 设计动机：结构化的分离

`post` 块的设计动机，就是把**「构建流程本身」**和**「构建结果的后续处理」**结构化地分离开。

脚本式里，判断「这次构建成没成、要不要发告警」得用 `try/catch` 包裹整个流程，状态判断逻辑和业务逻辑混在一起；声明式里，`stages` 只负责「干正事」，`post` 只负责「根据结果干后续」，两者各司其职、互不干扰。这省去了脚本式写法里到处充斥 `try/catch` 判断构建状态的重复代码。

### 落进 post 块：邮件告警

上一篇讲插件体系时提到的邮件通知（Email Extension 插件），在声明式流水线里最常见的落点就是 `post { failure {} }`：

```groovy
post {
    failure {
        emailext(
            subject: "HIS 前端构建失败：${env.JOB_NAME} #${env.BUILD_NUMBER}",
            body: '构建失败，请查看 Jenkins 控制台日志',
            to: 'frontend-team@his-hospital.com'
        )
    }
    always {
        // 清理工作区，避免残留文件影响下次构建
        cleanWs()
    }
}
```

`emailext` 是 Email Extension 插件提供的步骤，只在 `failure` 时触发——**构建失败自动发邮件，成功不发**，这就是「结构化结果处理」最直观的价值：你不用在 Groovy 里写 `if (currentBuild.result == 'FAILURE')` 这种判断，`post { failure }` 直接声明了这个意图。

> 💬 **面试官**：`post` 块解决了什么问题？`always` 和 `failure` 分别在什么时候触发？
>
> ✅ **标准答案**：`post` 块把「构建流程本身」和「构建结果的后续处理」结构化分离。它内部按构建结果分条件：`always` 无论成功失败都执行，常用于收尾清理；`failure` 只在构建失败时执行，常用于发告警；还有 `success`、`unstable`、`changed`、`cleanup` 等条件。这避免了脚本式写法里用 `try/catch` 判断构建状态的重复代码。
>
> 🎁 **加分答案**：能点出「`always` 和 `cleanup` 的区别——`always` 在结果已定后、`cleanup` 之前执行，`cleanup` 是最晚的收尾」这类细节，或者补一句「`post` 块除了写在 pipeline 级，还能写在单个 stage 级，控制粒度更细」。说明你真的读懂过官方语法，而不只是知道有这么个东西。

---

## 🏥 实战：一个 HIS 前端项目的完整声明式流水线

把前面所有章节串起来，落成一个真实场景。假设 HIS（医院信息系统）前端项目（React/Next 应用），要求代码提交后自动完成：**检出代码 → 安装依赖 → lint + typecheck → 单元测试 → 构建 → 构建 Docker 镜像 → 推送镜像 → 触发部署**，失败时发告警。

### 完整的声明式 Jenkinsfile

对应的声明式 `Jenkinsfile` 长这样：

```groovy
pipeline {
    agent any

    environment {
        IMAGE_REPO = 'registry.his-hospital.com/his-web'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('检出代码') {
            steps {
                checkout scm
            }
        }

        stage('安装依赖') {
            steps {
                sh 'npm ci'
            }
        }

        stage('代码检查') {
            parallel {
                stage('lint') {
                    steps { sh 'npm run lint' }
                }
                stage('typecheck') {
                    steps { sh 'npm run typecheck' }
                }
            }
        }

        stage('单元测试') {
            steps {
                sh 'npm run test -- --coverage'
            }
        }

        stage('构建') {
            steps {
                sh 'npm run build'
            }
        }

        stage('构建 Docker 镜像') {
            steps {
                sh "docker build -t ${IMAGE_REPO}:${IMAGE_TAG} ."
            }
        }

        stage('推送镜像') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'his-registry',
                    usernameVariable: 'REGISTRY_USER',
                    passwordVariable: 'REGISTRY_PASS'
                )]) {
                    sh '''
                        echo "$REGISTRY_PASS" | docker login -u "$REGISTRY_USER" --password-stdin registry.his-hospital.com
                    '''
                    sh "docker push ${IMAGE_REPO}:${IMAGE_TAG}"
                }
            }
        }

        stage('触发部署') {
            when { branch 'main' }
            steps {
                sh './deploy.sh'
            }
        }
    }

    post {
        failure {
            echo '流水线失败，发送告警通知给前端团队'
        }
        always {
            echo '无论成败，清理工作区'
        }
    }
}
```

### 逐段讲：每个写法为什么这么排

**`environment` 里声明镜像地址和 tag。** 镜像仓库地址 `registry.his-hospital.com/his-web` 和 tag（这里用构建编号 `BUILD_NUMBER`）统一声明成环境变量，后面构建和推送两个 stage 复用同一份，改地址只改一处。这是声明式「声明一次、多处复用」的典型用法。

**阶段顺序：失败越快发现越好。** 把 `安装依赖 → lint/typecheck → 单测` 排在 `构建` 前面，是有意的：静态检查是最快、最容易失败的一环，让它先跑，一个 lint 错误几秒内就能反馈，不用等后面耗时更长的构建和镜像打包。这个「按反馈速度排阶段」的原则，是流水线设计的通用经验。

**`parallel` 让 lint 和 typecheck 并行。** 这两个检查互不依赖，声明式的 `parallel` 块让它们同时跑，节省一半等待时间。`parallel` 是声明式对「并行执行」的结构化表达，比脚本式里手写并行逻辑清晰得多。

**`npm ci` 而不是 `npm install`。** `npm ci` 严格按照 `package-lock.json` 安装，是可复现构建（CI 环境的标准选择），`npm install` 会顺带更新 lock 文件，CI 里可能导致「本地能过、CI 环境依赖版本漂移」的问题。

**`checkout scm` 一步完成检出。** 在 Multibranch 任务里，`checkout scm` 会自动检出「触发本次构建的那个分支」，你不用写死分支名——这也是多分支流水线能一份 Jenkinsfile 管所有分支的原因。

**镜像构建和推送分开，推送前用 `withCredentials` 登录。** 构建镜像不需要登录，只有 `docker push` 之前才需要 `docker login`。凭证用 Credentials + `withCredentials` 注入环境变量，密码不落进代码——就是上一章讲的那套。

**`when { branch 'main' }` 卡住部署。** `触发部署` 阶段只在 `main` 分支执行，feature 分支跑到「推送镜像」为止。配合多分支流水线，`main` 走完整链路到生产，开发分支只做构建验证。

**`post { failure }` 兜底告警。** 任何一个 stage 失败，都会触发 `post { failure }` 发告警；`post { always }` 保证无论成败都清理工作区。整条流水线不需要一个 `try/catch`。

### 实践演示与验证

把这份 `Jenkinsfile` 放到 HIS 前端仓库根目录，然后这样验证：

1. **配成 Multibranch Pipeline**：在 Jenkins 里创建一个多分支流水线任务，填 Git 仓库地址和凭据，点「立即扫描」。Jenkins 会扫描出 `main` 分支并自动创建子流水线。
2. **验证分支自动识别**：新建一个 `feature/registration-page` 分支并推送，回到 Jenkins 点「立即扫描」，任务列表里自动多出这个分支的子流水线；合并删除该分支后再扫描，对应子流水线自动消失。
3. **故意注入 lint 错误**：在某次提交里故意写一个 ESLint 必报的错误（比如定义未使用的变量），推送触发构建，观察 Stage View 里 `lint` 那个 stage 变成红色，整个流水线在「代码检查」这一步失败，后面的构建、镜像、部署全部跳过，`post { failure }` 触发告警。

这套验证走下来，你就能直观看到声明式流水线的几个价值落地：**阶段可视化标红、失败快速反馈、失败后的结构化告警**。

### 和前面系列的关系

这条流水线其实是把前面十几篇串起来的枢纽：`npm ci`/`lint`/`test` 是前端工程化的常规动作；`docker build` 背后是第 10、11 篇讲的镜像分层和多阶段构建（生产上 `Dockerfile` 应该用多阶段构建精简镜像，`npm run build` 的产物再 `COPY --from=builder` 到运行时镜像）；推送到镜像仓库后，下一篇开始的 Kubernetes 系列会从仓库拉镜像、创建 Pod、滚动更新。**Jenkins Pipeline 是「代码提交」和「容器编排」之间的那座桥。**

> 💬 **面试官**：完整流水线从检出到部署，为什么这么排每个阶段的顺序？
>
> ✅ **标准答案**：核心原则是「失败越快反馈越好」。静态检查（lint/typecheck）和单元测试是最快、最容易失败的一环，排在构建和镜像打包前面，让错误在几秒内反馈，而不是等耗时更长的构建跑完才发现。构建镜像和推送分开，推送前才 `docker login`，凭证用 Credentials 注入不落代码；`when { branch 'main' }` 让生产部署只发生在主分支；`post { failure }` 结构化兜底告警，全程不需要 try/catch。
>
> 🎁 **加分答案**：能补一句「`npm ci` 按 lock 文件可复现安装、`checkout scm` 在 Multibranch 下自动检出触发分支、互不依赖的检查用 `parallel` 并行」这些细节，说明你不只会背流程，还知道每个具体写法背后的工程考量。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| 脚本式 vs 声明式 | 脚本式是 Groovy 自由脚本，声明式是固定语法骨架，默认用声明式 | 高 |
| `script {}` 逃生舱 | 声明式里嵌入任意 Groovy 逻辑的兜底手段 | 中 |
| `agent` 三种取值 | `any` / `label` / `docker`，声明在哪跑、什么环境跑 | 中 |
| `when` 指令 | 条件执行 stage，是分支差异化流水线的语法基础 | 高 |
| Pipeline as Code | `Jenkinsfile` 进仓库，配置可追溯、可评审、可复用，类比 IaC | 高 |
| 多分支流水线 | 自动扫描分支、为含 Jenkinsfile 的分支建子任务、删除自动清理 | 高 |
| Docker 构建集成 | `docker build` 就是 shell 命令，难在容器内跑 Docker 和凭证安全 | 中 |
| DinD vs socket 挂载 | socket 挂载快但给宿主机 root，DinD 隔离好但慢且要特权 | 高 |
| 凭证安全 | Credentials + `withCredentials` 注入环境变量，不硬编码进 Jenkinsfile | 高 |
| `post` 块 | 按 always/success/failure 等结果条件做后续处理，替代 try/catch | 高 |

---

## 📝 留个问题

一条流水线的「推送镜像」阶段里，`docker login` 的密码能不能直接写进 `Jenkinsfile`？

先别急着答「不能」。想一想：如果这个仓库是私有仓库，只有团队成员能看到，硬编码的风险到底在哪？`git log` 里会留下什么？如果密码泄露了，你该怎么让泄露的密码失效、并保证流水线不停摆？顺着「凭证为什么不进代码」往深处想，你会发现它不只是「安全问题」，更是一套「密钥生命周期管理」的工程实践——这会在后续的 Kubernetes Secret 那一篇里再展开。

---

## 参考资料

- Jenkins Pipeline Syntax（声明式 Pipeline 各语法块的完整参考），https://www.jenkins.io/doc/book/pipeline/syntax/
- Using a Jenkinsfile（Pipeline as Code 的设计理念与最佳实践），https://www.jenkins.io/doc/book/pipeline/jenkinsfile/
- Multibranch Pipeline（多分支流水线的自动发现与管理机制），https://www.jenkins.io/doc/book/pipeline/multibranch/

---

> 🔖 这是「前端运维深度拆解」系列的第 15 篇。上一篇：《Jenkins 核心概念全解：CI/CD 理念、Master-Agent 架构与插件体系》；下一篇预告：《Kubernetes 核心概念：架构组件、Pod-Deployment-Service 与命名空间》。
