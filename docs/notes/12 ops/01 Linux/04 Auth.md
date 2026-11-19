# <font style="color:rgb(51, 51, 51);">文件权限</font>
## <font style="color:rgb(51, 51, 51);">文件基本权限</font>
```shell
-rw-r--r--
```

+ <font style="color:rgb(51, 51, 51);">文件类型</font>
    - `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">-</font>`<font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">文件</font>
    - `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">d</font>`<font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">目录</font>
    - `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">l</font>`<font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">软链接文件</font>
+ <font style="color:rgb(51, 51, 51);">所有者 所属组 其它人</font>
+ <font style="color:rgb(51, 51, 51);">r读 w写 x执行</font>

## <font style="color:rgb(51, 51, 51);">基本权限的修改</font>
```shell
chmod [选项] 模式 文件名
```

+ <font style="color:rgb(51, 51, 51);">选项</font>
    - `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">-R</font>`<font style="color:rgb(51, 51, 51);"> </font><font style="color:rgb(51, 51, 51);">递归</font>
+ <font style="color:rgb(51, 51, 51);">模式</font>
    - <font style="color:rgb(51, 51, 51);">[ugoa][+-=][rwx]</font>
+ <font style="color:rgb(51, 51, 51);">权限数字</font>
    - <font style="color:rgb(51, 51, 51);">r 4</font>
    - <font style="color:rgb(51, 51, 51);">w 2</font>
    - <font style="color:rgb(51, 51, 51);">x 1</font>

```shell
chmod 000 1.txt
chmod u+w 1.txt
chmod g+x 1.txt
chmod o+r 1.txt

chmod g+x,o+x 1.txt

chmod u-w 1.txt

chmod u=rwx 1.txt

chmod 777 1.txt
```

## <font style="color:rgb(51, 51, 51);">权限的作用</font>
+ <font style="color:rgb(51, 51, 51);">对文件来说最高权限是</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">x</font>`
+ <font style="color:rgb(51, 51, 51);">对目录来讲最高权限是</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">w</font>`<font style="color:rgb(51, 51, 51);">,只有读权限没有意义，对目录有了写权限，里面可以做任何事情</font>

### <font style="color:rgb(51, 51, 51);">文件权限</font>
| **<font style="color:rgb(51, 51, 51);">权限</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** | **<font style="color:rgb(51, 51, 51);">示例</font>** |
| :--- | :--- | --- |
| <font style="color:rgb(51, 51, 51);">r</font> | <font style="color:rgb(51, 51, 51);">读取文件内容</font> | <font style="color:rgb(51, 51, 51);">cat more head tail</font> |
| <font style="color:rgb(51, 51, 51);">w</font> | <font style="color:rgb(51, 51, 51);">编辑、新增、修改文件内容,不能删除文件,除非对目录有写权限</font> | <font style="color:rgb(51, 51, 51);">vi echo</font> |
| <font style="color:rgb(51, 51, 51);">x</font> | <font style="color:rgb(51, 51, 51);">可执行</font> |  |


### <font style="color:rgb(51, 51, 51);">目录权限</font>
| **<font style="color:rgb(51, 51, 51);">权限</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** | **<font style="color:rgb(51, 51, 51);">示例</font>** |
| :--- | :--- | :--- |
| <font style="color:rgb(51, 51, 51);">r</font> | <font style="color:rgb(51, 51, 51);">可以查看目录下的文件名</font> | <font style="color:rgb(51, 51, 51);">ls</font> |
| <font style="color:rgb(51, 51, 51);">w</font> | <font style="color:rgb(51, 51, 51);">具有修改目录结构的权限。如新建、删除和重命名此目录下的文件和目录</font> | <font style="color:rgb(51, 51, 51);">touch rm mv cp</font> |
| <font style="color:rgb(51, 51, 51);">x</font> | <font style="color:rgb(51, 51, 51);">进入目录</font> | <font style="color:rgb(51, 51, 51);">cd</font> |


```shell
useradd zf1
passwd zf1

cd /home/zf1
mkdir folder
touch folder/1.txt 默认755
chmod 750 folder 
chmod 640 folder/1.txt
chmod 754 folder 
chmod 755 folder  
chmod 644 folder/1.txt
chmod 646 folder/1.txt
chmod 757 folder
```

### <font style="color:rgb(51, 51, 51);">其它权限命令</font>
#### <font style="color:rgb(51, 51, 51);">chown</font>
+ <font style="color:rgb(51, 51, 51);">chown 用户名 文件名</font>
+ <font style="color:rgb(51, 51, 51);">如果想让一个用户拥有7权限，可以把这个文件的所有者改成这个用户名</font>

```shell
chmod 755 folder
chown zf1 folder
```

#### <font style="color:rgb(51, 51, 51);">chgrp</font>
+ <font style="color:rgb(51, 51, 51);">chgrp 组名 文件名</font>
+ <font style="color:rgb(51, 51, 51);">创建用户名的时候会为它创建一个所属组</font>

```shell
chgrp zf1 folder
chown root:root folder
```

# <font style="color:rgb(51, 51, 51);">默认权限</font>
## <font style="color:rgb(51, 51, 51);">umask</font>
+ <font style="color:rgb(51, 51, 51);">查看默认权限</font>
+ <font style="color:rgb(51, 51, 51);">0022</font>
    - <font style="color:rgb(51, 51, 51);">第一位0 文件特殊权限</font>
    - <font style="color:rgb(51, 51, 51);">022 文件默认权限</font>

## <font style="color:rgb(51, 51, 51);">文件权限</font>
+ <font style="color:rgb(51, 51, 51);">默认权限就是文件一创建后就拥有的权限</font>
+ <font style="color:rgb(51, 51, 51);">文件默认不能建立可执行文件，必须手工赋予执行权限</font>
+ <font style="color:rgb(51, 51, 51);">文件默认权限最大为</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">666</font>`
+ <font style="color:rgb(51, 51, 51);">默认权限需要换算成字母再相减</font>
+ <font style="color:rgb(51, 51, 51);">建立文件之后的默认权限，为666减去umask值</font>

```shell
666 - 022 = 744
```

## <font style="color:rgb(51, 51, 51);">目录</font>
+ <font style="color:rgb(51, 51, 51);">目录默认权限最大为777</font>
+ <font style="color:rgb(51, 51, 51);">建立目录之后的默认权限，为777减去umask值</font>

```shell
777 - 022 = 755
```

## <font style="color:rgb(51, 51, 51);">修改umask值</font>
### <font style="color:rgb(51, 51, 51);">临时修改</font>
```shell
umask 0002
```

### <font style="color:rgb(51, 51, 51);">永久修改</font>
```shell
vi /etc/profile
```

# <font style="color:rgb(51, 51, 51);">ACL</font>
+ <font style="color:rgb(51, 51, 51);">一个文件或文件夹只能有一个所有者和所属组，无法适应某些应用场景</font>
+ <font style="color:rgb(51, 51, 51);">访问控制(Access Control List，ACL)就是为特定的用户和组分配特定权限</font>

## <font style="color:rgb(51, 51, 51);">查看分区ACL权限是否开启</font>
+ <font style="color:rgb(51, 51, 51);">dumpe2fs 命令是查询指定分区详细文件系统信息的命令</font>
    - <font style="color:rgb(51, 51, 51);">-h 仅显示块中的信息，而不显示磁盘块组的详细信息</font>

```shell
dumpe2fs -h /dev/sda1

Default mount options:    user_xattr acl
```

### <font style="color:rgb(51, 51, 51);">临时开启分区的ACL权限</font>
+ <font style="color:rgb(51, 51, 51);">重新挂载根分区，并挂载加入ACL权限</font>

```shell
mount -o remount,acl /dev/sda1
```

### <font style="color:rgb(51, 51, 51);">永久开启分区的ACL权限</font>
```shell
vi /etc/fstab
UUID /  ext4 defaults,acl  1 1
mount -o remount /dev/sda1
```

## <font style="color:rgb(51, 51, 51);">读写ACL权限</font>
### <font style="color:rgb(51, 51, 51);">setfacl</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">setfacl 选项 文件名</font>`

| **<font style="color:rgb(51, 51, 51);">选项</font>** | **<font style="color:rgb(51, 51, 51);">含义</font>** |
| :--- | :--- |
| <font style="color:rgb(51, 51, 51);">-m</font> | <font style="color:rgb(51, 51, 51);">设定ACL权限</font> |
| <font style="color:rgb(51, 51, 51);">-x</font> | <font style="color:rgb(51, 51, 51);">删除指定的ACL权限</font> |
| <font style="color:rgb(51, 51, 51);">-b</font> | <font style="color:rgb(51, 51, 51);">删除所有的ACL权限</font> |
| <font style="color:rgb(51, 51, 51);">-d</font> | <font style="color:rgb(51, 51, 51);">设定默认ACL权限</font> |
| <font style="color:rgb(51, 51, 51);">-k</font> | <font style="color:rgb(51, 51, 51);">删除默认的ACL权限</font> |
| <font style="color:rgb(51, 51, 51);">-R</font> | <font style="color:rgb(51, 51, 51);">递归设定ACL权限</font> |


### <font style="color:rgb(51, 51, 51);">setfacl</font>
+ <font style="color:rgb(51, 51, 51);">给用户</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">guest</font>`<font style="color:rgb(51, 51, 51);">赋予rx权限</font>
+ <font style="color:rgb(51, 51, 51);">格式 "u:用户名:权限"</font>

```shell
useradd guest
mkdir /home/guest/folder
useradd teacher
groupadd students
mkdir folder
chown teacher:students /home/guest/folder
chmod 770 /home/guest/folder
```

### 设置最大权限
+ <font style="color:rgb(51, 51, 51);">mask是最大有效权限，如果给用户赋予了ACL权限，是需要和mask的权限做与运算后才能得到真正权限</font>
+ <font style="color:rgb(51, 51, 51);">如果mask值是777，那么任何数与它相与，得到的是权限本身</font>
+ <font style="color:rgb(51, 51, 51);">如果允许自定义ACL，又不想让它超出最大权限</font>

```shell
setfacl -m m:r folder
[root@localhost someone]# getfacl folder
# file: folder
# owner: teach
# group: stus
user::rwx
user:someone:r-x        #effective:r--
group::rwx            #effective:r--
mask::r--
other::---
```

### <font style="color:rgb(51, 51, 51);">删除ACL权限</font>
#### <font style="color:rgb(51, 51, 51);">删除指定用户的ACL权限</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">setfacl -x u:用户名 文件名</font>`

```shell
setfacl -x u:someone folder
```

#### <font style="color:rgb(51, 51, 51);">删除文件所有用户的ACL权限</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">setfacl -b 文件名</font>`

```shell
setfacl -b folder
```

#### <font style="color:rgb(51, 51, 51);">删除指定用户组的ACL权限</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">setfacl -x g:组名 文件名</font>`

```shell
setfacl -x g:students folder
```

### <font style="color:rgb(51, 51, 51);">递归权限</font>
+ <font style="color:rgb(51, 51, 51);">向下一级一级传递权限</font>
+ <font style="color:rgb(51, 51, 51);">父目录设定ACL权限的时候，所有的子文件和子目录也会拥有相同的ACL权限</font>
+ <font style="color:rgb(51, 51, 51);">递归仅能赋给目录不能赋给文件</font>

```shell
setfacl -m u:someone:rx folder
setfacl -m u:someone:rx -R folder
```

### <font style="color:rgb(51, 51, 51);">默认权限</font>
+ <font style="color:rgb(51, 51, 51);">默认ACL权限是指如果给父目录设置了默认ACL权限，那么父目录里所有新建的子文件都会继承父目录的ACL权限</font>
+ <font style="color:rgb(51, 51, 51);">setfacl -m d:u:用户名:权限 目录名</font>

```shell
setfacl -m d:u:someone:rw folder
```

# <font style="color:rgb(51, 51, 51);">sudo权限</font>
+ <font style="color:rgb(51, 51, 51);">root把本来只有超级管理员可以使用的命令赋予普通用户来使用</font>
+ <font style="color:rgb(51, 51, 51);">sudo操作的对象是系统命令</font>

## <font style="color:rgb(51, 51, 51);">visudo</font>
+ <font style="color:rgb(51, 51, 51);">通过</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">visudo</font>`<font style="color:rgb(51, 51, 51);">可以由超级用户赋权</font>
+ <font style="color:rgb(51, 51, 51);">实际修改的是</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">/etc/sudoers</font>`<font style="color:rgb(51, 51, 51);">文件</font>
+ <font style="color:rgb(51, 51, 51);">命令必须写绝对路径</font>

```shell
root    ALL=(ALL) ALL
用户名 被管理主机地址=(可使用的身份) 授权命令(绝对路径)

somethone ALL=(root) /usr/sbin/useradd         //新增加用户行
```

```shell
%wheel ALL=(ALL) ALL
%组名 被管理主机地址(IP)=(可使用的身份) 授权命令(绝对路径)
```

```shell
sudo -l  查看目前的sudo权限
```

# <font style="color:rgb(51, 51, 51);">特殊权限</font>
## <font style="color:rgb(51, 51, 51);">SetUID</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">set User ID</font>`
+ <font style="color:rgb(51, 51, 51);">只有可以执行的二进制程序才能设置SUID权限</font>
+ <font style="color:rgb(51, 51, 51);">命令执行者要对该程序有x(执行)权限</font>
+ <font style="color:rgb(51, 51, 51);">命令执行者在执行该程序的时候身份会变成文件的所有者</font>
+ <font style="color:rgb(51, 51, 51);">SetUID权限只在该程序执行过程中有效，也就是说身份改变在程序执行过程中有效</font>
+ <font style="color:rgb(51, 51, 51);">文件属主的x权限,用s代替.表示被设置了SUID,如果属主位没有x权限,会显示为大写S,表示有故障(权限无效)</font>
+ <font style="color:rgb(51, 51, 51);">字母表示法</font>

```shell
chmod u+s 文件
chmod u-s 文件
```

+ <font style="color:rgb(51, 51, 51);">数字表示法,在普通三位数字权限位之前,用4代表添加的SUID位 </font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">chmod 4755 文件</font>`<font style="color:rgb(51, 51, 51);"> 添加</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">SUID</font>`<font style="color:rgb(51, 51, 51);">权限到二进制程序文件(添加到目录无意义)</font>

```shell
chmod 4755 文件
chmod 0xxx 可以删除文件的 SUID(无法删除目录的SUID)
```

```shell
chmod 4755 hello.sh

ll /etc/shadow
ll /user/bin/passwd
```

### <font style="color:rgb(51, 51, 51);">设置SUID</font>
```shell
chmod 4755 文件名
chmod u+s 文件名 给所有者加suid权限
chmod g+s 文件名 给所属组加suid权限
chmod o+s 文件名 给其它人加suid权限
```

### <font style="color:rgb(51, 51, 51);">取消SUID</font>
```shell
chmod 0755 文件名
chmod u-x 文件名 给所有者减去suid权限
```

### <font style="color:rgb(51, 51, 51);">安全设置</font>
+ <font style="color:rgb(51, 51, 51);">关键目录应该严格控制写权限</font>
+ <font style="color:rgb(51, 51, 51);">用户的密码要正确设置</font>
+ <font style="color:rgb(51, 51, 51);">不能轻易给文件赋SetUID权限</font>

```shell
chmod 4755 /bin/vi
/bin/vi /etc/shadow
```

## <font style="color:rgb(51, 51, 51);">SetGID</font>
### <font style="color:rgb(51, 51, 51);">Set Group ID</font>
### <font style="color:rgb(51, 51, 51);">设置方法</font>
+ <font style="color:rgb(51, 51, 51);">字母表示法</font>

```shell
chmod g+s 文件

chmod g-s 文件
```

+ <font style="color:rgb(51, 51, 51);">数字表示法</font>

```shell
chmod 2755  文件/目录 添加SGID到目录或文件
在普通数字权限位前,用2代表添加SGID位
chmod 0755 文件/目录 删除文件的SGID,(目录不受影响)
chmod 755 文件/目录 同上
```

### <font style="color:rgb(51, 51, 51);">作用目标</font>
#### <font style="color:rgb(51, 51, 51);">针对文件</font>
+ <font style="color:rgb(51, 51, 51);">只有可执行的二进制程序才能设置SGID权限</font>
+ <font style="color:rgb(51, 51, 51);">命令执行者要对该程序拥有x(执行)权限</font>
+ <font style="color:rgb(51, 51, 51);">命令执行在执行程序的时候，执行者的组身份升级为该程序文件的所属组</font>
+ `<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">set</font>`<font style="color:rgb(51, 51, 51);">GID权限同样只在该程序执行过程中有效，也就是说组身份改变只在程序执行过程中有效</font>

```shell
chmod 4755 /bin/cat
chmod 0755 /bin/cat
chmod u+s /bin/cat
chmod u-s /bin/cat

cat /root/uid.txt
```

+ <font style="color:rgb(51, 51, 51);">因为 /usr/bin/locate是可执行二进制程序，可以赋予SGID</font>
+ <font style="color:rgb(51, 51, 51);">执行用户对 /usr/bin/locate 命令拥有执行权限</font>
+ <font style="color:rgb(51, 51, 51);">执行 /usr/bin/locate 命令时组身份会升级为slocate组，而slocate组对/var/lib/mlocate/mlocate.db文件拥有读权限，所以普通用户也可以使用locate命令</font>
+ <font style="color:rgb(51, 51, 51);">当命令执行结束，普通用户的组身份切换回自己的组身份</font>

#### <font style="color:rgb(51, 51, 51);">针对目录</font>
+ <font style="color:rgb(51, 51, 51);">可以针对文件或者目录设置GID权限</font>
+ <font style="color:rgb(51, 51, 51);">普通用户必须对此目录拥有</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">r</font>`<font style="color:rgb(51, 51, 51);">和</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">x</font>`<font style="color:rgb(51, 51, 51);">权限，才能进入此目录</font>
+ <font style="color:rgb(51, 51, 51);">普通用户在此目录中的组会变成此目录的所属组</font>
+ <font style="color:rgb(51, 51, 51);">如果普通用户对此目录拥有</font>`<font style="color:rgb(111, 89, 144);background-color:rgb(237, 237, 247);">w</font>`<font style="color:rgb(51, 51, 51);">权限时，新建的文件的默认属组是这个目录的所属组</font>

```shell
mkdir test3
//设置SetGID
chmod 2755 test3
chmod g+s test3
ll -d test3
chmod 777 test3

touch 1.txt
ll -h 1.txt

取消 SetGID
chmod 0755  文件名
chmod g-s 文件名
```

## <font style="color:rgb(51, 51, 51);">Sticky BIT</font>
+ <font style="color:rgb(51, 51, 51);">粘着位目前只针对目录有效</font>
+ <font style="color:rgb(51, 51, 51);">普通用户对该目录拥有w和x权限，即普通用户可以在此目录拥有写入权限</font>
+ <font style="color:rgb(51, 51, 51);">如果没有粘着位，因为普通用户拥有w权限，所以可以删除此目录下的所有文件，包括其它用户的文件。但一旦赋予了粘着位，除了root之外，普通用户就算拥有了w权限，也只能删除自己建立的文件，不能删除其它用户的文件</font>
+ <font style="color:rgb(51, 51, 51);">必须给其它人赋完整权限</font>

### <font style="color:rgb(51, 51, 51);">设置和取消</font>
#### <font style="color:rgb(51, 51, 51);">设置Sticky</font>
```shell
chmod 1755  目录名
chmod o+t 目录名
```

#### <font style="color:rgb(51, 51, 51);">取消Sticky</font>
```shell
chmod 0755  目录名
chmod o-t 目录名

ll -d /tmp
```

## <font style="color:rgb(51, 51, 51);">不可改变位权限</font>
+ <font style="color:rgb(51, 51, 51);">chattr [+-=] [选项] 文件或目录名</font>

| **<font style="color:rgb(51, 51, 51);">选项</font>** | **<font style="color:rgb(51, 51, 51);">文件</font>** | **<font style="color:rgb(51, 51, 51);">目录</font>** |
| :--- | :--- | :--- |
| <font style="color:rgb(51, 51, 51);">+i</font> | <font style="color:rgb(51, 51, 51);">不允许对文件进行删除、改名，也不能添加和修改数据</font> | <font style="color:rgb(51, 51, 51);">只能修改目录下文件的数据，但不允许建立和删除文件</font> |
| <font style="color:rgb(51, 51, 51);">+a</font> | <font style="color:rgb(51, 51, 51);">只能在文件中增加属性，但不能删除也不能修改数据</font> | <font style="color:rgb(51, 51, 51);">只允许在目录中建立和修改文件，不能删除</font> |


```shell
chattr +i folder
lsattr folder
```

