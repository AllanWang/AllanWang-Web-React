import { useEffect, useRef } from 'react';
import { decomposeColor, useTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
import './PolygonAnimation.scss';
import { createGrid, GridData, LineState } from './PolygonAnimationData';

const LINE_STATES: readonly LineState[] = ['Line1', 'Line2', 'Line3', 'Line4'];
const TOTAL_STAGES = LINE_STATES.length + 1; // 0 = Initial, 1..4 = Line1..Line4
const AUTO_ADVANCE_MS = 1800;

const TWO_PI = Math.PI * 2;
const DOT_RADIUS_VIEWBOX = 0.1;
const DOT_ALPHA_DEFAULT = 0.7;
const DOT_ALPHA_ANCHORED = 0.1;
const EDGE_WIDTH = 0.1;
const EDGE_ALPHA = 0.1;
const LOGO_WIDTH_ANCHORED = 0.8;
const LOGO_ALPHA_ANCHORED = 0.5;

// Cursor gravity settings (in 0..100 viewBox units)
const GRAVITY_RADIUS = 20; // Influence radius (~5 grid cells around cursor)
const GRAVITY_RADIUS_SQ = GRAVITY_RADIUS * GRAVITY_RADIUS;
const GRAVITY_MAX_OFFSET = 1.0; // Max distance a vertex shifts toward cursor (~12.5px on desktop)
// Peak of u * (1 - u)^2 is 4/27 at u = 1/3, so 27/4 normalizes the peak to GRAVITY_MAX_OFFSET
const GRAVITY_PULL_SCALE = (6.75 * GRAVITY_MAX_OFFSET) / GRAVITY_RADIUS;

// Mobile long-press-to-drag gravity settings
const LONG_PRESS_MS = 300;
const LONG_PRESS_MOVE_SLOP_SQ = 8 * 8;

type RGBA = readonly [number, number, number, number];

function parseColor(color: string): RGBA {
  try {
    const parsed = decomposeColor(color);
    const [r, g, b, a] = parsed.values;
    return [r, g, b, a ?? 1];
  } catch {
    return [0, 0, 0, 0.6];
  }
}

function rgbaString(color: RGBA, alphaMultiplier: number): string {
  const alpha = Math.max(0, Math.min(1, color[3] * alphaMultiplier));
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha.toFixed(4)})`;
}

function lerpColorString(from: RGBA, to: RGBA, t: number, alphaMultiplier: number): string {
  const r = Math.round(from[0] + (to[0] - from[0]) * t);
  const g = Math.round(from[1] + (to[1] - from[1]) * t);
  const b = Math.round(from[2] + (to[2] - from[2]) * t);
  const baseA = from[3] + (to[3] - from[3]) * t;
  const alpha = Math.max(0, Math.min(1, baseA * alphaMultiplier));
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`;
}

type AnimationEngine = {
  readonly svgSize: number;
  readonly minDelta: number;
  readonly driftAmp: number;
  readonly pointCount: number;
  readonly origX: Float32Array;
  readonly origY: Float32Array;
  readonly curX: Float32Array;
  readonly curY: Float32Array;
  readonly anchorX: Float32Array;
  readonly anchorY: Float32Array;
  readonly pointLineIdx: Int8Array;
  readonly phaseX: Float32Array;
  readonly phaseY: Float32Array;
  readonly speedX: Float32Array;
  readonly speedY: Float32Array;
  readonly dotAlpha: Float32Array;
  readonly edgeP1: Uint16Array;
  readonly edgeP2: Uint16Array;
  readonly logoLinePointIds: Uint16Array[];
  readonly lineProgress: Float32Array;
};

function createAnimationEngine(grid: GridData): AnimationEngine {
  const pointCount = grid.points.length;
  const origX = new Float32Array(pointCount);
  const origY = new Float32Array(pointCount);
  const curX = new Float32Array(pointCount);
  const curY = new Float32Array(pointCount);
  const anchorX = new Float32Array(pointCount);
  const anchorY = new Float32Array(pointCount);
  const pointLineIdx = new Int8Array(pointCount);
  const phaseX = new Float32Array(pointCount);
  const phaseY = new Float32Array(pointCount);
  const speedX = new Float32Array(pointCount);
  const speedY = new Float32Array(pointCount);
  const dotAlpha = new Float32Array(pointCount);

  for (let i = 0; i < pointCount; i++) {
    const pt = grid.points[i];
    origX[i] = pt.orig.x;
    origY[i] = pt.orig.y;
    curX[i] = pt.draw?.x ?? pt.orig.x;
    curY[i] = pt.draw?.y ?? pt.orig.y;
    dotAlpha[i] = DOT_ALPHA_DEFAULT;

    if (pt.logo) {
      pointLineIdx[i] = LINE_STATES.indexOf(pt.logo.lineState);
      anchorX[i] = pt.logo.anchor.x;
      anchorY[i] = pt.logo.anchor.y;
    } else {
      pointLineIdx[i] = -1;
    }

    phaseX[i] = Math.random() * TWO_PI;
    phaseY[i] = Math.random() * TWO_PI;
    speedX[i] = 0.45 + Math.random() * 0.4;
    speedY[i] = 0.45 + Math.random() * 0.4;
  }

  const activeEdges = grid.paths.filter((edge) => !edge.ignore);
  const edgeP1 = new Uint16Array(activeEdges.length);
  const edgeP2 = new Uint16Array(activeEdges.length);
  for (let i = 0; i < activeEdges.length; i++) {
    edgeP1[i] = activeEdges[i].p1Id;
    edgeP2[i] = activeEdges[i].p2Id;
  }

  const logoLinePointIds = LINE_STATES.map((state) => {
    const line = grid.logoLines.get(state);
    if (!line) return new Uint16Array(0);
    return Uint16Array.from(line.points, (p) => p.id);
  });

  return {
    svgSize: grid.svgSize,
    minDelta: grid.minDelta,
    driftAmp: grid.noiseRange * 0.45,
    pointCount,
    origX,
    origY,
    curX,
    curY,
    anchorX,
    anchorY,
    pointLineIdx,
    phaseX,
    phaseY,
    speedX,
    speedY,
    dotAlpha,
    edgeP1,
    edgeP2,
    logoLinePointIds,
    lineProgress: new Float32Array(LINE_STATES.length),
  };
}

/**
 * Interactive Delaunay polygon mesh that gently drifts, responds subtly to cursor gravity,
 * and forms the W logo across stages on click (with gentle initial auto-progression).
 *
 * Rendered on a single HiDPI 2D canvas with batched draw calls and flat typed arrays
 * to avoid animating ~1,460 SVG DOM nodes on the main thread.
 */
export default function PolygonAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();

  const isDark = theme.palette.mode === 'dark';
  const colorsRef = useRef<{ base: RGBA; accent: RGBA; isDark: boolean }>({
    base: parseColor(theme.palette.text.secondary),
    accent: parseColor(theme.palette.primary.main),
    isDark,
  });
  colorsRef.current = {
    base: parseColor(theme.palette.text.secondary),
    accent: parseColor(theme.palette.primary.main),
    isDark,
  };

  const advanceStageRef = useRef<() => void>(() => {});
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    redrawRef.current();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = createAnimationEngine(createGrid());
    const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery?.matches ?? false;

    let stage = reducedMotion ? TOTAL_STAGES - 1 : 0;
    let manualControl = reducedMotion;
    let autoTimer: number | null = null;

    // Viewport & viewBox mapping
    let width = 0;
    let height = 0;
    let dpr = 1;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;

    // Pre-culled indices rebuilt only on resize
    let visiblePoints = new Uint16Array(0);
    let visibleEdges = new Uint16Array(0);

    // Cursor gravity state (mutated directly by pointer events, zero React renders)
    let pointerX = 0;
    let pointerY = 0;
    let pointerActive = false;
    let gravityWeight = 0;

    // Lifecycle & visibility pausing
    let isInView = true;
    let isPageVisible = !document.hidden;
    let rafId: number | null = null;
    let lastFrameTime = 0;
    let elapsed = 0;

    function rebuildCulling() {
      if (scale <= 0) return;
      const buffer = engine.minDelta * 2;
      const minX = -offsetX / scale - buffer;
      const maxX = (width - offsetX) / scale + buffer;
      const minY = -offsetY / scale - buffer;
      const maxY = (height - offsetY) / scale + buffer;

      const visibleMask = new Uint8Array(engine.pointCount);
      const visPts: number[] = [];

      for (let i = 0; i < engine.pointCount; i++) {
        const x = engine.origX[i];
        const y = engine.origY[i];
        if (
          engine.pointLineIdx[i] >= 0 ||
          (x >= minX && x <= maxX && y >= minY && y <= maxY)
        ) {
          visibleMask[i] = 1;
          visPts.push(i);
        }
      }

      const visEdges: number[] = [];
      for (let e = 0; e < engine.edgeP1.length; e++) {
        if (visibleMask[engine.edgeP1[e]] || visibleMask[engine.edgeP2[e]]) {
          visEdges.push(e);
        }
      }

      visiblePoints = Uint16Array.from(visPts);
      visibleEdges = Uint16Array.from(visEdges);
    }

    function snapToCurrentStage() {
      for (let l = 0; l < LINE_STATES.length; l++) {
        engine.lineProgress[l] = l < stage ? 1 : 0;
      }
      for (let i = 0; i < engine.pointCount; i++) {
        const lineIdx = engine.pointLineIdx[i];
        const anchored = lineIdx >= 0 && lineIdx < stage;
        engine.curX[i] = anchored ? engine.anchorX[i] : engine.origX[i];
        engine.curY[i] = anchored ? engine.anchorY[i] : engine.origY[i];
        engine.dotAlpha[i] = anchored ? DOT_ALPHA_ANCHORED : DOT_ALPHA_DEFAULT;
      }
    }

    function drawFrame() {
      if (!ctx || width <= 0 || height <= 0) return;

      const { base, accent, isDark: darkMode } = colorsRef.current;
      const edgeAlpha = darkMode ? 0.14 : EDGE_ALPHA;
      const dotScale = darkMode ? 1.08 : 1;
      const logoOuterAlpha = darkMode ? 0.65 : LOGO_ALPHA_ANCHORED;
      const logoInnerAlpha = darkMode ? 0.72 : LOGO_ALPHA_ANCHORED;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);

      // Map 0..100 viewBox space directly onto the HiDPI canvas
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offsetX, dpr * offsetY);

      // 1. Batched background Delaunay edges (1 draw call)
      ctx.beginPath();
      ctx.lineWidth = EDGE_WIDTH;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = rgbaString(base, edgeAlpha);
      for (let k = 0; k < visibleEdges.length; k++) {
        const e = visibleEdges[k];
        const p1 = engine.edgeP1[e];
        const p2 = engine.edgeP2[e];
        ctx.moveTo(engine.curX[p1], engine.curY[p1]);
        ctx.lineTo(engine.curX[p2], engine.curY[p2]);
      }
      ctx.stroke();

      // 2. Batched unanchored dots (1 draw call) + settled anchored dots (1 draw call)
      const dotRadius = Math.max(DOT_RADIUS_VIEWBOX, 0.8 / scale);

      ctx.beginPath();
      ctx.fillStyle = rgbaString(base, DOT_ALPHA_DEFAULT * dotScale);
      let hasSettledAnchoredDots = false;
      let hasTransitioningDots = false;

      for (let k = 0; k < visiblePoints.length; k++) {
        const i = visiblePoints[k];
        const alpha = engine.dotAlpha[i];
        if (alpha >= DOT_ALPHA_DEFAULT - 0.015) {
          const x = engine.curX[i];
          const y = engine.curY[i];
          ctx.moveTo(x + dotRadius, y);
          ctx.arc(x, y, dotRadius, 0, TWO_PI);
        } else if (alpha <= DOT_ALPHA_ANCHORED + 0.015) {
          hasSettledAnchoredDots = true;
        } else {
          hasTransitioningDots = true;
        }
      }
      ctx.fill();

      if (hasSettledAnchoredDots) {
        ctx.beginPath();
        ctx.fillStyle = rgbaString(base, DOT_ALPHA_ANCHORED * dotScale);
        for (let k = 0; k < visiblePoints.length; k++) {
          const i = visiblePoints[k];
          if (engine.dotAlpha[i] <= DOT_ALPHA_ANCHORED + 0.015) {
            const x = engine.curX[i];
            const y = engine.curY[i];
            ctx.moveTo(x + dotRadius, y);
            ctx.arc(x, y, dotRadius, 0, TWO_PI);
          }
        }
        ctx.fill();
      }

      if (hasTransitioningDots) {
        for (let k = 0; k < visiblePoints.length; k++) {
          const i = visiblePoints[k];
          const alpha = engine.dotAlpha[i];
          if (alpha > DOT_ALPHA_ANCHORED + 0.015 && alpha < DOT_ALPHA_DEFAULT - 0.015) {
            const x = engine.curX[i];
            const y = engine.curY[i];
            ctx.beginPath();
            ctx.fillStyle = rgbaString(base, alpha * dotScale);
            ctx.arc(x, y, dotRadius, 0, TWO_PI);
            ctx.fill();
          }
        }
      }

      // 3. W logo polylines (4 draw calls)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let l = 0; l < LINE_STATES.length; l++) {
        const pts = engine.logoLinePointIds[l];
        if (pts.length < 2) continue;
        const p = engine.lineProgress[l];
        const isInner = l === 1 || l === 2;
        const lineWidth = EDGE_WIDTH + (LOGO_WIDTH_ANCHORED - EDGE_WIDTH) * p;
        const targetAlpha = isInner ? logoInnerAlpha : logoOuterAlpha;
        const lineAlpha = edgeAlpha + (targetAlpha - edgeAlpha) * p;

        ctx.beginPath();
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = isInner
          ? lerpColorString(base, accent, p, lineAlpha)
          : rgbaString(base, lineAlpha);

        const first = pts[0];
        ctx.moveTo(engine.curX[first], engine.curY[first]);
        for (let j = 1; j < pts.length; j++) {
          const id = pts[j];
          ctx.lineTo(engine.curX[id], engine.curY[id]);
        }
        ctx.stroke();
      }
    }

    redrawRef.current = drawFrame;

    function step(now: number) {
      rafId = null;
      if (!isInView || !isPageVisible || reducedMotion) return;

      const dt = lastFrameTime === 0 ? 0.016 : Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      elapsed += dt;

      // Smoothly fade cursor gravity weight in/out on pointer enter/leave
      const targetGravity = pointerActive ? 1 : 0;
      gravityWeight += (targetGravity - gravityWeight) * (1 - Math.exp(-8 * dt));
      if (gravityWeight < 0.001 && !pointerActive) gravityWeight = 0;

      const ambientLerp = 1 - Math.exp(-4.2 * dt);
      const anchorLerp = 1 - Math.exp(-5.0 * dt);
      const lineLerp = 1 - Math.exp(-4.5 * dt);
      const alphaLerp = 1 - Math.exp(-5.0 * dt);

      for (let l = 0; l < LINE_STATES.length; l++) {
        const target = l < stage ? 1 : 0;
        engine.lineProgress[l] += (target - engine.lineProgress[l]) * lineLerp;
      }

      const applyGravity = gravityWeight > 0.001;
      const driftAmp = engine.driftAmp;

      for (let k = 0; k < visiblePoints.length; k++) {
        const i = visiblePoints[k];
        const lineIdx = engine.pointLineIdx[i];
        const anchored = lineIdx >= 0 && lineIdx < stage;

        if (anchored) {
          engine.curX[i] += (engine.anchorX[i] - engine.curX[i]) * anchorLerp;
          engine.curY[i] += (engine.anchorY[i] - engine.curY[i]) * anchorLerp;
          engine.dotAlpha[i] += (DOT_ALPHA_ANCHORED - engine.dotAlpha[i]) * alphaLerp;
        } else {
          let tx =
            engine.origX[i] +
            Math.sin(elapsed * engine.speedX[i] + engine.phaseX[i]) * driftAmp;
          let ty =
            engine.origY[i] +
            Math.cos(elapsed * engine.speedY[i] + engine.phaseY[i]) * driftAmp;

          if (applyGravity) {
            const dx = pointerX - tx;
            const dy = pointerY - ty;
            const distSq = dx * dx + dy * dy;
            if (distSq < GRAVITY_RADIUS_SQ && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / GRAVITY_RADIUS;
              const pull = falloff * falloff * GRAVITY_PULL_SCALE * gravityWeight;
              tx += dx * pull;
              ty += dy * pull;
            }
          }

          engine.curX[i] += (tx - engine.curX[i]) * ambientLerp;
          engine.curY[i] += (ty - engine.curY[i]) * ambientLerp;
          engine.dotAlpha[i] += (DOT_ALPHA_DEFAULT - engine.dotAlpha[i]) * alphaLerp;
        }
      }

      drawFrame();
      rafId = window.requestAnimationFrame(step);
    }

    function startLoop() {
      if (reducedMotion) {
        snapToCurrentStage();
        drawFrame();
        return;
      }
      if (rafId === null && isInView && isPageVisible) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function stopAutoAdvance() {
      if (autoTimer !== null) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAutoAdvance() {
      if (manualControl || reducedMotion || autoTimer !== null) return;
      autoTimer = window.setInterval(() => {
        if (!isInView || !isPageVisible || manualControl) return;
        if (stage < TOTAL_STAGES - 1) {
          stage += 1;
        } else {
          stopAutoAdvance();
        }
      }, AUTO_ADVANCE_MS);
    }

    const finePointerQuery = window.matchMedia?.('(hover: hover) and (pointer: fine)');

    function updateSize() {
      const nextWidth = container!.clientWidth;
      if (nextWidth <= 0) return;

      const isDesktopPointer = finePointerQuery?.matches ?? true;
      const widthChanged = nextWidth !== width;

      // On mobile/touch devices, scrolling hides/shows the browser address bar and changes
      // window.innerHeight, which would resize the hero and jump scroll position after a fling.
      // Only recompute height on initial mount, orientation/width changes, or desktop resize.
      const nextHeight =
        height === 0 || widthChanged || isDesktopPointer
          ? Math.max(0, window.innerHeight - container!.offsetTop)
          : height;

      if (nextHeight <= 0) return;
      if (nextWidth === width && nextHeight === height) return;

      width = nextWidth;
      height = nextHeight;
      container!.style.height = `${height}px`;

      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;

      const svgSizePx = Math.max(width, height);
      scale = svgSizePx / engine.svgSize;
      offsetX = (width - svgSizePx) / 2;
      offsetY = (height - svgSizePx) / 2;

      rebuildCulling();
      if (reducedMotion) {
        snapToCurrentStage();
      }
      drawFrame();
    }

    let touchTimer: number | null = null;
    let touchId: number | null = null;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchGravityActive = false;
    let suppressNextClick = false;
    let suppressClickTimer: number | null = null;

    function updatePointerFromClient(clientX: number, clientY: number) {
      if (scale <= 0) return;
      const rect = canvas!.getBoundingClientRect();
      pointerX = (clientX - rect.left - offsetX) / scale;
      pointerY = (clientY - rect.top - offsetY) / scale;
    }

    function clearTouchTimer() {
      if (touchTimer !== null) {
        window.clearTimeout(touchTimer);
        touchTimer = null;
      }
    }

    function clearSuppressClickTimer() {
      if (suppressClickTimer !== null) {
        window.clearTimeout(suppressClickTimer);
        suppressClickTimer = null;
      }
    }

    function endTouchGravity() {
      clearTouchTimer();
      touchId = null;
      if (touchGravityActive) {
        touchGravityActive = false;
        pointerActive = false;
        canvas!.style.touchAction = '';
        // Suppress the trailing synthetic click fired on finger lift after a long press
        suppressNextClick = true;
        clearSuppressClickTimer();
        suppressClickTimer = window.setTimeout(() => {
          suppressNextClick = false;
          suppressClickTimer = null;
        }, 400);
      }
    }

    advanceStageRef.current = () => {
      if (suppressNextClick) {
        suppressNextClick = false;
        clearSuppressClickTimer();
        return;
      }
      manualControl = true;
      stopAutoAdvance();
      stage = (stage + 1) % TOTAL_STAGES;
      if (reducedMotion) {
        snapToCurrentStage();
        drawFrame();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || scale <= 0) return;
      updatePointerFromClient(e.clientX, e.clientY);
      pointerActive = true;
    };

    const handlePointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerActive = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        endTouchGravity();
        return;
      }
      const touch = e.touches[0];
      touchId = touch.identifier;
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchGravityActive = false;
      clearTouchTimer();

      touchTimer = window.setTimeout(() => {
        touchTimer = null;
        if (touchId === null) return;
        touchGravityActive = true;
        suppressNextClick = true;
        canvas.style.touchAction = 'none';
        updatePointerFromClient(touchStartX, touchStartY);
        pointerActive = true;
        navigator.vibrate?.(10);
      }, LONG_PRESS_MS);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchId === null) return;
      let activeTouch: Touch | null = null;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === touchId) {
          activeTouch = e.touches[i];
          break;
        }
      }
      if (!activeTouch) return;

      if (touchGravityActive) {
        if (e.cancelable) {
          e.preventDefault();
        }
        updatePointerFromClient(activeTouch.clientX, activeTouch.clientY);
      } else if (touchTimer !== null) {
        const dx = activeTouch.clientX - touchStartX;
        const dy = activeTouch.clientY - touchStartY;
        if (dx * dx + dy * dy > LONG_PRESS_MOVE_SLOP_SQ) {
          // User is scrolling — cancel long-press so native scroll runs unimpeded
          clearTouchTimer();
          touchId = null;
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          endTouchGravity();
          return;
        }
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (touchGravityActive || touchTimer !== null) {
        e.preventDefault();
      }
    };

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        stopAutoAdvance();
        stage = TOTAL_STAGES - 1;
        snapToCurrentStage();
        drawFrame();
      } else {
        startLoop();
      }
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize, { passive: true });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    canvas.addEventListener('pointercancel', handlePointerLeave, { passive: true });
    canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: true });
    canvas.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    canvas.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery?.addEventListener?.('change', handleReducedMotionChange);

    updateSize();
    startLoop();
    startAutoAdvance();

    return () => {
      stopLoop();
      stopAutoAdvance();
      clearTouchTimer();
      clearSuppressClickTimer();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('pointercancel', handlePointerLeave);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
      canvas.removeEventListener('touchcancel', handleTouchEnd);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery?.removeEventListener?.('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <Box
      ref={containerRef}
      className="polygon-animation-container"
      sx={{
        width: '100%',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        className="polygon-animation-canvas"
        role="button"
        tabIndex={0}
        aria-label="Interactive geometric background — click to advance W logo animation stages"
        onClick={(e) => {
          if (e.detail > 0) {
            e.currentTarget.blur();
          }
          advanceStageRef.current();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            advanceStageRef.current();
          }
        }}
      />
    </Box>
  );
}