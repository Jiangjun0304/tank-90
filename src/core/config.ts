/** 全局数值与配色，调玩法先改这里 */
export const TILE = 32;
export const COLS = 13;
export const ROWS = 13;
export const WIDTH = TILE * COLS;
export const HEIGHT = TILE * ROWS;

export const TANK_SIZE = 28;
export const PLAYER_SPEED = 1.5; // px / 16.7ms 帧
export const BULLET_SPEED = 5;
export const BULLET_SIZE = 6;
export const FIRE_COOLDOWN = 320; // ms

/** 敌方坦克 */
export const ENEMY_SPEED = 1.15;
export const ENEMY_HP = 2; // 中两枪才被消灭
export const ENEMY_FIRE_MIN = 700; // 随机开火间隔下限 ms
export const ENEMY_FIRE_MAX = 1800;
export const ENEMY_TURN_MIN = 500; // 随机转向间隔下限 ms
export const ENEMY_TURN_MAX = 1400;
export const ENEMY_SPAWN_DELAY = 900; // 上一辆被消灭后多久出下一辆

/** 玩家 */
export const PLAYER_HP = 2; // 每辆玩家坦克中两枪才被击毁
export const PLAYER_MAX_REVIVES = 3; // 每局最多复活次数
export const RESPAWN_INVULN = 1600; // 重生无敌时间 ms

export const COLORS = {
  ground: '#1b1b1f',
  grid: '#24242a',
  brick: '#b4532a',
  brickDark: '#8c3f20',
  steel: '#9aa3ad',
  steelDark: '#6f7882',
  water: '#2b6ea8',
  base: '#e8c547',
  player: '#5ad46a',
  playerDark: '#2f8f45',
  playerTread: '#1f6b34',
  enemy: '#c9ccd6',
  enemyDark: '#5b6070',
  enemyTread: '#343846',
  bullet: '#ffe9a8',
  enemyBullet: '#ff8a5c',
  shield: '#6fd9ff',
  text: '#e6e6e6',
} as const;
