# Linux
+ Linux是一套免费使用和自由传播的类Unix操作系统
+ 在服务器端领域和嵌入式领域有非常广泛的应用

# 版本
+ 分为内核版本和发行版本
    - [kernel](https://www.kernel.org/)
    - 各个厂商会制作自己的发行版本
        * redhat
        * CentOS
        * ubuntu
        * fedora

# Linux与windows的不同
+ Linux严格区分大小写
+ Linux中所有的内容以文件形式保存，包括硬件、用户和文件
+ Linux不靠扩展名区分文件类型，是靠权限来区分，但是有一些约定的扩展名，是给管理员看的
    - 压缩包 `.gz`、`.bz2`、`.tar.bz2`、`.tgz`
    - 二进制文件 `.rpm`
    - 网页文件 `.php`、`.html`
    - 脚本文件 `.sh`
    - 配置文件 `.conf`
+ windows下的程序不能直接在Linux中安装和运行
+ Linux更多使用字符界面
    - 占用系统资源更少
    - 减少出错和被攻击的可能性，会让系统更稳定

# VMWare安装
## 什么是虚拟机
+ 是一个虚拟PC的软件
+ 可以在现有的操作系统上虚拟出一个新的硬件环境
+ 相当于模拟出一台新的个人电脑
+ 可以实现在一台机器上真正同时运行两个独立的操作系统
+ [VMWare](https://www.vmware.com/cn.html)

## 虚拟机的主要特点
+ 不需要分区或重新开机就能在同一台PC上使用两种以上的操作系统
+ 本机系统可以与虚拟机系统网络通信
+ 可以设定并且随时修改虚拟机操作系统的硬件环境
+ 系统快照可以方便备份和回滚

## 建议VMWare配置
+ CPU建议主频1GHz以上
+ 内存建议2GB以上
+ 硬盘建议分区空闲空间8GB以上

## 虚拟机的安装
+ [VMWare 8.0](https://customerconnect.vmware.com/cn/downloads/info/slug/datacenter_download_archives/vmware_workstation/8_0)

# Linux系统启动
## BIOS
+ 计算机通电后，第一件事就是读取刷入ROM芯片的开机程序，这个程序叫做基本输入输出系统(Basic Input/Output System)

<!-- 这是一张图片，ocr 内容为：W I8 全  PhoeniXBiosTM D686BIOS WPHOENIX1998 247060637  -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634564838217-d6fe9112-1413-4c3c-bc0f-fd1c8431d1ff.png)

## 硬件自检
+ BIOS 程序首先检查，计算机硬件是否能满足运行的基本条件，这叫做“硬件自检”(Power-On Self-Test)
+ 如果硬件出问题，主板会发出不同含义的蜂鸣，启动中止，如果没有问题，屏幕就会显示出CPU、内存、硬盘等信息

<!-- 这是一张图片，ocr 内容为：RCAddRess:8828-4075-F0-80 JboardLAN lardHareHonitor.. CPUUcore NBSBYoltage: 1.380 1.580 3.3U 3.36U 12 12.350 UoltageBat 3.34U CPUTENP 36'C 2368RPH CPUFAN SUsTEnFAN RPH erifyingDIPoolData UpdateSuccess  三 cCp -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634565643265-b4804428-4520-4d5b-a85c-4c58f29964ee.png)

## 启动顺序
+ 硬件自检完成后，BIOS把控制权转交给下一阶段的启动程序
+ 这时，BIOS需要知道 `下一阶段的启动程序` 具体存放在哪一个设备
+ BIOS 需要有一个外部存储设备的排序，排在前面的设备就是优先转交给控制权的设备，这种排序叫做“启动顺序”(Boot Sequence)
+ BIOS按照“启动顺序”，把控制权转交给排在第一位的存储设备

<!-- 这是一张图片，ocr 内容为：ADUaNcedBIOSFeaTURES Enabled ItenHelP QuickPoveronSelfTest HardDISKBooTPrIoRITY PressEnter DIsabled HDDCHANGENESSAGE HenuLevel FIRSTBOOTDEICE FloPPy SecondBootDevic YourBaot iect ThirdBootDevice FIRSTBOOTDEVCE第启动城设道Priority BoototherDevice FIOPPY 欢区 D SuapFIOPPEDrive BootUpFOPPYSe LS128 HardDisk BOOTUPHunLOcKS 现业 CDROK SecurityOption 光衰 NPSUersionCtrl D 2IP188/258 [] REPORTNOFDDFOr USB-FDD DelagIDEInitial [i USB-ZIP FuLlScreenLOco USB-CDRON [ DIsabLeUnUseDPC T:NOVEENTER:ACCEPTESCABOrT -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634565936545-3bb8ee5c-30f3-489d-94f1-c71912c0e8ac.png)

## 主引导记录
+ 计算机读取设备的第一个扇区，也就是读取最前面的 `512` 个字节，如果这 512 个字节的最后两个字节是 `0x55` 和 `0xAA`，表明这个设备可以用于启动；如果不是，表明设备不能用于启动，控制权于是被转交给 `启动顺序` 种的下一个设备
+ 这是最前面的 `512` 个字节，就叫做 `主引导记录` (Master boot record，缩写为MBR)

<!-- 这是一张图片，ocr 内容为：0123456 9ABCDEF Offset 3敏屑 33CO8EDOBC007CFB 5007501FFCBE1B7C 融P 00000000 BF1B065057B9E501 ?PW瑰璃私?? 00000010 F3A4CBBDBE07B104 8n/u充炸?蟀 00000020 C510E2F4CD188BF5 386E007C09751383 耀It8,??1 83C610497419382C 74F6A0B507B4078B 00000030 2C 搜<t ??膨 FOAC B4OECD10EBF288 00B 3C00 74 00000040 07 4E10 N撕s*棒e~t 10807E040B74OB 00000050 73 E8 00 FE 46 46 e~t抽u袖F 807E OC 04 A0B6 0775D28046020683 05 74 00000060 Fa?s抽 4608 56 06 21007305A0B607EB OA 83 00000070 O0E8 纷>祛U猜et墓 FE 74 00000080 3E OB807E100074C8A0 食出 A BC8 B707EBA9 ?姬蟀丝烫 00000090 57 FC1E 8BFSCBBFO5008A56 137223 00B- 08 ??r#妮$?嫉适! 000000A0 C12 8A 243F988ADEBAFC 43F7 E38BD186D6 C露姚隐?翠B魔9V 000000BO B1 D2EE42F7E23956 06 1cB80102BBO070 0A7723720539 000000C0 J#r9Fs?? 7C 73 39 08 46 蛇嫣?sQ0tN2锈 4F744E32E48A 8B4E028B56 000000DO 13 00 73514 CD V?脘桑华U砸砥! 000000.0 BBAA55B441CD 5600CD13EBE48A,56 E4 削募武码 r60U摄0凭 13723681FB55M/元 O00000FO 01742B6160 t+a 76086A0068007C6A 6AO06AOOFF76OAFF 76 00000100 j 8B 016A10B4428BF4C 136161730E4F740B j磐蝌?aas0t 00000110 2铸V?腔aInva 32E48A D661F9C3496E7661 56 00 13EB 00000120 lidpartitionta 617274 6C69 64 74696F6E207461 70 20 697 00000130 NN 留留户 6F 72 72 bleErrorloadin 65 00 00000140 72206C6F6164696E 6E 626C 70 00000150 74 6F 69 61 6720 672073797374 6E soperatingsyst 父 00000160 4D 00 6F70657261 656D 206 69 67 73 6E emMissingopera 73 0000 7469 6E 00000170 73 74 67 79 65 tingsystem 6D 00 00 O0 00 00 00 00 00000180 00 00 00 00 O0 00 00 00 00 00 00 00 00 00 00000190 00 00 00 00 00 00 00 00 00 00 00 00 00 00 000001A0 00 00 00 00 00 00 00 00 00 00 00 00 00 00 DO 00 DcQY端&& 000001BO B8 80 51 0000 59 63 26 00 2C 44 00 O0 O0 000001c0 00 00 O0 00 00 00 00 00 00 00 00 00 00 00 00 00 O0 0000 00 00 00 00 00 000001D0 00 区 有效标慈川 00万 00 00 000000,0000 00 00 00 00 00 000001E0 000000000000000000000000000 00 00 55AA 0000 00 00 00 00 000001FO Blogh 技术博客 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634566495777-f45bacfc-95b5-4724-b038-15dff1d3b0ba.png)

## 主引导记录的结构
+ 主引导记录只有 512 个字节，它的主要作用是告诉计算机到硬盘的那一个位置去找操作系统
    - 第 1-466 字节：是用来记录系统的启动信息的，调用操作系统的机器码
    - 第 447-510 字节(64个字节)：分区表(Partition table)，分区表的作用，是将硬盘分成若干个区
    - 第 511-512 字节：主引导记录签名(`0x55` 和 `0xAA`)

<!-- 这是一张图片，ocr 内容为：Master Boot 主引导程序 0000-0088 137 0-136 Record主引 导程序 出错信息数 0089-01BD 数据区 309 137-445 据区 分区项1 01BE-01CD 16 446-461 (16字节) 分区项2 01CE-01DD 16 462-477 (16字节) 分区表 分区项3 01DE-01ED 16 478-493 (16字节) 分区项4 01EE-01FD 16 494-509 (16字节) 01FE 55 510 结束标志 AA 01FF 511 512 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634566988551-09230c30-b0a1-49a0-a63a-7dcf56b7787e.png)

## 分区表
+ 磁盘分区是使用分区编辑器在磁盘上划分几个逻辑部分
+ 磁盘一旦划分成多个分区，不同类的目录与文件可以存储进不同的分区内
+ 主引导记录因此必须知道将控制权转交给那个区
+ 分区的长度只有64个字节，里面有分成四项，每项16个字节，所以，一个硬盘最多只能分成一级分区，有叫做`主分区`
    - 第1个字节：如果为0x80，就表示该主分区是激活分区，控制权要转交给这个分区，四个主分区里面有一个激活的
    - 第2-4个字节：主分区第一个扇区的物理位置(柱面(Cylinder)、磁头(Heads)、扇区号(Sector)等等)
    - 第5个字节：主分区类型，比如FAT32、NTFS等
    - 第6-8个字节：主分区最后一个扇区的物理位置
    - 第9-12个字节：主分区第一个扇区的逻辑地址
    - 第13-16个字节：主分区的扇区总数

<!-- 这是一张图片，ocr 内容为：地址 数据 大小 0x1BE 0x80 描述 信移 字节 0x1BF 0x03 Oxici 0x2D 分区状态 0x00 Ox1c2 0x00 分区开始磁头 大小 0x01 抽述 偏移 ox1c3 0x06 分区开始簇/ 字节 0x07 2 Ox1c4 0x02 引导代码 0x000 扇区 446 0xE7 0x1C6 第1分区入口 0x1BE 0x1cs oxE2 1 分区类型 Dx04 第2分区入口 Ox1CE 0xpo 0x1C6 16 分区结束磁头 0x05 1 0xIcTox00 第3分区入口 0x1DE 16 分区结束候/ 0x00 2 0x1c8 0x06 第4分区入口 Ox1EE 16 扇区 bx00 OxIC9 结束标志 分区相对 OX1CA 0x17 Ox1FE Dx08 (Qx55AA) 起始扇区 OxiCB Ox4B OxIcc Ox0F 分区总扇区数 Oxoc Ox1CD 0x00 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634567614414-c3a24c07-2e5a-4500-81cc-599828abb188.png)

### 扇区
+ 扇区是硬盘存储上的概念，机械硬盘的内部是金属盘片，将圆形的盘片划分成若干个扇形区域，这就是扇区，若干个扇区就组成整个盘片
+ 扇区是硬盘上最小的读写单位，这个是硬盘决定的，不是操作系统决定的
+ 对现在的硬盘来说，逻辑扇区的大小等于物理扇区的大小，所以也并没有严格区分物理扇区和逻辑扇区

#### 物理扇区
+ 物理扇区就是底层硬件意义上的扇区

#### 逻辑扇区
+ 而在物理扇区之上，操作系统划分的逻辑扇区，是为了方便操作系统读取写入硬盘数据而设置的，其大小与具体地址，都可以通过一定的公式与物理地址对应
+ 同时如果出现的坏扇区，系统可以通过逻辑扇区，将物理上的坏扇区地址，重新定位到硬盘上备用的好扇区上，这样也就延长了硬盘的使用寿命

<!-- 这是一张图片，ocr 内容为：头确区主 楼道 盘片 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634567706996-21c06eff-54e9-49ae-a30e-4c0222cc74a5.png)

## 硬件启动
+ 计算机的控制权就要转交给硬盘的某个分区了
+ 四个主分区里面，只有一个是激活的，计算机会读取激活分区的第一个扇区，叫做“卷引导记录”(Volume boot record，缩写为VBR)

## 操作系统
+ 控制权转交给操作系统后，操作系统的内核首先被载入内存
+ 以Linux系统为例，先载入 `/boot` 目录下面的 `kernel` 。内核加载成功后，第一个运动的程序是 `/sbin/init` 。它根据配置文件(Debian系统是`/etc/initab`)产生 `init` 进程。这是Linux启动后的第一个进程，`pid` 进程编号为1，其他进程都是它的后代
+ 然后， `init` 线程加载系统的各个模块，比如窗口程序和网络程序，直至执行 `/bin/login` 程序，跳出登录界面，等待用户输入用户名和密码

# 硬件设备文件名
+ 只要插入硬盘，Linux会自动检测和分配名称
+ 一个硬盘可以分成多个分区，每个分区都会有一个系统分配的名称
+ 第一块SCSI硬盘名称叫 `sda`，它的第一个分区叫 `sda1`

| **硬件** | **设备文件名** |
| --- | --- |
| IDE硬盘 | /dev/hd[a-d] |
| SCSI/SATA/USB硬盘 | /dev/sd[a-p] |
| 光驱 | /dev/cdrom或/dev/hdc |
| 软盘 | /dev/fd[0-1] |
| 打印机(25针) | /dev/lp[0-2] |
| 打印机(USB) | /dev/usb/lp[0-15] |
| 鼠标 | /dev/mouse |


## IDE硬盘接口
<!-- 这是一张图片，ocr 内容为： -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634614968820-913d0d4e-c7bc-41f5-b784-7ddd877562ba.png)

## SCSI硬盘接口
<!-- 这是一张图片，ocr 内容为：2sraty -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634615011014-077e58ac-fe4e-41ff-a667-fb0b7ab5a3aa.png)

## SATA硬盘接口
<!-- 这是一张图片，ocr 内容为：m 数据线 电源线 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634615041518-ae842691-48ee-4423-9415-35a3c0cf2d26.png)

# 分区
<!-- 这是一张图片，ocr 内容为：衣柜(硬盘) 宝宝(主分区3) 爸爸(主分区1) 妈妈(主分区2) (扩展分区4) 爷爷 文件1 文件1 奶奶 (逻辑分区 数据块1 数据块2 (逻辑分区6) 文件2 文件2 数据块3 数据块4 邻安 文件1 文件2 数据块5 数据块6 数据块8 数据块7 文件分配表 ool 1修改时间权限数据块 2修改时间权限数据块 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634615077445-df63cae2-476a-4df8-8c10-4949b0d08c35.png)

+ 磁盘分区是使用分区编辑器在磁盘上划分几个逻辑部分
+ 磁盘一旦划分成多个分区，不同类的目录与文件可以存储进不同的分区内
+ 分区表的长度只有64个字节，里面又分成四项，每项16个字节，所以，一个硬盘最多只能分4个一级分区，又叫`主分区`

## 扩展分区
+ 随着硬盘越来越大，四个主分区已经不够了，需要更多的分区，但是，分区表只有四项，因此规定有且仅有一个区可以被定义成扩展分区(Extended partition)
+ 所谓扩展分区，就是指这个区里面又分成多个区，这种分区里面的分区，就叫做逻辑分区(logical partition)
+ 为了突破4个分区的限制，就取出一个分区作为 `扩展分区`
    - 扩展分区最多只能有1个
    - 主分区加扩展分区最多有4个
    - 不能写入数据，只能包含逻辑分区，逻辑分区最多是23个

# 格式化
+ 格式化是指根据用户选定的文件系统(如FAT16(2G)，FAT32(4G)，NTFS，EXT2，EXT3，EXT4)对分区进行划分
+ 目的是为了更好的写入和读取数据
+ 主要是把整个分区切分成等大小的数据块，每个数据块是4kb，10k需要使用2个半的数据块，是存放文件的最小空间
+ 微软操作系统(DOS，WINDOWS等)中磁盘文件存储管理的最小单位叫做 `簇`
+ 簇(cluster)的本意就是 `一组`，即一组扇区(一个磁道可以分割成若干个大小相等的圆弧，叫扇区)的意思，因为扇区的单位太小，因此把它捆在一起，组成一个更大的单位簇更方便进行灵活管理
+ 在分区中划出一片用于存放文件分配表，目录表等用户文件管理的磁盘空间
    - ID
    - 修改时间
    - 权限
    - 数据块位置
+ 格式化会清空数据

<!-- 这是一张图片，ocr 内容为：衣14FAT32短文件目录项32个字节的表示定义 定义 字节偏移(16进制) 字节数 8 文件名 0x0~0x7 3 扩展名 0x8~0xA 00000000(旗写) 00000001只读) 00000010(隐蔽) 局性 00000100(系统) 0xB 宇节 00001000(卷标) 00010000(子目录) 00100000(归档) 1 系统保留 OxC 1 创建时间的10毫秒位 OxD 2 OxE-OxF 文件创连时间 2 文件创建日期 0x10~0x11 2 文件最后访问日期 0x12~0x13 2 文件起始藤号的高16位 0x14~0x15 2 文件的最近修改时间 0x16~0x17 2 文件的最近修改日期 0x18-0x19 2 文件起始芯号的低16位 0x1A~0x1B http:+/blog.csdn.示文件的长彦50845 0x1C-0x1F -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634638799098-cfa962da-8d00-4a26-8e75-a9e948b279bc.png)

# 挂载点
+ 为了让Linux系统中可以访问这些分区，需要把这些分区挂载到对应的目录上
+ 在Linux中是把目录称为 `挂载点`
+ 把目录和分区链接在一起的过程为 `挂载`
+ `/` 为根目录，必须挂载到一个分区上，默认所有子目录都会写入这个分区
+ 同一级目录下面的所有子目录可以有自己的独立存储空间
+ 必须有分区
    - `/` 根分区
    - `swap`分区(交换分区，虚拟内存，一般为内存的2倍，不要超过2G)
+ 推荐分区
    - `/boot` (启动分区，200M)单独分区，避免分区写满造成系统无法启动

## 挂载示例
+ `/dev/sd2` 挂载到了 `/` 目录上，也就是说向 `/` 目录下写文件就是忘 `/dev/sd2` 分区里写文件
+ `/dev/sd1` 挂载到了 `/boot` 目录上，也就是说向 `/boot` 目录下写文件就是忘 `/dev/sd1` 分区里写文件
+ `/dev/sd3` 挂载到了 `/home` 目录上，也就是说向 `/home` 目录下写文件就是忘 `/dev/sd3` 分区里写文件

<!-- 这是一张图片，ocr 内容为：dev/sda dev/sda2 Idev/sda3 1 /boot /home /etc -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634652917915-a38f01aa-ad31-473f-9b1d-4582b6030be5.png)

# 虚拟机使用
## 新建虚拟机
+ Create a New Virtual Machine开始新建虚拟机向导
+ 我以后再安装操作系统
+ Linux CentOS 32位
+ 20G硬盘

## 网络链接
+ VMWare提供了三种工作模式，它们是 `bridged(桥接模式)`、`host-only(主机模式)`、`NAT(网络地址转换模式)`

### bridged(桥接模式)
+ 在这种模式下，VMWare虚拟出来的操作系统就像是局域网中的一台独立的主机，它可以访问网内任何一台机器
+ 在桥接模式下，你需要手工为虚拟系统配置IP地址、子网掩码，而且还要和宿主机器处于同一网段，这样虚拟系统才能和宿主机器进行通信
+ 如果你想利用VMWare在局域网内新建一个虚拟服务器，为局域网用户提供网络服务，就应该选择桥接模式
+ bridged模式下的VMnet0虚拟网络不提供DHCP服务
+ VMnet0实际上就是一个虚拟的网桥，这个网桥有若干个端口，一个端口用于链接你的host，一个端口用于链接你的虚拟机，他们的位置是对等的，谁也不是谁的网关。

<!-- 这是一张图片，ocr 内容为：真实网络 Vmnet0 物理网卡 桥接网络 虚拟机 真实机 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634722615851-3cb68b3a-b15f-4e31-901f-a6362ba35dc0.png)

### host-only(主机模式)
+ 所有的虚拟系统是可以互相通信的，但虚拟系统和真实的网络是被隔离开的
+ 虚拟系统和宿主机器系统是可以互相通信的
+ 虚拟系统的TCP/IP配置信息(如IP地址、网关地址、DNS服务器等)，都是由VMnet1(host-only)虚拟网络的DHCP服务器来动态分配的，IP地址是随机生成的

<!-- 这是一张图片，ocr 内容为：真实网络 272291163 物理网卡 真实机 VMnet1 在VMnet1上默认 虚拟机 开启DHCP服务 仅主机网络 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634723533954-be85c26b-96f5-4d28-89b1-fb173ac8569b.png)

### NAT(网络地址转换模式)
+ 使用NAT模式，就是让虚拟系统借助NAT(网络地址转换)功能，通过宿主机器所在的网络来访问公网
+ 使用NAT模式可以实现在虚拟系统里访问互联网，NAT模式下的虚拟系统的TCP/IP配置信息是由VMnet8(NAT)虚拟网络的DHCP服务器提供的，无法进行手工修改
+ 使用VMnet8虚拟交换机，此时虚拟机可以通过主机单向访问网络上的其他工作站，其他工作站不能访问虚拟机

<!-- 这是一张图片，ocr 内容为：真实网络 物理网卡 真实机 Mnet8 在VMnet&上默认开启 DHCP,NAT服务 虚拟机 NAT网络 -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634723862767-b06f910b-42f4-42b0-9dae-ab60e4eb3e9d.png)

## 使用快照
+ 可以使用快照
+ 在合适的时间恢复快照

## 克隆
+ 从当前的虚拟机克隆出一个虚拟机
    - 可以克隆当前或者快照
    - 克隆方式可以选择链接克隆或者完整克隆

# Linux系统安装
## 设置硬件环境
<!-- 这是一张图片，ocr 内容为：Hardware Options Devicestatus Device Summary Connected 1GB Memory 1 Processors Connectatpoweron 20GB HardDisk(ScsD) UsingfiLEC:Programi\Cent... CD/DVD(IDE) Networkconnection Autodetect FlopPy Bridged:Connecteddirectlytothehysicaltwork NetworkAdapter NAT Replicatephysicalnetworkconnectionstate USBController Present Autodetect SoundCard NAT:UsEdtOshArethehost'sPddres Printer Present Host-only:Aprivatenetworksharedwiththehost Display Autodetect Custom:Specificvirtualnetwork VMnetO LANsegment: Advanced... LANSegments... -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734033778-39bbeea2-3b63-46af-b5a6-3a2a66688176.png)

<!-- 这是一张图片，ocr 内容为：VirtualMachineSettings Hardware Options Processors Summary Device Numberofprocessors: 1GB Memory Processors 1 Numberofcoresperprocessor 20GB HardDisk(ScSD) UsingfiLEC:ProgramiiCent... Totalprocessorcores: CD/DVD(IDE) Autodetect Floppy NetworkAdapter Bridged Virtualizationengine Present USBController Preferredmode:Automatic SoundCard Autodetect Disableaccelerationforbinarytranslation Printer Present Display Autodetect VirtualizeIntelVT-X/EPTorAMD-V/RVI VirtualizedVT-x/EPTorAMD-V/VIwilonlybeused whenvt-x/EPTorAMD-V/RVIissupportedonthe currenthost.Enablingthisoptionakethis incompatiblewithotherVMwareproducts. Add... Remove OK Help Cancel -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634736455448-ea794bc7-85f6-44e9-b979-230434a958ac.png)

## 设置安装类型
+ `install or upgrade an existing system` 安装或者升级现有系统
+ `install system with basic video driver` 安装过程采用基本的显卡驱动
+ `Rescue install system` 进入系统修复模式
+ `Boot from local drive` 退出安装从硬盘启动
+ `Memory test` 存储介质检测

<!-- 这是一张图片，ocr 内容为：HelcometoCentos6.3! Installorupgradeanexisting susten Installsystewithbasicuideod driuer installedsuste Rescue Bootfronlocaldriue Memorytest -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734319563-8ed7bc74-1853-44f4-9be8-d8f8b731edeb.png)

## 跳过检查和警告
<!-- 这是一张图片，ocr 内容为：DiscFound themediabefore ToBegintestingtj installationpressOk. ChooseSkiptoskipthemediatest andstart theinstallation. skip OK UnsupportedHardwareDetected Thishardware(oracom cOmBination therofisnotsupporteDbyRed For Hat. moreinformation on supportedhardwareplease refer tohttp://www.redhat.com/hardware OK -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734341883-e49d7907-0a08-466b-9b07-6eeaf3c9680c.png)

## 选择语言
<!-- 这是一张图片，ocr 内容为：Whatlanguagewouldyouliketouseduringthe installationprocess? Arabic(anaJl) Assamese(可新T) Bengali(可可) Bengali(india)(可可(可配) Bulgarian(6bicapckn) Catalan(Catala) Chinese(Simplified)(中文(简体)) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734374418-d96dd066-d10c-477e-9b0e-08dca015c5a6.png)

## 主机名
<!-- 这是一张图片，ocr 内容为：Pleasenamethiscomputer The hostnameidentifiesthecomputerona network. localhost Hostname: -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734390896-a7fc4706-3409-4233-9a4b-517f441600f5.png)

## 设置主机名和网络
<!-- 这是一张图片，ocr 内容为：请为这台计算机命名.该主机名会在网络中定义这台计算机. localhost 主机名: 网络连接 有线 移动宽带 无线 DSL VPN 名称 最后使用的 添加(A) 从不 systemetho 编辑 删除 关闭(C) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734442133-923019a3-b8e6-4c35-a081-6ac99cbd4bc7.png)

## 设置密码
+ 复杂性
    - 八位字符以上、大小写字母、数字、字符
    - 不能是英文单词
    - 不能是和用户相关的内容
+ 易记忆性
+ 实效性

<!-- 这是一张图片，ocr 内容为：土 根账号被用来管理系统.请为根用户输入一个密码. 根密码(P): 确认(C): -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734573189-ccdbd70d-538f-49ae-b7cb-9fd803c58d4e.png)

## 使用存储空间
<!-- 这是一张图片，ocr 内容为：您要进行哪种类型的安装? 使用所有空间 除所选设备中的所有分区,其中名含其它作系统创建的分区. 提示:这个选项将除历选设备中的所有数据.确定您进行了备.. 替换现有Linux系统 只哪unu分(由之梅的unux安楼创连的),这择不会刷除死博设备中的真分区(比如FT或 FAT32) 提示:这个选项将晚除您所选设备中的所有数据.确定您进行了备.. 缩小现有系统 缩小现有分区以使为默认布局生成剩余空间. 使用利余空间 保留您的现有效据和分区自只使用所选设备中的未分区空间,假设您有足够的空间可用. 创建自定义布局 使用分区工具手动在所选设备中创建自定义布局. 加密系统(三) 查看井修改分区布局(￥) 下一步(组) 返回(B) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734916745-c18de2c9-ec29-45ab-828f-4fa8341be1d6.png)

## 分区
<!-- 这是一张图片，ocr 内容为：请选择源驱动器 挂载点 大小 类型格式 设备 (MB) RAID/卷 硬盘驱动器 sdadey/sda) 20473 空闲 生成存储 生成分区 标准区 生成分必的一般目的 信息O 创建软件RAID RAID分区 生成RAID格式化分区 RAID设备 周要至少两个可用RAID格式化分区 生成LVM 信息O) LVM岩组 雷要至少一个可用LVM格式化分区 LVM逻辑卷 在所远容组中生成逻辑答 LVM物理卷 生成LVM格式化分区 取消(C) 创建(口) 创建(C) 编辑(E) 删除(D) 重设(s) 返回(B) 下一步(N) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734981084-c9fc26be-ddda-41bc-922f-8a8f19063a31.png)

<!-- 这是一张图片，ocr 内容为：请选择源驱动器 大小 挂载点 类型格式 设备 (MB) RAID/卷 硬盘驱动器 添加分区 sda Odevisda 20473 空闲 挂载点(M): /boot 文件系统类型(工) ext4 Size Mode Drive VMwareVMwareVirtuals 20480MB sda 允许的驱动器(D): 200 大小(MB(S): 其它大小选项 固定大小(E) 指定空间大小(MB(U): 使用全部可用空间(a) 强制为主分区(P) 加密(日) 取消(C) 确定(0) 创建(C) 删除(D) 编辑(E) 重设(S) 返回(B) 下一步(N) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634735016019-de3036e7-4907-4b3b-aff5-d8c40218ca19.png)

<!-- 这是一张图片，ocr 内容为：请选择源驱动器 挂载点 大小 类型 格式 设备 (MB) RAID/巷 硬盘驱动器 sdaVdey/sda) 200/boot sdai ext4 2000/home sda2 ext4 1000 sda3 swap 扩展分区 17279 sda4 17278 sda5 ext4 编辑(E) 删除(D) 重设(s) 创建(C) 下一步(组) 返回(B) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634735172433-63436b59-5faa-4156-beab-f7f7a3dd34d5.png)

<!-- 这是一张图片，ocr 内容为：在/dev/sda中安装引导装载程序) 更换设备(C) 改变密码( 使用引导装载程序密码(U) 引导装载程序操作系统列表 设备 默认标签 添加(A) Centos/dev/sda5 编辑(巨) 删除(D) 返回(B) 下一步(N) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634735217454-35ff57b1-ba7a-4103-89e2-ed210f0b922a.png)

## 服务器的类型
<!-- 这是一张图片，ocr 内容为：Centos默认安装是最小安装.您现在可以选择一些另外的软件. oDesktop MinimalDesktop Minial BasicServer DatabaseServer WedServer VirtualHost SoftwareDevelopmentWorkstation 请选择您的教件安装所需要的存储库. Centos 修改库(M) + (A)添加额外的存储库 或者. 现在自定义(C) 以后自定义) 下一步(@) 返回(B) -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634734710949-20b0e65d-7c9a-409d-bd41-1e3e07893ac0.png)

## 网络配置
### 安装日志
+ `/root/install.log` 存储了安装在系统中的软件包及其版本信息
+ `/root/install.log.syslog` 存储了安装过程中留下的事件记录
+ `/root/anaconda-ks.cfg` 记录了安装过程中设置的选项信息，可以做为安装的模板文件

## setup
+ 网络配置

<!-- 这是一张图片，ocr 内容为：TooI Choose Authenticationconfig iguration FirEWA config all iguration Network nfiguration con System SErVices RunTool it -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634736119484-acf83856-7320-4331-86d0-bd7386e88ee7.png)

<!-- 这是一张图片，ocr 内容为：SelectAction Deviceconti uration DNS configuration Save&Quit Quit -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634735916224-e04bd0c4-8ff9-4a8d-adbc-aa5cfdeda1de.png)

<!-- 这是一张图片，ocr 内容为：SelectADevice UicEs[AMD179c978IPCnet32LANCE 2th8 S(eth8) Adwanced MicroDevice <HewDevice> CanceI Save -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634735930118-bf072da8-0d08-47e6-b2c1-e9d9438f005f.png)

### ifcfg-eth0
+ `cat /etc/sysconfig/network-scripts/ifcfg-eth0`

| **参数** | **含义** |
| --- | --- |
| TYPE=Ethernet | 网卡类型 |
| DEVICE=eth0 | 网卡接口名称 |
| ONBOOT=yes | 系统启动时是否自动加载 |
| BOOTPROTO=static | 启用地址协议 --static：静态协议 --bootp协议 --dhcp协议 |
| IPADDR=192.168.1.11 | 网卡IP地址 |
| NETMASK=255.255.255.0 | 网卡网络地址 |
| GATEWAY=192.168.1.1 | 网卡网关地址 |
| HWADDR=00:0C:29:13:5D:74 | 网卡设备MAC地址 |
| BROADCST=192.168.1.255 | 网卡广播地址 |
| NM_CONTROLLED=yes | Network manager服务 |


<!-- 这是一张图片，ocr 内容为：DEUICE-eth8 BOOTPROTO-Ahcp HWADDR-80:0c29:64c9:ab NM_CONTROLLED-UES ONBOOT-YES TYPE-Ethernet wUID"pa454bBa-cBaa-4846a7b882q885da9d3" USERCTL-no PEERDNS-ES IPU6INIT-no INSERT -->
![](https://cdn.nlark.com/yuque/0/2021/png/738210/1634736286806-374c98cb-0bde-4178-ae0f-c708b3d2ece0.png)

### 网卡接口关闭与激活
```shell
ifdown eth0
ifup eth0
```

### 网络服务启动与关闭
```shell
service network restart
```

# Linux常用命令
## 常见目录
+ `/` 根目录
+ `/boot` 启动目录，启动相关文件
+ `/dev` 设备文件
+ `/etc` 配置文件
+ `/home` 普通用户的家目录，可以操作
+ `/lib` 系统库保存目录
+ `/mnt` 移动设备挂载目录
+ `/media` 光盘挂载目录
+ `/misc` 磁带机挂载目录
+ `/root` 超级用户的家目录，可以操作
+ `/tmp` 临时目录，可以操作
+ `/proc` 正在运行的内核信息映射，主要输出进程信息、内存资源信息和磁盘分区信息
+ `/sys` 硬件设备的驱动程序信息
+ `/var` 变量
+ `/bin` 普通的基本命令，如 `ls、chmod等`，一般的用户都可以使用
+ `/sbin` 基本的系统命令，如`shutdown、reboot等`，用于启动系统、修复系统，只有管理员才可以运行
+ `/usr/bin` 是你在后期安装的一些软件的运行脚本
+ `/usr/sbin` 一些用户安装的系统管理的必备程序

## 命令基本格式
### 命令提示符
```shell
[robin@gaowenbindeMacBook-Pro ~]#
```

+ `robin`当前登录用户
+ `gaowenbindeMacBook-Pro` 主机名
+ `~` 当前工作目录，默认是当前用户的家目录，root就是`/root`，普通用户就是`/home/用户名`
+ 提示符 超级用户是 `#` ，普通用户是 `$`

### 命令格式
+ 命令 [选项][参数]
+ 当有多个选项时，可以写在一起，`ls -ldhi Applications/`
+ 一般参数有简化和完整写法两种，如 `-a` 与  `--all` 等效

### ls
+ 查询目录中的内容
+ ls [选项][文件或者目录]
+ 选项
    - `-a` 显示所有文件，包括隐藏文件
    - `-l` 显示详细信息
    - `-d` 查看目录本身的属性而非子文件 `ls /etc`
    - `-h` 人性化的方式显示文件大小
    - `-i` 显示inode，也就是i节点，每个节点都有一个ID号
+ 默认当前目录下的文件列表

#### -l
+ 显示详细信息

```shell
total 9
drwxrwxr-x  38 root  admin  1216 Oct 18 13:38 Applications
drwxr-xr-x  67 root  wheel  2144 Oct 12 22:28 Library
drwxr-xr-x@  9 root  wheel   288 Jan  1  2020 System
drwxr-xr-x   5 root  admin   160 Jan  1  2020 Users
drwxr-xr-x   3 root  wheel    96 Oct 18 10:57 Volumes
drwxr-xr-x@ 38 root  wheel  1216 Jan  1  2020 bin
drwxr-xr-x   2 root  wheel    64 Jan  1  2020 cores
dr-xr-xr-x   3 root  wheel  4394 Oct 17 20:54 dev
lrwxr-xr-x@  1 root  wheel    11 Jan  1  2020 etc -> private/etc
lrwxr-xr-x   1 root  wheel    25 Oct 17 20:54 home -> /System/Volumes/Data/home
drwxr-xr-x   2 root  wheel    64 Jan  1  2020 opt
drwxr-xr-x   6 root  wheel   192 Jan  1  2020 private
drwxr-xr-x@ 65 root  wheel  2080 Jan  1  2020 sbin
lrwxr-xr-x@  1 root  wheel    11 Jan  1  2020 tmp -> private/tmp
drwxr-xr-x@ 11 root  wheel   352 Jan  1  2020 usr
lrwxr-xr-x@  1 root  wheel    11 Jan  1  2020 var -> private/var
```

| **字段** | **说明** |
| --- | --- |
| drwxrwxr-x | 文件类型和权限 |
| . | ACI权限 |
| 38 | 硬链接引用计数 |
| root | 所有者 |
| admin | 所属组 |
| 1216 | 文件大小 |
| Oct 18 13:38 | 最后修改时间 |
| Applications | 文件名 |


## 文件处理命令
### mkdir
+ 建立目录 `make directory`
+ `mkdir -p [目录名]`
    - `-p` 递归创建

### cd
+ 切换所在目录 `change directory`
+ `cd [目录]`
    - `~` 家目录
    - 家目录
    - `.` 当前目录
    - `..` 上级目录
+ 相对路径是参照当前所在的目录
+ 绝对路径是从根目录开始
+ 按TAB键可以补全命令和目录

### pwd
+ 显示当前目录

### rmdir
+ 删除目录 `remove empty directory`
+ `redir [目录名]`

### rm
+ 删除文件或目录 `remove`
+ `rm [文件或者目录]`
    - `-r` 删除目录
    - `-f` 强制删除
+ <font style="color:rgb(51, 51, 51);">rm -rf 文件或者目录] 递归强制删除所有目录</font>

### cp
+ `copy` 复制命令
+ `copy [源文件或者目录][目标文件]` 
    - `-r` 复制目录，默认是复制文件
    - `-p` 连带文件属性复制
    - `-d` 若源文件是链接文件，则复制链接属性
    - `-a` 相当于 `-rpd`

### mv
+ 移动文件或者更改名 `move`
+ `mv [源文件或者目录] [目标文件]`

### ln
+ 链接命令，生成链接文件,`link`

#### 硬链接特征
+ 拥有相同的i节点和存储block块，可以看作是同一文件
+ 可以通过i节点访问
+ 不能夸分区
+ 不能针对目录使用
+ 一般不使用

#### 软链接特征
+ `ln -s [源文件][目标文件]`
    - `-s` 创建软链接
+ 类似windows快捷方式
+ 软链接拥有自己的i节点和block块，但是数据块中只保存源文件的文件名和i节点号，并没有实际的文件数据
+ `lrwxrwxrwx | 软链接 软链接的文件权限都是777`
+ 修改任意一个文件，另一个都会改变
+ 删除源文件，软链接不能使用
+ 软链接源文件必须写绝对路径

## 文件搜索命令
### locate
+ 在后台数据库中按中文名搜索，速度比较快
+ 数据保存在 `/var/lib/mlocate` 后台数据库，每天更新一次
+ 可以 `updatedb` 命令立刻更新数据库
+ 只能搜索文件名
+ `/etc/updatedb.conf`建立索引的配置文件
    - `PRUNE_BIND_MOUNTS="yes"` 全部生效，开启搜索限制
    - `PRUNEFS` 不搜索的文件系统
    - `PRUNENAMES"` 忽略掉文件类型
    - `PRUNEPATHS` 忽略的路径 `/tmp`

### whereis
+ 搜索命令所在路径以及帮助文档所在位置
+ `whereis` 命令名 `whereis ls`
    - `-b` 只查找可执行文件
    - `-m` 只查找帮助文件

### which
+ 可以看到别名 `which ls`
+ 能看到的都是外部安装的命令
+ 无法查看shell自带的命令，如`which cd`

### 环境变量
+ `/usr/local/bin:/usr/bin:/usr/sbin:/sbin`
+ 定义的是系统搜索命令的路径
+ `echo $PATH`

### find
+ 文件搜索命令
+ `find [搜索范围][搜索条件]`

#### 按名称搜索
+ 避免大范围的搜索，会非常消耗系统资源

```shell
find / -name aaa.log
```

#### 通配符
+ find 是在系统当中搜索符合条件的文件名，如果需要匹配，使用通配符匹配，通配符是完全匹配
+ 通配符
    - `*` 匹配任意内容
    - `?` 匹配任意一个字符
    - `[]` 匹配任意一个中括号内的字符

```shell
find . -name "ab[cdef]"
```

+ `-i` 不区分大小写

```shell
find / -iname A.log
```

+ `-user` 按所有者进行搜索

```shell
find /root -user root
find /root -nouser
```

+ 按时间搜索

```shell
find /nginx/access.log -mtime +5
```

| **参数** | **含义** |
| --- | --- |
| atime | 文件访问时间 |
| ctime | 改变文件属性 |
| mtime | 修改文件内容 |


| **参数** | **含义** |
| --- | --- |
| -5 | 5天内修改的文件 |
| 5 | 5天当前修改的文件 |
| +5 | 5天前修改的文件 |


+ 按大小搜索
    - `k` 小写，`M` 大写

```shell
find . -size 100k
```

| **参数** | **含义** |
| --- | --- |
| -8k | 小于8k |
| 8k | 等于8k |
| +8k | 大于8k |
| +8M | 大于8M |


+ 按i节点搜索

```shell
find . -inum 123456
```

+ 综合应用

```shell
find /tmp -size +10k -a -size -20K
# 查找 /etc目录下，大于10KB并且小于20KB的文件
# -a and 逻辑与，两个条件都满足
# -o or 逻辑或，两个条件满足一个就可以
```

```shell
find /tmp -size +10k -a -size -20K -exec ls -lh {} \;
# exec 对上命令的结果进行操作
```

+ grep
+ 在文件中匹配符合条件的字符串
+ `grep "10" access.log` 
    - `-i` 忽略大小写
    - `-v` 排除指定字符串
+ find命令，在系统中搜索符合条件的文件名，如果需要匹配，使用通配符匹配，通配符是完全匹配
+ grep命令，在文件只能够搜索符合条件的字符串，如果需要匹配，使用正则表达式进行匹配，正则表达式是包含匹配

## 帮助命令
### 基本用法
+ man 命令获取指定命令的帮助
+ `man ls` 查看ls的帮助

### man的级别
+ `1` 查看命令帮助
+ `2` 查看可被内核调用的函数的帮助
+ `3` 查看函数和函数库的帮助
+ `4` 查看特殊文件的帮助
+ `5` 查看配置文件的帮助
+ `6` 查看游戏的帮助
+ `7` 查看其他的帮助
+ `8` 查看系统管理员可用命令的帮助
+ `9` 查看和内核相关文件的帮助

### 查看命令级别
+ 查看命令级别
+ `1p:POSIX utilities`
+ `POSIX` 表示可以移植操作系统接口(Portable Operating System Interface of UNIX，缩写POSIX)，POSIX标准定义了操作系统应该为应用程序提供的接口标准

```shell
man -f ls
whatis ls
man 1 ls
man 1p ls
```

### 关键字搜索
```shell
man -k passwd
```

### shell内部帮助
+ whereis找到就是外部，找不到就是内部

```shell
help cd
```

## 压缩与解压缩命令
+ `.zip` 、`.gz` 、`.bz2`、 `.tar.gz`、 `.tar.bz2`

### zip
+ 压缩文件或目录，是一种压缩格式
    - 压缩文件 `zip 压缩文件名.zip 源文件`
    - 压缩目录 `zip -r 压缩目录名.zip 原目录`
    - 解压 `unzip 压缩目录名.zip`

```shell
mkdir book
touch book/1.txt
touch book/2.txt
zip -r book.zip book
unzip book.zip
```

### gzip
+ gzip为高压，可以把文件压缩得更小
+ 压缩是压缩目录下的文件

| **命令** | **示例** | **含义** |
| --- | --- | --- |
| gzip 源文件 | gzip a.txt  | 压缩为.gz格式的压缩文件，源文件会消失 |
| gzip -c 源文件 > 压缩文件 | gzip -c yum.txt > yum.txt.gz | 压缩为.gz格式的压缩文件，源文件不会消失 |
| gzip -r 目录 | gzip -r zip | 把目录下每个字文件都变成压缩包，并删除源文件，当前目录无变化 |
| gzip -d 压缩文件名 | gzip -d yum.txt.gz | 解压缩文件，不保留压缩包 |
| gunzip 压缩文件名 | gunzip yum.txt.gz | 解压缩文件，不保留压缩包 |


### bz2
+ bzip2是一个压缩能力更强的压缩程序
+ bzip2不能压缩目录

| **命令** | **示例** | **含义** |
| --- | --- | --- |
| bzip2 源文件 | bzip2 a.txt  | 压缩为.bz2格式的压缩文件，源文件会消失 |
| bzip2 -k 源文件 | gzip -k a.txt | 压缩为.bz2格式的压缩文件，源文件不会消失 |
| bzip2 -d 压缩文件名 | bzip2 -d a.txt.bz2 | 解压缩文件，不保留压缩包 |
| bunzip2 压缩文件名 | bunzip2  a.txt.bz2 | 解压缩文件，不保留压缩包 |


### tar
+ 打包命令，只打包并不压缩
+ `tar -cvf 打包文件名 源文件`
    - `-c` 打包
    - `-v` 显示过程
    - `-f` 指定打包后的文件名

```shell
tar -cvf zip.tar zip
```

+ 解压缩包

```shell
tar -xvf zip.tar
```

### tar.gz
+ zip可以压缩目录但压缩效率不高，gzip和bzip2压缩效率高但是不支持目录
+ 可以先打包为 `.tar` 格式，再压缩为 `.gz` 格式 -z 压缩为 `.tar.gz` 格式，-x 解压缩`.tar.gz` 格式

| **命令** | **示例** | **含义** |
| --- | --- | --- |
| tar -zcvf 压缩包名.tar.gz 源文件  | tar -zcvf zip.tar.gz zip  | 先打包为.tar格式，再压缩为.gz格式 |
| tar -zxvf 压缩包名.tar.gz | tar -zxvf zip.tar.gz | 解压.tar.gz压缩包 |
| tar -jcvf 压缩包名.tar.bz2 源文件 | tar -jcvf zip.tar.bz2 zip | 先打包为.tar格式，再压缩为.bz2格式 |
| tar -jxvf 压缩包名.tar.bz2 | tar -jxvf zip.tar.bz2 | 解压.tar.bz2压缩包 |


## 关机和重启命令
### shutdown
+ shutdown
    - `-c` 取消一个关机命令
    - `-h` 关机
    - `-r` 重启

```shell
shutdown -r 06:00
shotdown -c
```

### init
+ 关机

```shell
init 0
```

+ 重启

```shell
init 6
```

### logout
+ 退出登录

```shell
logout
```

## 查看登录用户信息
### w
+ 查看登录用户信息
    - `USER` 登录的用户名
    - `TTY` 登录的终端 tty1 本地终端 pts/0 远程终端
    - `FROM` 登录的IP
    - `LOGIN` 登录时间
    - `IDLE` 用户闲置时间
    - `JCPU` 该终端所有进程占用的时间
    - `PCPU` 当前进程占用的时间
    - `WHAT` 正在执行的命令

### who
+ 查看登录用户信息
    - `USER` 登录的用户名
    - `TTY` 登录终端 tty1 本地终端
    - `LOGIN`登录时间

### last
+ 查看当前登录和过去登录的用户信息
    - 用户名
    - 登录终端
    - 登录IP
    - 登录时间
    - 退出时间(在线时间)

### lastlog
+ 查看所用用户的最后一次登录信息
    - 用户名
    - 登录终端
    - 登录IP
    - 最后一次登录时间

## 磁盘管理
### df
+ 查看磁盘分区使用状况

| **参数** | **描述** |
| --- | --- |
| -l | 仅显示本地磁盘(默认) |
| -a | 显示所有文件系统的使用情况 |
| -h | 以1024进制计算最合适的单位显示磁盘容量 |
| -H | 以1000进制计算最合适的单位显示磁盘容量 |
| -T | 显示磁盘分区类型 |
| -t | 显示指定类型文件系统的磁盘分区 |
| -x | 不显示指定类型文件系统的磁盘分区 |


### du
+ 统计磁盘上文件大小

| **参数** | **描述** |
| --- | --- |
| -b | 以byte为单位统计文件 |
| -k | 以KB为单位统计文件 |
| -m | 以MB为单位统计文件 |
| -h | 以1024为单位统计文件 |
| -H | 以1000为单位统计文件 |
| -s | 指定统计目标 |


```shell
du -s /etc
du -sH /etc
```

### 添加新硬盘后的分区和格式化
+ 硬件设备是由Linux系统自动识别并以文件的形式存在于根目录下的 dev 目录下
+ 1-4 分区编号是留给主分区和扩展分区的，逻辑分区只能从5开始

| **命令** | **含义** | **中文** |
| --- | --- | --- |
| m | print this menu | 打印菜单 |
| n | add a new partition | 添加一个分区 |
| d | delete a partition | 删除一个分区 |
| p | print the partition table | 打印分区表 |
| q | quit without saving changes | 退出不保存 |
| w | write table to disk and exit | 写入分区并保存 |


```shell
fdisk -l
Disk /dev/sda: 21.5 GB, 21474836480 bytes
Device      Boot      Start         End      Blocks   Id  System
/dev/sda1   *           1            26      204800   83  Linux

Disk /dev/sdb: 8589 MB, 8589934592 bytes
fdisk /dev/sdb 开始对这块硬盘进行分区
m 打印命令
n 创建一个分区
Partition number (1-4): 1 选择分区编号
First cylinder (1-1044, default 1): 1 输入开始扇区
Last cylinder, +cylinders or +size{K,M,G} (1-1044, default 1044): +3000M 输入结束扇区
p 查看当前分区
n 创建分区
e 扩展分区
l 创建逻辑分区 
d 删除分区
w 分区表写入磁盘
```

### GPT
+ MBR 下主分区最多四个，GPT 可达128个
+ MBR 下主分区容量最大2TB，GPT 模式下容量可达18EB(1EB=1024PB，1PB=1024TB，1TB=1024GB)

```shell
parted 开始分区，默认是第一块硬盘分区
mklabel gpt 指定分区表的类型为gpt
print 查看分区表的类型
mkpart 开始分区
分区名称？[]?system
文件系统类型？[ext2]?
起始点？0
结束点？2000
警告：The resulting partition is not properly aligned for best performance
忽略 /Ignore/放弃/Cancel？c
(parted)1
结束点？2000
mkpart 2th 2000 3000
quit 退出编辑
```

### 格式化
+ 格式化

```shell
ls -l /dev/sdb*
mkfs.ext3 /dev/sdb1
mkfs -t ext4 /dev/sdb2
```

+ 挂载

```shell
mkdir /mnt/test
mount /dev/sdb1 /mnt/test
umount /mnt/test
vim + /etc/fstab

/dev/sdb1 /mnt/test ext3 defaults 0 0
分区名称 挂载点 文件系统类型
```

### 添加SWAP交互分区
+ 建立普通的Linux分区
+ 修改分区类型的16进制编码
+ 格式化成交换分类
+ 启动交换分区

```shell
fdisk /dev/sdb
p #查看当前的分区
Command (m for help):t 修改分区的系统ID
Partition number (1-4):3 修改分区编号为3的分区
Hex code (type L to list codes): L 列出所有编号
Hex code (type L to list codes): 82 把编号修改为16进制的82
Changed system type of partition 3 to 82 (Linux swap / Solaris) p
/dev/sdb3 767 1044 2233035 82 Linux swap / Solaris

free 查看剩余内存
mkswap /dev/sdb3 把sdb3设置为交换分区
swapon /dev/sdb3 挂载sdb3成交换区
free
swapoff /dev/sdb3
```

### 挂载
+ Linux默认不支持NTFS格式

#### 挂载命令格式
+ `mount [-t 文件系统] [-o 特殊选项] 设备文件名 挂载点`
+ 选项
    - -t 文件系统 ext4 iso9660
    - -o 特殊选项

#### 挂载光驱
```shell
mkdir /mnt/cd
mount -t iso9660 /dev/sr0 /mnt/cdrom
```

#### 卸载光驱
```shell
umount /mnt/cdrom 
```

#### 挂载U盘
```shell
fdisk -l 查看硬盘及分区信息
mount -t vfat /dev/sdb1 /mnt/usb
```

## 文件查看命令
### cat
+ cat 命令用于连接文件并打印到标准输出设备上
+ `cat [-AbeEnstTuv] [--help] [--version] fileName`
+ 参数
    - -n 或 --number：由1开始对所有输出的行数编号

```shell
cat -n textfile1
```

### more
+ Linux more 命令类似cat，不过会以一页一页的形式显示，更方便使用者阅读，而基本的指令就是按空白键(scape)就往下一页显示，按b键就往回(back)一页显示，而且还有搜寻字符串的功能(与 vi 相似)，使用中的说明文件，轻按h
+ more fileName

```shell
more textfile1
```

### head
+ 用来显示开头某个数量的文字区块

```shell
head -5 readme.txt
```

### tail
+ tail 命令可用于查看文件的内容
+ 有一个常用的参数-f，常用于查阅正在改变是的日志文件
+ tail [参数] [文件]
+ 参数
    - -f 循环读取
    - -n<行数> 显示文件的尾部 n 行内容

```shell
tail -5 readme.txt
tail -f access.log
```

### 第二页
```shell
head -10 fiel | tail -5
```

# 参考
[Linux 教程 | 菜鸟教程](https://www.runoob.com/linux/linux-tutorial.html)



[Linux 常用命令集合 | 菜鸟教程](https://www.runoob.com/w3cnote/linux-common-command.html)



[Linux 命令大全 | 菜鸟教程](https://www.runoob.com/linux/linux-command-manual.html)



[Linux 常用命令全拼 | 菜鸟教程](https://www.runoob.com/w3cnote/linux-command-full-fight.html)





































