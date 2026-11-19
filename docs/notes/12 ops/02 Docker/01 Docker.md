# 部署软件的问题
+ 如果想让软件运行起来要保证操作系统的设置，各种库和组件的安装都是正确的。
+ 热带鱼&冷带鱼，冷水鱼适应的水温在5-30度，而热带鱼只能适应22-30度水温，低于22度半小时就冻死了。

# 虚拟机
+ 虚拟机(Virtual Machine)就是带环境安装的一种解决方案，它可以在一种操作系统里面运行另一种操作系统。
    - 资源占用多
    - 冗余步骤多
    - 启动速度慢

# Linux容器
+ 由于虚拟机存在这些缺点，Linux发展出另一种虚拟化技术：Linux容器(Linux Containers，缩写为LXC)。
+ Linux容器不是虚拟一个完整的操作系统，而是对进程进行隔离，或者说，在正常进程的外面套了一个保护层。对于容器里面的进程来说，它接触到的各种资源都是虚拟的，从而实现与底层系统的隔离。
    - 启动快
    - 占用资源少
    - 体积小

# Docker是什么
+ Docker属于Linux容器的一种封装，提供简单易用的容器使用接口。它是目前最流行的Linux容器解决方案。
+ Docker将应用程序与该程序的依赖，打包在一个文件里面。运行这个文件，就生成一个虚拟容器，程序在这个虚拟容器里运行，就好像在真实的物理机上运行一样。

# Docker和KVM
+ 启动时间
    - Docker秒级启动
    - KVM分钟级启动
+ 轻量级，容器镜像通常以M为单位，虚拟机以G为单位，容器资源占用小，要比虚拟机部署更快速。
    - 容器共享宿主机内核，系统级虚拟化，占用资源少，容器性能基本接近物理机。
    - 虚拟机需要虚拟化一些设备，具有完整的OS，虚拟机开销大，因而降低性能，没有容器性能好。
+ 安全性
    - 由于共享宿主机内核，只是进程隔离，因此隔离性和稳定性不如虚拟机，容器具有一定权限访问宿主机内核，存在一定安全隐患。
+ 使用要求
    - KVM基于硬件的完全虚拟化，需要硬件CPU虚拟化技术支持。
    - 容器共享宿主内核，可运行在主机的Linux的发行版，不用考虑CPU是否支持虚拟化技术。

# Docker应用场景
+ 节省项目环境部署时间
    - 单项目打包
    - 整套项目打包
    - 新开源技术
+ 环境一致性
+ 持续集成
+ 微服务
+ 弹性伸缩

# Docker体系结构
+ containerd是一个守护进程，使用runc管理容器，向Docker Engine提供接口
+ shim只负责管理一个容器
+ runc是一个轻量级工具，只用来运行容器

<!-- 这是一张图片，ocr 内容为：DockerClient Image DockerEngine Repository Containerd shi shi shi shim runC runC docker体系结构图 runC runC -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632323884831-301a419f-6ffa-46ab-93fa-ddd773110e4c.png)

# Docker内部组件
+ namespaces：命名空间，Linux内核提供的一种对进程资源隔离的机制，例如进程、网络、挂载等资源。
+ cgroups：控制组，Linux内核提供的一种限制资源的机制，例如CPU、内存等资源。
+ unonFS：联合文件系统，支持将不同位置的目录挂载到同一虚拟文件系统，形成一种分层的模型。

# Docker安装
+ Docker分企业版(EE)和社区版(CE)
+ [CentOS](https://docs.docker.com/engine/install/centos/)
+ [hub.docker](https://hub.docker.com/)

## CentOS安装
### <font style="color:rgb(51, 51, 51);">安装</font>
```shell
yum install -y yum-utils   device-mapper-persistent-data   lvm2
yum-config-manager   --add-repo   https://download.docker.com/linux/centos/docker-ce.repo
yum install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

### <font style="color:rgb(51, 51, 51);">启动</font>
```shell
systemctl start docker
```

### <font style="color:rgb(51, 51, 51);">查看docker版本</font>
```shell
$ docker version
$ docker info
```

### <font style="color:rgb(51, 51, 51);">卸载</font>
```shell
docker info
yum remove docker
rm -rf /var/lib/docker
```

## Mac安装
### 使用 Homebrew 安装
+ [Homebrew](https://brew.sh/)的 [Cask](https://github.com/Homebrew/homebrew-cask)已经支持 Docker Desktop for Mac，因此可以很方便的使用 Homebrew Cask 来进行安装：

```shell
brew install --cask docker 
```

### 手动下载安装
+ 如果需要手动下载，请点击以下 [链接](https://desktop.docker.com/mac/main/amd64/Docker.dmg) 下载 Docker Desktop for Mac。
+ 如果你的电脑搭载的是 M1 芯片（arm64 架构），请点击以下 [链接](https://desktop.docker.com/mac/main/arm64/Docker.dmg) 下载 Docker Desktop for Mac。你可以在 [官方文档](https://docs.docker.com/docker-for-mac/apple-silicon/) 查阅已知的问题。
+ 如同 macOS 其它软件一样，安装也非常简单，双击下载的 .dmg 文件，然后将那只叫 [Moby](https://www.docker.com/blog/call-me-moby-dock/) 的鲸鱼图标拖拽到 Application 文件夹即可（其间需要输入用户密码）。

<!-- 这是一张图片，ocr 内容为：Docker DROP DRAG& Applications Docker -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632324524061-adc05837-88c5-418a-a321-e612c471bfe6.png)

### 启动
+ 从应用中找到 Docker 图标并点击运行。

<!-- 这是一张图片，ocr 内容为：搜索 11月 12 信息 提醒事项 通讯录 日历 en PhotoBooth Docker iTunes AppStore @e 3.141593 Dictionary AC Aa 9 8 E会 7 6 5 4 3 2 计算器 其他 词典 MissionControl -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632324584696-4b3312b4-9d52-4609-b409-d2a23fe5f987.png)

+ 运行之后，会在右上角菜单栏看到多了一个鲸鱼图标，这个图标表明了 Docker 的运行状态。

<!-- 这是一张图片，ocr 内容为：拼*口 吻Q -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632324795550-fb7d009b-8485-4a8e-8140-971a4b6b093f.png)  
<font style="color:rgb(36, 36, 36);">- 每次点击鲸鱼图标会弹出操作菜单。</font>

<!-- 这是一张图片，ocr 内容为：拼 O kerDesktopisrunning Docker DAshboard 30 Preferences... CheckforUpdates... Troubleshoot AboutDockerDesktop Documentation QuickStartGuide DockerHub lotosv2010 Kubernetes MR Restart QuitDockerDesktop 2Q -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632324734066-f57248cd-b61c-40ac-835c-3b2b71ab1bcb.png)

### 查看版本
```shell
docker --version
```

### 卸载
+ From the Docker menu, select **Troubleshoot** and then select **Uninstall**。
+ Click **Uninstall** to confirm your selection。

<!-- 这是一张图片，ocr 内容为：拼* DockerDesktopisrunning DAshboard 3e preferences... CheckforUpdates... Troubleshoot AboutDockerDesktop Documentation QuickStartGuide DockerHub lotosv2010 Kubernetes 3R Restart QuitDockerDesktop 3Q -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632325661879-53e14d21-236b-4533-aae9-6e06fb4decbd.png)

<!-- 这是一张图片，ocr 内容为：lotosy2010 Upgrade docker Troubleshoot RestartDockerDesktop Restart Allcontainersandsettingswillbepreserved. Support Getsupport GethelpwithDockerDesktop ReserKubernetescluster ReserKubernetescluster AllstacksandKubernetesresourceswillbedeleted. Clean/Purgedata clean/Purgedata Thiswilsolveproblemswithdiskcoruptionkgneing Resettofactorydefaults Resettofactorydefaults Allsettingsanddatawillberemoved. Uninstall Uninstall weresorrytoseeyougo.thiscompletelyuninstallsDockeDeskP -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632325684901-bc9e9d19-1f4d-4825-99c6-55be345aa18e.png)

# Docker架构
<!-- 这是一张图片，ocr 内容为：DOCKERHOST Client Registry dockerbuild Dockerdaemon dockerpull lmages Containers NGINX dockerrun -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632323922139-7b14c574-07e1-454f-b796-a2febd0d6f3d.png)

<!-- 这是一张图片，ocr 内容为：宿主机文件系统内容 /var/lib/docker/containers/<id>/hosts /var/lib/docker/containers/<id>/hostname var/lib/docker/containers/<id>/resolv.conf 容器进程 只写读写层 mount mount /etc/hosts,hostsnameresolv.conf yvar/lib/docker/volumes/kid>/_data data 宿主机文件系统内容 Read-writeLayer(读写层) resolv.conf hosts lnitLayer(RO) 单层镜像内容为空 hostname...挂载点 ison 修改镜像json文件 CMD[:/run.sh"] RO json voLUME/data RO 镜像 run.sh Dockerfile生成 ADDrun.sh/ RO FROMubuntu:14.04 RO Docker容器文件系统 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632326152939-70cfe779-b8a9-4ecf-9680-c72136612d5d.png)

# 镜像加速
+ <font style="color:rgb(36, 36, 36);">对于使用 macOS 的用户，在任务栏点击 Docker Desktop 应用图标 -> </font>Perferences<font style="color:rgb(36, 36, 36);">，在左侧导航菜单选择 </font>Docker Engine<font style="color:rgb(36, 36, 36);">，在右侧像下边一样编辑 json 文件。修改完成之后，点击 </font>Apply & Restart<font style="color:rgb(36, 36, 36);"> 按钮，Docker 就会重启并应用配置的镜像地址了。</font>

```shell
{
  "builder": {
    "gc": {
      "defaultKeepStorage": "20GB",
      "enabled": true
    }
  },
  "experimental": false,
  "registry-mirrors": [
    "https://docker.registry.cyou",
    "https://docker-cf.registry.cyou",
    "https://dockercf.jsdelivr.fyi",
    "https://docker.jsdelivr.fyi",
    "https://dockertest.jsdelivr.fyi",
    "https://mirror.aliyuncs.com",
    "https://dockerproxy.com",
    "https://mirror.baidubce.com",
    "https://docker.m.daocloud.io",
    "https://docker.nju.edu.cn",
    "https://docker.mirrors.sjtug.sjtu.edu.cn",
    "https://docker.mirrors.ustc.edu.cn",
    "https://mirror.iscas.ac.cn",
    "https://docker.rainbond.cc"
  ]
}
```

+ <font style="color:rgb(36, 36, 36);">执行 </font>$ docker info<font style="color:rgb(36, 36, 36);">，如果从结果中看到了如下内容，说明配置成功。</font>

```shell
Registry Mirrors:
  https://hub-mirror.c.163.com/
  https://mirror.baidubce.com/
```

<!-- 这是一张图片，ocr 内容为：飞31 robin@gaowenbideMacBook-Po.~ Kernel Version:5.10.25-Linuxkit OperatingSystem:DockerDesktop oSType:Linux :x86-64 Architecture:> CPUS:2 TotalMemory:1.942GiB Name:docker-desktop ID:RIPQ:JXPC:JD4A:CGJYLLU:RJG:E: :/ar/lib/docker DockerRootDir:人 DebugMode:true FiLeDescriptors:62 Goroutines:65 SystemTim:2021-09-22T15:43:12.376193127Z EventsListeners:5 HTTPProxy:http.docker.internal:3128 HTTPSProxy:http.docker.internal:3128 Registry:https://index.docker.io/v1/ Labels: Experimental:false InsecureRegistries 127.0.0.0/8 RegistryMirrors: https://hub-mirror.c.163.com https://mirror.baidubce.com LiveRestoreEngbled:false gaowenbindeMacBook-Pro -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632326376280-40301864-816e-48cd-a077-1e38c8ee1c7f.png)

# Image镜像
+ Docker把应用程序及其依赖，打包在image文件里面，只是通过这个文件，才能生成Docker容器。
+ image文件可以看作是容器的模版。
+ Docker根据image文件生成容器的实例。
+ 同一个image文件，可以生成多个同时运行的容器实例。
+ 镜像不是一个单一的文件，而是有多层。
+ 容器其实就是在镜像的最上面加了一层读写层，在运行容器里做的任何文件改动，都会写到这个读写层里，如果容器删除了，最上面的读写层也就删除了，改动也就丢失了。
+ 我们可以通过 docker history <ID/NAME> 查看镜像中各个层内容大小，每层对应着 Dockerfile 中的一条指令。

## 命令
| 命令 | 含义 | 案例 |
| --- | --- | --- |
| ls | 查看全部镜像 | docker image ls |
| search | 查找镜像 | docker search [imageName] |
| history | 查看镜像历史 | docker history [imageName] |
| inspect | 显示一个或多个镜像详细信息 | docker inspect [imageName] |
| pull | 拉取镜像 | docker pull [imageName] |
| push | 推送一个镜像到镜像仓库 | docker push [imageName] |
| rmi | 删除镜像 | docker rmi [imageName] docker image rmi 2 |
| prune | 移除未使用的镜像，没有被标记或补任何容器引用 | docker image prune |
| tag | 标记本地镜像，将其归入某个仓库 | docker image tag [imageName][username]/[repository]:[tag] |
| export | 导出容器文件系统tar归档文件创建镜像 | docker export -o mysqlv1.tar a404c6c174a2 |
| import | 导入容器快照文件系统tar归档文件创建镜像 | docker import mysqlv1.tar test/mysql:v2 |
| save | 保存一个或多个镜像到一个tar归档或标准输入 | dockr save -o mysqlv2.tar test/mysqlv2:v3 |
| load | 加载镜像存储文件来自tar归档或标准输入 | docker load -i mysqlv2.tar |
| build | 根据Dockerfile构建镜像 |  |


> 用户既可以使用docker load 来导入镜像存储文件到本地镜像库，也可以使用docker import 来导入一个容器快照到本地镜像库。这两者的区别在于容器快照文件将丢弃所有的历史记录和元数据信息(即仅保存容器当时的快照状态)，而镜像存储文件将保存完整记录，体积也要大，此外，从容器快照文件导入时可以重新指定标签等元数据信息。
>

## 查看镜像
```shell
docker image ls
```

| 字段 | 含义 |
| --- | --- |
| REPOSITORY | 仓库地址 |
| TAG | 标签 |
| IMAGE ID | 镜像ID |
| CREATED | 创建时间 |
| SIZE | 镜像大小 |


## 查找镜像
```shell
docker search mongodb
```

| 字段 | 含义 |
| --- | --- |
| NAME | 名称 |
| DESCRIPTION | 描述 |
| STARS | 星星的数量 |
| OFFICIAL | 是否官方 |
| AUTOMATED | 自动化 |


## 拉取镜像
```shell
docker pull docker.io/hello-world
```

+ docker image pull 是抓取image文件的命令
+ docker.io/hello-world 是image文件在仓库里面的位置，其中 docker.io是image作者，hello-world是image文件的名字
+ Docker官方提供的image文件，都放在 docker.io 组里面，所以它是默认组，可是省略，即 docker image pull hello-world

## 删除镜像
```shell
docker rmi hello-world
```

# 容器
+ docker run 命令会从 image 文件，生成一个运行的容器实例。
+ docker container run 命令具有自动抓取image文件的功能，如果发现本地没有指定的image文件，就会从仓库自动抓取。 
+ 输出提示以后，hello-world 就会停止运行，容器自动终止。
+ 有些容器不会自动终止。
+ image 文件生成的容器实例，本身也是一个文件，成为容器文件。
+ 容器生成，就会同时存在两个文件：image文件和容器文件。
+ 关闭容器并不会删除容器文件，只是容器停止运行。

## 命令
| <br/><br/>命令 | 含义 | 案例 |
| --- | --- | --- |
| run | 从镜像运行容器 | docker run  ubuntu /bin/echo 'hello-world' |
| ls | 列出容器 | docker container ls |
| inspect | 显示一个或多个容器详细信息 | docker inspect |
| attach | 要attach上去的容器必须正在运行，可以同时连接上同一个container来共享屏幕 | docker attach<br/>docker attach 6d1a25f95132 |
| stats | 显示容器资源使用统计 | docker container stats |
| top | 显示一个容器运行的进程 | docker container top |
| update | 显示一个容器运行的进程 | docker container update<br/>docker update -m 500m --memory-swap -1 6d1a25f95132 |
| port | 更新一个或多个容器配置 | docker container port |
| ps | 查看当前运行的容器 | docker ps -a -l |
| kill [containerId] | 终止容器(发送SIGKILL) | docker kill [containerId] |
| rm [containerId] | 删除容器 | docker rm [containerId] |
| start [containerId] | 启动已生成、已经停止运行的容器文件 | dockr start [containerId] |
| stop [containerId] | 终止容器运行(发送SIGTERM) | docker stop [containerId] |
| logs [containerId] | 查看docker容器的输出 | docker logs --follow [containerId] |
| exec [containerId] | 进入一个正在运行的docker容器 | docker exec -it f6a53629488b /bin/bash |
| cp [containerId] | 从正在运行的Docker容器里面，将文件拷贝到本机 | docker cp f6a53629488b:/root/toot.txt |
| commit [containerId] | 根据一个现有容器创建一个新的镜像 | docker commit -a "test" -m "mytest" f6a53629488b mytest:v1 |


+ docker 容器的主线程(dockerfile中CMD执行的命令)结束，容器会退出。
    - 以使用交互式启动 `docker run -i [CONTAINER_NAME or CONTAINER_ID]`
    - tty选项 `docker run -d it [CONTAINER_NAME or CONTAINER_ID]`
    - 守护态(Daemonized)形式运行`docker run -d ubuntu /bin/sh -c "while true;do echo hello world; sleep 1s; done"`

## 启动容器
```shell
docker run ubuntu /bin/echo 'hello-world'
```

+ docker：Docker的二进制执行文件
+ run：与前面的docker组合起来运行一个容器
+ ubuntu：指定要运行的镜像，Docker首先从本地查找镜像是否存在，如果不存在，Docker就会从镜像仓库Docker Hub 下载公共镜像

> Docker以ubuntu镜像创建一个新容器，然后在容器里执行 /bin/echo 'hello-world'，然后输出。
>

| 参数 | 含义 |
| --- | --- |
| -i --interactive | 交互式 |
| -t --tty | 分配一个伪终端 |
| -d --detach | 运行容器到后台 |
| -a --attach list | 附加到运行的容器 |
| -e -env list | 设置环境变量 |
| -p --publish list | 发布容器端口到主机 |
| -P | --publish-all |
| --mount mount | 挂载宿主机分区到容器 |
| -v --volume list | 挂载宿主机分区到容器 |


## 查看容器
```shell
docker ps -a
docker ps -l
```

+ a：显示所有容器，包括已经停止的
+ l：显示最新的那个容器

| 参数 | 含义 |
| --- | --- |
| CONTAINER ID | 容器ID |
| IMAGE | 使用的镜像 |
| COMMAND | 使用命令 |
| CREATED | 创建时间 |
| STATUS | 状态 |
| PORTS | 端口号 |
| NAMES | 自动分配的名称 |


## 运行交互式的容器
```shell
docker run -i -t ubuntu /bin/bash
```

+ -t：--interactive 在新容器内指定一个伪终端或终端
+ -i：--tty 运行对容器内的标准输入(STDIN)进行交互

> 我们可以通过运行exit命令或者使用CTRL+D来推出容器
>

## 后台运行式容器
```shell
docker run --detach centos ping www.baidu.com
docker ps
```

## <font style="color:rgb(51, 51, 51);">kill</font>
```shell
docker kill 5a5c3a760f61
```

> <font style="color:rgb(119, 119, 119);">kill是不管容器同不同意，直接执行</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">kill -9</font>`<font style="color:rgb(119, 119, 119);">，强行终止；stop的话，首先给容器发送一个</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">TERM</font>`<font style="color:rgb(119, 119, 119);">信号，让容器做一些退出前必须的保护性、安全性操作，然后让容器自动停止运行，如果在一段时间内，容器还是没有停止，再进行kill -9，强行终止</font>
>

## <font style="color:rgb(51, 51, 51);">删除容器</font>
+ <font style="color:rgb(51, 51, 51);">docker rm</font><font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">删除容器</font>
+ <font style="color:rgb(51, 51, 51);">docker rmi</font><font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">删除镜像</font>
+ <font style="color:rgb(51, 51, 51);">docker rm $(docker ps -a -q)</font>

```shell
docker rm 5a5c3a760f61
```

## <font style="color:rgb(51, 51, 51);">启动容器</font>
```shell
docker start [containerId]
```

## <font style="color:rgb(51, 51, 51);">停止容器</font>
```shell
docker stop [containerId]
```

## <font style="color:rgb(51, 51, 51);">进入一个容器</font>
```shell
docker attach [containerID]
```

## <font style="color:rgb(51, 51, 51);">进入一个正在运行中的容器</font>
```shell
docker container -exec -it [containerID] /bin/bash
```

## <font style="color:rgb(51, 51, 51);">拷贝文件</font>
```shell
docker container cp [containerID] /readme.md .
```

## <font style="color:rgb(51, 51, 51);">自动删除</font>
```shell
docker run --rm ubuntu /bin/bash
```

# commit制作个性化镜像
+ docker commit：从容器创建一个新的镜像。
+ docker commit [OPTIONS] CONTAINER [REPOSITORY[:TAG]]
    - -a：提交的镜像作者；
    - -c：使用Dockerfile指令来创建镜像
    - -m：提交时的说明文字；
    - -p：在commit时，将容器暂停
+ 停止容器后不会自动删除这个容器，除非在启动容器的时候制定了 -rm标志
+ 使用 dockr ps -a 命令查看 Docker 主机上包含停止的容器在内的所有容器
+ 停止状态的容器的可写层仍然占用磁盘空间，要清理可以使用 docker container prune 命令

```shell
docker ps -a
docker container commit -m '我的nginx' -a 'gwb' 08438a59cce3 gwb/myngnix:v1
docker container run -d -p 8090:8090 gwb/myngnix:v1 /bin/sh
docker ps -a
# docker run -it gwb/myngnix:v1 /bin/sh
docker container stop 92f438c6639d
docker container rm 92f438c6639d
docker container prune
docker image rmi container
```

# 制作Dockerfile
+ Docker 的镜像是用一层一层的文件组成的
+ docker inspect 命令可以查看镜像或容器
+ Layers 就是镜像的层文件，只读不能修改，基于镜像创建的容器会共享这些层文件。

```shell
docker inspect ngnix
```

## 编写Dockerfile
| 命令 | 含义 | 案例 |
| --- | --- | --- |
| FROM | 继承的镜像 | FROM node |
| COPY | 拷贝 | COPY ./app /app |
| WORKDIR | 执行工作路径 | ROEKDIR /app |
| RUN | 编译打包阶段运行命令 | RUN npm install |
| EXPOSE | 暴露接口 | EXPOSE 3000 |
| CMD | 容器运行阶段运行命令 | CMD npm run start |


```shell
mkdir nodeapp
cd nodeapp
vi .Dockerignore
```

## .Dockerignore
+ 表示要排除，不要打包到image中的文件路径

```shell
.git
node_modules
```

## Dockerfile
### 安装node
+ [nvm](https://github.com/nvm-sh/nvm)

```shell
curl -o- https://raw.githubusercontent.com/creationix/nvm/v0.33.8/install.sh | bash
wget -qO- https://raw.githubusercontent.com/creationix/nvm/v0.33.8/install.sh | bash
nvm install stable
node -v
npm i cnpm -g
npm i nrm -g
```

### 安装express
```shell
npm i express-generator -g
express app
```

### Dockerfile
```shell
vi Dockerfile
```

```shell
FROM node
COPY ./app /app
WORKDIR /app
RUN npm install
EXPOSE 3000
CMD npm start
```

+ FROM 表示该镜像继承的镜像：表示标签
+ COPY 是将当前目录下的app目录下的文件都拷贝到image里的/app目录中
+ WORKDIR 指定工作路径，类型于执行 cd 命令
+ RUN nmp install 在 /app 目录下安装依赖，安装后的依赖也会打包到 image 目录中
+ EXPOSE 暴露3000端口，允许外部连接这个端口

## 创建image
```shell
docker build -t express-demo . 
```

+ -t 用来指定 image 镜像的名称，后面还可以加冒号指定标签，如果不指定默认就是 latest
+ `.` 表示Dockerfile文件的所有路径，`.` 就表示当前路径。

## 使用新的环境运行容器
```shell
docker run -d -p 3030:3000 -it express-demo 
```

+ -p：参数是将容器的3000端口映射为本机的3333端口
+ -it：参数是将容器的shell容器映射为当前的shell，在本机容器中执行的命令都会发送到容器当中执行
+ --rm：在容器终止运行后自动删除容器文件 

## CMD
```shell
CMD npm start
```

## 重新制作镜像
```shell
docker build -t express-demo .
```

+ RUN命令在 image 文件的构建阶段执行，执行结果都会打包进 image 文件，CMD 命令则是在容器启动后执行
+ 一个 Dockerfile 可以包含多个 RUN 命令，但是只能有一个 CMD 命令
+ 指定了CMD命令以后，docker container run 命令就不能附加命令了(比如前面的 /bin/sh)，否则它会覆盖CMD命令

## 发布image
+ docker tag SOURCE_IAMGE[:TAG] TARGET_IMAGE[:TAG]

```shell
docker login
docker image tag [imageName] [username]/[repository]:[tag]
docker image build -t [username]/[repository]:[tag]

docker tag express-demo lotosv2010/express-demo:v1
docker push lotosv2010/express-demo:v1
```

# 数据盘
+ 删除容器的时候，容器层里创建的文件也会被删除掉，如果有些数据你想永久保存，比如web服务器的日志，数据库管理系统中的数据，可以为容器创建一个数据盘。

<!-- 这是一张图片，ocr 内容为：Host Container tmpfs mount bind volume mount Filesystem Memory Dockerarea 一hittp://blog.csdn.net/docerce -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632488810953-3bb5925b-6b81-4511-a0b6-83f97499f7eb.png)

## volume
+ volumes Docker 管理宿主机文件系统的一部分(/var/lib/docker/volumes)
+ 如果没有指定卷，则会自动创建
+ 建议使用--mount，更通用

### 创建数据卷
```shell
docker volume --help
docker volume create nginx-vol
docker volume ls
docker volume inspect nginx-vol
```

```shell
# 把nginx-vol数据卷挂载到/usr/share/nginx/html，挂载后容器内的文件会同步到数据卷中
docker run -d --name=nginx1 --mount src=nginx-vol,dst=/usr/share/nginx/html nginx
docker run -d --name=nginx2 -v nginx-vol:/usr/share/nginx/html -p 3000:80 nginx
```

### 删除数据卷
```shell
# 停止容器
docker container stop nginx1
# 删除容器
docker container rm nginx1
# 删除数据卷
docker volume rm nginx-vol
```

### 管理数据卷
```shell
# 列出所有的数据卷
docker volume ls
# 列出已经孤立的数据卷
docker volume ls -f dangling=true
# 删除数据卷
docker volume rm xxx
# 列出数据卷
docker volume ls
```

## Bind mounts
+ 此方式与Linux系统的mount方式很相似，即是会覆盖容器内已存在的目录或文件，但并不会改变容器内原有的文件，当unmount后容器内原有的文件就会还原
+ 创建容器的时候我们可以通过 -v 或 --volume 给它指定一下数据卷
+ bind mounts 可以存储在宿主机系统的任意位置
+ 如果源文件/目录不存在，不会自动创建，会抛出一个错误
+ 如果挂载目标在容器中非空目录，则该目录现有内容将被隐藏

### 默认数据卷
+ -v：参数两种挂载数据方式都可以用

```shell
docker run -d -v /Users/robin/Downloads/code/zf/docker/mnt:/mnt -it --name logs centos
cd /mnt
echo 1>1.txt
ls
exit
```

```shell
docker inspect logs

"Mounts": [
  {
    "Type": "bind",
    "Source": "//Users/robin/Downloads/code/zf/docker/mnt",
    "Destination": "/mnt",
    "Mode": "",
    "RW": true,
    "Propagation": "rprivate"
  }
],
```

+ Source：就是我们给容器指定的数据卷在主机上的位置
+ Destination：就是这个数据卷在容器上的位置

### 指定数据卷
```shell
cd /Users/robin/Downloads/code/zf/docker/
mkdir data
docker run -d -v /Users/robin/Downloads/code/zf/docker/data:/mnt -it --name logs2 centos /bin/sh
cd /mnt
echo 3 > 3.txt
exit
cat /Users/robin/Downloads/code/zf/docker/data/3.txt
```

+ `/Users/robin/Downloads/code/zf/docker/data:/mnt` 把当前用户目录中的data目录引射到 `/mnt` 上

### 指定数据卷容器
+ docker create [OPTIONS] IMAGE [COMMAND] [ARG...] 创建一个新的容器但不启动

```shell
docker create -v /Users/robin/Downloads/code/zf/docker/data:/mnt --name logger centos /bin/sh
docker run --volumes-from logger --name logger3 -i -t centos /bin/sh
cd mnt
touch logger3
exit
docker run --volumes-from logger --name logger4 -i -t centos /bin/sh
cd /mnt
touch logger4
exit
```

# 网络
+ 安装Docker时，它会自动创建三个网络，bridge(创建容器默认连接到此网络)、none、host
    - node：改模式关闭了容器的网络功能，对外界完全隔离
    - host：容器将不会虚拟出自己的网卡，配置自己的IP等，而是使用宿主机的IP端口
    - bridge：桥接网络，此模式会为每一个容器分配IP
+ 可以使用该 --network 标志来制定容器应连接哪些网络

## bridge(桥接)
+ bridge 网络代表所有Docker安装中存在的网络
+ 除非你使用该 `docker run --network=<NETWORK>` 选项指定，否则Docker守护程序默认将容器连接到此网络
+ bridge 模式使用 `--net=bridge` 指定，默认设置

```shell
# 列出当前的网络
docker network ls
# 查看当前的桥接网络
docker inspect bridge
docker run -d --name nginx1 nginx
docker run -d --name nginx2 --link nginx1 nginx
docker exec -it nginx2 bash
apt update
# ping
apt install -y inetutils-ping
# nslookup
apt install -y dnsutils
# ifconfig
apt install -y net-tools
# ip
apt install -y  iproute2
# curl
apt install -y curl
cat /etc/hosts
ping nginx1
```

## none
+ none 模式使用 `--net=none` 指定

```shell
# --net 指定无网络
docker run -d --name nginx_none --net none nginx
docker inspect none
docker exec -it nginx_none bash
ip addr
```

## host
+ host 模式使用 `--net=host` 指定

```shell
docker run -d --name nginx_host --net host nginx
docker inspect host
docker exec -it nginx_host bash
ip addr
```

## 端口映射
```shell
# 查看镜像里暴露出的端口号
docker image inspect nginx
# "ExposedPorts":{"80/tcp": {}}
# 让宿主机的8080端口映射到docker容器的80端口
docker run -d --name nginx_port -p 8080:80 nginx
# 查看主机绑定的端口
docker container port nginx_port
```

## 指定主机的随机端口
```shell
dcoker run -d --name random_nginx --pulish 80 nginx
dcoker port random_nginx

dcoker run -d --name randommall_nginx --pulish-all nginx
dcoker run -d --name randommall_nginx -P nginx
```

## 创建自定义网络
+ 可以创建多个网络，每个网络IP范围均不相同

```shell
# 创建自定义网络
docker network create --driver bridge myweb
# 查看自定义网络中的主机
docker network inspect myweb
# 创建容器的时候指定网络
docker run -d --name mynginx1 --net myweb nginx
docker run -d --name mynginx2 --net myweb nginx
docker exec -it mynginx2 bash
ping mynginx1
```

## 连接到指定网络
```shell
docker run -d --name mynginx3 nginx
docker network connect myweb mynginx3
docker network disconnect myweb mynginx3
```

## 移除网络
```shell
dcoker network rm myweb
```

# compose
+ Compose 通过一个配置文件来管理多个Docker容器
+ 在配置文件中，所有的容器通过services来定义，然后使用docker-compose脚本来启动、停止和重启应用和应用中的服务以及所有依赖服务的容器
+ 步骤
    - 最后，运行 docker-compose up，compose将启动并运行整个应用程序配置文件组成
    - services 可以定义需要的服务，每个服务都有自己的名字、使用的镜像、挂载的数据卷、所属的网络和依赖的其他服务
    - network 是应用的网络，在它下面可以定义使用的网络名称，类型
    - volumes 是数据卷，可以在此定义数据卷，然后挂载到不同的服务上面使用

<!-- 这是一张图片，ocr 内容为：DOCKER 每个服务都对应一个镜像,对应一个容器 WEB 服务器 PHP 数据库 NGINX 客户端 反向代理 MYSQL MONGODB REDIS WEB 服务器 JAVA -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1752114084226-3adfa588-fbdf-4e8c-879c-81386d67e78f.png)

## 安装compose
```shell
yum -y install epel-release
yum -y install python-pip
yum clean all
pip install docker-compose
```

## <font style="color:rgb(51, 51, 51);">nginx工具包</font>
```shell
apt update
#ping
apt install inetutils-ping 
#nslookup
apt install dnsutils   
#ifconfig 
apt install net-tools    
#ip
apt install iproute2     
#curl
apt install curl
```

## 编写docker-compose.yml
+ 在 docker-compose.yml 中定义组成应用程序的服务，以便它们可以在隔离的环境中一起运行
+ 空格缩进表示层次
+ 冒号空格后面有空格
+ [Compose file reference](https://docs.docker.com/compose/compose-file/)

```shell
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

## 启动服务
+ docker会创建默认的网络

| 命令 | 服务 |
| --- | --- |
| docker-compose up --build | 启动所有的服务 |
| docker-compose up -d --build | 后台启动所有的服务 |
| docker-compose ps | 打印所有的容器 |
| docker-compose stop | 停止所有服务 |
| docker-compose start | 启动所有服务 |
| docker-compose logs -f | 持续跟踪日志 |
| docker-compose exec nginx1 bash | 进入nginx1服务系统 |
| docker-compose rm nginx1 | 删除服务容器 |
| docker network ls | 查看所有网络，不会删除 |
| docker-compose dowm | 删除所有的网络和容器 |


> 删除所有的容器 docker container rm docker container ps -a -q
>

## 网络互ping
```shell
docker-compose up -d
docker-compose exec nginx1 bash
apt-get update && apt-get install -y inetutils-ping
# 可以通过服务器的名字连接到对方
ping nginx2
```

## 配置数据卷
+ network 指定自定网络
+ volumes 指定数据卷
+ 数据卷在宿主机的位置 `var/lib/docker/volumes/nginx-compose_data/_data`

```shell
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

# Node项目
+ nodeapp 是一个用docker 搭建的本地 Node.js 应用开发与运行环境。

## 服务分类
+ db：使用 mariadb 作为应用的数据库
+ node：启动node服务
+ web：使用nginx作为应用的web服务器

## app目录结构
| 文件 | 说明 |
| --- | --- |
| docker-compose.yml | 定义本地开发环境需要的服务 |
| images/nginx/config/default.conf | nginx 配置文件 |
| images/node/Dockerfile | node 的 Dockerfile 配置文件 |
| images/node/web/package.json | 项目文件 |
| images/node/web/public/index.html | 静态首页 |
| images/node/web/server.js | node 服务 |


```shell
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

### docker-compose.yml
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
      - "./images/nginx/conf.d/default.conf:/etc/nginx/conf.d/default.conf"
      - "./images/node/web/public:/public"
    depends_on:
      - node
volumes:
  dbdata:
    driver: local

```

### images
#### node
##### Dockerfile
```dockerfile
FROM node
LABEL author=gwb
COPY ./web /web
WORKDIR /web
RUN npm install
CMD npm start
EXPOSE 3000
```

##### web
```json
{
  "name": "web",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "start": "node server.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "koa": "^2.13.3",
    "mysql": "^2.18.1"
  }
}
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

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body style="height: 100vh;text-align: center;margin-top: 50px;">
  <h1>docker</h1>
  <p>node app</p>
</body>
</html>
```

#### ngnix
##### default.conf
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

# <font style="color:rgb(51, 51, 51);">搭建LNMP网站</font>
## <font style="color:rgb(51, 51, 51);">关闭防火墙</font>
| **<font style="color:rgb(51, 51, 51);">功能</font>** | **<font style="color:rgb(51, 51, 51);">命令</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">停止防火墙</font> | <font style="color:rgb(51, 51, 51);">systemctl stop firewalld.service</font> |
| <font style="color:rgb(51, 51, 51);">永久关闭防火墙</font> | <font style="color:rgb(51, 51, 51);">systemctl disable firewalld.service</font> |


```shell
# 关闭防火墙之后docker需要重启
/bin/systemctl restart docker.service
```

## <font style="color:rgb(51, 51, 51);">创建自定义网络</font>
```shell
docker network create lnmp
```

## <font style="color:rgb(51, 51, 51);">创建mysql数据库容器</font>
```shell
docker run -itd --name lnmp_mysql --net lnmp -p 3306:3306 --mount src=mysql-vol,dst=/var/lib/mysql -e MYSQL_ROOT_PASSWORD=123456 mysql:5.6 --character-set-server=utf8
```

## <font style="color:rgb(51, 51, 51);">创建数据库</font>
```shell
docker exec lnmp_mysql bash -c 'exec mysql -uroot  -p"$MYSQL_ROOT_PASSWORD" -e"create database wordpress"'
mysql -h127.0.0.1 -uroot -p123456
```

## <font style="color:rgb(51, 51, 51);">创建nginx+PHP容器</font>
```shell
mkdir -p /app/wwwroot
docker run -itd --name lnmp_web --net lnmp -p 8888:80 --mount type=bind,src=/app/wwwroot,dst=/var/www/html richarvey/nginx-php-fpm
```

## <font style="color:rgb(51, 51, 51);">wordpress</font>
```shell
cd /usr/local/src
wget https://wordpress.org/latest.tar.gz
tar -xzvf latest.tar.gz -C /app/wwwroot
# http://192.168.20.136:8888/wordpress/wp-admin/setup-config.php

# 手工添加 /app/wwwroot/wordpress/wp-config.php
```

# <font style="color:rgb(51, 51, 51);">制作个性化镜像</font>
## <font style="color:rgb(51, 51, 51);">搭建nginx镜像</font>
### <font style="color:rgb(51, 51, 51);">下载nginx</font>
```shell
mkdir /usr/local/src
cd /usr/local/src
wget http://nginx.org/download/nginx-1.12.1.tar.gz
```

### <font style="color:rgb(51, 51, 51);">重启docker</font>
+ <font style="color:rgb(51, 51, 51);">如果容器内无法联网可以重启docker</font>

```shell
systemctl restart docker.service
```

### <font style="color:rgb(51, 51, 51);">编写default.conf</font>
```nginx
server {
  listen       80;
  server_name  localhost;

  #charset koi8-r;
  #access_log  /var/log/nginx/host.access.log  main;

  location / {
    root   /usr/local/nginx/html;
    index  index.html index.htm;
  }
  location /status{
    stub_status  on;
  }
  # pass the PHP scripts to FastCGI server listening on 127.0.0.1:9000
  location ~ \.php$ {
    root           /usr/local/nginx/html;
    fastcgi_pass   127.0.0.1:9000;
    fastcgi_index  index.php;
    fastcgi_param  SCRIPT_FILENAME  $document_root$fastcgi_script_name;
    include        fastcgi_params;
  }
}
```

### <font style="color:rgb(51, 51, 51);">编写Dockerfile</font>
```dockerfile
FROM centos
MAINTAINER zhufengjiagou
RUN yum install -y gcc gcc-c++ make openssl-devel pcre-devel
ADD nginx-1.12.1.tar.gz /tmp
RUN cd /tmp/nginx-1.12.1 && \
    ./configure --prefix=/usr/local/nginx && \
    make -j 2 && \
    make install
RUN rm -rf /tmp/nginx-1.12.1 && yum clean all
COPY default.conf /usr/local/nginx/conf
WORKDIR /usr/local/nginx
EXPOSE 80
CMD ["./sbin/nginx","-g","daemon off;"]
```

### <font style="color:rgb(51, 51, 51);">打包镜像</font>
```shell
docker image build -t zfnginx:v1 -f Dockerfile .
```

### <font style="color:rgb(51, 51, 51);">使用镜像</font>
```shell
docker container run -it zfnginx:v1 bash
```

## <font style="color:rgb(51, 51, 51);">搭建php镜像</font>
### <font style="color:rgb(51, 51, 51);">下载php</font>
```shell
cd /usr/local/src
wget http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/libmcrypt-2.5.8.tar.gz
wget http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/php-5.6.31.tar.gz
```

### <font style="color:rgb(51, 51, 51);">Dockerfile</font>
```dockerfile
FROM centos
MAINTAINER zhufengjiagou
RUN yum -y install gcc gcc-c++ make automake autoconf libtool openssl-devel pcre-devel libxml2 libxml2-devel bzip2 bzip2-devel libjpeg-turbo libjpeg-turbo-devel libpng libpng-devel freetype freetype-devel zlib zlib-devel libcurl libcurl-devel
ADD libmcrypt-2.5.8.tar.gz /tmp
RUN cd /tmp/libmcrypt-2.5.8 && \
    ./configure && \
    make -j 2 && \
    make install
ADD php-5.6.31.tar.gz /tmp
RUN cd /tmp/php-5.6.31 && \
    ./configure --prefix=/usr/local/php --with-pdo-mysql=mysqlnd --with-mysqli=mysqlnd --with-mysql=mysqlnd --with-openssl --enable-mbstring --with-freetype-dir --with-jpeg-dir --with-png-dir --with-mcrypt --with-zlib --with-libxml-dir=/usr --enable-xml  --enable-sockets --enable-fpm --with-config-file-path=/usr/local/php/etc --with-bz2 --with-gd && \
    make -j 2 && \
    make install
RUN cp /usr/local/php/etc/php-fpm.conf.default /usr/local/php/etc/php-fpm.conf
RUN sed -i 's/127.0.0.1/0.0.0.0/g' /usr/local/php/etc/php-fpm.conf
RUN sed -i  '89a daemonize = no' /usr/local/php/etc/php-fpm.conf
RUN rm -rf /tmp/php-5.6.30 && yum clean all 
WORKDIR /usr/local/php 
EXPOSE 9000
CMD ["/usr/local/php/sbin/php-fpm","-c","/usr/local/php/etc/php-fpm.conf"]
```

### <font style="color:rgb(51, 51, 51);">打包镜像</font>
```shell
docker image build -t zfphp:v1 -f Dockerfile .
```

### <font style="color:rgb(51, 51, 51);">使用镜像</font>
```shell
docker container run -it zfphp:v1 bash
```

# <font style="color:rgb(51, 51, 51);">布署Java网站</font>
## <font style="color:rgb(51, 51, 51);">下载安装包</font>
+ [Java Archive Downloads - Java SE 10](https://www.oracle.com/technetwork/java/javase/downloads/java-archive-javase10-4425482.html)
+ [Apache Download Mirrors](http://tomcat.apache.org/download-70.cgi)

```shell
cd /usr/local/src/java
wget  http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/jdk1.8.0_211.tar.gz
wget  http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/apache-tomcat-7.0.94.tar.gz
```

## <font style="color:rgb(51, 51, 51);">镜像文件</font>
```dockerfile
FROM centos
MAINTAINER zhufengjiagou
ADD  jdk1.8.0_211.tar.gz /usr/local
ENV JAVA_HOME /usr/local/jdk1.8.0_211
ADD apache-tomcat-7.0.94.tar.gz /usr/local
RUN rm -f /usr/local/*.tar.gz
WORKDIR /usr/local/apache-tomcat-7.0.94
EXPOSE 8080
ENTRYPOINT ["./bin/catalina.sh","run"]
```

## <font style="color:rgb(51, 51, 51);">打包镜像</font>
```shell
docker image build -t zftomcat:v1 -f Dockerfile .
```

## <font style="color:rgb(51, 51, 51);">启动容器</font>
```shell
docker run -itd \
--name=tomcat \
-p 8080:8080 \
--mount type=bind,src=/app/webapps,dst=/usr/local/apache-tomcat-7.0.94/webapps \
zftomcat:v1
```

# <font style="color:rgb(51, 51, 51);">发布</font>
+ <font style="color:rgb(51, 51, 51);">注册账号 </font>[<font style="color:rgb(51, 122, 183);">https://hub.docker.com</font>](https://hub.docker.com/)
+ <font style="color:rgb(51, 51, 51);">登录Docker Hub docker login</font>
+ <font style="color:rgb(51, 51, 51);">docker login --username=xxx --password=123456</font>
+ <font style="color:rgb(51, 51, 51);">镜像打标签 docker tag wordpress:v1 xxx/wordpress:v1</font>
+ <font style="color:rgb(51, 51, 51);">上传 docker push xxx/wordpress:v1</font>
+ <font style="color:rgb(51, 51, 51);">搜索测试 docker search xxx</font>
+ <font style="color:rgb(51, 51, 51);">下载 docker pull xxx/wordpress:v1</font>

# 参考
[Docker 教程 | 菜鸟教程](https://www.runoob.com/docker/docker-tutorial.html)

[Docker — 从入门到实践](https://vuepress.mirror.docker-practice.com/)

[Docker Documentation](https://docs.docker.com/)

[Docker Hub](https://hub.docker.com/search?q=&type=image)

[YAML 入门教程 | 菜鸟教程](https://www.runoob.com/w3cnote/yaml-intro.html)

[YAML 语言教程 - 阮一峰的网络日志](http://www.ruanyifeng.com/blog/2016/07/yaml.html)

[mysql](https://www.npmjs.com/package/mysql)

