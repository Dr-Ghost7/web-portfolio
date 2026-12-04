'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { cyberAudio } from '@/lib/sounds';

type GateStage = 'locked' | 'unlocking' | 'opening' | 'done';

const subscribeNoop = () => () => {};
const getAutoSkipSnapshot = () =>
  Boolean(window.location.hash) ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getAutoSkipServerSnapshot = () => false;

/**
 * Interactive split-shutter unlock intro screen.
 * Supports both tactile drag-to-unlock and effortless single tap / click / Enter.
 */
export function IntroGate() {
  const shouldAutoSkip = useSyncExternalStore(
    subscribeNoop,
    getAutoSkipSnapshot,
    getAutoSkipServerSnapshot
  );

  const [stage, setStage] = useState<GateStage>('locked');
  const [progress, setProgress] = useState(0); // 0 to 1
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);
  const stageRef = useRef<GateStage>('locked');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const triggerUnlock = useCallback(() => {
    if (stageRef.current !== 'locked') return;
    stageRef.current = 'unlocking';
    setIsDragging(false);
    draggingRef.current = false;
    setProgress(1);

    cyberAudio.playSuccess();
    setStage('unlocking');

    const tOpen = window.setTimeout(() => {
      setStage('opening');
    }, 280);

    const tDone = window.setTimeout(() => {
      setStage('done');
    }, 900);

    timersRef.current.push(tOpen, tDone);
  }, []);

  // Lock page scrolling only while the gate is closed
  useEffect(() => {
    if (shouldAutoSkip) return;
    if (stage === 'locked' || stage === 'unlocking') {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [stage, shouldAutoSkip]);

  // Keyboard accessibility: Enter, Space, or Escape unlocks
  useEffect(() => {
    if (shouldAutoSkip || stage !== 'locked') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        triggerUnlock();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage, shouldAutoSkip, triggerUnlock]);

  const computeTrackProgress = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const knobWidth = 44;
    const padding = 6;
    const usable = Math.max(rect.width - knobWidth - padding * 2, 1);
    const offset = clientX - rect.left - knobWidth / 2 - padding;
    return Math.max(0, Math.min(1, offset / usable));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'locked') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    setIsDragging(true);
    cyberAudio.playHover();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || stage !== 'locked') return;
    if (Math.abs(e.clientX - startXRef.current) > 6) {
      movedRef.current = true;
    }
    const next = computeTrackProgress(e.clientX);
    setProgress(next);

    if (next >= 0.88) {
      triggerUnlock();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current || stage !== 'locked') return;
    draggingRef.current = false;
    setIsDragging(false);

    // Single tap/click (or swipe past 45%) smoothly completes the unlock
    if (!movedRef.current || progress >= 0.45) {
      triggerUnlock();
    } else {
      setProgress(0);
    }
  };

  if (shouldAutoSkip || stage === 'done') return null;

  const isOpening = stage === 'opening';
  const isUnlocked = stage === 'unlocking' || stage === 'opening';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Unlock Portfolio"
      className={`fixed inset-0 z-[100] overflow-hidden select-none ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* Left Split Shutter */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#060608] cyber-grid-bg border-r border-white/[0.06] transition-transform duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? '-translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Right Split Shutter */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-[#060608] cyber-grid-bg border-l border-white/[0.06] transition-transform duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Subtle top & bottom split-seam accent ticks */}
      <div
        className={`pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-px h-14 bg-gradient-to-b from-[#fcee0a]/70 to-transparent transition-opacity duration-200 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <div
        className={`pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 w-px h-14 bg-gradient-to-t from-[#fcee0a]/70 to-transparent transition-opacity duration-200 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Clean Open-Canvas Center Composition */}
      <div
        className={`relative z-10 h-full w-full flex flex-col items-center justify-center px-6 text-center transition-all duration-300 ${
          isOpening ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
        }`}
      >
        {/* Soft ambient backlight */}
        <div
          aria-hidden="true"
          className="absolute w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#fcee0a]/[0.06] blur-[120px] pointer-events-none"
        />

        {/* Monogram Badge */}
        <div
          className={`w-11 h-11 mb-5 flex items-center justify-center font-extrabold text-base border transition-all duration-300 ${
            isUnlocked
              ? 'bg-emerald-400/15 border-emerald-400 text-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.35)]'
              : 'bg-[#13141c] border-[#fcee0a]/80 text-[#fcee0a] shadow-[0_0_24px_rgba(252,238,10,0.18)]'
          }`}
        >
          SG
        </div>

        {/* Minimal Hero Identity */}
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#f5f6fa] leading-none">
          Sinjini <span className="text-[#fcee0a]">Ghosh</span>
          <span className="text-[#ff003c]">.</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#8a8f9d] font-mono tracking-wider mt-2.5 mb-8">
          Frontend Developer &amp; Graphic Designer
        </p>

        {/* Tactile Slide-or-Tap Rail */}
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative w-full max-w-[300px] sm:max-w-[330px] h-14 rounded-full bg-[#0d0e15]/95 border transition-colors cursor-pointer touch-none overflow-hidden flex items-center shadow-[0_10px_35px_rgba(0,0,0,0.8)] ${
            isUnlocked
              ? 'border-emerald-400/70'
              : 'border-[#262938] hover:border-[#fcee0a]/60'
          }`}
        >
          {/* Progress Fill */}
          <div
            className={`absolute inset-y-0 left-0 rounded-full transition-all ${
              isDragging ? 'duration-0' : 'duration-300 ease-out'
            } ${isUnlocked ? 'bg-emerald-400/15' : 'bg-[#fcee0a]/12'}`}
            style={{ width: `${Math.max(progress * 100, isUnlocked ? 100 : 0)}%` }}
          />

          {/* Centered Prompt Text (fades smoothly under dragged knob) */}
          <div
            className="w-full text-center pl-11 pr-4 pointer-events-none transition-opacity duration-150"
            style={{ opacity: isUnlocked ? 1 : Math.max(0.15, 1 - progress * 1.25) }}
          >
            <span
              className={`text-[11px] sm:text-xs font-mono font-bold tracking-[0.18em] uppercase transition-colors ${
                isUnlocked ? 'text-emerald-400' : 'text-[#c4c8d4]'
              }`}
            >
              {isUnlocked ? 'UNLOCKED' : 'SLIDE OR TAP'}
            </span>
          </div>

          {/* Smooth Circular Lock Knob */}
          <div
            className={`absolute top-1.5 z-10 w-11 h-11 rounded-full flex items-center justify-center transition-all ${
              isDragging ? 'duration-0' : 'duration-300 ease-out'
            } ${
              isUnlocked
                ? 'bg-emerald-400 text-black shadow-[0_0_18px_rgba(52,211,153,0.6)]'
                : 'bg-[#fcee0a] text-black shadow-[0_0_16px_rgba(252,238,10,0.45)]'
            }`}
            style={{
              left: `calc(6px + ${progress} * (100% - 56px))`,
            }}
          >
            {isUnlocked ? <Unlock size={18} strokeWidth={2.5} /> : <Lock size={17} strokeWidth={2.5} />}
          </div>
        </div>
      </div>
    </div>
  );
}
