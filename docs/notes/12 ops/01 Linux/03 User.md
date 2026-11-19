# <font style="color:rgb(51, 51, 51);">用户和用户组</font>
+ <font style="color:rgb(51, 51, 51);">使用操作系统的人都是用户</font>
+ <font style="color:rgb(51, 51, 51);">用户组是具有相同系统权限的一组用户</font>

# <font style="color:rgb(51, 51, 51);">配置文件</font>
## <font style="color:rgb(51, 51, 51);">/etc/group</font>
+ <font style="color:rgb(51, 51, 51);">/etc/group 存储当前系统中所有用户组信息</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">root</font>`<font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">组编号为</font><font style="color:rgb(51, 51, 51);"> </font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">0</font>`
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">1-499</font>`<font style="color:rgb(51, 51, 51);">系统预留的编号 预留给安装的软件和服务的</font>
+ <font style="color:rgb(51, 51, 51);">用户手动创建的用户组从</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">500</font>`<font style="color:rgb(51, 51, 51);">开始</font>
+ <font style="color:rgb(51, 51, 51);">组密码占位符都是</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">x</font>`
+ <font style="color:rgb(51, 51, 51);">如果组内只有一个用户，而且用户名和组名相同的话，是可以省略用户名的</font>

```shell
root:x:0:root
```

| **<font style="color:rgb(51, 51, 51);">含义</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">组的名称</font> |
| <font style="color:rgb(51, 51, 51);">x</font> | <font style="color:rgb(51, 51, 51);">密码占位符</font> |
| <font style="color:rgb(51, 51, 51);">0</font> | <font style="color:rgb(51, 51, 51);">组编号</font> |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">组中用户名列表</font> |


## <font style="color:rgb(51, 51, 51);">/etc/gshadow</font>
+ <font style="color:rgb(51, 51, 51);">存放当前系统中用户组的密码信息</font>
+ <font style="color:rgb(51, 51, 51);">和</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">/etc/group</font>`<font style="color:rgb(51, 51, 51);">中的记录一一对应</font>

```shell
root:*::root
```

| **<font style="color:rgb(51, 51, 51);">内容</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** |
| --- | :--- |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">组的名称</font> |
| <font style="color:rgb(51, 51, 51);">*</font> | <font style="color:rgb(51, 51, 51);">组密码,*为空</font> |
|  | <font style="color:rgb(51, 51, 51);">组管理者,为空表示都可以管理这个组</font> |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">组中用户名列表</font> |


## <font style="color:rgb(51, 51, 51);">/etc/passwd</font>
+ <font style="color:rgb(51, 51, 51);">存储当前系统中所有用户的信息</font>

```shell
root:x:0:0:root:/root:/bin/bash
```

| **<font style="color:rgb(51, 51, 51);">内容</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">用户名</font> |
| <font style="color:rgb(51, 51, 51);">x</font> | <font style="color:rgb(51, 51, 51);">密码占位符</font> |
| <font style="color:rgb(51, 51, 51);">0</font> | <font style="color:rgb(51, 51, 51);">用户编号</font> |
| <font style="color:rgb(51, 51, 51);">0</font> | <font style="color:rgb(51, 51, 51);">用户组编号</font> |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">用户注释信息</font> |
| <font style="color:rgb(51, 51, 51);">/root</font> | <font style="color:rgb(51, 51, 51);">用户主目录</font> |
| <font style="color:rgb(51, 51, 51);">/bin/bash</font> | <font style="color:rgb(51, 51, 51);">shell类型</font> |


## <font style="color:rgb(51, 51, 51);">/etc/shadow</font>
+ <font style="color:rgb(51, 51, 51);">存放当前系统中所有用户的密码信息</font>
+ <font style="color:rgb(51, 51, 51);">user:xxx:::::::</font>
+ <font style="color:rgb(51, 51, 51);">用户名:密码:</font>

```shell
root:password:17982:0:99999:7:::
```

| **<font style="color:rgb(51, 51, 51);">内容</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** |
| --- | :--- |
| <font style="color:rgb(51, 51, 51);">root</font> | <font style="color:rgb(51, 51, 51);">用户名</font> |
| <font style="color:rgb(51, 51, 51);">password</font> | <font style="color:rgb(51, 51, 51);">单向加密后的密码</font> |
| <font style="color:rgb(51, 51, 51);">17982</font> | <font style="color:rgb(51, 51, 51);">修改日期,这个是表明上一次修改密码的日期与1970-1-1相距的天数密码不可改的天数：假如这个数字是8，则8天内不可改密码，如果是0，则随时可以改</font> |
| <font style="color:rgb(51, 51, 51);">0</font> | <font style="color:rgb(51, 51, 51);">这个是表明上一次修改密码的日期与1970-1-1相距的天数密码不可改的天数：假如这个数字是8，则8天内不可改密码，如果是0，则随时可以改</font> |
| <font style="color:rgb(51, 51, 51);">99999</font> | <font style="color:rgb(51, 51, 51);">如果是99999则永远不用改。如果是其其他数字比如12345，那么必须在距离1970-1-1的12345天内修改密码，否则密码失效</font> |
| <font style="color:rgb(51, 51, 51);">7</font> | <font style="color:rgb(51, 51, 51);">修改期限前N天发出警告</font> |
|  | <font style="color:rgb(51, 51, 51);">密码过期的宽限天数</font> |
|  | <font style="color:rgb(51, 51, 51);">帐号失效日期</font> |
|  | <font style="color:rgb(51, 51, 51);">保留：被保留项，暂时还没有被用上</font> |


# <font style="color:rgb(51, 51, 51);">用户命令</font>
+ <font style="color:rgb(51, 51, 51);">显示登录的用户名</font>

```shell
whoami
```

+ <font style="color:rgb(51, 51, 51);">显示指定用户信息，包括用户编号，用户名 主要组的编号及名称，附属组列表</font>

```shell
id zhangsan
```

+ <font style="color:rgb(51, 51, 51);">显示zhangsan用户所在的所有组</font>

```shell
groups zhangsan
```

+ <font style="color:rgb(51, 51, 51);">显示用户详细资料</font>

```shell
finger zhangsan
```

# <font style="color:rgb(51, 51, 51);">用户和用户组操作</font>
## <font style="color:rgb(51, 51, 51);">添加用户组</font>
```shell
groupadd stu
cat  /etc/group
```

## <font style="color:rgb(51, 51, 51);">修改用户组名称</font>
```shell
groupmod -n student stu
cat  /etc/group
```

## <font style="color:rgb(51, 51, 51);">修改用户组编号</font>
```shell
groupmod -g 666 student
cat  /etc/group
```

## <font style="color:rgb(51, 51, 51);"> 创建分组并指定编号</font>
```shell
groupadd -g 888 teacher
```

## <font style="color:rgb(51, 51, 51);">删除用户组</font>
```shell
groupdel student
```

## <font style="color:rgb(51, 51, 51);">添加用户</font>
+ <font style="color:rgb(51, 51, 51);">如果创建用户的时候没有指定用户组，系统会为他创建一个和用户名相同的用户组</font>

```shell
groupadd stu
useradd -g stu zhangsan  创建用户并指定用户组
useradd -g stu lisi      创建用户并指定用户组

id zhangsan
id lisi

useradd -d /home/woshiwangwu wangwu   创建用户并指定家目录
```

## <font style="color:rgb(51, 51, 51);">修改用户注释</font>
```shell
usermod -c good wangwu
```

## <font style="color:rgb(51, 51, 51);">修改用户名</font>
```shell
usermod -l wangwu2 wangwu
```

## <font style="color:rgb(51, 51, 51);">指定个人文件夹</font>
```shell
usermod -d /home/wangwu2 wangwu2
```

## <font style="color:rgb(51, 51, 51);">修改用户组</font>
```shell
usermod -g student wangwu2
```

## <font style="color:rgb(51, 51, 51);">删除用户</font>
```shell
userdel wangwu2
userdel -r wangwu2 删除用户的时候级联删除对应的目录
```

## <font style="color:rgb(51, 51, 51);">锁定用户wangwu2的密码</font>
```shell
passwd -l wangwu2
```

## <font style="color:rgb(51, 51, 51);">解锁用户wangwu2的密码</font>
```shell
passwd -u wangwu2
```

# <font style="color:rgb(51, 51, 51);">主要组和附属组</font>
+ <font style="color:rgb(51, 51, 51);">用户可以同时属于多个组,一个主要组和多个附属组</font>
+ <font style="color:rgb(51, 51, 51);">一个用户创建的文件属于主要组</font>

```shell
# 把wangwu2添加到teacher附属组中
gpasswd -a wangwu2 teacher
Adding user wangwu2 to group teacher
newgrp teacher  当前用户把身份切换为附属组，如果附属组有密码，需要设置密码
gpasswd -d wangwu2 teacher 把wangwu2从teacher附属组中移除

useradd -g group1 -G group2,group3... zhaoliu 添加用户的时候指定主要组和附属组
gpasswd group1 设置组密码
```

