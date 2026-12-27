# 清华园精灵联赛

<p align="center">
  <a href="https://github.com/mikutyan4/tsinghua-spirits/releases/download/v9/tsinghua-spirits-v9.html"><img src="docs/download.svg" width="580" alt="下载 HTML，双击开玩 · V9 神兽之契 · 约 45 MB"></a>
</p>

<p align="center">
  <strong><a href="https://github.com/mikutyan4/tsinghua-spirits/releases/download/v9/tsinghua-spirits-v9.html">直接下载 tsinghua-spirits-v9.html</a></strong><br>
  电脑上下载这一个文件，双击即可离线游玩。无需安装、解压或启动服务器。
</p>

在二校门选一位入学搭档，骑车去万泉河边找同窗，带着三人队挑战 21 位系主任。集齐院徽后，到工字厅参加最后一场「答辩」。

这是一个用 Three.js 制作的 **3D 单人浏览器游戏**。普通同窗从本科读到博士，每次升学都会改变形态。加上四季神兽，V9「神兽之契」共有 **152 种伙伴、456 个三维形态**。

[快速开始](#快速开始) · [图文导览与操作表](docs/tour.md) · [从入学到夺冠](docs/play.md) · [普通同窗图鉴](docs/roster.jpg) · [开发指南](docs/development.md)

![茶芽熊站在二校门前](docs/gate-v7.jpg)

## 快速开始

1. [下载离线游戏 HTML](https://github.com/mikutyan4/tsinghua-spirits/releases/download/v9/tsinghua-spirits-v9.html)（约 45 MB）。也可以在 [Releases](https://github.com/mikutyan4/tsinghua-spirits/releases/tag/v9) 的 **Assets** 里选择 `.html` 文件。
2. 在下载目录双击 `tsinghua-spirits-v9.html`。若系统打开了文本编辑器，右键选择「打开方式」，选 Chrome 或 Edge 等支持 WebGL 2 和 `DecompressionStream` 的现代浏览器。
3. 在二校门选一位搭档，点击「一起入学」。画面卡顿时可按 **H** 切换到流畅画质。

<details>
<summary>开发者选项 · 从源码构建或运行本地服务</summary>

[下载源码 ZIP](https://github.com/mikutyan4/tsinghua-spirits/archive/refs/heads/main.zip) 并解压，或用 Git 获取源码。

```sh
git clone https://github.com/mikutyan4/tsinghua-spirits.git
cd tsinghua-spirits
```

### 构建单文件 HTML

在项目根目录使用 Python 3 打包，只需标准库。

```sh
python3 build.py
```

双击生成的 `build/tsinghua-spirits-v9.html` 即可游玩。这个文件内含游戏资源，复制到其他电脑时可以单独携带。

### 边改边玩

在项目根目录运行以下命令，打开 [本机游戏入口](http://127.0.0.1:8000/)。按 Ctrl+C 关闭服务。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

分文件入口 `index.html` 需要通过 HTTP 加载校园数据。若画面卡顿，可从[流畅模式](http://127.0.0.1:8000/?low)进入，或在游戏手册里切换画质。静态托管时，请保持 `index.html`、`src/`、`campus/`、`art/` 的相对路径，并保留许可与署名。

</details>

## 第一天怎么玩

1. **选搭档**　雷芽羊擅长抢攻，茶芽熊能更快积攒灵感，问号貂适合稳扎稳打。选中后点「演练」可以先看专属技。
2. **组一支队**　按 **H** 选「从入学到夺冠」，跟着指引找到第一位同窗。按 **E** 互动，野外切磋时用「留手」压低对方体力，再递出邀请函。
3. **试试飞行**　招募一位航院同窗后，在校园按 **T** 起飞。也可以直接在二校门按 **Y**，参加纸翼穿环挑战。
4. **挑战系主任**　按 **M** 查看系馆，按 **B** 调整出战队伍。战后体力会保留，按 **F** 去食堂恢复。

| 在校园里 | 在赛场上 |
| --- | --- |
| ![在紫荆木拱桥前游泳](docs/swim-v7.jpg) | ![雨天的双打对战](docs/doubles-v8.jpg) |
| [飞行与游泳](docs/skills.md) · [探索手记](docs/secrets.md) · [21 馆实景活动](docs/workshops.md) | [院系克制图](art/cycles.png) · [双打战术](docs/doubles.md) · [神兽契约](docs/guardians.md) |

**存档在当前浏览器里。** 换设备、切换网址或移动离线文件前，先按 **H** 导出 JSON 存档，再从新生报到页导入。清除浏览器数据可能丢失本机进度。

## 开发与测试

游戏规则从 [src/league.js](src/league.js) 读起，界面和输入处理在 [src/game.js](src/game.js)，校园加载入口在 [campus/walk.js](campus/walk.js)。[开发指南](docs/development.md) 列出了角色编号、存档兼容和各模块的对应关系。

在项目根目录用 Node.js 22 和 Bash 运行全部测试。测试使用仓库内的资源和 Node.js 内置模块。

```sh
for f in tests/*.cjs; do
  node "$f" || exit 1
done
```

[测试项目与平衡说明](docs/rules.md#怎样验证) · [提交改动](docs/development.md#提交改动)

## 许可与署名

维护者有权许可的原创代码采用 [MIT 许可](LICENSE)。游戏使用《漫步清华园》的运行资源，校园底图与地理数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。原画、角色设定、第三方素材和标识各有权利归属，复用前请查看[素材与署名说明](THIRD_PARTY.md)。

本项目为非官方创作。游戏中的人物、院系驻地、室内布景和赛事均为虚构，校园场景仅供游戏探索。
