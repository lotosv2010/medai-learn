# 基础
+ shell 是一个命令行解释器，他为用户提供了一个向Linux内核发送请求以便运行程序的界面系统级程序
+ 用户可以用shell来启动、挂起、停止或编写一些程序
+ shell 还是一个功能相当强大的编程语言，易编写、易调试、灵活性较强
+ shell 是解释执行的脚本语言，在shell中可直接调用Linux系统命令

## 查看支持的shell
+ `cat /etc/shells`
+ 查看shell的帮助信息

| **命令** | **作用** |
| --- | --- |
| man shell | 查看bash的命令帮助 |
| info bash | 查看bash的文档 |
| help | 命令显示bash支持的命令 |
| help cd | 如果想看某个命令的帮助可以 help 命令 |


## echo
+ 输出命令
+ --e 支持反斜线控制的字符转换

| **控制字符** | **作用** |
| --- | --- |
| \a | 输出警告音 |
| \b | 退格键，也就是向左删除键 |
| \n | 换行符 |
| \r | 回车键 |
| \t | 制表符，也就是Tab键 |
| \v | 垂直制表符 |
| \onnn | 按照八进制ASCII码表输出字符，其中0为数字零，nnn是三位八进制数 |
| \xhh | 按照十六进制ASCII码表输出字符，其中hh是两位十六进制数 |


```shell
# 30m-37m
echo -e "\e[1;31m warning \e[0m"
```

| **符号** | **颜色** |
| --- | --- |
| 30m | 黑色 |
| 31m | 红色 |
| 32m | 绿色 |
| 33m | 黄色 |
| 34m | 蓝色 |
| 35m | 洋红 |
| 36m | 青涩 |
| 37m | 白色 |


## 编写执行shell
```shell
#! /bin/bash
echo -e "\e[1;31m hello world \e[0m"
```

+ 赋予执行权限，直接运行

```shell
# 查看权限
ll hello.sh 
# 赋予权限
chmod 755 hello.sh
./hello.sh
```

+ 通过bash调用执行脚本

```shell
bash hello.sh
```

## 别名
+ 命令别名 == 小名
+ 临时生效
+ alias
+ alias rm="rm -i"
+ 写入环境变量配置文件 vi ~/.bashrc
+ source ~/.bashrc
+ unalias 别名 ，删除别名

## 命令的生效顺序
+ 绝对路径或相对路径
+ 别名
+ bash内部命令
+ 按照$PATH环境变量定义的目录查找顺序找到的第一个命令

## 命令快捷键
| **命令** | **含义** |
| --- | --- |
| ctrl+c | 强制终止当前命令 |
| ctrl+l | 清屏 |
| ctrl+a | 光标移动到命令行首 |
| ctrl+e | 光标移动到命令行尾 |
| ctrl+u | 从光标所在位置删除到行首 |
| ctrl+z | 把命令放入后台，取回使用fg |
| ctrl+r | 在历史命令中搜索 |


## 历史命令
+ `history [选项] [历史命令保存文件]`
+ 选项
    - `-c` 清空历史命令
    - `-w` 把缓存中的历史命令写入历史命令保存文件 `~/.bash_history`
+ 默认保存1000条 /etc/profile HISSIZE=10000

## 调用
+ 使用上下箭头调用以前的历史命令
+ 使用 `!n` 重复执行第n条历史命令
+ 使用 `!!` 重复执行上一条命令
+ 使用 `!字符` 重复执行最后一条以该字符串开头的命令

## 输出重定向
### 标准输入输出
| **设备** | **设备文件名** | **文件描述符** | **类型** |
| --- | --- | --- | --- |
| 键盘 | /dev/stdin | 0 | 标准输入 |
| 显示器 | /dev/stdout | 1 | 标准输出 |
| 显示器 | /dev/stderr0 | 2 | 标准错误输出 |


| 类型 | 符号 | 作用 |
| --- | --- | --- |
| 标准输出重定向 | 命令 > 文件 | 以覆盖的方式，把命令的正确输出输出到指定的文件或设备当中 |
| 标准输出重定向 | 命令 >> 文件 | 以追加的方式，把命令的正确输出输出到指定的文件或设备当中 |
| 错误输出重定向 | 命令 > 文件 | 以覆盖的方式，把命令的错误输出输出到指定的文件或设备当中 |
| 错误输出重定向 | 命令 >> 文件 | 以追加的方式，把命令的错误输出输出到指定的文件或设备当中 |
| 正确输出和错误输出同时保存 | 命令 >> 文件 2>&1 | 以覆盖的方式，把命令的正确输出和错误输出都保存到同一个文件中 |
| 正确输出和错误输出同时保存 | 命令 >> 文件 2>>&1 | 以追加的方式，把命令的正确输出和错误输出都保存到同一个文件中 |
| 正确输出和错误输出同时保存 | 命令 &> 文件 | 以覆盖的方式，把命令的正确输出和错误输出都保存到同一个文件中 |
| 正确输出和错误输出同时保存 | 命令 &>> 文件 | 以追加的方式，把命令的正确输出和错误输出都保存到同一个文件中 |
| 正确输出和错误输出同时保存 | 命令 >> 文件1 2>文件2 | 以覆盖的方式，正确的输出追加到文件1中，把错误输追加到文件2中 |


### 输入重定向
+ `wc` 命令的功能为统计指定文件中的行数、字数、字节数，并将统计结果显示输出
+ `命令 < 文件` 把文件作为命令的输入
+ `命令 << 标识符 标识符` 把标识符之间的内容作为命令的输入

```shell
wc < ls.txt
2 2 12

wc << !
heredoc> hello
heredoc> !
1 1 6
```

## 管道符号
### 多命令顺序执行
| 多命令执行 | 格式 | 作用 | 案例 |
| --- | --- | --- | --- |
| ; | 命令1;命令2 | 多个命令执行，命令之间没有任何逻辑关系 | echo 1;echo 2; |
| && | 命令1&&命令2 | 逻辑与，当命令1正确执行，则命令2才会执行；当命令1执行不正确，则命令2不会执行 | echo 1&&echo 2; |
| || | 命令1||命令2 | 逻辑或，当命令1执行不正确，则命令2才会执行；当命令1正确执行，则命令2不会执行 | echo 1||echo 2; |


```shell
date;ls;date;ls
ls && echo yes || echo no
```

### 管道符号
+ 命令1的正确输出会作为命令2的操作对象
+ 命令1|命令2

```shell
ls /etc/ | more
netstat -an | grep ESTABLISHED | wc -l
```

### 通配符
+ 匹配文件名和目录名

| 通配符 | 作用 |
| --- | --- |
| ? | 匹配一个任意字符 |
| * | 匹配0个或任意字符，也就是可以匹配人意内容 |
| [] | 匹配中括号中任意一个字符 |
| [-] | 匹配中括号中任意一个字符，-代表范围 |
| [^] | 匹配不是中括号中的一个字符 |


### 其他符号
| 符号 | 作用 |
| --- | --- |
| '' | 单引号，在单引号中所有的特殊符号，如$和`都是没有特殊含义 |
| "" | 双引号，在双引号里特殊符号都没有含义，但是 $`\ 例外，拥有调用变量值，引用命令和转义的含义 |
| `` | 反引号，括起来的是系统命令 |
| $() | 和反引号一样 |
| # | 在shell脚本中，#开头的行代表注释 |
| $ | 用于调用变量的值 |
| \ | 转义符号 |


```shell
a=`ls`
b=$(ls)
```

# 变量
## 什么事变量
+ 可以变化的量
+ 变量必须以字母或下划线开头，名字中间只能由字母、数字和下划线组成
+ 变量名的长度不得超过255个字符
+ 变量名在有效范围内必须唯一
+ 变量默认类型都是字符串

## 变量分类
+ 字符串
+ 整型
+ 浮点型
+ 日期型

## 用户自定义变量
+ 这些变量的值是自己定义的
+ 变量名不能为数字开头
+ 等号左右两边不能有空格

### 定义变量
```shell
name="test"
age=10
```

### 输出变量值
```shell
echo $变量名
```

### 默认都是字符串
```shell
x=1
y=2
z=3
z=$x+$y+$z
echo $z # 1+2+3
```

### 在赋值的时候引用变量
```shell
y="$y"2
y=${y}2
```

### set
+ 查询系统中默认所有已经生效的变量，包括系统变量和自定义变量

```shell
set | grep test
```

```shell
set -u
echo $a
```

### unset
+ 删除变量

```shell
unset name
```

## 环境变量
+ 环境变量是全局变量，而自定义变量是局部变量
+ 自定义变量会在当前的shell中生效，而环境变量会在当前shell及子shell中生效
+ 这种变量主要保存的是和系统操作环境相关的数据
+ 变量可以自定义，但是对系统生效的环境变量名和变量作用是固定的

```shell
bash
pstree
```

### 自定义环境变量
```shell
export 变量名=变量值
export envname=prod
```

### evn
+ 仅仅用来查看环境变量，而不看到本地变量

```shell
env
```

### 常用环境变量
| **变量名** | **含义** | 示例 |
| --- | --- | --- |
| HOSTNAME | 主机名 | HOSTNAME=localhost |
| SHELL | 当前shell | SHELL=/bin/zsh |
| TERM | 终端环境 | TERM=xterm-256color |
| HISTSIZE | 历史命令条数 | HISTSIZE=50000 |
| SSH_CLIENT | 当前操作环境如果是SSH连接的话，这里会记录客户端IP | SSH_CLIENT=192.168.1.100 57596 22 |
| SSK_TTY | SSH连接终端 | SSK_TTY=/dev/pts/1 |
| USER | 当前登录用户 | USER=root |


### path
+ 系统搜索路径

```shell
echo $path
# /Users/robin/.nvm/versions/node/v14.15.5/bin:/Users/robin/development/flutter/bin:/usr/local/bin:/usr/local/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:/Library/Apple/usr/bin:/Users/robin/development/flutter/.pub-cache/bin:/Users/robin/Library/Android/sdk/tools:/Users/robin/Library/Android/sdk/platform-tools:/Library/Java/JavaVirtualMachines/jdk-14.0.2.jdk/Contents/Home/bin
```

+ 如果想把一个自定义的脚本直接可以执行，或者把这个文件拷贝到目标目录下，或者把这个所在的目录添加到环境变量中的PATH路径中

```shell
#!/bin/zsh
echo hello
```

```shell
./hello.sh
/root/myshell/hello.sh
export PATH="$PATH":/root/myshell #临时生效
hello.sh
```

### $PS1
```shell
echo $PS1
[\u@\h \W]\$
# [root@localhost mybin]#
```

| **变量** | **提示符** |
| --- | --- |
| \d | 显示日期，格式为 '星期 月 日' |
| \H | 完整的主机名 |
| \t | 24小时制时间，格式为 'HH:MM:SS' |
| \A | 24小时制时间，格式为 'HH:MM' |
| \u | 显示当前用户名 |
| \w | 显示所在目录完整名称 |
| \W | 显示所在目录的最后一个目录 |
| \$ | 提示符，root为#，普通用户为$ |


```shell
export PS1='[\u@\h \w]\$'
```

### 语系环境变量
+ 查询当前系统语系
+ 在Linux中通过locale来设置程序运行的不同语言环境，locale由ANSI C提供支持。locale的命名规则为`<语言>_<地区>.<字符集编码>`，如`zh_CN.UTF-8`，zh代表中文，CN代表大陆地区，UTF-8表示字符集
+ LANG：定义系统主语系的变量

```shell
locale
LANG=zh_CN.UTF-8

echo $LANG

# 下次开机之后我们的系统环境
cat /etc/sysconfig/i18n
```

### 中文支持
+ 图形界面可以支持中文
+ 第三方工具比如xshell语系设置正确可以支持中文
+ 虚拟机中的纯字符界面不支持中文

## 位置参数变量
+ 这种变量主要是用来向脚本当中传递参数或数据的，变量名不能自定义，变量的作用是固定的

| **位置参数变量** | **作用** |
| --- | --- |
| $n | n为数字，$0代表命令本身，$1-$9代表第1到第9个参数，10以上的参数需要用大括号包含，如${10} |
| $* | 这个变量代表命令中所有的参数，$*把所有的变量看成一个整体 |
| $@ | 这个变量也代表命令中所有的参数，不过$@把每个参数进行 区分 |
| $# | 这个变量代表命令中所有的参数的个数 |


```shell
#!/bin/bash
num1=$1
num2=$2
sum=$((num1+num2))
echo "$1+$2=${sum}"
```

```shell
# sh -x sum.sh 2 4
sh sum.sh 2 4
# 2+4=6
```

```shell
#!/bin/bash
for i in "$@"
  do
    echo "i=$i"
  done
```

```shell
sh for.sh 2 3 4
```

## 预定义变量
+ 是脚本中已经定义好的变量，变量名不能自定义，变量的作用是固定的

| **预定义变量** | **作用** |
| --- | --- |
| <font style="color:rgb(68, 68, 68);">$?</font> | <font style="color:rgb(68, 68, 68);">最后一次执行的命令的返回状态。如果这个变量的值为 0，则证明上一条命令正确执行</font><font style="color:rgb(68, 68, 68);">；</font><font style="color:rgb(68, 68, 68);">如果这 个变量的值为非 0 (具体是哪个数由命令自己来决定)，则证明上一条命令执行错误</font> |
| <font style="color:rgb(68, 68, 68);">$$</font> | <font style="color:rgb(68, 68, 68);">当前进程的进程号（PID)</font> |
| <font style="color:rgb(68, 68, 68);">$!</font> | <font style="color:rgb(68, 68, 68);">后台运行的最后一个进程的进程号（PID)</font> |


```shell
ls && echo yes
```

## read
+ `read [选项] [变量名]`

| **选项** | **作用** |
| --- | --- |
| <font style="color:rgb(68, 68, 68);">-p</font> | 提示信息，在等待read输入时，输出提示信息 |
| <font style="color:rgb(68, 68, 68);">-t</font> | 秒数：read命令会一直等待用户输入，使用此选项可以指定等待时间 |
| <font style="color:rgb(68, 68, 68);">-n</font> | 字符数，read命令只接受指定的字符数，就会执行 |
| -s | 隐藏输入的数据，适用于机密信息的输入 |


```shell
#!/bin/bash
read -p 'please input you name:' -t 5 name
echo "\n"
read -p 'please input you gender[m/f]:' -n 1 gender
echo "\n"
read -p 'please input you password:' -s password
echo "\n"
echo $name,$gender,$password
```

```shell
sh read.sh
please input you name:h

please input you gender[m/f]:m

please input you password:

h,m,ff
```

# 运算符
+ 弱类型并且默认是字符串类型

## declare命令
### declare命令
+ 用来声明变量类型
+ `declare [+/-] [选项] 变量名`

| **选项** | **含义** |
| --- | --- |
| - | 给变量设定类型属性 |
| + | 取消变量的类型属性 |
| -a | 将变量声明为数组类型 |
| -i | 将变量声明为整数型(integer) |
| -x | 将变量声明为环境变量 |
| -r | 将变量声明为只读变量 |
| -p | 显示指定变量的被声明的类型 |


```shell
// 声明成整型
a=1
b=2
c=$a+$b
echo $c
# 1+2

declare -i c=$a+$b
echo $c
# 3

declare +i c
c=$a+$b
echo $c
#1+2
declare -p c
declare -i c="3"

//声明环境变量
declare -x kk=1
bash
set | grep kk
```

### 数组
```shell
#! /bin/zsh
names[1]=zhangsan
names[2]=lisi
declare -a names
echo ${names}
# zhangsan lisi
echo${names[2]}
# lisi
echo ${names[*]}
#zhangsan lisi
```

### 声明环境变量
+ export 最终执行的是 `declare -x` 命令
+ `declare -p` 可以查看所有的类型

```shell
export NAME=test
declare -x NAME=test
```

### 只读属性
```shell
declare -r gender=m
gender=f
-bash:gender: readonly variable
```

### 查询变量属性
+ `declare -p` 查询所有变量的属性
+ `declare -p 变量名` 查询指定变量的属性

## 数值运算的方法
+ 只要用 declare 声明变量的时候指定类型就可以进行数值运算

### expr或let
+ 运算符号左右两侧必须有空格，否则还是整块输出

```shell
num1=1
num2=2
sum=$(expr $num1 + $num2)
echo $sum
# 3
```

```shell
num1=1
num2=2
sum=$(($num1 + $num2))
echo $sum
#3

sum=$[$num1 + $num2]
echo $sum
#3

d=$(date)
echo $d
```

### 优先级
| **优先级** | **运算符** | **说明** |
| --- | --- | --- |
| 13 | -，+ | 单目负、单目正 |
| 12 | !，~ | 逻辑非、按位取反或补码 |
| 11 | *，/，% | 乘、除、取模 |
| 10 | +，- | 加、减 |
| 9 | <<，>> | 按位左移、按位右移 |
| 8 | <=，>=，<，> | 小于或等于、大于或等于、小于、大于 |
| 7 | ==，!= | 等于、不等于 |
| 6 | & | 按位与 |
| 5 | ^ | 按位异或 |
| 4 | | | 按位或 |
| 3 | && | 逻辑与 |
| 2 | || | 逻辑或 |
| 1 | =，+=，-=，/=，%=，&=，^=，|=，<<=，>>= | 赋值、运算且赋值 |


```shell
result=$((1+2)*4/2)
#6
```

# 环境变量配置文件
## source命令
+ 修改完配置文件后，必须注销重新登录才生效，使用source命令可以不用重新登录
+ source配置文件
+ `.配置文件`

## 环境变量配置文件简介
+ PATH、HISTSIZE、PS1、HOSTNAME等环境变量写入对应的环境变量配置文件
+ 环境变量配置文件中主要是定义系统操作环境生效的系统默认环境变量，如PATH等，此下文件登录时起作用的环境变量

| **路径** | **说明** |
| --- | --- |
| /etc/profile |  |
| /etc/profile.d/*.sh |  |
| /etc/bashrc |  |
| ~/.bash_profile | 只会对当前用户生效 |
| ~/.bashrc | 只会对当前用户生效 |


<!-- 这是一张图片，ocr 内容为：命令提示符 ~/.bashrc ~/.bash-profle /etc/bashrc /etc/profle /etc/profle.d/&.sh /etc/sysconfig/18 /etc/profled/ang-sh n -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1635349105465-a1af53d1-7bf6-4abc-9a1e-00078480b75b.png)

## 环境变量配置文件的功能
### /etc/profile
+ 这里修改系统变量

```shell
cat /etc/profile | grep USER
```

| **变量名** | **含义** |
| --- | --- |
| USER | 用户名 |
| LOGNAME | 登录名 |
| MAIL | 邮箱地址 |
| PATH | 查找路径 |
| HOSTNAME | 主机名 |
| umask | 权限掩码 |
| /etc/profile.d/*.sh |  |


### ~/.bash_profile
+ PATH  在这里修改PATH路径
+ 调用~/.bashrc

### ~/.bashrc
+ 配置alias 改别名在这里
+ 调用/etc/bashrc

### /etc/bashrc
+ PS1  登录提示符在这里修改
+ umask
+ PATH变量
+ 调用 /etc/profile.d/*.sh 文件

### 其他配置文件
#### 注销时生效的环境变量配置文件
~/.bash_logout

#### 历史脚本
+ 当正确退出计算机的时候会历史记录会写入文件~/.bash_history

#### shell登录信息
+ 本地终端欢迎信息 /etc/issue， 远程终端欢迎信息 /tec/issue.net，不管远程还是本地都可以生效 /etc/motd

| **参数** | **含义** |
| --- | --- |
| \d | 当前系统日期 |
| \s | 显示操作系统名称 |
| \l | 显示登录的终端号 |
| \m | 显示硬件体系结构，如i386等 |
| \n | 显示主机名 |
| \o | 显示域名 |
| \r | 显示内核版本 |
| \t | 显示当前系统时间 |
| \u | 显示当前登录用户的序列号 |


```shell
vi /etc/ssh/sshd_config
banner /etc/issue.net
service sshd restart
```

# 正则表达式
+ [Regulex：JavaScript Regular Expression Visualizer](https://jex.im/regulex/#!flags=&re=%5E%5B%5Cd%5D%7B0%2C6%7D%24)
+ [Regexper](https://regexper.com/#%2F%5E%5B%5Cd%5D%7B0%2C6%7D%24%2F)
+ [Debuggex: Online visual regex tester. JavaScript, Python, and PCRE.](https://www.debuggex.com/#cheatsheet)

## 概念
+ 正则表达式时用于描述字符排列和匹配模式的一种语法规则
+ 它主要用于字符串的模式分割、匹配查找及替换操作

## 通配符
+ 通配符用来匹配符合条件的文件名，通配符时完全匹配
+ `ls find` 这些命令不支持正则，只能使用通配符

| **符合** | **含义** |
| --- | --- |
| ? | 匹配任意一个字符 |
| * | 匹配任意多个字符 |
| [] | 匹配括号中范围内的一个字符 |


## 正则表达式
+ 正则表达式是用来在文件中匹配符合条件的字符串，是包含匹配
+ `grep awk sed` 等都可以支持正则表达式

## 元字符
`alias grep='grep --color=auto'`

| **元字符** | **示例** | **作用** |
| --- | --- | --- |
| * | grep 1* reg.txt | 前一个字符匹配0或任意多次 |
| . | grep . reg.txt | 匹配除换行符外的任意一个字符 |
| ^ | grep ^a reg.txt | 匹配行首，例如，^hello会匹配hello开头的行 |
| $ | grep a$ reg.txt | 匹配行尾，例如，hello$会匹配hello结尾的行 |
| [] | grep ab[bc]c reg.txt | 匹配中括号中指定的任意一个字符，而且只匹配一个字符，例如 [aoeiu]匹配任意个元音字母，[0-9]匹配任意一个数字，[a-z][0-9]匹配由小写字母和一位数字构成的两位字符 |
| [^] | grep a[^gf]c reg.txt | 匹配除中括号中的字符以为的任意一个字符，例如，[^0-9]匹配任意一位非数字字符，[^a-z]匹配任意一位非小写字母 |
| \ | grep \.$ reg.txt | 转义符，用于取消特殊符号的含义 |
| {n} | grep "a{1}" reg.txt | 表示前面的字符恰好出现n次，例如，[0-9]{4}匹配4位数字，[1][3-8][0-9]{9}匹配手机号码 |
| {n,} | grep "a{1,}" reg.txt | 表示前面的字符出现不少于n次，例如，[0-9]{2,}匹配两位及以上的数字 |
| {n,m} | grep "a{2,3}" reg.txt | 表示前面的字符至少出现n次，最多出现m次，例如，[a-z]{6,8}匹配6～8位的小写字母 |


## cut
+ `cut` 用来提取文本中的某一部分文本
+ `cut [选项] 文件名`
    - `-f 列号`，用来指定要提取的列
    - `-d 分隔符`，按照指定分隔符分割列，默认分隔符时TAB制表符

```shell
cat /etc/passwd | grep /bin/bash | cut -f 1,2 -d:
df -h | grep /dev/sda5 | cut -f 5
```

## printf
+ 按规定格式输出
+ `printf 输出类型 输出内容` 

| **参数** | **含义** |
| --- | --- |
| %ns | 输出字符串，n是数字指代输出几个字符 |
| %in | 输出整数，n是指输出几个数字 |
| %m.nf | 输出浮点数，m和n是数字，指代输出的整数位数和小数位数，例如，%6.3f代表输出6位位数，2位小数，4位整数 |


```shell
printf "%s\t%s\t%s\t%s\t%s\t%s\t" $(df -h | grep /dev/sda1)
# /dev/disk1s4	234Gi	9.0Gi	57Gi	14%	10	2449125350	0%	/System/Volumes/VM
printf "%s\t%s\t%s\t%s\t%s\t%s\n" $(df -h | grep /dev/sda1) | cut -f 5
# 14%
```

## awk
+ `awk '条件1{动作1} 条件2{动作2}...' 文件名`
+ 条件(Pattern)
    - 一般使用关系表达式作为条件
    - x > 10 判断变量x是否大于10
    - x >= 10 判断变量x是否大于等于10
    - x <= 10 判断变量x是否小于等于10
+ 动作(Action)
    - 格式化输出
+ `$0 整行 $1 第一列...`

```shell
df -h | grep /dev/sda5 | awk '{print $5}' | cut -d '%' -f 1
# /dev/disk1s4	234Gi	9.0Gi	57Gi	16%	10	2449125350	0%	/System/Volumes/VM
# 16
```

### begin & end
+ awk 可以正确截取制表符和空格
+ begin在所有的输出之前打印
+ end在所有的输出之后打印

```shell
awk 'BEGIN{print "开始"}{print $1}END{print "结束"}' number.txt
```

### FS
+ Field Separator，字段分隔符

```shell
awk 'BEGIN{FS=":"}{print $1"\t"$2}' /etc/passwd
```

### 声明变量
```shell
awk 'BEGIN{print "开始", sum=0}{sum=sum+$1}END{print sum, "\n结束"}' number.txt
```

### 多条件
```shell
张三 99
李四 88
王武 55
```

```shell
wk '$2>90{print $1 "\t优秀"}$2>80&&$2<90{print $1 "\t良好"}$2<60{print $1 "\t不及格"}' score.txt
# 张三	优秀
# 李四	良好
# 王武	不及格
```

### NR
+ NR 表示awk开始执行程序后所读取的数据行

```shell
awk '{print NR,$0}' number.txt
awk 'NR=3{print $0}' number.txt
```

### OFS
+ OFS `Out Field Swparator`，输出字段分隔符

```shell
echo "I love you" | awk 'BEGIN{FS=" ";OFS="-"}{print $1,$2,$3}'
# I-love-you
```

## sed命令
+ sed 是一个轻量级编辑器，主要来对数据进行选取、替换和新增操作
+ `sed [选项] '[动作]' 文件名`
+ 所有的动作都必须用单引号括起来
+ 类型类似于批量vi操作

### 选项
| **参数** | **含义** | **示例** |
| --- | --- | --- |
| -n | 一般sed命令会把所有的数据都输出到屏幕上，如果加入此选项则只会把处理过的行输出到屏幕上 | sed -n '2p' score.txt |
| -e | 允许对输入数据应用多条件sed编辑命令 | sed -e 's/75/70/g;s/55/50/g' score.txt |
| -i | 用sed的修改直接修改编辑的文件，而不是在屏幕上输出 | sed -i '1a newline' score.txt |


### 动作
| **参数** | **含义** | **示例** |
| --- | --- | --- |
| a | 追加，在每一行或指定行下面添加一行或多行 | sed '1a newline' score.txt |
| c | 行替换，用c后面的字符串替换掉原始整个数据行 | sed '2c newline' score.txt |
| s | 字符串替换，用一个字符串替换另一个字符串，格式为"行范围s/旧字符串/新字符串/g" | sed '3s/lisi/lis' score.txt |
| i | 插入，在当前行出入一行或多行 | sed '1i newlline' score.txt |
| d | 删除指定行 | sed '1,2d' score.txt |
| p | 打印，输出指定行 | sed -n '2p' score.txt |


## 排序命令sort
+ `sort [选项] 文件名`

### 选项
| **参数** | **含义** | **示例** |
| --- | --- | --- |
| -f | 忽略大小写 | sort -f -t ":" -n -k 5,5 /etc/passwd |
| -n | 以数值型进行排序，默认使用字符串顺序 | sort -t ":" -n -k 3,3 /etc/passwd |
| -r | 反向排序，默认从大到小 | sort -r  /etc/passwd |
| -t | 指定分隔符，默认分隔符是制表符 | sort -t ":" -k 3,3  /etc/passwd |
| -k n[,m] | 按照指定的字段范围排序，从第那个字段开始，到第m个字段结束，默认是到行尾 | sort -t ":" -k 3,3 /etc/passwd |


```shell
sort /etc/passwd
sort -r /etc/passwd
sort -t ':' -k 3,3 /etc/passwd
```

## wc
+ `wc [选项] 文件名`

### 选项
| **参数** | **含义** |
| --- | --- |
| -l | 只统计行数 |
| -w | 只统计单词数 |
| -m | 只统计字符数 |


```shell
wc score.txt
```

# 流程控制
## 条件判断
### 按照文件类型进行判断
| **选项** | **含义** |
| --- | --- |
| -d | 文件是否存在并且是目录 |
| -e | 文件是否存在 |
| -f | 文件是否存在并且是普通文件 |
| -b | 文件是否存在并且是块设备文件 |
| -c | 文件是否存在并且是字符设备文件 |
| -L | 文件是否存在并且是链接文件 |
| -p | 文件是否存在并且是管道文件 |
| -s | 文件是否存在并且是否为非空 |
| -S | 文件是否存在并且是套接字文件 |


```shell
test -e score.txt
[ -e 1.txt ]
echo $?
# 0
```

```shell
[ -e score.txt ] && echo "yes" || echo "no"
# yes
[ -e 1.txt ] && echo "yes" || echo "no"
# no
```

### 按照文件权限进行判断
| **选项** | **含义** |
| --- | --- |
| -r | 文件是否存在，并且是否拥有读权限 |
| -w | 文件是否存在，并且是否拥有写权限 |
| -x | 文件是否存在，并且是否拥有执行权限 |


```shell
echo read > score.txt
echo write > score.txt
echo execute > score.txt

chmod u+w score.txt
chmod u+x score.txt

[ -r score.txt ] && echo "read yes" || echo "no"
[ -w score.txt ] && echo "write yes" || echo "no"
[ -x score.txt ] && echo "execute yes" || echo "no"
```

### 两个文件间的比较
| **选项** | **含义** |
| --- | --- |
| 文件1 -nt 文件2 | 判断文件1的修改时间是否比文件2的新 |
| 文件1 -ot 文件2 | 判断文件1的修改时间是否比文件2的旧 |
| 文件1 -ef 文件2 | 判断文件1和文件2的inode号是否一致，可以用于判断硬链接 |


```shell
[ write.txt -nt read.txt ] && echo "write is older than read" || echo "no"
[ read.txt -ot write.txt ] && echo "read is older than write" || echo "no"
ln execute.txt execute2.txt ex
[ execute.txt -ef execute2.txt ] && echo "execute and execute2 are the same" || echo "no"
```

### 两个整数间的比较
| **选项** | **含义** |
| --- | --- |
| 整数1 -eq 整数2 | 判断整数1是否和整数2相等 |
| 整数1 -ne 整数2 | 判断整数1是否和整数2不相等 |
| 整数1 -gt 整数2 | 判断整数1是否大于整数2 |
| 整数1 -lt 整数2 | 判断整数1是否小于整数2 |
| 整数1 -ge 整数2 | 判断整数1是否大于等于整数2 |
| 整数1 -le 整数2 | 判断整数1是否小于等于整数2 |


```shell
[ 2 -eq 2 ] && echo "2=2" || echo "no"
[ 3 -ne 2 ] && echo "31=2" || echo "no"
[ 3 -gt 2 ] && echo "3>2" || echo "no"
[ 1 -lt 2 ] && echo "1<2" || echo "no"
[ 2 -ge 2 ] && echo "2>=2" || echo "no"
[ 2 -le 2 ] && echo "2<=2" || echo "no"
```

### 字符串的判断
| **选项** | **含义** |
| --- | --- |
| -z 字符串 | 判断字符串是否为空 |
| -n 字符串 | 判断字符串是否为非空 |
| 字符串1 == 字符串2 | 判断字符串1是否和字符串2相等 |
| 字符串1 != 字符串2 | 判断字符串1是否和字符串2不相等 |


```shell
name=test
[ -z "$name" ] && echo "yes" || echo "no"
name2=test
[ "$name" == "$name2" ] && echo "yes" || echo "no"
```

### 多重条件判断
| **选项** | **含义** |
| --- | --- |
| 判断1 -a 判断2 | 逻辑与 |
| 判断1 -o 判断2 | 逻辑或 |
| !判断 | 逻辑非 |


```shell
[ 2 -gt 1 -a 3 -gt 2 ] && echo "yes" || echo "no"
[ 2 -gt 1 -a 3 -gt 4 ] && echo "yes" || echo "no"
[ 2 -gt 1 -o 3 -gt 4 ] && echo "yes" || echo "no"
[ ! 3 -gt 4 ] && echo "yes" || echo "no"
```

## 单分支if语句
+ if 语句使用 fi结尾
+ [条件判断式] 就是使用 test 命令进行判断，所以中括号和条件判断式之间必须有空格
+ then 后面跟符合条件之后执行的程序，可以放在 `[]` 之后，用 `;` 分割，也可以换行，不用 `;`

### 语法
```shell
if [ 条件判断 ];then
  代码体
fi
```

```shell
if [ 条件判断 ]
then
  代码体
fi
```

```shell
if [ 2 -gt 1 ];then echo bigger;fi
```

### 判断当前用户是否是root用户
```shell
#! /bin/bash
user=$(whoami)
user=`whoami`
if [ "$user" == root ]
then
  echo "I am root"
fi

# sh -x ./root.sh
```

## 双分支if语句
### 语法
```shell
if [ 条件判断 ]
then
  代码体1
else
	代码体2
fi
```

### 判断是否目录
```shell
#! /bin/bash
read -t 10 -p "please input a filename " dir
if [ -d "$dir" ]
then
  echo "is directory"
else
	echo "not a directory"
fi

# sh -x ./directory.sh
```

## 多分支if语句
### 语法
```shell
if [ 条件判断1 ]
then
  代码体1
elif [ 条件判断2 ]
then
	代码体2
fi
```

```shell
#! /bin/bash
read -t 10 -p "please input a grade " grade
if [ "$grade" -gt 90 ]
then
  echo "greet"
elif [ "$grade" -gt 80 ]
then
	echo "good"
else
	echo "normal"
fi

# sh -x ./grade.sh
```

## case
+ case 和 if 都是多分支判断语句，if能判断多个条件，case只能判断一个条件

### 语法
```shell
case 变量名 in
值1)
  代码块1
  ;;
值2)
  代码块2
  ;;
*)
  代码块3
  ;;
esac
```

```shell
#! /bin/bash
read -p "yes or no?" -t 30 choose
case $choose in
"yes")
  echo "yes"
  ;;
"no")
  echo "no"
  ;;
*)
  echo other
  ;;
esac
```

## for循环
### 语法
```shell
for 变量 in 值1 值2 值3
do
	代码块
done
```

```shell
#! /bin/bash
for i in 1 2 3
do
	echo $i
done
```

```shell
#! /bin/bash
for((i=1;i<=10;i++))
do
	echo $(($i)) # 加不加$都一样
done
```

## while循环
### 语法
```shell
while [条件判断]
do
	代码块
done
```

```shell
#! /bin/bash
read -p "please input a number " number
i=1
result=0
while [ $i -le $number ]
do
	result=$(($result+i))
  i=$(($i+1))
done
echo $result
```

## until循环
+ 直到条件不成立停止

### 语法
```shell
until [条件判断]
do
	代码块
done
```

```shell
#! /bin/bash
read -p "please input a number " number
i=1
result=0
until [ $i -gt $number ]
do
	result=$(($result+i))
  i=$(($i+1))
done
echo $result
```

# 函数
+ Linux shell可以用定义函数，然后在shell脚本中随便调用
+ 可以带function func()定义，也可以直接 func() 定义，不带任何参数
+ 调用函数不需要加()

## 简单函数
```shell
[ function ] functionname[()]
{
	action;
  [return int;]
}
```

```shell
start() {
	echo start
}

start

# start
```

```shell
#! /bin/bash
start() {
	echo statr
}
statr
# sh ./start.sh
```

## 返回值
+ 参数返回，可以显示加：return 返回值，如果不加将以最后一条命令运行的结果，作为返回值

```shell
#! /bin/bash
sum() {
	r=$(($1+$2))
  return $r
}
sum 2 3
echo $?
# sh ./sum.sh
```

## 参数说明
| **参数** | **说明** |
| --- | --- |
| $# | 传递到脚本的参数个数 |
| $* | 以一个单字符串显示所有向脚本传递的参数 |
| $@ | 与$*相同，但是使用时需要加引号，并在引号中返回每个参数 |
| $$ | 脚本运行的当前进程的ID号 |
| $! | 后台运行的最后一个进程的ID号 |
| $- | 显示shell使用的当前选项，与set命令功能相同 |
| $? | 显示最后命令的退出状态，0表示没有错误，其他任何值表示都有错误 |


## profile
```shell
echo $- # 当前shell的参数
echo "${-#*i}"
```

### 脚本
```shell
# System-wide .profile for sh(1)

if [ -x /usr/libexec/path_helper ]; then
	eval `/usr/libexec/path_helper -s`
fi

if [ "${BASH-no}" != "no" ]; then
	[ -r /etc/bashrc ] && . /etc/bashrc
fi
```

### 打印当前shell的选项
```shell
echo $- # 当前shell的参数
# himBH
```

+ `$-` 记录当前设置的shell的选项，`himBH` 是默认值，你可以通过set命令来设置或取消一个选项配置，例如：

```shell
set -x
```

+ 这个可以打开shell的调试开关，调试shell脚本非常有用，这个时候再检查下 `$-` 变量的值，可以看到多个 x 字符

```shell
echo $- # 当前shell的参数
# himxBH
```

### 选项
+ 查看当前shell的选项配置

#### i- interactive
+ 包含这个选项说明当前的shell是一个交互的shell，何为交互shell？你输入命令，shell解释执行后给你返回结果，我们在Terminal下使用的sehll就是交互的，如果我们在一个脚本里面 `echo $-`，结果不会包含`i` 。

#### H- history expend
+ history expend 就是展开历史列表中的命令，可以通过!来完成，例如`!!`返回最近的一个历史命令，`!n` 返回第n个历史命令。

#### B-brace expansion
+ 大括号扩展，是可以让bash生成任意字符串的一种扩展功能

```shell
echo g{a,b,c}$
```

#### m-monitor made
+ 打开监控模式，可以控制进程的停止、继续、后台或者前台执行
+ 正常情况下，在交互式模式下，该选项默认是打开的，所以在执行一个比较耗时的命令时，你可以按下 CTRL+Z 让它在后台运行，然后可以用 `fg` 命令将后台运行的任务恢复到前台执行

```shell
sleep 10s
```

#### h-hashal
+ Remember the location of commands as they are look up for execution. this is enabled by default.记录命令的位置

### 删除
+ 从左往右看，删除掉`$-` 变量的值中第一个 `i` 字符以及之前的内容

```shell
${-#*i}
```

+ `%` 与 `#` 号的意义刚好相反，从右往左看，删除掉 `$-` 变量值中最后一个i字符以及之后的内容

```shell
${-%*i}
```

# shell实战
## 注意事项
+ 开头加解释器：`#! /bin/bash` 和注释说明
+ 命名建议规则：变量名大些、局部变量小写、函数名小写，名字体现出实际作用
+ 默认变量是全局的，在函数中变量local指定为局部变量，避免污染其他作用域
+ `set -e` 遇到执行非0时退出脚本，`set -x` 打印执行过程
+ 写脚本一定要先测试在上生产环境

## 获取随机字符串或数字
```shell
-c --characters=LIST select only these characters
```

### 获取随机8位字符串
+ MD5全称是报文摘要算法(Message- Digest Algorithm 5)，此算法对任意长度的信息逐位进行计算，产生一个二机制长度为128位(十六进制长度就是32位)的报文摘要，不同的文件产生相同的报文摘要的可能性是非常非常之小的。

```shell
echo $RANDOM | md5sum |cut -c 1-8
cat /proc/sys/kernel/random/uuid | cut -c 1-8
```

### 获取随机8位数字
+ cksum 命令是确保文件从一个系统传输到另一个系统的过程中没有被损坏，这个测试要求校验和在源系统中被计算出来，在目前的系统中又被计算一次，两个数字比较，如果校验和相等，则该文件被认为是被正确传输了
+ %N 十亿分之一秒，纳秒[000000000, 999999999]

```shell
echo $RANDOM | cksum | cut -c 1-8
date +%N | cut -c 1-8
```

## 定义一个颜色输出字符串函数
+ 终端的字符颜色是用转义序列控制
+ 转义序列是以ESC开头，即用`\033`来完成(ESC的ASCII码用十进制表示是27，用八进制表示是033)
+ 书写格式：开头部分：`\033 [显示方式;前景色;背景色m+结尾部分:\033[0m` 

### 显示方式
| **数值** | **含义** |
| --- | --- |
| 0 | 默认值 |
| 1 | 高亮 |
| 22 | 非粗体 |
| 4 | 下划线 |
| 24 | 非下划线 |
| 5 | 闪烁 |
| 25 | 非闪烁 |
| 7 | 反显 |
| 27 | 非反显 |


### 前景色
| **数值** | **含义** |
| --- | --- |
| 30 | 黑色 |
| 31 | 红色 |
| 32 | 绿色 |
| 33 | 黄色 |
| 34 | 蓝色 |
| 35 | 洋红 |
| 36 | 青色 |
| 37 | 白色 |


### 背景色
| **数值** | **含义** |
| --- | --- |
| 40 | 黑色 |
| 41 | 红色 |
| 42 | 绿色 |
| 43 | 黄色 |
| 44 | 蓝色 |
| 45 | 洋红 |
| 46 | 青色 |
| 47 | 白色 |


```shell
echo -e "\033[1;31;42m hello \033[0m"
# hello
```

```shell
#! bin/bash
# description test
function echo_color() {
	if [ $1 == "green" ];then
  	echo "\033[32;43m$2\033[0m"
  elif [ $1 == "red" ];then
  	echo "\033[31;43m$2\033[0m"
  fi
}
echo_color red hello
echo_color green world
```

## 批量创建用户
+ `/dev/null 2>&1` 这条命令的意思是将标准输出和错误输出全部重定向到`/dev/null`中，也就是将产生的所有信息丢弃
+ `command > file 2>file` 的意思是将命令所产生的标准输出信息，和错误信息的输出信息送到 file 中，`command > file 2>file` 这样的写法，stdout和stderr都直接送到file中，file会被打开两次，这样stdout和stderr会互相覆盖，这样写相当使用了FD1和FD2两个同时去抢占file的管道
+ `command > file 2>&1` 这条命令就将stdout直接送向file，stderr继承了FD1管道后，再送往file，此时file只被打开了一次，也只使用一个管道FD1，它包括了stdout和stderr的内容

| **符号** | **含义** |
| --- | --- |
| > | 代表重定向到哪里 |
| /dev/null | 代表设备文件 |
| 2 | 表示stderr标准错误 |
| & | 表示等同于的意思，2>&1，表示2的输出重定向等同于1 |
| 1 | 1表示stdout标准输出，体统默认值是1，所以">/dev/null" 等同于"1>/dev/null" |


```shell
#! /bin/bash
USER_FILE=users.txt
for USER in user{1..5};do
	if ! id $USER &>/dev/null;then
  	PASS=$(echo $RANDOM | md5sum | cut -c 1-8)
    useradd $USER
    echo $PASS | passwd --stdin $USER &> /dev/null
    echo -e "$USER\t$PASS" >> $USER_FILE
    echo "$USER user create successfully."
   esle
   	echo_color red "$USER already exists."
   fi
 done
```

## 检查主机存活状态
```shell
#! /bin/bash
for IP in $@; do
	if ping -c 1 $IP &>/dev/null;then
  	echo "$IP is ok"
  else
  	echo "$IP is wrong"
  fi
done
```

## 系统监控
### 系统命令
#### vmstat
+ 借助 `vmstat` 工具来分析CPU统计信息
+ `vmstat`(Virtual Memory Statistics，虚拟内存统计)命令用来显示Linux系统虚拟内存状态，也可以报告关于、内存、进程、I/O等系统整体运行状态
+ `vmstat [刷新延时 刷新次数]` 

```shell
vmstat 1 3
-procs----------memory----------- --swap-- ----io---- ----system-- ---cpu--------
r    b  swpd   free   buff  cache   si so   bi  bo       in  cs    us sy id wa st
1    0   532 329932  99388 459768    0  0   16  81       59  50     3  1 96  0  0
```

**(procs)进程信息字段**

| **分类** | **参数** | **含义** |
| --- | --- | --- |
| procs | r | 等待运行的进程数，数量越大，系统就越繁忙 |
| procs | b | 不可被唤醒的进程数，数量越大，系统就越繁忙 |


**(memory)内存信息字段**

| **分类** | **参数** | **含义** |
| --- | --- | --- |
| memory | swpd | 使用的Swap空间的大小，单位KB |
| memory | free | 空闲的内存容量，单位KB |
| memory | buff | 缓冲的内存容量，单位KB |
| memory | cache | 缓存的内存容量，单位KB |


**(swap)交换分区信息字段**

+ 如果说si和so数越大说明数据经常要在磁盘和内存之间数据交换，系统性能就会越差

| **分类** | **参数** | **含义** |
| --- | --- | --- |
| swap | sin(in) | 从磁盘中交换到内存中的数据的数据量，单位KB |
| swap | so(out) | 从内存中交换到硬盘中的数据的数据量，单位KB |


**(io)磁盘读写字段**

+ bi和bo数据越大，说明磁盘的I/O越繁忙

| **分类** | **参数** | **含义** |
| --- | --- | --- |
| io | bi(in) | 从块设备读入数据的总量，单位块 |
| io | bo(out) | 写到块设备的数据的总量，单位块 |


**(system)系统信息字段**

+ in和cs越大，说明系统与接口设备的通信越繁忙

| **分类** | **参数** | **含义** |
| --- | --- | --- |
| system | in(interrupt) | 每秒被中断的进程次数 |
| system | cs(switch) | 每秒进行的事件切换的次数 |


**(cpu)CPU信息字段**

| **分类** | **参数** | **含义** |
| --- | --- | --- |
| cpu | us(user) | 非内核进程消耗CPU运算时间的百分比 |
| cpu | sy(system) | 内核进程消耗CPU运算时间的百分比 |
| cpu | id(idea) | 空闲CPU的百分比 |
| cpu | wa(wait) | 等待I/O所消耗的CPU的百分比 |
| cpu | st(steal) | 被虚拟机偷走的CPU的百分比 |


#### free
+ 查看内存使用状态
+ `free [-b|-k|-m|-g]`

**选项**

| **参数名称** | **含义** |
| --- | --- |
| -b | 以字节为单位 |
| -k | 以字KB单位 |
| -m | 以字MB单位 |
| -g | 以字GB单位 |


#### 查询网络
```shell
ifconfig -a
```

### 函数
#### cpu
```shell
#! /bin/bash

cpu() {
  local user system idle await steal
  user=$(vmstat | awk 'NR==3{print $13}')
  system=$(vmstat | awk 'NR==3{print $14}')
  idle=$(vmstat | awk 'NR==3{print $15}')
  await=$(vmstat | awk 'NR==3{print $16}')
  steal=$(vmstat | awk 'NR==3{print $17}')
  echo "user=$user,\tsystem=$system,\tidle=$idle,\tawait=$await,\tsteal=$steal"
}
cpu
```

#### memory
```shell
#! /bin/bash

memory() {
  local total used free
  total=$(free -m | awk 'NR==2{print $2}')
  used=$(free -m | awk 'NR==2{print $3}')
  free=$(free -m | awk 'NR==2{print $4}')
  echo "内存总结:$total M"
  echo "内存使用:$used M"
  echo "内存剩余:$free M"
}
memory
```

#### disk
```shell
#! /bin/bash

disk() {
  local mount total used used_percent free
  partitions=$(df -h| awk 'BEGIN{OFS="="}/^\/dev/{print $6,$2,$3,$4,$5}')
  echo $p
  for p in $partitions; do
    mount=$(echo $p | cut -d"=" -f1)
    total=$(echo $p | cut -d"=" -f2)
    used=$(echo $p | cut -d"=" -f3)
    free=$(echo $p | cut -d"=" -f4)
    used_percent=$(echo $p | cut -d"=" -f5 | cut -d"%" -f1)
    if [ $used_percent -ge 5 ];then
      echo "挂载点=$mount,总大小=$total,使用大小=$used,空闲大小=$free,使用百分比=$used_percent"
    fi
  done
}
disk
```

## 监控网络流量
```shell
#! /bin/bash

network() {
  local old_in old_out new_in new_out
  old_in=$(ifconfig eth0 | grep  'RX packets' | awk '{print$3}')
  old_out=$(ifconfig eth0 | grep  'TX packets' | awk '{print$3}')
  sleep 1s
  new_in=$(ifconfig eth0| grep  'RX packets' | awk '{print$3}')
  new_out=$(ifconfig eth0| grep  'TX packets' | awk '{print$3}')
  in=$(($new_in-$old_in))
  out=$(($new_out-$old_out))
  echo "$1 入口流量=${in}bytes/s  出口流量=${out}bytes/s"
}
network 
```

## 监控网络状态
+ -w 可以获取一些变量的值

```shell
#! /bin/bash

# curl -o /dev/null -s -w "%{http_code}" https://www.baidu.com

function check_url() {
  HTTP_CODE=$(curl -o /dev/null -s -w "%{http_code}" $1)
  echo $HTTP_CODE
  if [ $HTTP_CODE -ne 200 ];then
    echo "$1 不可达"
  else 
    echo "$1 状态正常"
  fi
}
check_url https://www.baidu.com
```

## 监控nginx状态
### <font style="color:rgb(51, 51, 51);">本地安装nginx</font>
```shell
rpm -Uvh http://nginx.org/packages/centos/7/noarch/RPMS/nginx-release-centos-7-0.el7.ngx.noarch.rpm
yum install -y nginx
systemctl start nginx.service
systemctl status  nginx.service
```

### <font style="color:rgb(51, 51, 51);">监控脚本</font>
```shell
#! /bin/bash

function nginx_status() {
  local nginx
  nginx=`ps -ef | grep nginx | grep -v "grep" | wc -l`
  if [ $nginx -gt 2 ];then
    echo "your nginx is running"
    exit 0
  else
    /bin/systemctl start nginx.service
    exit 1
  fi
}
nginx_status
```

## 监控mysql状态
### <font style="color:rgb(51, 51, 51);">本地安装mysql </font>
```shell
wget -i -c http://dev.mysql.com/get/mysql57-community-release-el7-10.noarch.rpm
yum -y install mysql57-community-release-el7-10.noarch.rpm
yum -y install mysql-community-server
systemctl start  mysqld.service
systemctl status mysqld.service

mysql -uroot -p
```

### <font style="color:rgb(51, 51, 51);">默认密码和忘记密码</font>
```shell
cat  /var/log/mysqld.log | grep  temporary

# 1. 修改/etc/my.conf, 添加参数skip-grant-tables
systemctl restart mysqld.service
mysql -uroot
use mysql
update user set authentication_string=PASSWORD('root123456') where User='root';
alter user 'root'@'localhost' identified by 'lotosv2010@163.com';
```

### <font style="color:rgb(51, 51, 51);">监控脚本</font>
```shell
#!/bin/sh
PortNum=`netstat -lnt|grep 3306|wc -l`
if [ $PortNum -eq 1 ]
then
 echo "mysqld is running."
else
 echo "mysqld is stoped."
fi
```

### <font style="color:rgb(51, 51, 51);">mysql备份脚本</font>
```shell
#!/bin/bash
DATE=$(date +%F_%H-%M-%S)
HOST=127.0.0.1
DB=test
USER=root
PASS=root123456
MAIL="lotosv2010@163.com"
BACKUP_DIR=/data/db_backup
if [ ! -d "$BACKUP_DIR" ];then
 mkdir -p $BACKUP_DIR
fi
SQL_FILE=${DB}_FULL_$DATE.sql
BAK_FILE=${DB}_FULL_$DATE.zip
cd $BACKUP_DIR
if mysqldump -h$HOST -u$USER -p$PASS -B $DB > $SQL_FILE; then
  zip $BAK_FILE $SQL_FILE && rm -rf $SQL_FILE
  if [ ! -s $BAK_FILE ]; then
    echo "$DATE 备份失败" | mail -s "备份失败" $MAIL
  fi
else
  echo "$DATE 备份失败" | mail -s "备份失败" $MAIL
fi
find $BACKUP_DIR -name '*.zip' -ctime +14 -exec rm {} \;
```

# 附录
##  Linux特殊文件
### <font style="color:rgb(51, 51, 51);">块设备</font>
+ <font style="color:rgb(51, 51, 51);">块设备：系统能够随机无序访问固定大小的数据片的设备，这些数据片称为块。块设备是以固定大小长度来传送资料的，它使用缓冲区暂存数据，时机成熟后从缓存中一次性写入到设备或者从设备中一次性放到缓存区。常见的块设备有硬盘、CD-ROM驱动器、Flash闪存等等，它们也是通过文件形式存在于Linux中的。Linux以</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">b</font>`<font style="color:rgb(51, 51, 51);">(block)表示块设备</font>

```shell
# ll /dev/sr0
brw-rw----.   /dev/sr0
```

### <font style="color:rgb(51, 51, 51);">字符设备</font>
+ <font style="color:rgb(51, 51, 51);">字符设备：按照字符流方式被有序访问，以不定长度的字符传送资料，不存在缓冲区，所以对这种设备的读写都是实时的，比如键盘等等。Linux以</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">c</font>`<font style="color:rgb(51, 51, 51);">(char)表示字符设备</font>

```shell
# ll /dev/input/mouse0
crw-r-----.   /dev/input/mouse0
# ll /dev/input/event0
crw-r-----.  /dev/input/event0
```

### <font style="color:rgb(51, 51, 51);">管道文件</font>
+ <font style="color:rgb(51, 51, 51);">管道文件是linux下的一种特殊缓存文件,所谓缓存就是只会存在于进程执行的时候，进程关闭管道文件也关闭了,管道文件要在读写的时候，先阻塞在写操作的open函数，当有读操作进来的时候，通信链路建立，写操作开始往管道里写东西，写完成之后，在读操作会把东西读出来，最后两个进程都正常结束退出,Linux以</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">p</font>`<font style="color:rgb(51, 51, 51);">(pipe)表示管道设备</font>

```shell
find / -type p
ll /var/run/autofs.fifo-misc
```

### <font style="color:rgb(51, 51, 51);">套接字</font>
+ <font style="color:rgb(51, 51, 51);">套接字Socket看做是不同主机之间的进程进行双向通信的端点，简单的说就是通信的两方的一种约定，用套接字中的相关函数来完成通信过程。套接字Socket是连接应用程序和网络驱动程序的桥梁，套接字Socket在应用程序中创建，通过绑定与网络驱动建立关系。此后，应用程序送给套接字Socket的数据，由套接字Socket交给网络驱动程序向网络上发送出去。计算机从网络上收到与该套接字Socket绑定IP地址和端口号相关的数据后，由网络驱动程序交给Socket，应用程序便可从该Socket中提取接收到的数据，网络应用程序就是这样通过Socket进行数据的发送与接收的。Linux以</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">S</font>`<font style="color:rgb(51, 51, 51);">(Socket)表示套接字设备</font>

```shell
[root@localhost input]# ll /tmp/mysql.sock
srwxrwxrwx. 1 mysql mysql 0 4月   6 12:18 /tmp/mysql.sock
[root@localhost input]# ll /var/run/cups/cups.sock
srwxrwxrwx. 1 root root 0 4月   6 17:51 /var/run/cups/cups.sock
```

# 参考
[Shell 教程 | 菜鸟教程](https://www.runoob.com/linux/linux-shell.html)



