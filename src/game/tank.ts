import { COLORS, FIRE_COOLDOWN, PLAYER_SPEED, TANK_SIZE } from '../core/config';
import type { GameMap } from './map';
import { DIR_VECTOR, type Direction, type Faction, type Rect } from './types';

const PALETTE = {
  player: { body: COLORS.player, dark: COLORS.playerDark, tread: COLORS.playerTread },
  enemy: { body: COLORS.enemy, dark: COLORS.enemyDark, tread: COLORS.enemyTread },
} as const;

export class Tank {
  x: number;
  y: number;
  readonly w = TANK_SIZE;
  readonly h = TANK_SIZE;
  readonly faction: Faction;
  hp: number;
  dir: Direction = 'up';
  speed = PLAYER_SPEED;
  /** 开火冷却剩余毫秒 */
  private cooldown = 0;

  constructor(x: number, y: number, faction: Faction = 'player', hp = 1) {
    this.x = x;
    this.y = y;
    this.faction = faction;
    this.hp = hp;
  }

  get rect(): Rect {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  get canFire(): boolean {
    return this.cooldown <= 0;
  }

  markFired(): void {
    this.cooldown = FIRE_COOLDOWN;
  }

  /** 车头中心点，子弹从这里出膛 */
  muzzle(): { x: number; y: number } {
    const v = DIR_VECTOR[this.dir];
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    return { x: cx + v.x * (this.w / 2), y: cy + v.y * (this.h / 2) };
  }

  /** 每帧都要调用：冷却计时与移动解耦，静止时也能恢复开火能力 */
  tick(dtMs: number): void {
    if (this.cooldown > 0) this.cooldown -= dtMs;
  }

  /**
   * 朝指定方向前进。按 1px 步进做碰撞，避免高速穿墙。
   * 转向时若离网格线足够近会吸附，手感接近街机原版。
   * @returns 本帧是否真的移动了（被墙挡住返回 false，供 AI 判断）
   */
  move(dir: Direction, dtMs: number, map: GameMap): boolean {
    const factor = dtMs / 16.667;

    if (this.dir !== dir) {
      this.dir = dir;
      this.alignToGrid(dir);
    }

    const v = DIR_VECTOR[dir];
    let remaining = this.speed * factor;
    let moved = false;
    while (remaining > 0) {
      const step = Math.min(1, remaining);
      remaining -= step;
      const nx = this.x + v.x * step;
      const ny = this.y + v.y * step;
      if (map.collides({ x: nx, y: ny, w: this.w, h: this.h })) break;
      this.x = nx;
      this.y = ny;
      moved = true;
    }
    return moved;
  }

  private alignToGrid(dir: Direction): void {
    const threshold = 6;
    if (dir === 'up' || dir === 'down') {
      const nearest = Math.round(this.x / 4) * 4;
      if (Math.abs(nearest - this.x) <= threshold) this.x = nearest;
    } else {
      const nearest = Math.round(this.y / 4) * 4;
      if (Math.abs(nearest - this.y) <= threshold) this.y = nearest;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y, w, h, dir } = this;
    const c = PALETTE[this.faction];

    // 车体
    ctx.fillStyle = c.dark;
    ctx.fillRect(x, y, w, h);

    // 履带
    ctx.fillStyle = c.tread;
    if (dir === 'up' || dir === 'down') {
      ctx.fillRect(x + 1, y, 4, h);
      ctx.fillRect(x + w - 5, y, 4, h);
    } else {
      ctx.fillRect(x, y + 1, w, 4);
      ctx.fillRect(x, y + h - 5, w, 4);
    }

    // 炮塔
    ctx.fillStyle = c.body;
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);

    // 炮管
    const cx = x + w / 2;
    const cy = y + h / 2;
    if (dir === 'up') ctx.fillRect(cx - 2, y - 4, 4, h / 2 + 4);
    else if (dir === 'down') ctx.fillRect(cx - 2, cy - 2, 4, h / 2 + 4);
    else if (dir === 'left') ctx.fillRect(x - 4, cy - 2, w / 2 + 4, 4);
    else ctx.fillRect(cx - 2, cy - 2, w / 2 + 4, 4);
  }
}