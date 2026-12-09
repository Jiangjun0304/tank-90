import {
  ENEMY_FIRE_MAX,
  ENEMY_FIRE_MIN,
  ENEMY_HP,
  ENEMY_SPEED,
  ENEMY_TURN_MAX,
  ENEMY_TURN_MIN,
} from '../core/config';
import type { GameMap } from './map';
import { Tank } from './tank';
import { DIR_VECTOR, type Direction } from './types';

const DIRS: readonly Direction[] = ['up', 'down', 'left', 'right'];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/**
 * 敌军坦克：随机游走 + 随机开火。
 * 撞墙或定时到点就换方向，换向时优先挑前方通畅的方向。
 */
export class EnemyTank extends Tank {
  private turnTimer = rand(ENEMY_TURN_MIN, ENEMY_TURN_MAX);
  private fireTimer = rand(ENEMY_FIRE_MIN, ENEMY_FIRE_MAX) * 0.5;

  constructor(x: number, y: number) {
    super(x, y, 'enemy', ENEMY_HP);
    this.speed = ENEMY_SPEED;
    this.dir = 'down';
  }

  /** 推进一帧 AI，返回本帧是否要开火 */
  think(dt: number, map: GameMap): boolean {
    this.turnTimer -= dt;
    this.fireTimer -= dt;

    if (this.turnTimer <= 0) {
      this.pickDirection(map);
      this.turnTimer = rand(ENEMY_TURN_MIN, ENEMY_TURN_MAX);
    }

    // 撞墙了立刻换向，避免贴墙空转
    if (!this.move(this.dir, dt, map)) {
      this.pickDirection(map);
      this.turnTimer = rand(ENEMY_TURN_MIN, ENEMY_TURN_MAX);
    }

    if (this.fireTimer <= 0) {
      this.fireTimer = rand(ENEMY_FIRE_MIN, ENEMY_FIRE_MAX);
      return true;
    }
    return false;
  }

  private pickDirection(map: GameMap): void {
    const candidates = DIRS.filter((d) => d !== this.dir);
    // Fisher-Yates 洗牌，保证随机的均匀性
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j]!, candidates[i]!];
    }
    for (const d of candidates) {
      const v = DIR_VECTOR[d];
      const probe = { x: this.x + v.x * 2, y: this.y + v.y * 2, w: this.w, h: this.h };
      if (!map.collides(probe)) {
        this.dir = d;
        return;
      }
    }
  }
}