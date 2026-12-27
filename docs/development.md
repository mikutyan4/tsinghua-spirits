# 开发指南

[回到项目首页](../README.md) · [运行与构建](../README.md#快速开始) · [数值与测试](rules.md#怎样验证)

## 从一次改动开始

在项目根目录启动静态服务，修改源码后刷新页面。举例来说，想调整一处校园秘遇，可以先在 [任务数据](../src/secretSites.js) 里定位目标，再对照 [触发条件](../src/expeditions.js) 和 [可达性测试](../tests/secretSites.cjs)。运行 `node tests/secretSites.cjs` 检查路线，最后用浏览器走一遍。

- [index.html](../index.html) 按顺序加载本地脚本。增加脚本时，将它放在使用它的脚本之前，并检查离线版能否加载。
- [campus/walk.js](../campus/walk.js) 负责加载校园数据和启动场景。[高画质层](../campus/studio.js) 会额外加载地标和材质。调试高画质资源时要去掉网址里的 `?low`。
- [build.py](../build.py) 将脚本、样式、图片和二进制数据内嵌到一个 HTML 文件。修改资源时请同时验证静态入口和离线文件。请勿将个人照片或未获授权的素材放进资源目录。
- [src/game.js](../src/game.js) 管理界面和存档读写，[src/league.js](../src/league.js) 负责规则和存档升级。变化涉及已有进度时，请用测试数据验证迁移。

## 角色编号与存档

前 21 种同窗的原画和最终形态名来自[第一辑总览](../art/atlas.png)。立体模型、前两阶、招式、数值和另外六组物种是本游戏的扩展。角色编号从 0 开始，等于生态群序号乘 21 加院系序号。院系按原图从左到右、从上到下排列。保留现有编号能够兼容既有存档。

| 文件 | 用途 |
| --- | --- |
| `src/expeditions.js`、`src/secretSites.js` | 23 条任务判定、地点、屋面高度与奖励 |
| `src/secretHunt.js`、`src/secretBeacon.js` | 探索手记、追踪、场景标记和专属遭遇 |
| `src/fieldSkills.js`、`src/fieldRoute.js` | 院系能力、引路、寻踪与疗愈 |
| `src/campusSwim.js`、`src/fieldWorks.js` | 水面和净空检测、游泳、临时栈桥 |
| `src/fieldEffects.js`、`src/campusPress.js` | 校园特效与校园报导出 |
| `src/campusFlight.js` | 航院飞行资格、屋顶净空和降落点搜索 |
| `src/avatarCamera.js`、`src/avatarMotion.js`、`src/avatarBike.js` | 镜头避障、精灵跑跳和骑行 |
| `src/doors.js`、`src/namedBuildings.js`、`src/campusGuide.js` | 地图轮廓、楼名、入口与足迹 |
| `src/*Room*.js`、`src/sportsTrails.js`、`src/dormTrails.js` | 室内活动、操场与宿舍区玩法 |
| `campus/publicArt.js`、`campus/wenting.js`、`campus/sundial.js` | 校园雕塑、标语、闻亭、日晷与取景位置 |
| `src/scenicViews.js`、`campus/grounds.js` | 地标取景、运动场看台和标牌 |
| `src/wildPlaces.js` | 按存档与课次选址，检查落脚点 |
| `src/labA.js`、`src/labB.js`、`src/labC.js` | 三组共 21 款桌面小游戏 |
| `src/studioRoom.js`、`src/studioKit.js` | 系馆室内、材质、步行与器材点击判定 |
| `src/studioEvents.js`、`src/opticsLab.js`、`src/formGames.js` | 新增活动注册、光线反射与光靶、双面投影与吊装 |
| `src/engineeringGames.js`、`src/logicGames.js`、`src/artsGames.js` | 工程、推演、人文艺术等 15 个实景活动 |
| `src/tactics.js`、`src/honors.js` | 系主任战术、反制与加试目标 |
| `src/outing.js`、`campus/walk.js` | 校园相机、实景操控、暂停和返回漫游 |
| `src/rover.js`、`src/speedway.js` | 东操练车、无人车模型、近地与俯视竞速 |
| `src/flight.js`、`src/birding.js` | 穿环航线与风场、荷塘鸟群和取景判定 |
| `src/season.js`、`src/relay.js`、`src/moonpond.js` | 社团应援、校园彩蛋、3D 接力与荷塘委托 |
| `src/yearWheel.js`、`src/almanac.js`、`src/weatherFX.js` | 四季历、天气光影、来客、信物和校园引导 |
| `src/guardians.js`、`src/vault.js` | 五只守护兽的三阶模型与动画、地宫解谜 |
| `src/pact.js`、`src/cast7.js` | 结契落印、入队与五套专属技特效 |
| `src/individuals.js`、`src/collection.js` | 个体生成、异色判定、名册和切换 |
| `src/doubles.js`、`src/doublesUI.js` | 双打规则、决策和四人赛场 |
| `src/league.js` | 图鉴、克制、成长、战斗、联赛和存档规则 |
| `src/canteen.js`、`src/cycling.js`、`src/handlebars.js` | 餐食与体力、校园卡、共享单车与送信奖励 |
| `src/spectacle.js`、`src/cast0.js` 至 `src/cast6.js` | 专属技演练与战斗动作、特效 |
| `src/models.js`、`src/fauna1.js` 至 `src/fauna6.js` | 原图组与六个扩展组的分关节三维模型 |
| `src/ecology.js`、`src/spots.js`、`src/field.js` | 时段和出没规律、传送落脚点、招募点、书签与雷达 |
| `src/arena.js`、`src/halls.js` | 回合动画、招式粒子、系馆与工字厅赛场 |
| `src/viewer.js`、`src/game.js`、`src/style.css` | 可旋转图鉴、浏览器界面、战斗交互、音效和存档 |
| `campus/` | 自带的校园资源与游戏控制器 |
| `tools/portraits.html` | 打开后可重新渲染头像并下载两张图鉴。将头像表存入 `art/models.png` 后重新打包 |
| `build.py` | 构建单文件离线版，产物不纳入版本管理 |

## 提交改动

在项目根目录用 Node.js 22 运行全部测试，再用 Python 3 构建离线版。

```sh
for f in tests/*.cjs; do
  node "$f" || exit 1
done
python3 build.py
```

提交时请说明改动前后的行为和复现步骤。画面问题请附浏览器版本、画质和游戏里的地点。请检查截图中的个人信息，保留素材署名，将存档、构建产物和本地配置留在本机。涉及新素材时请在[素材说明](../THIRD_PARTY.md)记录来源和许可范围。
