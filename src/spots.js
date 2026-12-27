'use strict';
// Metres in the campus scene, +X east, +Z south. The player arrives 5.5 m
// behind (x,z), facing the facade at (tx,tz). The IDs follow League.book.
// The last two locations are the final challenge and the second gate.
// Challenge sites are fictional, not current office addresses. Locations
// were matched to the model with the help of the university's campus map
// https://www.tsinghua.edu.cn/zjqh/xyfg/xydt.htm
// Qiuzhen uses the site of its Pi Day challenge in Jinchun Garden
// https://qzc.tsinghua.edu.cn/info/1017/1721.htm
const SPOTS = [
 {label:'中央主楼', x:545.7, z:443, tx:544.45, tz:407.23}, // 自动化
 {label:'蒙民伟科技大楼', x:814.5, z:-64.5, tx:814.4, tz:-70.2}, // 航院
 {label:'近春园西楼', x:-809, z:384, tx:-803, tz:383.6}, // 求真
 {label:'自强科技楼', x:750.4, z:113.68, tx:760, tz:113.35}, // 计算机
 {label:'建华楼', x:241, z:562, tx:241.74, tz:575.57}, // 经管
 {label:'美术学院', x:696, z:620.28, tx:707.51, tz:619.84}, // 美院
 {label:'罗姆电子工程馆', x:834, z:-27, tx:858.1, tz:-5.45}, // 电子
 {label:'信息科学技术楼', x:471, z:865, tx:472, tz:888}, // 叉院
 {label:'机械工程馆', x:-66.1, z:481, tx:-66.91, tz:467.63}, // 机械
 {label:'新土木馆', x:263, z:146, tx:273.7, tz:145.6}, // 土木
 {label:'新水利馆', x:-52, z:203, tx:-53, tz:187.7}, // 水利
 {label:'建筑馆', x:570, z:643, tx:581.7, tz:642.6}, // 建筑
 {label:'中意环境节能楼', x:742, z:832, tx:741, tz:785}, // 环境
 {label:'化学馆', x:-565, z:-53, tx:-566, tz:-65}, // 化学
 {label:'生命科学馆', x:-533.5, z:111, tx:-519, tz:110}, // 生命
 {label:'理科楼', x:-561, z:52, tx:-561.87, tz:30.45}, // 数学
 {label:'物理楼', x:-394, z:-263, tx:-395.19, tz:-280.99}, // 物理
 {label:'西主楼', x:459.5, z:466, tx:458.84, tz:451.38}, // 电机
 {label:'明理楼', x:485, z:790, tx:491, tz:789.8}, // 法学
 {label:'宏盟楼', x:-33, z:256, tx:-16, tz:255}, // 新闻
 {label:'蒙民伟人文楼', x:201, z:214.5, tx:200.5, tz:204.6}, // 人文
 {label:'工字厅', x:-261.08, z:340.5, tx:-261.94, tz:328.4}, // 校长
 {label:'二校门', x:-148.02, z:482.2, tx:-148, tz:476}, // 初始同伴
];

// Wild habitats indexed by Ecology.routes. The numeric IDs identify sites.
// These can be moved independently of the challenge sites and bookmarks.
const MEETS = [
 {id:0, x:149, z:342}, // 学堂路口
 {id:1, x:-126, z:485}, // 二校门东，清华路银杏
 {id:2, x:-104, z:77}, // 图书馆老馆
 {id:3, x:243, z:-512}, // 紫荆 C 楼
 {id:4, x:208, z:410}, // 新清华学堂
 {id:5, x:167, z:379.7}, // 蒙民伟音乐厅
 {id:6, x:132, z:180}, // 学堂路白杨林
 {id:7, x:155, z:-115.8}, // 清芬园
 {id:8, x:261.5, z:335.2}, // 第六教学楼
 {id:9, x:428, z:-79}, // 篮球场
 {id:10, x:-189.6, z:138.56}, // 万泉河西桥
 {id:11, x:-150.45, z:452}, // 二校门内
 {id:12, x:-334, z:229.3}, // 水木清华南岸
 {id:13, x:520, z:49}, // 东大操场
 {id:14, x:-169, z:288}, // 大草坪西侧
 {id:15, x:-146.3, z:204}, // 大礼堂台阶前
 {id:16, x:-165.2, z:323}, // 林荫道北段
 {id:17, x:562.7, z:443}, // 主楼广场东侧
 {id:18, x:-175, z:492}, // 清华路河湾
 {id:19, x:128.25, z:23}, // 学堂路展板
 {id:20, x:-574.6, z:322.4}, // 近春园荷塘
];
if(typeof module!=='undefined'&&module.exports)module.exports={SPOTS,MEETS};
