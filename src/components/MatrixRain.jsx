import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

const FONT_SIZE   = 14;
const SKIP_FRAMES = 2;
const FADE_ALPHA  = 0.05;

export default function MatrixRain() {
  const { themeId } = useTheme();
  const isMatrix = themeId === 'matrix';

  const canvasRef  = useRef(null);
  const rafRef     = useRef(null);
  const frameCount = useRef(0);
  const S = useRef({ cols: 0, drops: [], W: 0, H: 0, active: false });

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
      ctx.fillStyle = '#010c07';
      ctx.fillRect(0, 0, W, H);
    }

    resize();
    window.addEventListener('resize', resize);

    function draw() {
      rafRef.current = requestAnimationFrame(draw);

      // Only draw when matrix theme is active
      if (!S.current.active) return;

      frameCount.current++;
      if (frameCount.current % (SKIP_FRAMES + 1) !== 0) return;

      const { cols, drops, W, H } = S.current;
      if (!cols) return;

      ctx.fillStyle = `rgba(1, 12, 7, ${FADE_ALPHA})`;
      ctx.fillRect(0, 0, W, H);

      ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FONT_SIZE;

        if (y > 0 && y < H + FONT_SIZE) {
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

        if (drops[i] * FONT_SIZE > H + FONT_SIZE * 8 && Math.random() > 0.95) {
          drops[i] = -Math.floor(Math.random() * Math.floor(H / FONT_SIZE));
        }
      }
    }

    // Start the loop once — it runs forever and never gets torn down
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // empty deps — mount once, never remount

  // Toggle active flag when theme changes — no remount needed
  useEffect(() => {
    S.current.active = isMatrix;

    if (isMatrix) {
      // Reset drops for a fresh start each time matrix is activated
      const { H, cols } = S.current;
      const maxRows = Math.floor(H / FONT_SIZE);
      S.current.drops = Array.from({ length: cols }, () =>
        -Math.floor(Math.random() * maxRows * 2)
      );
      frameCount.current = 0;
    }
  }, [isMatrix]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -10,
        opacity: isMatrix ? 0.6 : 0,
        pointerEvents: 'none',
        transition: 'opacity 0.5s ease',
      }}
      aria-hidden="true"
    />
  );
}
