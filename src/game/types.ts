export type Direction = 'up' | 'down' | 'left' | 'right';

/** 阵营：决定配色与子弹归属 */
export type Faction = 'player' | 'enemy';

export type TileKind = 'empty' | 'brick' | 'steel' | 'water' | 'base';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 方向 -> 单位向量 */
export const DIR_VECTOR: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}