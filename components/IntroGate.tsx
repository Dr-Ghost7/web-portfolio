'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronRight, Lock, Unlock } from 'lucide-react';
import { cyberAudio } from '@/lib/sounds';

type GateStage = 'locked' | 'unlocking' | 'opening' | 'done';

const subscribeNoop = () => () => {};
const getAutoSkipSnapshot = () =>
  Boolean(window.location.hash) ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getAutoSkipServerSnapshot = () => false;

/**
 * Interactive vault-style unlock intro overlay.
 * Supports both tactile drag-to-unlock and effortless single-tap / Enter / Skip.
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

  const triggerUnlock = useCallback((instant = false) => {
    if (stageRef.current !== 'locked') return;
    stageRef.current = 'unlocking';
    setIsDragging(false);
    draggingRef.current = false;
    setProgress(1);

    if (instant) {
      cyberAudio.playClick();
      setStage('opening');
      const tDone = window.setTimeout(() => setStage('done'), 520);
      timersRef.current.push(tDone);
      return;
    }

    cyberAudio.playSuccess();
    setStage('unlocking');

    const tOpen = window.setTimeout(() => {
      setStage('opening');
    }, 300);

    const tDone = window.setTimeout(() => {
      setStage('done');
    }, 920);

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

  // Keyboard shortcuts: Enter / Space to unlock, Escape to skip
  useEffect(() => {
    if (shouldAutoSkip || stage !== 'locked') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerUnlock(false);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        triggerUnlock(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage, shouldAutoSkip, triggerUnlock]);

  const computeTrackProgress = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const knobWidth = 52;
    const usable = Math.max(rect.width - knobWidth - 8, 1);
    const offset = clientX - rect.left - knobWidth / 2 - 4;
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
      triggerUnlock(false);
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current || stage !== 'locked') return;
    draggingRef.current = false;
    setIsDragging(false);

    // Single tap/click (or partial swipe past 45%) unlocks smoothly
    if (!movedRef.current || progress >= 0.45) {
      triggerUnlock(false);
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
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#060608] cyber-grid-bg border-r border-[#fcee0a]/50 transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isOpening ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-px bg-[#fcee0a]/60 shadow-[0_0_16px_rgba(252,238,10,0.65)]" />
      </div>

      {/* Right Split Shutter */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-[#060608] cyber-grid-bg border-l border-[#fcee0a]/50 transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isOpening ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-px bg-[#fcee0a]/60 shadow-[0_0_16px_rgba(252,238,10,0.65)]" />
      </div>

      {/* Center Unlock Panel */}
      <div
        className={`relative z-10 h-full w-full flex items-center justify-center px-4 transition-all duration-300 ${
          isOpening ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        {/* Soft ambient glow */}
        <div
          aria-hidden="true"
          className="absolute w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#fcee0a]/8 blur-[110px] pointer-events-none"
        />

        <div className="relative w-full max-w-md bg-[#0c0d14]/95 border border-[#222533] p-6 sm:p-8 clip-cyber-card shadow-[0_0_50px_rgba(0,0,0,0.9)]">
          {/* Top Status Row */}
          <div className="flex items-center justify-between text-[11px] font-mono pb-4 mb-6 border-b border-[#222533]">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full transition-colors ${
                  isUnlocked ? 'bg-emerald-400' : 'bg-[#ff003c] animate-pulse'
                }`}
              />
              <span className="text-[#9ca3af]">
                {isUnlocked ? 'ACCESS GRANTED' : 'PORTFOLIO GATE'}
              </span>
            </div>
            <span className="text-[#fcee0a] font-bold">SG {'//'} 2027</span>
          </div>

          {/* Monogram & Identity */}
          <div className="text-center mb-7">
            <div
              className={`w-14 h-14 mx-auto mb-4 flex items-center justify-center border-2 transition-all duration-300 ${
                isUnlocked
                  ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.35)]'
                  : 'border-[#fcee0a] bg-[#13141c] text-[#fcee0a] shadow-[0_0_20px_rgba(252,238,10,0.2)]'
              }`}
            >
              {isUnlocked ? <Unlock size={24} /> : <Lock size={24} />}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#f5f6fa]">
              Sinjini <span className="text-[#fcee0a]">Ghosh</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#8a8f9d] font-mono mt-1.5">
              Frontend Developer &amp; Graphic Designer
            </p>
          </div>

          {/* Interactive Slide-or-Tap Track */}
          <div
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative h-14 w-full bg-[#060608] border border-[#2a2e3f] hover:border-[#fcee0a]/70 transition-colors cursor-pointer touch-none overflow-hidden flex items-center p-1"
          >
            {/* Dynamic progress fill */}
            <div
              className={`absolute inset-y-0 left-0 transition-all ${
                isDragging ? 'duration-0' : 'duration-300 ease-out'
              } ${isUnlocked ? 'bg-emerald-400/20' : 'bg-[#fcee0a]/15'}`}
              style={{ width: `${Math.max(progress * 100, isUnlocked ? 100 : 0)}%` }}
            />

            {/* Track Prompt Label */}
            <div className="w-full text-center pl-14 pr-3 pointer-events-none">
              <span
                className={`text-xs sm:text-[13px] font-mono font-bold tracking-widest uppercase transition-colors ${
                  isUnlocked ? 'text-emerald-400' : 'text-[#c4c8d4]'
                }`}
              >
                {isUnlocked ? 'UNLOCKING...' : 'SLIDE OR TAP TO UNLOCK'}
              </span>
            </div>

            {/* Draggable / Tappable Knob */}
            <div
              className={`absolute top-1 bottom-1 z-10 w-[52px] flex items-center justify-center font-black transition-all ${
                isDragging ? 'duration-0' : 'duration-300 ease-out'
              } ${
                isUnlocked
                  ? 'bg-emerald-400 text-black'
                  : 'bg-[#fcee0a] text-black shadow-[0_0_14px_rgba(252,238,10,0.45)]'
              }`}
              style={{
                left: `calc(4px + ${progress} * (100% - 60px))`,
              }}
            >
              {isUnlocked ? <Unlock size={18} /> : <ChevronRight size={20} strokeWidth={3} />}
            </div>
          </div>

          {/* Minimal Keyboard & Skip Hint */}
          <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-[#8a8f9d]">
            <span className="hidden sm:inline">Press Enter / Space</span>
            <span className="sm:hidden">Swipe or Tap</span>
            <button
              type="button"
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => triggerUnlock(true)}
              className="text-[#8a8f9d] hover:text-[#fcee0a] underline underline-offset-4 transition-colors cursor-pointer"
            >
              Skip →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
