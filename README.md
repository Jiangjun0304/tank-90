# 90 坦克大战

红白机《90 坦克大战》（Battle City）风格的 2D 俯视坦克游戏，纯前端实现。

## 技术栈

- **构建**：Vite 5
- **语言**：TypeScript 5（strict 模式）
- **渲染**：Canvas 2D，像素风格，无游戏引擎依赖
- **版本控制**：Git

## 快速开始

```bash
npm install      # 安装依赖
npm run dev      # 启动开发服务器，默认 http://localhost:5173
npm run build    # 类型检查 + 生产构建，输出到 dist/
npm run preview  # 本地预览构建产物
npm run typecheck # 只做类型检查
```

### Windows 桌面版

```bash
npm run desktop      # 构建并启动 Electron 桌面版
npm run dist:win     # 构建 Windows x64 NSIS 安装包，输出到 release/
```

安装包默认文件名为 `Tank-90-Setup-0.1.0.exe`。

## 操作

| 按键 | 功能 |
| --- | --- |
| ↑ ↓ ← → / W A S D | 移动 |
| 空格 / J | 开火 |
| R | 重新开始 |

## 目录结构

```
.
├── index.html            # 入口页面
├── src/
│   ├── main.ts           # 启动、画布初始化
│   ├── style.css         # 页面样式
│   ├── core/
│   │   ├── config.ts     # 尺寸、速度、配色等全局参数
│   │   ├── input.ts      # 键盘输入
│   │   └── loop.ts       # requestAnimationFrame 主循环
│   └── game/
│       ├── game.ts       # 游戏主逻辑与渲染调度
│       ├── map.ts        # 地图（字符画关卡）、碰撞、砖墙破坏
│       ├── tank.ts       # 坦克移动、转向吸附、开火冷却
│       ├── bullet.ts     # 子弹飞行与出界判定
│       └── types.ts      # 公共类型与工具函数
├── tsconfig.json
└── package.json
```

## 当前进度

已完成可运行的骨架：

- 13×13 格地图，砖墙 / 钢墙 / 老巢
- 玩家坦克四向移动，贴墙不穿模，转向自动吸附网格
- 玩家坦克每条命可承受 2 次攻击，每局最多复活 3 次
- 子弹发射、击碎砖墙、被钢墙拦截、击毁老巢触发 Game Over
- 分数统计与重开

## 后续路线

1. 敌方坦克 AI（寻路、随机转向、自动开火）与波次刷怪
2. 砖墙按 1/4 格破坏，更接近原版手感
3. 道具（护盾、炸弹、加命、冻结）与关卡切换
4. 音效与精灵图，替换纯色块
5. 双人模式

## 提交规范

采用 Conventional Commits：

```
feat: 新增敌方坦克生成
fix: 修复子弹穿墙
refactor: 抽出碰撞检测工具
docs: 补充关卡说明
```
