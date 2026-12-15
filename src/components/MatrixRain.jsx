import { useEffect, useRef } from 'react';

const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

const FONT_SIZE  = 14;
const FADE_ALPHA = 0.05;

// How many rAF frames to skip between draw calls.
// 2 = draws every 3rd frame ≈ 20fps — smooth rain without burning CPU.
const SKIP_FRAMES = 2;

export default function MatrixRain() {
  const canvasRef  = useRef(null);
  const rafRef     = useRef(null);
  const frameCount = useRef(0);

  // All state lives on this single object — read by reference every frame,
  // never captured into a local variable, so resize() is always visible.
  const S = useRef({ cols: 0, drops: [], W: 0, H: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width  = W;
      canvas.height = H;
      const cols    = Math.floor(W / FONT_SIZE);
      const maxRows = Math.floor(H / FONT_SIZE);

      S.current.W    = W;
      S.current.H    = H;
      S.current.cols = cols;
      S.current.drops = Array.from({ length: cols }, () =>
        -Math.floor(Math.random() * maxRows * 2)
      );

      // Fill background immediately so there's no white flash on mount
      ctx.fillStyle = '#010c07';
      ctx.fillRect(0, 0, W, H);
    }

    resize();
    window.addEventListener('resize', resize);

    function draw() {
      rafRef.current = requestAnimationFrame(draw);

      // Throttle by skipping frames — no timestamp math that can drift
      frameCount.current++;
      if (frameCount.current % (SKIP_FRAMES + 1) !== 0) return;

      const { cols, drops, W, H } = S.current;
      if (!cols) return;

      // Fade previous frame → comet tail effect
      ctx.fillStyle = `rgba(1, 12, 7, ${FADE_ALPHA})`;
      ctx.fillRect(0, 0, W, H);

      ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FONT_SIZE;

        if (y > 0 && y < H + FONT_SIZE) {
          // Leading character — bright
          ctx.shadowColor = '#00ff41';
          ctx.shadowBlur  = 10;
          ctx.fillStyle   = '#e0ffe0';
          ctx.fillText(
            CHARS[Math.floor(Math.random() * CHARS.length)],
            i * FONT_SIZE,
            y,
          );

          // One step behind — solid green
          ctx.shadowBlur = 4;
          ctx.fillStyle  = '#00ff41';
          ctx.fillText(
            CHARS[Math.floor(Math.random() * CHARS.length)],
            i * FONT_SIZE,
            y - FONT_SIZE,
          );

          ctx.shadowBlur = 0;
        }

        drops[i]++;

        // Reset once column has fully exited below the canvas
        if (drops[i] * FONT_SIZE > H + FONT_SIZE * 8 && Math.random() > 0.95) {
          drops[i] = -Math.floor(Math.random() * Math.floor(H / FONT_SIZE));
        }
      }
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -10,
        opacity: 0.6,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
}
