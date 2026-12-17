import {
  COLORS,
  ENEMY_SPAWN_DELAY,
  HEIGHT,
  PLAYER_HP,
  PLAYER_MAX_REVIVES,
  RESPAWN_INVULN,
  TILE,
  WIDTH,
} from '../core/config';
import { Input } from '../core/input';
import { startLoop } from '../core/loop';
import { Bullet } from './bullet';
import { EnemyTank } from './enemy';
import { GameMap } from './map';
import { Tank } from './tank';
import { intersects, type Direction } from './types';

const PLAYER_SPAWN = { x: 4 * TILE + 2, y: 12 * TILE + 2 };
/** 敌军出场点，从左到右轮流使用 */
const ENEMY_SPAWNS = [
  { x: 0, y: 0 },
  { x: 6 * TILE + 2, y: 0 },
  { x: 12 * TILE + 2, y: 0 },
];

export class Game {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input = new Input();
  private map = new GameMap();
  private player = new Tank(PLAYER_SPAWN.x, PLAYER_SPAWN.y, 'player', PLAYER_HP);
  private enemies: EnemyTank[] = [];
  private bullets: Bullet[] = [];
  private score = 0;
  private kills = 0;
  private revivesLeft = PLAYER_MAX_REVIVES;
  private spawnTimer = 0;
  private spawnIndex = 0;
  private invuln = 0;
  private over = false;
  private overReason = '';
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
      this.render(performance.now());
    });
  }

  destroy(): void {
    this.stopLoop?.();
    this.stopLoop = null;
  }

  private reset(): void {
    this.map = new GameMap();
    this.player = new Tank(PLAYER_SPAWN.x, PLAYER_SPAWN.y, 'player', PLAYER_HP);
    this.enemies = [];
    this.bullets = [];
    this.score = 0;
    this.kills = 0;
    this.revivesLeft = PLAYER_MAX_REVIVES;
    this.spawnTimer = 0;
    this.spawnIndex = 0;
    this.invuln = 0;
    this.over = false;
    this.overReason = '';
  }

  private update(dt: number): void {
    if (this.over) {
      if (this.input.restart) this.reset();
      return;
    }
    if (this.invuln > 0) this.invuln -= dt;

    // —— 玩家 ——
    const dir = this.readDirection();
    if (dir) this.player.move(dir, dt, this.map);
    this.player.tick(dt);
    if (this.input.fire && this.player.canFire) this.fire(this.player);

    // —— 敌军：场上只有一辆，被消灭后延时出下一辆 ——
    if (this.enemies.length === 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) this.spawnEnemy();
    }

    for (const enemy of this.enemies) {
      const wantsFire = enemy.think(dt, this.map);
      enemy.tick(dt);
      if (wantsFire && enemy.canFire) this.fire(enemy);
    }

    this.updateBullets(dt);
  }

  private fire(tank: Tank): void {
    const m = tank.muzzle();
    this.bullets.push(new Bullet(m.x, m.y, tank.dir, tank.faction));
    tank.markFired();
  }

  private spawnEnemy(): void {
    const spot = ENEMY_SPAWNS[this.spawnIndex % ENEMY_SPAWNS.length]!;
    this.spawnIndex += 1;
    this.enemies.push(new EnemyTank(spot.x, spot.y));
  }

  private updateBullets(dt: number): void {
    for (const b of this.bullets) {
      if (!b.alive) continue;
      b.update(dt);

      // 先判坦克，再判地形，避免子弹穿过坦克打到墙
      if (b.owner === 'player') {
        const target = this.enemies.find((e) => intersects(b.rect, e.rect));
        if (target) {
          b.alive = false;
          target.hp -= 1;
          if (target.hp <= 0) this.killEnemy(target);
          continue;
        }
      } else if (this.invuln <= 0 && intersects(b.rect, this.player.rect)) {
        b.alive = false;
        this.damagePlayer();
        continue;
      }

      const hit = this.map.damage(b.rect);
      if (hit === 'none') continue;
      b.alive = false;
      if (hit === 'brick') this.score += 50;
      else if (hit === 'base') this.gameOver('老巢被毁');
    }
    this.bullets = this.bullets.filter((b) => b.alive);
  }

  private killEnemy(enemy: EnemyTank): void {
    this.enemies = this.enemies.filter((e) => e !== enemy);
    this.kills += 1;
    this.score += 500;
    this.spawnTimer = ENEMY_SPAWN_DELAY;
  }

  private damagePlayer(): void {
    this.player.hp -= 1;
    if (this.player.hp > 0) return;

    if (this.revivesLeft <= 0) {
      this.gameOver('坦克全部损毁');
      return;
    }
    this.revivesLeft -= 1;
    this.player = new Tank(PLAYER_SPAWN.x, PLAYER_SPAWN.y, 'player', PLAYER_HP);
    this.invuln = RESPAWN_INVULN;
  }

  private gameOver(reason: string): void {
    this.over = true;
    this.overReason = reason;
  }

  private readDirection(): Direction | null {
    if (this.input.up) return 'up';
    if (this.input.down) return 'down';
    if (this.input.left) return 'left';
    if (this.input.right) return 'right';
    return null;
  }

  private render(now: number): void {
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
    for (const enemy of this.enemies) enemy.render(ctx);

    // 无敌期间闪烁 + 护盾环
    const blink = this.invuln > 0 && Math.floor(now / 100) % 2 === 0;
    if (!blink) this.player.render(ctx);
    if (this.invuln > 0) {
      ctx.strokeStyle = COLORS.shield;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        this.player.x + this.player.w / 2,
        this.player.y + this.player.h / 2,
        this.player.w * 0.72,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    for (const b of this.bullets) b.render(ctx);
    this.drawHud();

    if (this.over) {
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = COLORS.text;
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('GAME OVER', WIDTH / 2, HEIGHT / 2 - 10);
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(this.overReason, WIDTH / 2, HEIGHT / 2 + 16);
      ctx.fillText('按 R 重新开始', WIDTH / 2, HEIGHT / 2 + 40);
    }
  }

  private drawHud(): void {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.font = '13px ui-monospace, monospace';
    ctx.fillText(`SCORE ${this.score.toString().padStart(5, '0')}`, 8, 18);

    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.player;
    const hp = '♥'.repeat(Math.max(this.player.hp, 0));
    ctx.fillText(`HP ${hp}`, WIDTH - 8, 18);
    const revives = '♥'.repeat(Math.max(this.revivesLeft, 0));
    ctx.fillText(`复活 ${revives}`, WIDTH - 8, 34);
    ctx.fillStyle = COLORS.enemy;
    ctx.fillText(`击毁 ${this.kills}`, WIDTH - 8, 50);
  }
}
