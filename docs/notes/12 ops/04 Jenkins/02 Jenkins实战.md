# Jenkins是什么？
+ Jenkins是一款业界流行的开源持续集成工具，广泛用于项目开发，具有自动化构建、测试和部署等功能。

<!-- 这是一张图片，ocr 内容为：持续集成 一 构建 源码库 CI服务器 9一 具 点击查看大图 测试 提交 结果 结果 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634010347836-9991a497-bdc0-4a3c-97b4-774707a85a7c.png)

# 创建React项目
```shell
create-react-app react-cicd
# 将源码提交到github/gitlab等
git push -u origin master
```

# 安装JDK
```shell
cd /usr/local/src

# 下载jdk
wget https://download.oracle.com/java/17/archive/jdk-17.0.8_linux-x64_bin.tar.gz
# 解压缩包
tar -zxvf jdk-17.0.8_linux-x64_bin.tar.gz
# 拷贝源码
cp -r /usr/local/src/jdk-17.0.8 /usr/java/jdk-17.0.8
# 软链
ln -s /usr/java/jdk-17.0.8/bin/java /usr/bin/java

# 配置JDK环境变量
vim /etc/profile

# 显示行号
:set nu

# 文件末尾追加配置（JAVA_HOME地址根据自己的配置修改）
export JAVA_HOME=/usr/java/jdk-17.0.8
export CLASSPATH=.:$JAVA_HOME/jre/lib/rt.jar:$JAVA_HOME/lib/dt.jar:$JAVA_HOME/lib/tools.jar 
export PATH=$PATH:$JAVA_HOME/bin

# 重新加载配置生效
source /etc/profile
# 测试配置是否成功
java -version
```

# 安装Jenkins
+ update-center
+ /etc/sysconfig/jenkins
+ JENKINS_USER="root"

```shell
wget -O /etc/yum.repos.d/jenkins.repo https://pkg.jenkins.io/redhat-stable/jenkins.repo
rpm --import https://pkg.jenkins.io/redhat-stable/jenkins.io.key
yum install -y jenkins

sudo journalctl -u jenkins.service -l --no-pager | tail -n 50 # 查看日志
# sudo cat /var/log/jenkins/jenkins.log | tail -n 50
```

# 安装插件
+ Generic Webhook Trigger web触发器
    - http://token@IP:端口/generic-webhook-trigger/invoke
    - [http://lotos:11bc67977972e1dbefa0ff29174e8786cf@localhost:8080/generic-webhook-trigger/invoke](http://localhost:8080/)
+ Publish Over SSH 通过SSH部署服务器
+ nvm wrapper 提供node环境

<!-- 这是一张图片，ocr 内容为：07 Jenkains 安装/更新插件中 一 口晋  m 白  000000L "程联智长美智长美程关美"后美际性善技货智货善智天发程器奖罗天发装卷发技燕发货药 闻南1网品 北色心关意 AMF 话证 小?c**品 长肉吉拍商 1a81师青s2 Sn光直的距l号 l 荣荞起 0日 8  00百00000  性民竖竖呈保长呈器民宝保关器器医保售民紧货保器 清7 日日 @@@ooooo He 巴山 长吴制集 湾湘马门8LL制牛IA汤x 国邮 标?" 心署尔 巴民时村副.品1NL 中街合5号 Oa--e San1:+3694斤 专专心宁州 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634012968149-9f2c9c1a-afa9-4deb-8fd8-fe69b8cafdbf.png)

# 关闭防火墙
```shell
systemctl stop firewalld.service
systemctl disable firewalld.service
```

# 配置webhook
+ 添加远程仓库地址，配置登录名、密码、分支
+ 添加触发器
+ 添加和测试钩子

## 新建任务
<!-- 这是一张图片，ocr 内容为：All Dashboard 输入一个任务名称 react-cicd Freestyleproject Tgbhocmildtmaddolis.dnM usedforsomethingotherthansoftwarebuild. 流水线 精心地报织个可以长师送行在多个节点上的任务.通用千的理那水钱便加正主地应当为工作的,婚加取型用自由格 的任务类型. 构建一个多配置项目 适用于多配置项目,例如多环境测试,平台指定构建,等等. 文件夹 Createsasetofmulibranchprofectsubloldersbyscaningorostoes 多分支流水线 仓库中检测到的分支创建一系列流水线 确定 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634012311097-79e37603-e504-44c1-b8eb-ff9deedbd98a.png)

## 用户设置
<!-- 这是一张图片，ocr 内容为： Jenkins 李我 白注销 lotos Lotos 比号名称 用户 状态 杭达 专 S投骨  先矫 APIToKen  当Tokan 团G Tk于202101212:072777970217 立见时贝话Tokan,为以无取它 ChineseCommunity 凭据 CredstscntyqalsuoLadyla E-mail 微代地上 lotoa*25103178.com ExtendedEmailJobWatching HOUTuILIon&kSilLLE MyViews 部筋九指一食村有中工开指企视进作装壳汇 NotificationURL Defsit Password 密码: SSHPublicKoys 断开会话 查找设置 8分大小写 恭源不区分大小写 UserDefinedTimeZone TurreZune Celslt currntylmginGhnsStaroaulimepcr12.2021.1237:00P Jcnline230g Jonki中文社区 RESTAP -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634013577996-a09cb6cf-f8ce-443d-9ddc-73f2c8373cef.png)

## 配置webhook
<!-- 这是一张图片，ocr 内容为：PullrequestslssuesMarketplaceExplore Searchorjumpto... glotosy2010/react-project-templatePub o PublIc Star Fork Unwatch PPullreguests 弈Settings Security wiki Codeolssues Projects lnsights Actions Options Webhooks/Addwebhook Manageaccess PeNtnd.reuettUmb tectve(soNXWTomuLnoMmmcmo Repositoryroles PayloaDURL Security&analysis http:/lotos:11bc67977972edbefaott291748786c@localhost Branches Contenttype Webhooks application/x-weww-form-urlencoded Notifications Secret lntegrations Whicheventswouldyouliketotriggerthiswebhook? Deploykeys Justtheoushevent. Actions Sendmeeverything. Environments Letmeselectindividualevents. Secrets Active wewilldelivereventdetailshehihkitid Pages Addwebhook Moderationsettings Blog 2021GitHub.lnc ContactGitHub Securlty Training About Pricing Status Dacs API Privacy -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634013817205-a04c9a0f-8629-42b4-a463-16019400afac.png)

## 任务配置
<!-- 这是一张图片，ocr 内容为：: P--- 重货 497.86- 出:588----. 2....6 8 422:25.LL..... -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634022035064-c2a8873d-25b5-4c59-aa6f-e12553e88a1c.png)

# 编写构建脚本
```shell
cd $WORKSPACE &&
npm config set registry http://registry.npm.taobao.org &&
npm install &&
rm -rf build &&
npm run build &&
cd build &&
tar -zcvf react-cicd.tar.gz * &&

cd /usr/local/var/www/ &&
rm -rf * &&
cp -r  $WORKSPACE/build/react-cicd.tar.gz /usr/local/var/www/ &&

cd  /usr/local/var/www/ &&
tar -xzvf react-cicd.tar.gz &&
rm -rf react-cicd.tar.gz 
```

# 安装nginx
+ vi /etc/yum.repos.d/nginx.repo

```shell
[nginx]
name=nginx repo
baseurl=http://nginx.org/packages/centos/7/$basearch/
gpgcheck=0
enabled=1
```

## 安装nginx
```shell
yum instll -y nginx
```

## 启动nginx
```shell
systemctl start nginx.service
ps -ef | grep nginx
```

# 部署服务器
+ Publish Over SSH
+ 系统管理-系统设置里找到 publish over ssh
+ ssh-copy-id 命令可以把本地主机的公钥复制到远程主机的authorized_keys文件上，实现免登录

```shell
ssh-keygen -t rsa
```

## ssh配置
<!-- 这是一张图片，ocr 内容为：K3- 529.--  -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634018027682-16fb5922-8d18-4c67-882d-3983ec43a31e.png)

## 构建后操作
```shell
cd  /usr/local/var/www/ 
tar -xzvf react-cicd.tar.gz 
rm -rf react-cicd.tar.gz 
```

# 邮件通知
## 系统配置
<!-- 这是一张图片，ocr 内容为： 25550 O....... 中尖炸酷-米米 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634027984597-ebba40ed-7f92-4ed5-81e8-a083053f951d.png)

## 任务配置
<!-- 这是一张图片，ocr 内容为：票-- 大时 WH日上: . 255. 882 1.APLS.. ? ~9特85... S ver -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634028460166-c33142c7-79e9-4c09-9852-5eee450a37ed.png)









