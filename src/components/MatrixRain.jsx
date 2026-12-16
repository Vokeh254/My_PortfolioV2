/**
 * MatrixRain — module-level singleton canvas.
 *
 * The rAF loop lives ENTIRELY outside React. The canvas element is created
 * once at module load time and appended/removed from the DOM directly.
 * React only calls start() / stop() — it never owns the loop lifecycle,
 * so no unmount, StrictMode double-invoke, or parent re-render can kill it.
 */

import { useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

const FONT_SIZE   = 14;
const SKIP_FRAMES = 2;
const FADE_ALPHA  = 0.05;

// ── Module-level singleton — created once, persists for the page lifetime ──
let canvas   = null;
let ctx      = null;
let rafId    = null;
let frameN   = 0;
let running  = false;

const S = { cols: 0, drops: [], W: 0, H: 0 };

function resize() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width  = W;
  canvas.height = H;
  S.W    = W;
  S.H    = H;
  S.cols = Math.floor(W / FONT_SIZE);
  const maxRows = Math.floor(H / FONT_SIZE);
  S.drops = Array.from({ length: S.cols }, () =>
    -Math.floor(Math.random() * maxRows * 2)
  );
  if (ctx) {
    ctx.fillStyle = '#010c07';
    ctx.fillRect(0, 0, W, H);
  }
}

function draw() {
  rafId = requestAnimationFrame(draw);         // always re-schedule
  if (!running) return;                         // just idle — rAF keeps ticking

  frameN++;
  if (frameN % (SKIP_FRAMES + 1) !== 0) return;

  const { cols, drops, W, H } = S;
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

function init() {
  if (canvas) return; // already initialised
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position:      'fixed',
    top:           '0',
    left:          '0',
    width:         '100vw',
    height:        '100vh',
    zIndex:        '-10',
    opacity:       '0',
    pointerEvents: 'none',
    transition:    'opacity 0.5s ease',
  });
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(draw); // single rAF loop, never cancelled
}

function activate() {
  init();
  // Fresh drops so rain starts from top each activation
  const maxRows = Math.floor(S.H / FONT_SIZE);
  S.drops = Array.from({ length: S.cols }, () =>
    -Math.floor(Math.random() * maxRows * 2)
  );
  frameN  = 0;
  running = true;
  canvas.style.opacity = '0.6';
}

function deactivate() {
  running = false;
  if (canvas) canvas.style.opacity = '0';
}

// ── React component — just a thin controller, no lifecycle risk ──
export default function MatrixRain() {
  const { themeId } = useTheme();
  const isMatrix = themeId === 'matrix';

  useEffect(() => {
    if (isMatrix) {
      activate();
    } else {
      deactivate();
    }
    // No cleanup — we intentionally never stop the rAF loop
  }, [isMatrix]);

  return null; // canvas is managed imperatively, not via JSX
}
