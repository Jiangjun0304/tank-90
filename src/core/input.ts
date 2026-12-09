/** 只收集游戏用到的按键，避免页面滚动 */
const KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'Space',
  'KeyJ',
  'KeyR',
]);

export class Input {
  private pressed = new Set<string>();
  /** 鼠标左键是否按住 */
  private mouseHeld = false;

  constructor(target: Window = window) {
    target.addEventListener('keydown', (e) => {
      if (!KEYS.has(e.code)) return;
      e.preventDefault();
      this.pressed.add(e.code);
    });
    target.addEventListener('keyup', (e) => {
      this.pressed.delete(e.code);
    });
    target.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouseHeld = true;
    });
    target.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseHeld = false;
    });
    target.addEventListener('blur', () => {
      this.pressed.clear();
      this.mouseHeld = false;
    });
  }

  has(...codes: string[]): boolean {
    return codes.some((c) => this.pressed.has(c));
  }

  get up(): boolean {
    return this.has('ArrowUp', 'KeyW');
  }
  get down(): boolean {
    return this.has('ArrowDown', 'KeyS');
  }
  get left(): boolean {
    return this.has('ArrowLeft', 'KeyA');
  }
  get right(): boolean {
    return this.has('ArrowRight', 'KeyD');
  }
  get fire(): boolean {
    return this.mouseHeld || this.has('Space', 'KeyJ');
  }
  get restart(): boolean {
    return this.has('KeyR');
  }
}