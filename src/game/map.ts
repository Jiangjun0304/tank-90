import { COLORS, COLS, ROWS, TILE } from '../core/config';
import type { Rect, TileKind } from './types';

/** 关卡用字符画描述：. 空 / B 砖墙 / S 钢墙 / W 水 / H 老巢 */
const LEVEL_1: readonly string[] = [
  '.............',
  '..BB.....BB..',
  '..BB.....BB..',
  '.............',
  '.SS.......SS.',
  '.............',
  '..BB.....BB..',
  '.....BBB.....',
  '.....B.B.....',
  '.............',
  '..B.......B..',
  '.....BBB.....',
  '.....BHB.....',
];

const CHAR_TO_TILE: Record<string, TileKind> = {
  '.': 'empty',
  B: 'brick',
  S: 'steel',
  W: 'water',
  H: 'base',
};

export function isSolid(kind: TileKind): boolean {
  return kind !== 'empty';
}

export class GameMap {
  private tiles: TileKind[][] = [];

  constructor(layout: readonly string[] = LEVEL_1) {
    for (let r = 0; r < ROWS; r++) {
      const line = layout[r] ?? '';
      const row: TileKind[] = [];
      for (let c = 0; c < COLS; c++) {
        row.push(CHAR_TO_TILE[line[c] ?? '.'] ?? 'empty');
      }
      this.tiles.push(row);
    }
  }

  tileAt(col: number, row: number): TileKind {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return 'steel'; // 边界视为墙
    return this.tiles[row]![col]!;
  }

  /** 矩形是否与任何实体（墙/水/老巢）重叠 */
  collides(rect: Rect): boolean {
    const c0 = Math.floor(rect.x / TILE);
    const c1 = Math.floor((rect.x + rect.w - 1) / TILE);
    const r0 = Math.floor(rect.y / TILE);
    const r1 = Math.floor((rect.y + rect.h - 1) / TILE);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (isSolid(this.tileAt(c, r))) return true;
      }
    }
    return false;
  }

  /**
   * 子弹命中处理。
   * @returns 'none' 未命中 / 'brick' 击碎砖墙 / 'base' 老巢被毁 / 'blocked' 被钢墙挡下
   */
  damage(rect: Rect): 'none' | 'brick' | 'base' | 'blocked' {
    const c0 = Math.floor(rect.x / TILE);
    const c1 = Math.floor((rect.x + rect.w - 1) / TILE);
    const r0 = Math.floor(rect.y / TILE);
    const r1 = Math.floor((rect.y + rect.h - 1) / TILE);

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const kind = this.tileAt(c, r);
        if (kind === 'brick') {
          this.tiles[r]![c] = 'empty';
          return 'brick';
        }
        if (kind === 'base') return 'base';
        if (kind === 'steel') return 'blocked';
      }
    }
    return 'none';
  }

  /** 老巢是否还在（被击毁后 tile 置空，改为独立标记更直观） */
  baseAlive = true;

  render(ctx: CanvasRenderingContext2D): void {
    const colors = COLORS;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const kind = this.tiles[r]![c]!;
        if (kind === 'empty') continue;
        const x = c * TILE;
        const y = r * TILE;

        if (kind === 'brick') {
          ctx.fillStyle = colors.brickDark;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = colors.brick;
          for (let i = 0; i < 4; i++) {
            const bw = TILE / 2 - 1;
            const bh = TILE / 2 - 1;
            const bx = x + (i % 2) * (bw + 1);
            const by = y + Math.floor(i / 2) * (bh + 1);
            ctx.fillRect(bx, by, bw, bh);
          }
        } else if (kind === 'steel') {
          ctx.fillStyle = colors.steelDark;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = colors.steel;
          ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
          ctx.fillStyle = colors.steelDark;
          ctx.fillRect(x + 13, y + 3, 6, TILE - 6);
        } else if (kind === 'water') {
          ctx.fillStyle = colors.water;
          ctx.fillRect(x, y, TILE, TILE);
        } else if (kind === 'base') {
          ctx.fillStyle = colors.base;
          ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
        }
      }
    }
  }
}