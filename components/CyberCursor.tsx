'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

type CursorMode = 'default' | 'interactive' | 'text';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], select, summary, label[for], .cursor-pointer, .glitch-hover';
const TEXT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea';

/**
 * Custom textured white cursor for desktop fine-pointer devices.
 * Automatically yields to native touch behavior on Android / touchscreens.
 */
export function CyberCursor() {
  const [enabled, setEnabled] = useState(false);
  const patternId = useId().replace(/:/g, '');

  const initialPosRef = useRef({ x: -100, y: -100 });
  const rootRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);

  // Activate only once a real fine-pointer (mouse/pen) moves on a hover-capable device
  useEffect(() => {
    if (typeof window === 'undefined' || enabled) return;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointerMq.matches) return;

    const onFirstPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      initialPosRef.current = { x: e.clientX, y: e.clientY };
      setEnabled(true);
    };

    window.addEventListener('pointermove', onFirstPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onFirstPointerMove);
  }, [enabled]);

  // Run 60/120fps DOM-only tracking loop while custom cursor is enabled
  useEffect(() => {
    if (!enabled) return;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    document.documentElement.classList.add('custom-cursor-active');

    let visible = true;
    let pressed = false;
    let mode: CursorMode = 'default';

    let targetX = initialPosRef.current.x;
    let targetY = initialPosRef.current.y;
    let haloX = targetX;
    let haloY = targetY;
    let haloScale = 1;
    let targetScale = 1;
    let lastTime = performance.now();
    let rafId = 0;

    const syncMode = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        mode = 'default';
        return;
      }
      if (target.closest(TEXT_SELECTOR)) {
        mode = 'text';
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        mode = 'interactive';
      } else {
        mode = 'default';
      }
    };

    const updateVisualAttributes = () => {
      const root = rootRef.current;
      if (!root) return;
      root.dataset.visible = visible ? 'true' : 'false';
      root.dataset.mode = mode;
      root.dataset.pressed = pressed ? 'true' : 'false';

      if (mode === 'interactive') {
        targetScale = pressed ? 0.92 : 1.45;
      } else if (mode === 'text') {
        targetScale = 0.65;
      } else {
        targetScale = pressed ? 0.82 : 1;
      }
    };

    const triggerClickPulse = () => {
      const pulse = pulseRef.current;
      if (!pulse || reducedMotionMq.matches) return;
      pulse.style.transition = 'none';
      pulse.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(0.45)`;
      pulse.style.opacity = '0.7';
      pulse.getBoundingClientRect();
      pulse.style.transition =
        'transform 340ms cubic-bezier(0.16, 1, 0.3, 1), opacity 340ms ease-out';
      pulse.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(1.85)`;
      pulse.style.opacity = '0';
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const followFactor = reducedMotionMq.matches ? 1 : 1 - Math.exp(-22 * dt);
      const scaleFactor = reducedMotionMq.matches ? 1 : 1 - Math.exp(-18 * dt);

      haloX += (targetX - haloX) * followFactor;
      haloY += (targetY - haloY) * followFactor;
      haloScale += (targetScale - haloScale) * scaleFactor;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${haloX}px, ${haloY}px, 0) translate(-50%, -50%) scale(${haloScale.toFixed(
          3
        )})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    updateVisualAttributes();
    rafId = window.requestAnimationFrame(tick);

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setEnabled(false);
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      syncMode(e.target);
      updateVisualAttributes();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setEnabled(false);
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      pressed = true;
      syncMode(e.target);
      updateVisualAttributes();
      triggerClickPulse();
    };

    const handlePointerUp = () => {
      if (!pressed) return;
      pressed = false;
      updateVisualAttributes();
    };

    const handleMouseLeave = () => {
      visible = false;
      pressed = false;
      updateVisualAttributes();
    };

    const handleMouseEnter = () => {
      visible = true;
      updateVisualAttributes();
    };

    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (!e.matches) setEnabled(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    finePointerMq.addEventListener('change', handleMediaChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      finePointerMq.removeEventListener('change', handleMediaChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-visible="true"
      data-mode="default"
      data-pressed="false"
      className="cyber-cursor-root fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
    >
      {/* Click Ripple Ring */}
      <div
        ref={pulseRef}
        className="cyber-cursor-pulse fixed top-0 left-0 w-7 h-7 rounded-full border border-white/75 opacity-0 pointer-events-none"
      />

      {/* Trailing White Textured Disc */}
      <div
        ref={haloRef}
        className="cyber-cursor-halo fixed top-0 left-0 w-7 h-7 rounded-full pointer-events-none"
      >
        <svg viewBox="0 0 36 36" className="w-full h-full overflow-visible">
          <defs>
            {/* Fine brushed crosshatch + stipple dot texture in crisp white */}
            <pattern
              id={patternId}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(35)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="#ffffff"
                strokeWidth="0.9"
                strokeOpacity="0.28"
              />
              <circle cx="3" cy="2" r="0.65" fill="#ffffff" fillOpacity="0.4" />
              <circle cx="5.2" cy="4.8" r="0.45" fill="#f5f6fa" fillOpacity="0.3" />
            </pattern>
          </defs>
          <circle
            cx="18"
            cy="18"
            r="16"
            fill={`url(#${patternId})`}
            stroke="#f5f6fa"
            strokeWidth="1.25"
            strokeOpacity="0.82"
          />
          <circle
            cx="18"
            cy="18"
            r="13.2"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.6"
            strokeDasharray="2 3"
            strokeOpacity="0.4"
          />
        </svg>
      </div>

      {/* Zero-Lag Crisp White Core */}
      <div
        ref={coreRef}
        className="cyber-cursor-core fixed top-0 left-0 pointer-events-none"
      />
    </div>
  );
}
