import { useEffect, useRef } from 'react';

const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

const FONT_SIZE  = 14;    // px per cell
const FPS        = 24;    // target frame rate — smooth but lightweight
const FADE_ALPHA = 0.05;  // tail length (lower = longer trail)

export default function MatrixRain() {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const stateRef  = useRef({ cols: 0, drops: [], lastTime: -Infinity });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const state = stateRef.current;

    // ── Sizing ──────────────────────────────────────────────────────────────
    function resize() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width  = W;
      canvas.height = H;

      const cols = Math.floor(W / FONT_SIZE);
      state.cols = cols;

      // Each column starts at a random negative y so the fill-in feels organic.
      // The spread is capped to 2× the screen height in rows.
      const maxRows = Math.floor(H / FONT_SIZE);
      state.drops = Array.from({ length: cols }, () =>
        -Math.floor(Math.random() * maxRows * 2)
      );

      // Paint a solid background immediately so there's no flash
      ctx.fillStyle = '#010c07';
      ctx.fillRect(0, 0, W, H);
    }

    resize();

    // ── Page-visibility guard — pause rAF when tab is hidden ───────────────
    // This is the most common reason a rAF loop "stops" — the browser throttles
    // or freezes rAF in hidden tabs, and lastTime drifts so far that the frame-
    // budget check blocks every frame when the tab becomes visible again.
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') {
        // Reset lastTime so the budget check doesn't block on the first frame back
        state.lastTime = -Infinity;
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', resize);

    // ── Render loop ─────────────────────────────────────────────────────────
    const FRAME_MS = 1000 / FPS;

    function draw(now) {
      rafRef.current = requestAnimationFrame(draw);

      // Throttle to target FPS
      const elapsed = now - state.lastTime;
      if (elapsed < FRAME_MS) return;
      // Use exact elapsed steps so the loop self-corrects after a tab-switch stall
      state.lastTime = now - (elapsed % FRAME_MS);

      const { cols, drops } = state;
      const W = canvas.width;
      const H = canvas.height;

      // Fade previous frame → creates the comet tail
      ctx.fillStyle = `rgba(1, 12, 7, ${FADE_ALPHA})`;
      ctx.fillRect(0, 0, W, H);

      ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FONT_SIZE;

        if (y > 0) {
          // Leading character — bright white-green with glow
          ctx.shadowColor = '#00ff41';
          ctx.shadowBlur  = 10;
          ctx.fillStyle   = '#e0ffe0';
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FONT_SIZE, y);

          // One step behind — solid green
          ctx.shadowBlur = 4;
          ctx.fillStyle  = '#00ff41';
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FONT_SIZE, y - FONT_SIZE);

          ctx.shadowBlur = 0;
        }

        drops[i]++;

        // Once a column exits the bottom, reset it to above the viewport
        // Use a random threshold so columns don't all reset at the same time
        if (y > H + FONT_SIZE * 10 && Math.random() > 0.96) {
          drops[i] = -Math.floor(Math.random() * (H / FONT_SIZE));
        }
      }
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -10, opacity: 0.6 }}
      aria-hidden="true"
    />
  );
}
