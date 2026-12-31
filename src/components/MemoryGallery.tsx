import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, ImagePlus, Maximize2, X } from 'lucide-react';
import {
  MEMORY_ITEMS,
  MemoryCategory,
  MemoryItem,
  resolveCandidatePaths,
} from '../data/keepsakeData';
import { triggerHeartBurst } from './HeartCanvas';

const LIKES_STORAGE_KEY = 'hello2027_memory_likes';

/**
 * Automatically loads ./photos/{index}.(jpg|png|jpeg|webp) if placed in public/photos/,
 * otherwise gracefully renders the built-in aesthetic fallback photo.
 */
function useSmartPhotoUrl(photoIndex: number, fallbackSrc: string) {
  const [src, setSrc] = useState<string>(fallbackSrc);
  const [isCustom, setIsCustom] = useState(false);

  useEffect(() => {
    let active = true;
    const candidates = resolveCandidatePaths(photoIndex);

    const tryLoad = (idx: number) => {
      if (!active || idx >= candidates.length) {
        return;
      }
      const candidateUrl = candidates[idx];
      const img = new Image();
      img.onload = () => {
        if (!active) return;
        setSrc(candidateUrl);
        setIsCustom(true);
      };
      img.onerror = () => {
        tryLoad(idx + 1);
      };
      img.src = candidateUrl;
    };

    tryLoad(0);
    return () => {
      active = false;
    };
  }, [photoIndex, fallbackSrc]);

  return { src, isCustom };
}

interface MemoryCardProps {
  item: MemoryItem;
  liked: boolean;
  onToggleLike: (id: number, e: React.MouseEvent<HTMLButtonElement>) => void;
  onOpen: (item: MemoryItem, resolvedSrc: string) => void;
  featured?: boolean;
}

function MemoryCard({ item, liked, onToggleLike, onOpen, featured }: MemoryCardProps) {
  const { src, isCustom } = useSmartPhotoUrl(item.photoIndex, item.fallbackSrc);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1b131b]/90 p-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#f59eae]/40 hover:shadow-[0_18px_45px_-18px_rgba(232,111,134,0.32)] sm:p-4 ${item.tiltClass} hover:rotate-0 ${featured ? 'md:col-span-2 md:flex-row md:gap-5' : ''}`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(item, src)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(item, src);
          }
        }}
        aria-label={`View memory: ${item.title}`}
        className={`relative cursor-pointer overflow-hidden rounded-xl bg-[#251a24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae] ${featured ? 'aspect-[4/3] md:w-[58%] md:shrink-0' : 'aspect-[4/3] w-full'}`}
      >
        {!imgFailed ? (
          <img
            src={src}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${item.objectPosition ?? 'object-center'}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2a1a26] to-[#1a1119] p-4 text-center">
            <ImagePlus className="h-7 w-7 text-[#e86f86]/70" />
            <span className="mt-2 text-xs text-[#c2b1b8]">photos/{item.photoIndex}.jpg</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

        <div className="pointer-events-none absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
          <Maximize2 className="h-3.5 w-3.5" />
        </div>
      </div>

      <div className={`flex flex-1 flex-col justify-between pt-3.5 ${featured ? 'md:pt-1' : ''}`}>
        <div>
          <div className="flex items-center gap-2 text-xs text-[#c2b1b8]">
            <span>{`0${item.photoIndex}`}</span>
            <span aria-hidden="true">·</span>
            <span>{item.dateLabel}</span>
            {!isCustom && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#e8c88c]/90">photos/{item.photoIndex}.jpg</span>
              </>
            )}
          </div>
          <h3 className="mt-1.5 font-display text-xl font-medium tracking-tight text-[#faf4f2]">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#c2b1b8]">{item.caption}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
          <span className="text-xs text-[#c2b1b8]">{item.locationLabel}</span>
          <button
            type="button"
            onClick={(e) => onToggleLike(item.id, e)}
            aria-label={liked ? `Unlike ${item.title}` : `Heart ${item.title}`}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae] ${
              liked
                ? 'bg-[#e86f86]/20 text-[#ffbac7]'
                : 'bg-white/[0.05] text-[#c2b1b8] hover:bg-[#e86f86]/15 hover:text-[#faf4f2]'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                liked ? 'scale-110 fill-[#e86f86] text-[#e86f86]' : ''
              }`}
            />
            <span>{liked ? 'Saved' : 'Heart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function MemoryGallery() {
  const [filter, setFilter] = useState<MemoryCategory>('all');
  const [likedIds, setLikedIds] = useState<number[]>(() => {
    try {
      const saved = window.localStorage.getItem(LIKES_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as number[];
    } catch {
      // ignore storage errors
    }
    return [1, 3];
  });

  const [lightboxState, setLightboxState] = useState<{ item: MemoryItem; src: string } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // ignore storage errors
    }
  }, [likedIds]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return MEMORY_ITEMS;
    if (filter === 'favorites') {
      return MEMORY_ITEMS.filter((item) => likedIds.includes(item.id) || item.category === 'favorites');
    }
    return MEMORY_ITEMS.filter((item) => item.category === filter);
  }, [filter, likedIds]);

  const handleToggleLike = (id: number, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const isAdding = !likedIds.includes(id);
    if (isAdding) {
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    }
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxState(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const idx = MEMORY_ITEMS.findIndex((m) => m.id === lightboxState.item.id);
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % MEMORY_ITEMS.length
            : (idx - 1 + MEMORY_ITEMS.length) % MEMORY_ITEMS.length;
        const nextItem = MEMORY_ITEMS[nextIdx];
        setLightboxState({ item: nextItem, src: nextItem.fallbackSrc });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxState]);

  const navigateLightbox = (dir: 1 | -1) => {
    if (!lightboxState) return;
    const idx = MEMORY_ITEMS.findIndex((m) => m.id === lightboxState.item.id);
    const nextItem = MEMORY_ITEMS[(idx + dir + MEMORY_ITEMS.length) % MEMORY_ITEMS.length];
    const probe = resolveCandidatePaths(nextItem.photoIndex)[0];
    const img = new Image();
    img.onload = () => setLightboxState({ item: nextItem, src: probe });
    img.onerror = () => setLightboxState({ item: nextItem, src: nextItem.fallbackSrc });
    img.src = probe;
  };

  return (
    <section id="memories" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#e8c88c]">Photo memories · 01 to 06</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#faf4f2] sm:text-4xl [text-wrap:balance]">
              Six frames worth keeping close.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#c2b1b8]">
              Drop <span className="font-mono text-xs text-[#faf4f2]">1.jpg</span> through{' '}
              <span className="font-mono text-xs text-[#faf4f2]">6.jpg</span> (or <span className="font-mono text-xs text-[#faf4f2]">.png</span>) inside{' '}
              <span className="font-mono text-xs text-[#faf4f2]">public/photos/</span> and they appear right here automatically.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#1b131b] p-1">
            {(
              [
                { id: 'all', label: 'All Moments' },
                { id: 'favorites', label: 'Favorites' },
                { id: 'candid', label: 'Candid' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae] ${
                  filter === tab.id
                    ? 'bg-[#e86f86] text-[#fff8f9]'
                    : 'text-[#c2b1b8] hover:text-[#faf4f2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <MemoryCard
              key={item.id}
              item={item}
              featured={filter === 'all' && idx === 0}
              liked={likedIds.includes(item.id)}
              onToggleLike={handleToggleLike}
              onOpen={(openedItem, resolvedSrc) => setLightboxState({ item: openedItem, src: resolvedSrc })}
            />
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxState.item.title}
          onClick={() => setLightboxState(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-enter relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#191118] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxState(null)}
              aria-label="Close photo viewer"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[4/3] w-full bg-black sm:aspect-[16/10]">
              <img
                src={lightboxState.src}
                alt={lightboxState.item.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />

              <button
                type="button"
                onClick={() => navigateLightbox(-1)}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => navigateLightbox(1)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#c2b1b8]">
                  <span>{`Frame 0${lightboxState.item.photoIndex}`}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lightboxState.item.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lightboxState.item.locationLabel}</span>
                </div>
                <h3 className="mt-1 font-display text-2xl font-medium text-[#faf4f2]">
                  {lightboxState.item.title}
                </h3>
                <p className="mt-1 max-w-xl text-sm text-[#c2b1b8]">{lightboxState.item.caption}</p>
              </div>

              <button
                type="button"
                onClick={(e) => handleToggleLike(lightboxState.item.id, e)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae] ${
                  likedIds.includes(lightboxState.item.id)
                    ? 'bg-[#e86f86] text-white'
                    : 'border border-white/15 bg-white/5 text-[#faf4f2] hover:bg-[#e86f86]/20'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${likedIds.includes(lightboxState.item.id) ? 'fill-current' : ''}`}
                />
                <span>{likedIds.includes(lightboxState.item.id) ? 'Saved' : 'Heart this'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
