'use client';

import React, { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'interactive' | 'text';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], select, summary, label[for], .cursor-pointer, .glitch-hover';
const TEXT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea';

/**
 * Custom cyberpunk crosshair reticle cursor for desktop fine-pointer devices.
 * Automatically yields to native touch behavior on Android / touchscreens.
 */
export function CyberCursor() {
  const [enabled, setEnabled] = useState(false);

  const initialPosRef = useRef({ x: -100, y: -100 });
  const rootRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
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
    let ringX = targetX;
    let ringY = targetY;
    let ringScale = 1;
    let targetScale = 1;
    let ringRotation = 0;
    let targetRotation = 0;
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
        targetScale = pressed ? 0.85 : 1.38;
        targetRotation = 45;
      } else if (mode === 'text') {
        targetScale = 0.72;
        targetRotation = 0;
      } else {
        targetScale = pressed ? 0.78 : 1;
        targetRotation = 0;
      }
    };

    const triggerClickPulse = () => {
      const pulse = pulseRef.current;
      if (!pulse || reducedMotionMq.matches) return;
      pulse.style.transition = 'none';
      pulse.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(0.4)`;
      pulse.style.opacity = '0.9';
      pulse.getBoundingClientRect();
      pulse.style.transition =
        'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 320ms ease-out';
      pulse.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(1.9)`;
      pulse.style.opacity = '0';
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const followFactor = reducedMotionMq.matches ? 1 : 1 - Math.exp(-22 * dt);
      const shapeFactor = reducedMotionMq.matches ? 1 : 1 - Math.exp(-18 * dt);

      ringX += (targetX - ringX) * followFactor;
      ringY += (targetY - ringY) * followFactor;
      ringScale += (targetScale - ringScale) * shapeFactor;
      ringRotation += (targetRotation - ringRotation) * shapeFactor;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(
          3
        )}) rotate(${ringRotation.toFixed(2)}deg)`;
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
        className="cyber-cursor-pulse fixed top-0 left-0 w-7 h-7 border border-[#fcee0a] opacity-0 pointer-events-none"
      />

      {/* Trailing Tactical Corner-Bracket Reticle */}
      <div
        ref={reticleRef}
        className="cyber-cursor-reticle fixed top-0 left-0 w-8 h-8 pointer-events-none"
      >
        <span className="cyber-cursor-corner cyber-cursor-tl" />
        <span className="cyber-cursor-corner cyber-cursor-tr" />
        <span className="cyber-cursor-corner cyber-cursor-bl" />
        <span className="cyber-cursor-corner cyber-cursor-br" />
      </div>

      {/* Zero-Lag Inner Core */}
      <div
        ref={coreRef}
        className="cyber-cursor-core fixed top-0 left-0 pointer-events-none"
      />
    </div>
  );
}
