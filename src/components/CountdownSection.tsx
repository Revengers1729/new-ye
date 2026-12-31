import { useEffect, useState } from 'react';
import { Heart, PartyPopper, RotateCcw } from 'lucide-react';
import { KEEPSAKE_CONFIG } from '../data/keepsakeData';
import { triggerFireworks, triggerHeartShower } from './HeartCanvas';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getTimeLeft(targetIso: string): TimeLeft {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, arrived: false };
}

function pad2(value: number) {
  return String(value).padStart(2, '0');
}

interface CountdownSectionProps {
  onCelebrationChange?: (celebrating: boolean) => void;
}

export function CountdownSection({ onCelebrationChange }: CountdownSectionProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(KEEPSAKE_CONFIG.targetDateIso));
  const [previewMidnight, setPreviewMidnight] = useState(false);

  const celebrating = timeLeft.arrived || previewMidnight;

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = getTimeLeft(KEEPSAKE_CONFIG.targetDateIso);
      setTimeLeft((prev) => {
        if (!prev.arrived && next.arrived) {
          triggerFireworks();
          triggerHeartShower(60);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    onCelebrationChange?.(celebrating);
  }, [celebrating, onCelebrationChange]);

  const handleToggleMidnight = () => {
    if (!previewMidnight) {
      setPreviewMidnight(true);
      triggerFireworks();
      triggerHeartShower(56);
    } else {
      setPreviewMidnight(false);
    }
  };

  const units = [
    { label: 'Days', value: pad2(timeLeft.days) },
    { label: 'Hours', value: pad2(timeLeft.hours) },
    { label: 'Minutes', value: pad2(timeLeft.minutes) },
    { label: 'Seconds', value: pad2(timeLeft.seconds) },
  ];

  return (
    <section id="countdown" className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 border-y border-white/10 py-10 sm:py-12">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#e8c88c]">
                Midnight countdown · January 1, {KEEPSAKE_CONFIG.targetYear} · 12:00 AM IST
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#faf4f2] sm:text-4xl [text-wrap:balance]">
                {celebrating
                  ? `Happy New Year ${KEEPSAKE_CONFIG.targetYear}.`
                  : 'Counting down the last hours of 2026.'}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleToggleMidnight}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#e8c88c]/35 bg-[#e8c88c]/10 px-4 py-2 text-xs font-medium text-[#f5dfb4] transition-all duration-150 hover:border-[#e8c88c]/65 hover:bg-[#e8c88c]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c88c]"
            >
              {previewMidnight ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Back to live timer</span>
                </>
              ) : (
                <>
                  <PartyPopper className="h-3.5 w-3.5" />
                  <span>Preview midnight</span>
                </>
              )}
            </button>
          </div>

          {celebrating ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e8c88c]/25 bg-[#1b131b]/80 px-6 py-10 text-center sm:py-14">
              <Heart className="animate-soft-beat h-9 w-9 fill-[#e86f86] text-[#e86f86]" />
              <p className="mt-4 font-display text-4xl font-medium tracking-tight text-[#faf4f2] sm:text-6xl">
                Welcome, <span className="italic text-[#f59eae]">{KEEPSAKE_CONFIG.targetYear}</span>
              </p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#c2b1b8] sm:text-base">
                Wishing you a calm, happy, laugh-filled new year ahead. May the best moments from this page be the starting point.
              </p>
              <button
                type="button"
                onClick={() => {
                  triggerFireworks();
                  triggerHeartShower(48);
                }}
                className="mt-7 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#e86f86] px-6 py-2.5 text-sm font-medium text-[#fff8f9] transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
              >
                <Heart className="h-4 w-4 fill-current" />
                <span>Launch more fireworks</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
              {units.map((unit) => (
                <div
                  key={unit.label}
                  className="group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#1b131b]/85 px-4 py-6 transition-colors duration-200 hover:border-[#e86f86]/35 sm:py-8"
                >
                  <span
                    key={`${unit.label}-${unit.value}`}
                    className="animate-digit-pop font-mono text-4xl font-semibold tracking-tight text-[#faf4f2] tabular-nums sm:text-6xl"
                  >
                    {unit.value}
                  </span>
                  <span className="mt-2 text-xs font-medium text-[#c2b1b8]">{unit.label}</span>
                </div>
              ))}
            </div>
          )}

          {!celebrating && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#c2b1b8]">
              <span>Every tap anywhere on the page sends up hearts.</span>
              <button
                type="button"
                onClick={() => triggerHeartShower(36)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#f59eae] transition-colors hover:text-[#ffd1da] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
              >
                <Heart className="h-3.5 w-3.5 fill-current" />
                <span>Send a quick heart shower</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
