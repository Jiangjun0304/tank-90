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
  bullet: '#ffe9a8',
  text: '#e6e6e6',
} as const;