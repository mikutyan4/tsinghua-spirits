'use strict';
// Positions in metres in the shipped campus model (+x east, +z south).
// Sources describe the subject and surroundings, not measured camera coordinates.
// Keep this order stable: photographs are saved by index.
const ScenicViews=[
 // https://xsg.tsinghua.edu.cn/info/1003/3818.htm
 {name:'西校门 · 清华路西端',x:-933,z:598.4,tx:-914,tz:597.4,elevation:4.9,half:12,vfov:53,detail:'从园外向东望，门内就是清华路西端。'},
 // https://www.tsinghua.edu.cn/info/1360/1397.htm
 {name:'二校门 · 清华园',x:-148.04,z:493,tx:-148,tz:476,elevation:3.9,half:9,vfov:41,detail:'在清华路上向北看白色三拱门。'},
 // https://dag.tsinghua.edu.cn/info/1062/2582.htm
 {name:'清华学堂 · 青砖红瓦',x:-107,z:355,tx:-93.24,tz:335.44,elevation:6.8,half:18,vfov:52,detail:'二校门内，大礼堂前草坪的东南侧。'},
 // https://xsg.tsinghua.edu.cn/info/1003/1274.htm
 {name:'大礼堂 · 草坪北端',x:-144.2,z:241,tx:-148,tz:173,elevation:13.6,half:26,vfov:42,detail:'从大草坪朝北望，穹顶就在草坪尽头。'},
 // https://www.zlc.tsinghua.edu.cn/__local/A/73/B3/F9B581686E8C25718ACBB5E35FC_B356B109_2E450E.pdf#page=87
 {name:'图书馆老馆 · 红砖拱窗',x:-105.54,z:77.72,tx:-86.01,tz:56.885,elevation:8.6,half:17,vfov:48,detail:'大礼堂以北，从老馆入口的石阶下仰望。'},
 // https://zijingcollege.tsinghua.edu.cn/images/Student_Handbook.pdf#page=26
 {name:'西体育馆 · 田径场畔',x:-352.8,z:55.14,tx:-381.61,tz:27.13,elevation:7.9,half:29,vfov:48,detail:'在西大操场上向西北看老体育馆。'},
 // https://www.tsinghua.edu.cn/info/1360/1396.htm
 {name:'水木清华 · 荷花池',x:-334,z:229.3,tx:-292,tz:208,elevation:2.95,half:17,vfov:39,detail:'工字厅北侧，沿着荷花池岸边望向水面。'},
 // https://www.tsinghua.edu.cn/info/1360/1403.htm
 {name:'近春园 · 荷塘拱桥',x:-604.2,z:307.9,tx:-577.92,tz:308.05,elevation:1.62,half:13.6,vfov:39,detail:'工字厅以西，隔着荷塘看通往荒岛的拱桥。'},
 // https://student.tsinghua.edu.cn/post/sites-resources
 {name:'学堂路 · 树下展板',x:130.35,z:51,tx:135.65,tz:40,elevation:1.65,half:6.6,vfov:48,detail:'听涛园路口到人文社科图书馆路口之间。'},
 // https://www.tuef.tsinghua.edu.cn/info/1043/2380.htm
 {name:'新清华学堂 · 艺术中心',x:209,z:411,tx:247.1,tz:407.9,elevation:12.3,half:28,vfov:54,detail:'清华路与学堂路交叉口的东北角。'},
 // https://www.tsinghua.edu.cn/info/1360/1400.htm
 {name:'蒙民伟音乐厅 · 学堂路东',x:161,z:379.9,tx:182.75,tz:378.53,elevation:8.1,half:14,vfov:55,detail:'沿学堂路往北，向东望音乐厅。'},
 // https://www.tsinghua.edu.cn/info/1181/34045.htm
 // Aim through the pool towards the central portico so its map pin stays on the water.
 {name:'主楼广场 · 镜面水池',x:549.28,z:588.9,tx:548.63,tz:564.35,elevation:2.56,half:9.75,vfov:36,detail:'在主楼南面，从水池南端向北看主楼。'},
 // https://xsg.tsinghua.edu.cn/info/1003/3818.htm
 {name:'东南门 · 清华大学',x:565.31,z:1000.9,tx:564.56,tz:984.99,elevation:2.65,half:11,vfov:45,detail:'主楼南面，在校门外回望校园。'},
 {name:'工字厅 · 清华园门额',x:-261.08,z:340.5,tx:-261.94,tz:328.4,elevation:3.35,half:7.5,vfov:48,detail:'从小石桥向北，正门在校训石西北侧。'},
 {name:'工字厅 · 水木清华',x:-274.6,z:231.7,tx:-269.25,tz:236.1,elevation:2.9,half:5.4,vfov:54,detail:'在荷花池南岸，向南回望北廊。'},
 {name:'李兆基科技大楼 · 学堂路',x:223.8,z:933.1,tx:252.44,tz:933.38,elevation:10.8,half:21,vfov:62,detail:'学堂路南段，从西侧正门看向内院。'},
 {name:'FIT 楼 · 玻璃门厅',x:390.6,z:929.7,tx:410.9,tz:931.6,elevation:9,half:16,vfov:64,detail:'信息科学技术楼西侧，隔街与李兆基科技大楼相望。'},
 {name:'紫荆公寓 · 木拱桥',x:15.8,z:-769.7,tx:3.2,tz:-778.4,elevation:1.5,half:4.7,vfov:46,detail:'紫荆七号楼西北方，木桥横跨校河支流。'},
 {name:'紫荆操场 · 北弯道',x:291,z:-585,tx:291,tz:-637,elevation:10.5,half:38,vfov:44,detail:'从紫操向北望，紫荆 8 号楼在跑道对面。'},
 {name:'三教 · 施滉纪念壁碑',x:159.9,z:241.4,tx:165.22,tz:241.6,elevation:2.13,half:1.67,vfov:42,detail:'从学堂路走到三教西侧，细看壁碑上的题字。'},
 {name:'三教 · 八字学风',x:154.6,z:248,tx:165.4,tz:248.35,elevation:3.16,half:5.85,vfov:52,detail:'面向第三教学楼的西墙，抬头看八字学风。'},
 {name:'校河 · 两岸',x:-189.65,z:138.45,tx:-151,tz:135.4,elevation:0.48,half:12,vfov:49,detail:'在桥上向东看，垂枝从石岸垂向水面。'},
 {name:'地质之角 · 一亭',x:69.45,z:257.8,tx:69.8,tz:248.7,elevation:2.1,half:4.98,vfov:46,detail:'四教北侧，校河水电站以南，六角木亭两边是岩石标本。'},
 {name:'紫荆雕塑苑 · 旅程',x:585.8,z:-476.6,tx:582.5,tz:-483.9,elevation:1.35,half:3.5,vfov:40,detail:'芝兰园西南，看看钢板弯成的船身如何嵌在石座上。'},
 {name:'紫荆雕塑苑 · 三轮车',x:443.4,z:-436.7,tx:445.5,tz:-442.9,elevation:1.05,half:2.4,vfov:40,detail:'紫操东侧，沿雕塑苑的小路寻找一辆石制三轮车。'},
 {name:'新水利馆 · 智者乐水',x:-73.8,z:242,tx:-72.4,tz:234,elevation:1.8,half:3.5,vfov:43,detail:'新水利馆前，折叠的山石与弧形水流彼此相依。'},
 {name:'孺子牛',x:519,z:710.7,tx:517.1,tz:704.6,elevation:1.02,half:2.15,vfov:38,detail:'伟伦楼南侧草坪上，石牛侧面刻着「孺子牛」。'},
 {name:'灵璧石 · 擎天柱',x:540.2,z:215,tx:538.8,tz:203.7,elevation:3.2,half:4.5,vfov:47,detail:'主楼北面，留意两柱之间的层层石纹。'},
 {name:'紫荆公寓 · 导向柱',x:214.8,z:-599.5,tx:213.1,tz:-603.5,elevation:1.25,half:1.58,vfov:43,detail:'沿紫操北侧的道路向西，在公寓岔路口找紫色导向柱。'},
 {name:'紫荆公寓 · 静音区',x:265.5,z:-624.3,tx:265.2,tz:-628.51,elevation:1.59,half:1.9,vfov:44,detail:'紫荆八号楼前，车棚之间的蓝色静音提示牌。'},
 {name:'玉树园',x:521.82,z:-698.25,tx:521.57,tz:-706.1,elevation:3.74,half:6.4,vfov:69,detail:'在紫荆十八、十九号楼之间，找玉树园门口的题字。'},
 {name:'芝兰园',x:671.3,z:-540.6,tx:670.99,tz:-549.27,elevation:3.32,half:6.4,vfov:60,detail:'紫荆二十一、二十二号楼之间，留意芝兰园入口。'},
 {name:'丁香园',x:45.4,z:-298.3,tx:44.88,tz:-308.8,elevation:3.1,half:6.4,vfov:53,detail:'从南侧向北看，丁香园就在学生公寓中间。'},
 {name:'听涛园',x:63.5,z:-182.4,tx:64.34,tz:-171.63,elevation:3.64,half:6.4,vfov:57,detail:'站在听涛园北侧的路上，朝南看入口。'},
 {name:'北体 · 轮滑球场',x:643,z:-175,tx:598,tz:-227,elevation:6,half:38,vfov:60,detail:'从北体东南向西北看，轮滑球场就在馆外。'},
 {name:'陈明游泳馆',x:441,z:-183,tx:419,tz:-226,elevation:9,half:32,vfov:53,detail:'北体西侧，面向游泳馆的南立面。'}
];
if(typeof module!=='undefined'&&module.exports)module.exports=ScenicViews;
