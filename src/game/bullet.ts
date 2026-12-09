import { BULLET_SIZE, BULLET_SPEED, COLORS, HEIGHT, WIDTH } from '../core/config';
import type { Direction, Rect } from './types';
import { DIR_VECTOR } from './types';

export class Bullet {
  x: number;
  y: number;
  readonly w = BULLET_SIZE;
  readonly h = BULLET_SIZE;
  readonly dir: Direction;
  alive = true;

  constructor(x: number, y: number, dir: Direction) {
    // 以出膛点为中心
    this.x = x - BULLET_SIZE / 2;
    this.y = y - BULLET_SIZE / 2;
    this.dir = dir;
  }

  get rect(): Rect {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  update(dtMs: number): void {
    const factor = dtMs / 16.667;
    const v = DIR_VECTOR[this.dir];
    this.x += v.x * BULLET_SPEED * factor;
    this.y += v.y * BULLET_SPEED * factor;
    if (this.x + this.w < 0 || this.x > WIDTH || this.y + this.h < 0 || this.y > HEIGHT) {
      this.alive = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = COLORS.bullet;
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}