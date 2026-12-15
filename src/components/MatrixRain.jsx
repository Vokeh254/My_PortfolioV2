import { useEffect, useRef } from 'react';

// Characters pulled from katakana + latin + digits — classic Matrix look
const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

const FONT_SIZE   = 14;   // px per cell
const SPEED       = 1.4;  // columns drop per frame (fractional for smoothness)
const FADE_ALPHA  = 0.045; // background fill opacity — lower = longer tail

export default function MatrixRain() {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // ── Sizing ────────────────────────────────────────────────────────────────
    let cols, drops;

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      cols  = Math.floor(canvas.width / FONT_SIZE);
      // Stagger starting positions so columns don't all fire at once
      drops = Array.from({ length: cols }, (_, i) =>
        -Math.floor(Math.random() * (canvas.height / FONT_SIZE) * 1.5) + (i % 7)
      );
      // Clear after resize so we don't see a flash of old content
      ctx.fillStyle = '#010c07';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    resize();
    window.addEventListener('resize', resize);

    // ── Render loop ───────────────────────────────────────────────────────────
    let lastTime = 0;
    const FRAME_BUDGET = 1000 / 30; // cap at 30 fps — more than enough for rain

    function draw(now) {
      rafRef.current = requestAnimationFrame(draw);

      if (now - lastTime < FRAME_BUDGET) return;
      lastTime = now;

      // Semi-transparent fill creates the fading tail effect
      ctx.fillStyle = `rgba(1, 12, 7, ${FADE_ALPHA})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * FONT_SIZE;

        // Skip columns that haven't entered the viewport yet
        if (y < 0) {
          drops[i] += SPEED;
          continue;
        }

        // Head character — bright white-green
        ctx.fillStyle = '#ccffcc';
        ctx.shadowColor = '#00ff41';
        ctx.shadowBlur  = 8;

        const headChar = CHARS[Math.floor(Math.random() * CHARS.length)];
        ctx.fillText(headChar, i * FONT_SIZE, y);

        // Body character — mid green
        ctx.fillStyle = '#00ff41';
        ctx.shadowBlur = 4;

        const bodyChar = CHARS[Math.floor(Math.random() * CHARS.length)];
        ctx.fillText(bodyChar, i * FONT_SIZE, y + FONT_SIZE);

        ctx.shadowBlur = 0;

        drops[i] += SPEED;

        // Reset column to top (with random delay) once it exits the bottom
        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = -Math.floor(Math.random() * 20);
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
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -10, opacity: 0.55 }}
      aria-hidden="true"
    />
  );
}
