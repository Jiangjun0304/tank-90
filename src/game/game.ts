import { COLORS, HEIGHT, TILE, WIDTH } from '../core/config';
import { Input } from '../core/input';
import { startLoop } from '../core/loop';
import { Bullet } from './bullet';
import { GameMap } from './map';
import { Tank } from './tank';
import { intersects, type Direction } from './types';

const PLAYER_SPAWN = { x: 4 * TILE + 2, y: 12 * TILE + 2 };

export class Game {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input = new Input();
  private map = new GameMap();
  private player = new Tank(PLAYER_SPAWN.x, PLAYER_SPAWN.y);
  private bullets: Bullet[] = [];
  private score = 0;
  private over = false;
  private stopLoop: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 2d 上下文');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
  }

  start(): void {
    this.stopLoop = startLoop((dt) => {
      this.update(dt);
      this.render();
    });
  }

  destroy(): void {
    this.stopLoop?.();
    this.stopLoop = null;
  }

  private reset(): void {
    this.map = new GameMap();
    this.player = new Tank(PLAYER_SPAWN.x, PLAYER_SPAWN.y);
    this.bullets = [];
    this.score = 0;
    this.over = false;
  }

  private update(dt: number): void {
    if (this.over) {
      if (this.input.restart) this.reset();
      return;
    }

    const dir = this.readDirection();
    if (dir) this.player.move(dir, dt, this.map);
    this.player.tick(dt);

    if (this.input.fire && this.player.canFire) {
      const m = this.player.muzzle();
      this.bullets.push(new Bullet(m.x, m.y, this.player.dir));
      this.player.markFired();
    }

    for (const b of this.bullets) {
      if (!b.alive) continue;
      b.update(dt);

      const hit = this.map.damage(b.rect);
      if (hit === 'brick') {
        b.alive = false;
        this.score += 100;
      } else if (hit === 'blocked') {
        b.alive = false;
      } else if (hit === 'base') {
        b.alive = false;
        this.over = true;
      }
    }

    this.bullets = this.bullets.filter((b) => b.alive);
    void intersects; // 预留：后续敌方坦克与子弹判定
  }

  private readDirection(): Direction | null {
    // 后按的方向优先，更接近原版操作感
    if (this.input.up) return 'up';
    if (this.input.down) return 'down';
    if (this.input.left) return 'left';
    if (this.input.right) return 'right';
    return null;
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i < WIDTH / TILE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * TILE + 0.5, 0);
      ctx.lineTo(i * TILE + 0.5, HEIGHT);
      ctx.moveTo(0, i * TILE + 0.5);
      ctx.lineTo(WIDTH, i * TILE + 0.5);
      ctx.stroke();
    }

    this.map.render(ctx);
    this.player.render(ctx);
    for (const b of this.bullets) b.render(ctx);

    this.drawHud();

    if (this.over) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = COLORS.text;
      ctx.textAlign = 'center';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText('GAME OVER', WIDTH / 2, HEIGHT / 2 - 6);
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText('按 R 重新开始', WIDTH / 2, HEIGHT / 2 + 24);
    }
  }

  private drawHud(): void {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.font = '13px ui-monospace, monospace';
    ctx.fillText(`SCORE ${this.score.toString().padStart(5, '0')}`, 8, 18);
  }
}