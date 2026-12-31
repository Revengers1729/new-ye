import { useEffect, useRef, useState } from 'react';
import { Film, Maximize, Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';
import { KEEPSAKE_CONFIG, MEMORY_ITEMS } from '../data/keepsakeData';

const VIDEO_CANDIDATES = ['./00.mp4', './photos/00.mp4'];

interface VideoShowcaseProps {
  onAudioActiveChange: (activeUnmutedVideo: boolean) => void;
}

export function VideoShowcase({ onAudioActiveChange }: VideoShowcaseProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  // Auto-probe ./00.mp4 and ./photos/00.mp4
  useEffect(() => {
    let cancelled = false;

    const findVideo = async () => {
      for (const candidate of VIDEO_CANDIDATES) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          if (res.ok) {
            const contentType = res.headers.get('content-type') || '';
            if (!contentType.includes('text/html')) {
              if (!cancelled) setVideoSrc(candidate);
              return;
            }
          }
        } catch {
          // check next candidate
        }
      }
    };

    findVideo();
    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup local preview object URL
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  // Notify parent so m.mp3 ducks smoothly when video plays with sound
  useEffect(() => {
    onAudioActiveChange(isPlaying && !isMuted);
  }, [isPlaying, isMuted, onAudioActiveChange]);

  const activeSrc = objectUrl || videoSrc;

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el || !activeSrc) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        // autoplay rejected
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !isMuted;
    el.muted = next;
    setIsMuted(next);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = videoRef.current;
    if (!el || !el.duration) return;
    const pct = Number(e.target.value);
    el.currentTime = (pct / 100) * el.duration;
    setProgress(pct);
  };

  const handleFullscreen = () => {
    const target = containerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      target.requestFullscreen?.().catch(() => {});
    }
  };

  const handleLocalPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const nextUrl = URL.createObjectURL(file);
    setObjectUrl(nextUrl);
    setIsPlaying(false);
    setProgress(0);
  };

  const posterImg = MEMORY_ITEMS[2].fallbackSrc;

  return (
    <section id="video" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#e8c88c]">Featured video · 00.mp4</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#faf4f2] sm:text-4xl [text-wrap:balance]">
              {KEEPSAKE_CONFIG.videoTitle}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#c2b1b8]">
              {KEEPSAKE_CONFIG.videoSubtitle}
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/*"
            onChange={handleLocalPick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#faf4f2] transition-colors hover:border-[#f59eae]/40 hover:bg-[#e86f86]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{activeSrc ? 'Switch preview clip' : 'Preview 00.mp4 locally'}</span>
          </button>
        </div>

        <div
          ref={containerRef}
          className="relative mt-8 overflow-hidden rounded-3xl border border-white/12 bg-[#160f16] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]"
        >
          {activeSrc ? (
            <div className="group relative aspect-video w-full bg-black">
              <video
                ref={videoRef}
                src={activeSrc}
                poster={posterImg}
                playsInline
                muted={isMuted}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  setProgress(100);
                }}
                onTimeUpdate={() => {
                  const el = videoRef.current;
                  if (el && el.duration) {
                    setProgress((el.currentTime / el.duration) * 100);
                  }
                }}
                onClick={togglePlay}
                className="h-full w-full cursor-pointer object-contain"
              />

              {/* Centered play button overlay when paused */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play video"
                  className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors hover:bg-black/45 focus-visible:outline-none"
                >
                  <span className="flex h-18 w-18 items-center justify-center rounded-full border border-white/25 bg-[#e86f86]/95 text-white shadow-2xl transition-transform duration-200 hover:scale-105">
                    <Play className="ml-1 h-7 w-7 fill-current" />
                  </span>
                </button>
              )}

              {/* Custom glass controls bar */}
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-4 pt-10 sm:px-6">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.1}
                  value={progress}
                  onChange={handleSeek}
                  aria-label="Seek video"
                  className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#e86f86]"
                />

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                >
                  <Maximize className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden p-6 text-center">
              <img
                src={posterImg}
                alt="Video preview backdrop"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-30 blur-[2px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120c12]/90 via-[#120c12]/65 to-[#120c12]/75" />

              <div className="relative z-10 flex max-w-md flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f59eae]/35 bg-[#e86f86]/15 text-[#f59eae]">
                  <Film className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium text-[#faf4f2]">
                  Ready for <span className="font-mono text-xl text-[#f59eae]">00.mp4</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c2b1b8]">
                  Place your video file at <span className="font-mono text-xs text-[#faf4f2]">public/00.mp4</span> (or inside <span className="font-mono text-xs text-[#faf4f2]">public/photos/00.mp4</span>) before pushing to GitHub, and it will play right inside this cinema frame.
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#e86f86] px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                >
                  <Upload className="h-4 w-4" />
                  <span>Test with a video file</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
