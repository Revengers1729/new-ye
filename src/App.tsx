import { useEffect, useState } from 'react';
import { ArrowDown, Heart } from 'lucide-react';
import {
  KEEPSAKE_CONFIG,
  MARQUEE_PHRASES,
  MEMORY_ITEMS,
  resolveCandidatePaths,
} from './data/keepsakeData';
import { HeartCanvas, triggerHeartShower } from './components/HeartCanvas';
import { BackgroundMusic } from './components/BackgroundMusic';
import { CountdownSection } from './components/CountdownSection';
import { MemoryGallery } from './components/MemoryGallery';
import { VideoShowcase } from './components/VideoShowcase';
import { InteractiveExtras } from './components/InteractiveExtras';

/** Tiny helper so the Hero floating polaroid also picks up ./photos/3.jpg or ./photos/1.jpg if uploaded */
function useHeroPhoto(photoIndex: number, fallbackSrc: string) {
  const [src, setSrc] = useState(fallbackSrc);

  useEffect(() => {
    let active = true;
    const candidates = resolveCandidatePaths(photoIndex);
    const tryNext = (idx: number) => {
      if (!active || idx >= candidates.length) return;
      const img = new Image();
      img.onload = () => {
        if (active) setSrc(candidates[idx]);
      };
      img.onerror = () => tryNext(idx + 1);
      img.src = candidates[idx];
    };
    tryNext(0);
    return () => {
      active = false;
    };
  }, [photoIndex, fallbackSrc]);

  return src;
}

export default function App() {
  const [celebrating, setCelebrating] = useState(false);
  const [videoAudioActive, setVideoAudioActive] = useState(false);

  const heroMainSrc = useHeroPhoto(MEMORY_ITEMS[2].photoIndex, MEMORY_ITEMS[2].fallbackSrc);
  const heroMiniSrc = useHeroPhoto(MEMORY_ITEMS[1].photoIndex, MEMORY_ITEMS[1].fallbackSrc);

  // Subtle welcoming heart shower on arrival (non-blocking)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      triggerHeartShower(24);
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="bg-ambient-glow relative min-h-screen w-full overflow-x-clip text-[#faf4f2]">
      {/* Global 60fps floating hearts, bokeh sparkles & interactive click bursts */}
      <HeartCanvas celebratory={celebrating} />

      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#120c12]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Wordmark */}
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-display text-xl font-medium tracking-tight text-[#faf4f2] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
          >
            {KEEPSAKE_CONFIG.brandTitle}
          </a>

          {/* Zone 2: 4 clean nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#c2b1b8] md:flex"
          >
            <a
              href="#countdown"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#faf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
            >
              Countdown
            </a>
            <a
              href="#memories"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#faf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
            >
              Memories
            </a>
            <a
              href="#video"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#faf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
            >
              Video
            </a>
            <a
              href="#wishes"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#faf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
            >
              Wishes
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => triggerHeartShower(48)}
            className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-full bg-[#e86f86] px-4 py-2 text-xs font-semibold text-[#fff8f9] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#ef7d93] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae] sm:text-sm"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Send Hearts</span>
          </button>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero Split Section */}
        <section className="mx-auto max-w-6xl px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left column: editorial copy */}
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#e8c88c]">{KEEPSAKE_CONFIG.heroKicker}</p>
              <h1 className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-medium leading-[1.08] tracking-tight text-[#faf4f2] [text-wrap:balance]">
                A quiet little thank you for making this year{' '}
                <span className="italic text-[#f59eae]">brighter</span>.
              </h1>
              <p className="mt-5 max-w-lg text-[15px] leading-7 text-[#c2b1b8] sm:text-base">
                {KEEPSAKE_CONFIG.heroLead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#memories"
                  className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[#faf4f2] px-6 py-3 text-sm font-semibold text-[#170f16] transition-transform duration-150 hover:scale-[1.02] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                >
                  <span>Explore memories</span>
                  <ArrowDown className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={() => triggerHeartShower(44)}
                  className="inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-[#faf4f2] transition-colors hover:border-[#f59eae]/45 hover:bg-[#e86f86]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                >
                  <Heart className="animate-soft-beat h-4 w-4 fill-[#e86f86] text-[#e86f86]" />
                  <span>Tap for hearts</span>
                </button>
              </div>
            </div>

            {/* Right column: layered animated polaroids */}
            <div className="relative flex items-center justify-center lg:col-span-6">
              <div className="relative w-full max-w-[460px] pb-8 pt-2 sm:pb-12">
                {/* Ambient warm halo behind frames */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-[#e86f86]/20 via-transparent to-[#e8c88c]/18 blur-3xl"
                />

                {/* Primary tilted polaroid */}
                <div className="animate-float-slow relative z-10 overflow-hidden rounded-3xl border border-white/12 bg-[#1c141c] p-3 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)] rotate-[1.8deg] transition-transform duration-500 hover:rotate-0">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#271c26]">
                    <img
                      src={heroMainSrc}
                      alt="Glowing New Year sparklers"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between px-2 pb-1 pt-3">
                    <span className="font-display text-sm italic text-[#faf4f2]">Sparkler energy · 2026</span>
                    <Heart className="h-4 w-4 fill-[#e86f86] text-[#e86f86]" />
                  </div>
                </div>

                {/* Secondary small floating polaroid */}
                <div className="animate-float-delayed absolute -bottom-2 -left-2 z-20 hidden w-[46%] overflow-hidden rounded-2xl border border-white/15 bg-[#1e151e] p-2 shadow-2xl -rotate-[4deg] transition-transform duration-500 hover:rotate-0 sm:block">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#271c26]">
                    <img
                      src={heroMiniSrc}
                      alt="Cozy coffee morning memory"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="px-1 pt-2 text-[11px] text-[#c2b1b8]">Slow coffee mornings</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subtle animated marquee film-strip divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-white/[0.06] bg-[#170f17]/75 py-3.5"
        >
          <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap text-xs font-medium text-[#c2b1b8]">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
              (phrase, idx) => (
                <span key={`${phrase}-${idx}`} className="inline-flex items-center gap-10">
                  <span className={idx % 2 === 0 ? 'font-display text-sm italic text-[#f59eae]' : 'text-[#c2b1b8]'}>
                    {phrase}
                  </span>
                  <Heart className="h-2.5 w-2.5 fill-[#e8c88c]/70 text-[#e8c88c]/70" />
                </span>
              ),
            )}
          </div>
        </div>

        {/* Countdown Timer */}
        <CountdownSection onCelebrationChange={setCelebrating} />

        {/* Photo Memories Gallery (public/photos/1..6) */}
        <MemoryGallery />

        {/* Featured Video Showcase (00.mp4) */}
        <VideoShowcase onAudioActiveChange={setVideoAudioActive} />

        {/* Interactive Flip Notes, Wish Jar, and Envelope */}
        <InteractiveExtras />
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] py-10 pb-24 sm:pb-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
          <p className="text-xs text-[#c2b1b8]">{KEEPSAKE_CONFIG.footerLine}</p>
          <button
            type="button"
            onClick={() => {
              triggerHeartShower(52);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#f59eae] transition-colors hover:text-[#ffd1da] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Back to top</span>
          </button>
        </div>
      </footer>

      {/* Continuous Background Music Player (m.mp3) */}
      <BackgroundMusic ducked={videoAudioActive} />
    </div>
  );
}
