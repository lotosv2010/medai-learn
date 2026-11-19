# 持续集成
+ 持续集成(Continuous Integration，CI)代码合并、构建、部署、测试在一起，不断执行这个过程并对结果进行反馈
+ 持续部署(Continuous Deployment，CD)部署到生产环境
+ 持续交付(Continuous Delivery，CD)部署到生产环境，给用户使用
+ DevOps是一个完整的面向IT运维的工作流，以IT自动化以及持续集成(CI)、持续部署(CD)为基础，来优化程式开发、测试、系统运维等所有环节

<!-- 这是一张图片，ocr 内容为：持续集成 .-----------, 构建 一 源码库 CI服务器 % 测试 提交 I 结果 结果 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632798364049-19a2d87f-5ce0-46a0-9d8f-90292566e165.png)

<!-- 这是一张图片，ocr 内容为：非容器化CI/CD 中快烟大 Dgit GhtCommit GitCheckout Jenkins maven Feedback Maveninstall rtyne e Terting Daploy ApacheTomcat 开发 部客到生产环境 测试 部客到测试环境 编译 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632799841875-f32d4b28-93ff-4ed0-9d17-ad0a354bdb2e.png)

<!-- 这是一张图片，ocr 内容为：容器化CI/CD 中性国大 git GAtCommA GItCheckout Jenkins maven Feedback MavEnInrtall Dockarbudld Dockeroush Dackarrun Terting Dockerpull HARBOR docker 打包->镜像仓库 部宴到任何环境 测试 开发 编译 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1632799865107-4d48e3e6-e7fe-4e2e-a0c9-4835b9029bf6.png)

# Git
## git服务端
### 安装git
```shell
yum install -y git
```

### 创建git用户
```shell
useradd git
passwd git
```

### 创建仓库
```shell
su - git
mkdir -p ~/repos/app.git
cd ~/repos/app.git
git --bare init

```

## git客户端(web服务器)
### 安装git
```shell
yum install -y git

cd /usr/local/src
git clone git@192.168.20.131:/home/git/repos/app.git
cd app
git config --global user.email 'lostosv2010@163.com'
git config --global user.name 'gwb'
touch index.html
git add .
git commit -m"init"
git push origin master
```

### 免密码登录
+ 如何实现SSH的无密码登录
    - 要在客户端服务器生成一个公钥(私钥相当于一把锁，公钥相当于这个锁的钥匙)
    - 回到服务器上，把这个客户端公钥添加到authorize_keys文件中

#### 生成密钥
+ 先登录web服务器生成密钥并拷贝公钥

```shell
ssh-keygen -t rsa
```

#### 拷贝公钥
```dockerfile
cat .ssh/id_rsa.pub
```

#### 允许公钥登录
```shell
# 服务端
# 将客户端公钥放到这个文件中
vi authorize_keys
# 更改权限
chmod 600 authorize_keys
chmod 600 .ssh
systemctl restart sshd
```

# Jenkins
+ [Download the Latest Java LTS Free](https://www.oracle.com/java/technologies/downloads/#java8)
+ [Jenkins](https://www.jenkins.io/zh/)

## 安装JDK
```shell
cd usr/local/src
wget https://download.oracle.com/java/17/latest/jdk-17_linux-aarch64_bin.tar.gz # 下载包
tar -xzvf jdk-17_linux-aarch64_bin.tar.gz # 解压包
cp -r /usr/local/src/jdk-17_linux-aarch64_bin /usr/java # 复制包
rm -rf /usr/bin/java && ln -s /usr/java/jdk-17_linux-aarch64_bin/bin/java /usr/bin/java # 删除包源文件
```

## 修改配置文件
```shell
vi /etc/profile
JAVA_HOME=/usr/java/jdk-17_linux-aarch64_bin
export CLASSPATH=.:${JAVA_HOME}/jre/lib/rt.jar:${JAVA_HOME}/lib/dt.jar:${JAVA_HOME}/lib/tools.jar
export PATH=$PATH:${JAVA_HOME}/bin
```

## 生效配置
```shell
source /etc/profile
java --version
```

## 安装Jenkins
```shell
sudo wget -O /etc/yum.repos.d/jenkins.repo https://pkg.jenkins.io/redhat-stable/jenkins.repo
sudo rpm --import https://pkg.jenkins.io/redhat-stable/jenkins.io.key
yum install -y jenkins
# mac
# brew install jenkins
# vi /usr/local/opt/jenkins/homebrew.mxcl.jenkins.plist
```

## 关闭防火墙
```shell
systemctl stop firewalled.service
systemctl disable firewalled.service
```

```shell
javap -v JNLPMain.class
J2SE 8 = 52
J2SE 7 = 51
J2SE 6.0 = 50
J2SE 5.0 = 49
JDK 1.4 = 48
JDK 1.3 = 47
JDK 1.2 = 46
JDK 1.1 = 45
```

## 启动Jenkins
```shell
systemctl start jenkins
systemctl daemon-reload
systemctl status jenkins
# mac
# brew services start jenkins
# brew services stop jenkins
# brew services start --all
# brew services stop --all
```

## 选择java版本
```shell
vi /etc/init.d/jenkins

candidates = "
# /etc/alternatives/java
# /usr/lib/jvm/java-1.8.0/bin/java
# /usr/lib/jvm/jre-1.8.0/bin/java
# /usr/lib/jvm/java-1.7.0/bin/java
# /usr/lib/jvm/jre-1.7.0/bin/java
/usr/lib/java
"
```

## 访问Jenkins
+ `[http://localhost:8080/](http://localhost:8080/login?from=%2F)`

## 安装maven
```shell
yum install maven -y
# rpm -ql maven
/etc/m2.conf
/etc/maven
/etc/maven/settings.xml
/usr/bin/mvn
/usr/share/maven/conf/settings.xml
```

## 使用Jenkins
+ OWASP(Open Web Application Security Project)，开放式Web应用程序安全项目，它识别项目依赖关系，并检查是否存在任何已知的和公开的漏洞。
+ PAM(Pluggable Authentication Modules)，是由Sun提出的一种认证机制。它通过提供一些动态链接库和一套统一的API，将系统提供的服务和该服务的认证方式分开，使得系统管理员可以灵活地根据需要给不同的服务配置不同的认证方式而无需更改服务程序，同时也便于向系统中添加新的认证手段。PAM模块是一种嵌入式模块，修改后即时生效。
+ LDAP(Light Directory Access Protocol)，它是基于X.500标准的轻量级目录访问协议。

| 插件名称 | 插件作用 |
| --- | --- |
| Folders | (https://plugins.jenkins.io/cloudbees-folder)，这个插件支持用户使用目录管理项目，目录支持嵌套，并且支持目录中创建视图 |
| OWASP Markup Formatter | OWASP 标记格式化程序插件，使用OWASP java HTML Sanitizer，可以在项目描述等中输入安全的HTML标记 |
| Build Timeout | 构建超时，此插件允许构建在指定的时间过后自动终止 |
| Credentials Binding | 证书绑定 |
| Timestamper | 将时间戳添加到控制台输出 |
| Workspace Cleanup | (https://plugins.jenkins.io/ws-cleanup)，这个插件支持在构建前后删除或着部分删除workspace |
| Ant | 向Jenkins添加Apache Ant支持 |
| Gradle | 这个插件允许Jenkins直接调用Gradle构建脚本 |
| Pipeline | 管道，一套插件可让您协调自动化 |
| Pipeline：GitHub Groovy Libraries | 允许从GitHub动态加载Pipeline Groovy库 |
| Git | (https://plugins.jenkins.io/git)，支持使用Github、GitLab、Gerrit等系统管理代码仓库 |
| Subversion | (https://plugins.jenkins.io/subversion)，支持Subversion系统管理源代码 |
| SSH Slaves | SSH登录到一个远程服务器执行必要的脚本 |
| Matrix Authorization Strategy | 矩阵授权策略插件，提供基于矩阵的安全授权策略(全局和每个项目) |
| PAM Authentication | 为Jenkins Tina家Unix可插入身份验证模块(PAM)支持 |
| LDAP | (https://plugins.jenkins.io/ldap)，这个插件允许使用LDAP对用户进行认证，LDAP服务可以为Active Directory或者OpenLDAP |
| Email Extension | 这个插件是Jenkins的电子邮件发布者的代替品，它允许配置电子邮件通知的各个方面：发送电子邮件时，应该收到谁以及电子邮件说明的内容 |
| Mailer | 发邮件服务 |
| Localization：Chinese (Simplified) | 本地化构建 |


## 下载插件加速
+ [<font style="color:rgb(51, 122, 183);">mirrors</font>](http://mirrors.jenkins-ci.org/status.html)
+ [<font style="color:rgb(51, 122, 183);">update-center</font>](https://mirrors.tuna.tsinghua.edu.cn/jenkins/updates/update-center.json)

## 创建管理员用户
## 主要功能
+ 新建任务
+ 用户
+ 构建历史
+ 系统管理
+ 我的视图
+ Credentials
+ 新建视图

# 角色和用户管理
+ 安装 Role-based Authorization Strategy 插件

<!-- 这是一张图片，ocr 内容为：MANAGE AND ASSIGN RO ROLES 新建任务 MANAGE ROLES 用户列表 构建历史 GLOBAL ROLES 系统管理 凭据 代理 任务 全部 我的视图 ROLE LOCKABLE RESOURCES CREATE DELETE MANAGEDOMAINS UPDATE VIEW BUILD CO CT PROVISION BUILD CANCEL WORKS CROATE CONNECT CREATE DELETE DISCONNECT PI DELETE DISCOVER D CONFIGURE ADMINISTER READ ROAD MOVE SONLIGURE 凭据 R ADMIN DEVOPS 新建视图 构建队列 ROLE TO ADD 队列中没有构建任务 ADD 构建执行状态 PROJECT ROLES 1空闲 凭据 SCM LOCKABLE RESOURCES 运行 任务 ROLE PALTERN 2空闲 ICREATE DELETE MANAGEDOMAINS UPDATE VIEW BUILD CANCEL CONFGURE CREATE DELETE DISCO TAG LETE DISCOVER MOVE READ WORKSPACE DELETE REPLAY UPDATE UNLOCK MYDEY'DEV-**** 08-- MYOA -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684859615-7f081819-f5a9-472f-8578-8e63d6d191c2.png)

<!-- 这是一张图片，ocr 内容为：JENKINS MANAGE AND ASSIGN ROLES 新建任务 ASSIGN ROLES 用户列表 构建历史 GLOBAL ROLES 系统管理 USER/GROUP ADMIN DEVOPS 我的视图 ADMIN LOCKABLE RESOURCES LISI 凭据 ZHANGSAN ANONYMOUS 新建视图 构建队列 USER/GROUP TO ADD 队列中没有构建任务 ADD 构建执行状态 ITEM ROLES 1空闲 USER/GROUP MYDEV MYOA 2空闲 LISI ZHANGSAN ANONYMOUS -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684867427-99ebacb7-070b-4962-b3b9-14835d3f6d81.png)

<!-- 这是一张图片，ocr 内容为：所有 项目OA 项目DEV 用户列表 上次成功 S 上次失败 上次持续时间 名称 W 构建历史 无无无 36毫秒 4分 30秒-#1 系统管理 DEV-P1 我的视图 86毫秒 17分-坐1 DEV-PROJECT LOCKABLE RESOURCES 17毫秒 4分28秒-盘1 QA-PROJECT 凭据 图标少虫大 图例BSS全部RSS失败 RSS最新的构建 新建视图 -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684888929-2edfca1f-aa19-4469-8e00-57ca43f49457.png)

# 参数化构建
+ Extended Choice Parameter 插件
+ Git Parameter 插件

<!-- 这是一张图片，ocr 内容为：参数化构建过程 字符参数 名称 NAME 默认值 ZHUFENG -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684915402-94f32208-079a-42f5-942f-acfa4f0c8832.png)

<!-- 这是一张图片，ocr 内容为：构建 执行SHELL "HELLO" $NAMEL 命令 ECHO -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684922948-9bc6bec9-affa-4847-a7a3-b93f63dd5914.png)

<!-- 这是一张图片，ocr 内容为：参数化构建过程 EXTENDED CHOICE PARAMETER NAME BRANCH DESCRIPTION 布署的分支 BASIC PARAMETER TYPES SINGLE SELECT PARAMETER TYPE NUMBER OF VISIBLE ITEMS 5 DELIMITER QUOTE VALUE CHOOSE SOURCE FOR VALUE VALUE VALUE MASTER.DEV -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684930055-f61bf6dc-257c-4c29-b565-3ab1123d394c.png)

<!-- 这是一张图片，ocr 内容为：称数化构建过程 GIT PARAMETER NAME BRANCH DESCRIPTION [纯文本]预览 PARAMETER TYPE BRANCH DEFAULT VALUE ORIGIN/MASTER 高级... 添加参数 关闭构建 在必要的时候并发构建 高级... 源码管理 GIT REPOSITORIES REPOSITORY URL GIT@192.168.20.131://HOME/GIT/REPOS/APP.GIT CREDENTIALS -无- 添加 高级... ADD REPOSITORY X BRANCHES TO BUILD BRANCH SPECIFIER(BLANK FOR ANY`)S(BRANCH) ADD BRANCH 源码库浏览器 (自动) -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684936541-43596a52-76cd-4eab-9736-8917bbfdfa3b.png)

+ vi /etc/sysconfig/jenkins 一定要改一下root用户，不然流水线SCM拉不到脚本

```shell
JENKINS_USER="root"
```

```shell
git branch test
git checkout test
git branch
touch test.txt
git add -A
git commit -m"add test.txt"
git push origin test
```

# 主从模式
<!-- 这是一张图片，ocr 内容为：HTTP JenkinsMaster Notifications Trggers Job Job Job 2 3 TCP/IP TCP/IP TCP/IP JenkinsSlave JenkinsSlave Executor3 Executor Executor2 清屏网 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1633941936293-ac316726-d98d-47c5-9ad9-834c8eacceac.png)

<!-- 这是一张图片，ocr 内容为：名称 SLAVE1-192.168.20.132 描述 并发构建数 1 远程工作目录 /VAR/LIB/JENKINS 标签 用法 只允许运行绑定到这台机器的JOB 启动方式 LAUNCH AGENT AGENTS VIA SSH 主机 192.168.20.132 CREDENTIALS 添加 安安大安安安 ROOT HOST KEY VERIFICATION STRATEGY KNOWN HOSTS FILE VERIFICATION STRATEGY -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684971793-49303569-8686-437e-a299-5c222a674ae4.png)

<!-- 这是一张图片，ocr 内容为：限制项目的运行节点 标签表达式 SLAVE1-192.168.20.132 LABELSLAVEL-192158 20.132 IS SENVIDED BY I NODE. PERMISSIONS OR OTHER RESTRICTIONS PLUGINS MAY PREVEN JOB FROM RUNNING ON THOSE NODES. 高级... -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684979702-f8ffac32-5f3d-4737-89cb-60d07bd4202a.png)

<!-- 这是一张图片，ocr 内容为：名称 SLAVE2-192.168.20.131 描述 并发构建数 远程工作目录 /VAR/LIB/JENKINS 标签 SLAVE 用法 尽可能的使用这个节点 启动方式 LAUNCH AGENT AGENTS VIA SSH 主机 CREDENTIALS 添加 宝宝来来来来 ROOT HOST KEY VERIFICATION STRATEGY NON VERIFYING VERIFICATION STRATEGY -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751684986996-d0a70cc2-e653-4762-b419-0eeda0885908.png)

# 流水线
+ Pipeline 插件

<!-- 这是一张图片，ocr 内容为：StageView UnitTest UnitTest UnitTest Builddocker debian-wheezy ubuntu- centos6- images usingPython- python27 python26 3.4.3 31s Averagestagetimes 4s 31s 12s (Averagefullruntime:~1min 19s) #140 NO Mar02 32S 5s CHanges 08:51 faIled mastor mastor #139 Mar02 No 31s 30s 4s 12s Changes 08:17 mastor master master master #138 No Mar02 31s 30s 12s 4s Changes 00:22) master master mastor master #137 No Mar01 Changes 21:42 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1633948009799-03f7eef8-c51d-41f7-a1dd-e5567470e485.png)

<!-- 这是一张图片，ocr 内容为：StageView Deploy Promote Build Test Averagestagetimes 2s 4s 5s 17s (Averagefullruntime:~30s) #26 Mar03 2s 17s 5s 3s commits 16:11 master master master mastor #25 Mar03 16s 2s 6s 5s commits 13:11 master master master master #24 Mar03 16s 5s 2s 3s commits 10:12 master mastor master master #23 Mar03 16s 2s 5s 5s commits 07:11 master master master master #22 Mar03 18s 4s 2s 5s commits 04:11 master master master master #21 Mar03 17s 5s 4s 2s commits 01:11 master master master master -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1633948043178-4b2b6650-c9cc-4f77-a396-746eb56f9a50.png)

<!-- 这是一张图片，ocr 内容为：流水线 定义 PIPELINE SCRIPT 1 NODE 脚本 234 STAGE ('CHECKOUT'){ ECHO "CHECKOUT" 5 J(.PTINQ.) STAGE 6 ECHO"BUILD" 7 8 STAGE ('DEPLOY')I STA 9 ECHO "DEPLOY" 10 11 STAGE ('TEST'){ 12 ECHO "TEST" 了 13 14 使用GROOVY沙盒 流水线语法 -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751685087948-0cc2ea97-aac2-44cf-abe6-2ff2d43d2464.png)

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

<!-- 这是一张图片，ocr 内容为：流水线 定义 PIPELINE SCRIPT FROM SCM GIT SCM REPOSITORIES REPOSITORY URL GIT@192.168.20.131/HOME/GIT/REPOS/PIPELINE.GIT CREDENTIALS 添加 -无- 高级... ADD REPOSITORY X BRANCHES TO BUILD BRANCH SPECIFIER(BLANK FOR'ANY') */MASTER ADD BRANCH 源码库浏览器 (自动) ADDITIONAL BEHAVIOURS 新增 脚本路径 JENKINSFILE -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751685119823-a2391825-ddd5-4cd6-a824-9e3cf8893b53.png)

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

# 邮件通知
+ Email Extension Plugin 插件

# 发布PHP项目
## 创建本地项目
+ 先登录git服务器创建php仓库

```shell
mkdir -p /home/git/repos/dev-php.git
cd /home/git/repos/dev-php.git
git init --bare
```

## 拉取代码
+ 拉取并初始化本地仓库

```shell
git clone git@192.168.20.131:/home/git/repos/dev-php.git
cd php
echo "<?php echo info()?>" index.php
git add -A
git commit -m"add index.php"
git push origin master
```

## 部署环境
+ 安装php
+ 安装nginx

### <font style="color:rgb(51, 51, 51);">PHP是什么</font>
+ <font style="color:rgb(51, 51, 51);">PHP 是一种创建动态交互性站点的强有力的服务器端脚本语言。</font>
+ <font style="color:rgb(51, 51, 51);">PHP-FPM(PHP FastCGI Process Manager)意：PHP FastCGI 进程管理器，用于管理PHP 进程池的软件，用于接受web服务器的请求。</font>

### <font style="color:rgb(51, 51, 51);">2. 安装php</font>
+ [PHP: Hypertext Preprocessor](https://php.net/)

```shell
cd /usr/local/src
yum -y install gcc gcc-c++ make automake autoconf libtool openssl-devel pcre-devel libxml2 libxml2-devel bzip2 bzip2-devel libjpeg-turbo libjpeg-turbo-devel libpng libpng-devel freetype freetype-devel zlib zlib-devel libcurl libcurl-devel
wget http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/libmcrypt-2.5.8.tar.gz
tar -xzvf libmcrypt-2.5.8.tar.gz
cd /usr/local/src/libmcrypt-2.5.8 && \
    ./configure && \
    make -j 2 && \
    make install

wget http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/php-5.6.31.tar.gz
tar -xzvf php-5.6.31.tar.gz
cd /usr/local/src/php-5.6.31 && \
    ./configure --prefix=/usr/local/php --with-pdo-mysql=mysqlnd --with-mysqli=mysqlnd --with-mysql=mysqlnd --with-openssl --enable-mbstring --with-freetype-dir --with-jpeg-dir --with-png-dir --with-mcrypt --with-zlib --with-libxml-dir=/usr --enable-xml  --enable-sockets --enable-fpm --with-config-file-path=/usr/local/php/etc --with-bz2 --with-gd && \
    make -j 2 && \
    make install
cp /usr/local/php/etc/php-fpm.conf.default /usr/local/php/etc/php-fpm.conf
# sed -i 's/127.0.0.1/0.0.0.0/g' /usr/local/php/etc/php-fpm.conf
# sed -i  '89a daemonize = no' /usr/local/php/etc/php-fpm.conf
rm -rf /usr/local/src/php-5.6.30 && yum clean all 
#  -R 指允许用root启动
/usr/local/php/sbin/php-fpm -R -c /usr/local/php/etc/php-fpm.conf

# 重启 kill  -USR2   php旧进程号      平滑加载  如果这儿的旧进程号是nginx.pid
kill -USR2 $(ps -ef | grep php-fpm | awk '{print $2}' | head -n 1)  
netstat -anpt | grep 9000
```

+ <font style="color:rgb(51, 51, 51);">修改启动用户为root vi /usr/local/php/etc/php-fpm.conf</font>

```shell
user = root
group = root
```

### <font style="color:rgb(51, 51, 51);">布署nignx</font>
#### <font style="color:rgb(51, 51, 51);">关闭防火墙</font>
| **<font style="color:rgb(51, 51, 51);">功能</font>** | **<font style="color:rgb(51, 51, 51);">命令</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">停止防火墙</font> | <font style="color:rgb(51, 51, 51);">systemctl stop firewalld.service</font> |
| <font style="color:rgb(51, 51, 51);">永久关闭防火墙</font> | <font style="color:rgb(51, 51, 51);">systemctl disable firewalld.service</font> |


#### <font style="color:rgb(51, 51, 51);">安装nignx</font>
```shell
vi /etc/yum.repos.d/nginx.repo
```

```yaml
[nginx]
name=nginx repo
baseurl=http://nginx.org/packages/centos/7/$basearch/
gpgcheck=0
enabled=1
```

+ <font style="color:rgb(51, 51, 51);">安装nginx</font>

```shell
yum install nginx -y 
nginx -v # 查看安装的版本
```

#### <font style="color:rgb(51, 51, 51);">配置虚拟主机</font>
```plain
<?php echo phpinfo()?>
```

```shell
vi /etc/nginx/conf.d/dev-php.conf
```

```nginx
server {
  listen       80;
  server_name  www.dev-php.com;

  #charset koi8-r;
  #access_log  /var/log/nginx/host.access.log  main;

  location / {
    root   /usr/share/nginx/html;
    index  index.html index.htm;
  }
  location /status{
    stub_status  on;
  }
  # pass the PHP scripts to FastCGI server listening on 127.0.0.1:9000
  location ~ \.php$ {
    root           /usr/share/nginx/html/dev-php;
    fastcgi_pass   127.0.0.1:9000;
    fastcgi_index  index.php;
    fastcgi_param  SCRIPT_FILENAME  $document_root$fastcgi_script_name;
    include        fastcgi_params;
  }
}
```

```shell
vi /etc/nginx/nginx.conf
```

```nginx
user  root;
```

+ <font style="color:rgb(51, 51, 51);">启动和重启</font>

```shell
systemctl start nginx.service
netstat -anpt | grep 80
```

+ host 

```javascript
192.168.20.132 www.dev-php.com
```

## 创建项目
### 构建参数
<!-- 这是一张图片，ocr 内容为：丢弃旧的构建 策略 LOG ROTATION 保持构建的天数 B 如果非空,构建记录将保存此天数 保持构建的最大个数 8 如果非空,最多此数目的构建记录将被保存 高级... 参数化构建过程 X 字符参数 名称 BRANCH 默认值 MASTER -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751872453520-5f0508ed-e022-4500-bab4-86648d7c70de.png)

<!-- 这是一张图片，ocr 内容为：流水线 定义 PIPELINE SCRIPT FROM SCM GIT SCM REPOSITORIES REPOSITORY URL GIT@192.168.20.131://HOME/GIT/REPOS/PIPELINE.GIT 添加 CREDENTIALS -无 高级... ADD REPOSITORY X BRANCHES TO BUILD BRANCH SPECIFIER (BLANK FOR'ANY') */MASTER ADD BRANCH 源码库浏览器 (自动) 新增 ADDITIONAL BEHAVIOURS 脚本路径 JENKINSFILE-PHP -->
![](https://cdn.nlark.com/yuque/0/2025/png/738210/1751872476508-588a501e-1bbf-4e69-b8a2-52e4d8642960.png)

### pipeline脚本
+ <font style="color:rgb(51, 51, 51);">先在git服务器里创建一个</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">dev-php</font>`<font style="color:rgb(51, 51, 51);">项目</font>
+ <font style="color:rgb(51, 51, 51);">然后到web服务器上克隆此项目并在里面添加文件</font>
+ <font style="color:rgb(51, 51, 51);">在pipeline服务器里添加新的脚本</font>
+ <font style="color:rgb(51, 51, 51);">给web服务器添加标签名并在pipeline脚本中引用</font>
+ <font style="color:rgb(51, 51, 51);">web服务器上的工作目录 /var/lib/jenkins/workspace/dev-php</font>
+ <font style="color:rgb(51, 51, 51);">credentialsId git/git</font>

```shell
cat /root/pipeline/Jenkinsfile-php
```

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

# 发布Java项目
## <font style="color:rgb(51, 51, 51);">创建本地项目</font>
+ <font style="color:rgb(51, 51, 51);">先登录git服务器创建java仓库</font>

```shell
mkdir -p /home/git/repos/dev-java.git
cd /home/git/repos/dev-java.git
git init --bare
```

## <font style="color:rgb(51, 51, 51);">拉取代码</font>
+ <font style="color:rgb(51, 51, 51);">拉取并初始化本地仓库</font>

```shell
git clone git@github.com:zhufengnodejs/blog2.git
git clone git@192.168.20.131:/home/git/repos/dev-java.git
git add -A && git commit -m"blog2" && git push origin master
```

## <font style="color:rgb(51, 51, 51);">部署环境</font>
+ <font style="color:rgb(51, 51, 51);">jdk</font>
+ <font style="color:rgb(51, 51, 51);">maven</font>
+ <font style="color:rgb(51, 51, 51);">tomcat</font>

### <font style="color:rgb(51, 51, 51);">安装JDK</font>
#### <font style="color:rgb(51, 51, 51);">下载JDK</font>
```shell
cd /usr/local/src
wget http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/jdk1.8.0_211.tar.gz
tar -xzvf jdk1.8.0_211.tar.gz 
cp -r /usr/local/src/jdk1.8.0_211 /usr/java 
ln -s /usr/java/jdk1.8.0_211/bin/java /usr/bin/java
```

#### <font style="color:rgb(51, 51, 51);">修改环境变量</font>
+ <font style="color:rgb(51, 51, 51);">修改配置文件 /etc/profile</font>

```yaml
JAVA_HOME=/usr/java/jdk1.8.0_211
export CLASSPATH=.:${JAVA_HOME}/jre/lib/rt.jar:${JAVA_HOME}/lib/dt.jar:${JAVA_HOME}/lib/tools.jar
export PATH=$PATH:${JAVA_HOME}/bin
```

```shell
source /etc/profile
java --version
```

### <font style="color:rgb(51, 51, 51);">安装git</font>
+ <font style="color:rgb(51, 51, 51);">服务器安装git</font>
+ <font style="color:rgb(51, 51, 51);">生成公钥和私钥</font>
+ <font style="color:rgb(51, 51, 51);">将公钥上传到github服务器，实现免密码联通</font>

```shell
yum install -y git
git config --global user.name 'zhufengnodejs'
git conifg --global user.email 'zhufengnodejs@126.com'
ssh-keygen -t rsa -C 'zhufengnodejs@126.com'

ssh git@github.com
You've successfully authenticated
```

### <font style="color:rgb(51, 51, 51);">安装maven</font>
| **<font style="color:rgb(51, 51, 51);">使用</font>** | **<font style="color:rgb(51, 51, 51);">命令</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">创建Maven的普通Java项目</font> | <font style="color:rgb(51, 51, 51);">mvn archetype:create -DgroupId=packageName -DartifactId=projectName</font> |
| <font style="color:rgb(51, 51, 51);">创建Maven的Web项目</font> | <font style="color:rgb(51, 51, 51);">mvn archetype:create -DgroupId=packageName -DartifactId=webappName -DarchetypeArtifactId=maven-archetype-webapp</font> |
| <font style="color:rgb(51, 51, 51);">编译源代码</font> | <font style="color:rgb(51, 51, 51);">mvn compile</font> |
| <font style="color:rgb(51, 51, 51);">运行测试</font> | <font style="color:rgb(51, 51, 51);">mvn test</font> |
| <font style="color:rgb(51, 51, 51);">打war包</font> | <font style="color:rgb(51, 51, 51);">mvn package</font> |
| <font style="color:rgb(51, 51, 51);">清除产生的项目</font> | <font style="color:rgb(51, 51, 51);">mvn clean</font> |
| <font style="color:rgb(51, 51, 51);">上传到私服</font> | <font style="color:rgb(51, 51, 51);">mvn deploy</font> |


#### <font style="color:rgb(51, 51, 51);">下载并解压</font>
+ <font style="color:rgb(51, 51, 51);">安装 </font>[Maven](http://maven.apache.org/)

```shell
cd /usr/local/src
wget apache-maven-3.6.1-bin.zip
unzip apache-maven-3.6.1-bin.zip
cd apache-maven-3.6.1
/usr/local/src/apache-maven-3.6.1
```

#### <font style="color:rgb(51, 51, 51);">环境变量</font>
```shell
vi /etc/profile
```

```shell
export MAVEN_HOME=/usr/local/src/apache-maven-3.6.1
export PATH=$PATH:${MAVEN_HOME}/bin
```

```shell
source /etc/profile
mvn -version
```

### <font style="color:rgb(51, 51, 51);">安装tomcat</font>
+ <font style="color:rgb(51, 51, 51);">下载tomcat</font>
+ <font style="color:rgb(51, 51, 51);">解压tomcat</font>
+ <font style="color:rgb(51, 51, 51);">配置执行权限和端口并关闭防火墙</font>
+ <font style="color:rgb(51, 51, 51);">验证安装是否正确</font>

#### <font style="color:rgb(51, 51, 51);">下载并tomcat</font>
+ [Apache Tomcat® - Welcome!](http://tomcat.apache.org/)

```shell
wget http://upload-markdown-images.oss-cn-beijing.aliyuncs.com/apache-tomcat-9.0.19.zip
unzip apache-tomcat-9.0.19.zip
```

#### <font style="color:rgb(51, 51, 51);"> 配置tomcat</font>
```shell
# 给当前路径和所有子路径的所有的文件增加可执行权限
chmod a+x -R *
```

+ <font style="color:rgb(51, 51, 51);">/usr/local/src/apache-tomcat-9.0.19/conf/server.xml 启动tomcat</font>

```shell
/usr/local/src/apache-tomcat-9.0.19/bin/startup.sh
```

#### <font style="color:rgb(51, 51, 51);">关闭防火墙</font>
| **<font style="color:rgb(51, 51, 51);">功能</font>** | **<font style="color:rgb(51, 51, 51);">命令</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">停止防火墙</font> | <font style="color:rgb(51, 51, 51);">systemctl stop firewalld.service</font> |
| <font style="color:rgb(51, 51, 51);">永久关闭防火墙</font> | <font style="color:rgb(51, 51, 51);">systemctl disable firewalld.service</font> |


## <font style="color:rgb(51, 51, 51);">pipeline脚本</font>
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

# 发布React项目
## 拉取代码
+ 拉取并初始化本地仓库

```shell
git clone git@github.com:lotosv2010/react-project-template.git
cd react-project-template
```

## 部署环境
+ 安装node

## 创建项目
### 全局属性配置
<!-- 这是一张图片，ocr 内容为：配置 Dashboard Wthouthresourcerootunouwbdo 全局属性 Disabledeferredwipeoutonthisnode 工具位置 环境变品 键值对列表 键 PATH 值 心心 出除 新增 PipelineSpeed/DurabilitySettings PipelineDefaultSpeed/DurabilityLevel None:usepipelinedefault(MAX_SURVIVABILITY 应用 保存 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1633963457299-6e0cf0a5-7f4f-460a-a021-fcb3c8864b04.png)

### 构建参数
<!-- 这是一张图片，ocr 内容为：Jenkins ? 宫铺 电日 Nk六_ 灼祥样 问同圳 TNEPANOLEPRRSMKIER2OG TWc旺冷io 相机. R 钟 号尚: 月玛晋理 HOS酒UEL 啤abawL.1ac5c1m ereAd a: 懂您卖创空巾人一m! 净亚的发带 JExNTATJ4i 欢编 棉牙撼 u拓专江光龙消物 新国新 TeLUNHHSREUELERWUCIUULETUILSDHSAUL zY号AwP"Frn献包x11 前. 均永信保作 RESTAPI 北村饭香羊啡 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1633963618997-05cfb927-ed8e-4ade-954e-3853e33382db.png)

# Jenkins+Docker实现持续集成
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
        docker login -u zhangrenyang -p xxx= 192.168.0.2
        docker push $REPOSITORY
    '''
    }
    stage('Deploy to Docker') {
        sh '''
        REPOSITORY=192.168.0.219/project/dev-docker:${Tag}
        docker rm -f dev-docker: |true
        docker image rm $REPOSITORY |true
        docker login -u zhangrenyang -p xxx= 192.168.0.2
        docker container run -d --name dev-docker -v /usr/local/jdk1.8:/usr/local/jdk -p 88:8080 $REPOSITORY
        '''
    }
}
```

# 参考
[Jenkins详细教程](https://www.jianshu.com/p/5f671aca2b5a)



[Jenkins](https://www.jenkins.io/zh/)



[Maven 教程 | 菜鸟教程](https://www.runoob.com/maven/maven-tutorial.html)



[Git - 协议](https://git-scm.com/book/zh/v2/%E6%9C%8D%E5%8A%A1%E5%99%A8%E4%B8%8A%E7%9A%84-Git-%E5%8D%8F%E8%AE%AE)



[The Apache Groovy programming language](http://www.groovy-lang.org/index.html)



[Groovy 概述 - Groovy 教程 | BootWiki.com](https://www.bootwiki.com/groovy/groovy-overview.html)



