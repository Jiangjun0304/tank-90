export type FrameHandler = (dtMs: number, nowMs: number) => void;

/**
 * requestAnimationFrame 主循环，dt 上限 50ms，切标签页回来不会“瞬移”。
 * 返回停止函数。
 */
export function startLoop(onFrame: FrameHandler): () => void {
  let last = performance.now();
  let raf = 0;
  let stopped = false;

  const frame = (now: number): void => {
    if (stopped) return;
    const dt = Math.min(now - last, 50);
    last = now;
    onFrame(dt, now);
    raf = requestAnimationFrame(frame);
  };

  raf = requestAnimationFrame(frame);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
}