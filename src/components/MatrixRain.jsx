import { useEffect, useRef } from 'react';

const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

const FONT_SIZE  = 14;
const FPS        = 24;
const FRAME_MS   = 1000 / FPS;
const FADE_ALPHA = 0.05;

export default function MatrixRain() {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  // All mutable loop state lives here — read by reference inside draw(),
  // never destructured, so resize() replacements are always visible.
  const S = useRef({
    cols:     0,
    drops:    [],   // current row index per column
    W:        0,
    H:        0,
    lastTime: -Infinity,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width  = W;
      canvas.height = H;
      const cols = Math.floor(W / FONT_SIZE);
      const maxRows = Math.floor(H / FONT_SIZE);

      // Write directly onto S.current so draw() always sees the latest values
      S.current.W    = W;
      S.current.H    = H;
      S.current.cols = cols;
      S.current.drops = Array.from({ length: cols }, () =>
        -Math.floor(Math.random() * maxRows * 2)
      );
      S.current.lastTime = -Infinity; // let draw() run immediately after resize

      ctx.fillStyle = '#010c07';
      ctx.fillRect(0, 0, W, H);
    }

    resize();
    window.addEventListener('resize', resize);

    // Reset throttle when tab regains focus
    function onVisibility() {
      if (document.visibilityState === 'visible') S.current.lastTime = -Infinity;
    }
    document.addEventListener('visibilitychange', onVisibility);

    function draw(now) {
      rafRef.current = requestAnimationFrame(draw);

      const elapsed = now - S.current.lastTime;
      if (elapsed < FRAME_MS) return;
      S.current.lastTime = now - (elapsed % FRAME_MS);

      // Always read from S.current — never from a captured local variable
      const { cols, drops, W, H } = S.current;
      if (!cols) return;

      ctx.fillStyle = `rgba(1, 12, 7, ${FADE_ALPHA})`;
      ctx.fillRect(0, 0, W, H);

      ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FONT_SIZE;

        if (y > 0) {
          ctx.shadowColor = '#00ff41';
          ctx.shadowBlur  = 10;
          ctx.fillStyle   = '#e0ffe0';
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FONT_SIZE, y);

          ctx.shadowBlur = 4;
          ctx.fillStyle  = '#00ff41';
          ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FONT_SIZE, y - FONT_SIZE);

          ctx.shadowBlur = 0;
        }

        drops[i]++;

        // Reset column once it has cleared the bottom
        if (drops[i] * FONT_SIZE > H + FONT_SIZE * 10 && Math.random() > 0.96) {
          drops[i] = -Math.floor(Math.random() * (H / FONT_SIZE));
        }
      }
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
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
