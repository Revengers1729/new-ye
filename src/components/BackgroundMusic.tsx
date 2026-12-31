import { useCallback, useEffect, useRef, useState } from 'react';
import { Disc3, Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { KEEPSAKE_CONFIG } from '../data/keepsakeData';

const MUSIC_CANDIDATES = ['./m.mp3', './photos/m.mp3'];

interface BackgroundMusicProps {
  /** Ducked automatically when 00.mp4 video is playing unmuted */
  ducked: boolean;
}

/**
 * Plays m.mp3 on continuous loop from the very start.
 * Tries immediate autoplay, and automatically starts on the very first click/tap/touch/key
 * anywhere on the screen (supporting both ./m.mp3 and ./photos/m.mp3).
 * Falls back to a gentle chime loop only if neither mp3 file exists.
 */
export function BackgroundMusic({ ducked }: BackgroundMusicProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthGainRef = useRef<GainNode | null>(null);

  const userPausedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const duckedRef = useRef(ducked);

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [mp3FailedAll, setMp3FailedAll] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [usingSynth, setUsingSynth] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const currentSrc = mp3FailedAll ? null : MUSIC_CANDIDATES[candidateIdx];

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    duckedRef.current = ducked;
  }, [ducked]);

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  const startSynth = useCallback(() => {
    if (synthTimerRef.current !== null) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!synthGainRef.current) {
      const master = ctx.createGain();
      master.gain.value = isMutedRef.current ? 0 : duckedRef.current ? 0.03 : 0.14;
      master.connect(ctx.destination);
      synthGainRef.current = master;
    }

    const notes = [
      523.25, 659.25, 783.99, 659.25,
      440.0, 523.25, 659.25, 523.25,
      349.23, 440.0, 523.25, 440.0,
      392.0, 493.88, 587.33, 659.25,
    ];
    let step = 0;

    const playChime = () => {
      if (!audioCtxRef.current || !synthGainRef.current) return;
      const now = audioCtxRef.current.currentTime;
      const osc = audioCtxRef.current.createOscillator();
      const noteGain = audioCtxRef.current.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(noteGain);
      noteGain.connect(synthGainRef.current);

      osc.start(now);
      osc.stop(now + 1.5);
      step += 1;
    };

    playChime();
    synthTimerRef.current = window.setInterval(playChime, 720);
  }, []);

  // Sync volume with mute & video ducking
  useEffect(() => {
    const targetVol = isMuted ? 0 : ducked ? 0.1 : 0.65;
    if (audioRef.current) {
      audioRef.current.volume = targetVol;
      audioRef.current.muted = isMuted;
    }
    if (synthGainRef.current && audioCtxRef.current) {
      const synthVol = isMuted ? 0 : ducked ? 0.02 : 0.14;
      synthGainRef.current.gain.setTargetAtTime(synthVol, audioCtxRef.current.currentTime, 0.2);
    }
  }, [isMuted, ducked]);

  // Try autoplay immediately + start on ANY click/tap/touch/key anywhere on screen
  useEffect(() => {
    const attemptPlay = () => {
      if (userPausedRef.current || isPlayingRef.current) return;

      const el = audioRef.current;
      if (el && !mp3FailedAll) {
        el.volume = isMutedRef.current ? 0 : duckedRef.current ? 0.1 : 0.65;
        el.muted = isMutedRef.current;
        const promise = el.play();
        if (promise !== undefined) {
          promise
            .then(() => {
              setUsingSynth(false);
              setIsPlaying(true);
            })
            .catch(() => {
              // Autoplay blocked or file still loading — will retry on next click/tap
            });
        }
      } else if (mp3FailedAll) {
        setUsingSynth(true);
        setIsPlaying(true);
        startSynth();
      }
    };

    // Immediate autoplay attempt on load / candidate change
    attemptPlay();

    const handleAnyInteraction = (e: Event) => {
      if (userPausedRef.current || isPlayingRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-music-control="true"]')) return;
      attemptPlay();
    };

    // Use capture: true and keep active until playback succeeds (iOS needs click/touchend)
    window.addEventListener('click', handleAnyInteraction, { capture: true });
    window.addEventListener('touchend', handleAnyInteraction, { capture: true });
    window.addEventListener('keydown', handleAnyInteraction, { capture: true });

    return () => {
      window.removeEventListener('click', handleAnyInteraction, { capture: true });
      window.removeEventListener('touchend', handleAnyInteraction, { capture: true });
      window.removeEventListener('keydown', handleAnyInteraction, { capture: true });
    };
  }, [mp3FailedAll, candidateIdx, startSynth]);

  useEffect(() => {
    return () => {
      stopSynth();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopSynth]);

  const togglePlay = () => {
    if (isPlaying) {
      userPausedRef.current = true;
      if (audioRef.current) audioRef.current.pause();
      stopSynth();
      setIsPlaying(false);
      return;
    }

    userPausedRef.current = false;

    if (!mp3FailedAll && audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : ducked ? 0.1 : 0.65;
      audioRef.current.muted = isMuted;
      audioRef.current
        .play()
        .then(() => {
          setUsingSynth(false);
          setIsPlaying(true);
        })
        .catch(() => {
          setUsingSynth(true);
          setIsPlaying(true);
          startSynth();
        });
      return;
    }

    setUsingSynth(true);
    setIsPlaying(true);
    startSynth();
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const handleAudioError = () => {
    if (candidateIdx + 1 < MUSIC_CANDIDATES.length) {
      setCandidateIdx((prev) => prev + 1);
    } else {
      setMp3FailedAll(true);
      if (isPlayingRef.current || !userPausedRef.current) {
        // Keep silent until user interacts if blocked, or start synth if already unlocked
        if (isPlayingRef.current) {
          setUsingSynth(true);
          startSynth();
        }
      }
    }
  };

  return (
    <>
      {currentSrc && (
        <audio
          ref={audioRef}
          src={currentSrc}
          loop
          autoPlay
          playsInline
          preload="auto"
          onError={handleAudioError}
          onPlay={() => {
            setUsingSynth(false);
            setIsPlaying(true);
          }}
          onPause={() => {
            if (!usingSynth) setIsPlaying(false);
          }}
        />
      )}

      <div
        data-music-control="true"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-[#f59eae]/20 bg-[#1b131b]/90 px-2.5 py-2 shadow-2xl backdrop-blur-md transition-all duration-200 hover:border-[#f59eae]/40 sm:bottom-5 sm:right-5"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e86f86] text-[#fff8f9] transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>

        <div
          className={`flex items-center gap-2.5 overflow-hidden pr-1 transition-all duration-200 ${
            expanded ? 'max-w-[200px]' : 'max-w-[140px] sm:max-w-[170px]'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Disc3
                className={`h-3.5 w-3.5 shrink-0 text-[#e8c88c] ${isPlaying ? 'animate-spin-slow' : ''}`}
              />
              <span className="truncate text-xs font-medium text-[#faf4f2]">
                {!mp3FailedAll ? 'm.mp3' : usingSynth ? 'Chime Loop' : KEEPSAKE_CONFIG.musicLabel}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#c2b1b8]">
              {isPlaying ? (
                <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                  <span className="eq-bar-1 h-2.5 w-[2px] rounded-full bg-[#e86f86]" />
                  <span className="eq-bar-2 h-2.5 w-[2px] rounded-full bg-[#f59eae]" />
                  <span className="eq-bar-3 h-2.5 w-[2px] rounded-full bg-[#e8c88c]" />
                </span>
              ) : (
                <Music className="h-2.5 w-2.5" />
              )}
              <span className="whitespace-nowrap">
                {isPlaying ? (ducked ? 'Softened for video' : 'Playing on loop') : 'Tap anywhere to play'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#c2b1b8] transition-colors hover:bg-white/10 hover:text-[#faf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-[#e86f86]" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </>
  );
}
