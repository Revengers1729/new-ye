import { useEffect, useState } from 'react';
import { Heart, Mail, MailOpen, Send, Trash2 } from 'lucide-react';
import {
  INITIAL_WISHES,
  KEEPSAKE_CONFIG,
  LITTLE_NOTE_CARDS,
  WishItem,
} from '../data/keepsakeData';
import { triggerHeartBurst, triggerHeartShower } from './HeartCanvas';

const WISHES_STORAGE_KEY = 'hello2027_wishes_v1';

export function InteractiveExtras() {
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  const [wishes, setWishes] = useState<WishItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHES_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as WishItem[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_WISHES;
  });

  const [wishDraft, setWishDraft] = useState('');
  const [wishAuthor, setWishAuthor] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // ignore storage errors
    }
  }, [wishes]);

  const toggleFlip = (id: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const opening = !flippedIds.includes(id);
    if (opening) {
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
    }
    setFlippedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleOpenEnvelope = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !envelopeOpen;
    setEnvelopeOpen(next);
    if (next) {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      triggerHeartShower(36);
    }
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishDraft.trim();
    if (!trimmed) return;
    const newWish: WishItem = {
      id: `user-${Date.now()}`,
      text: trimmed,
      author: wishAuthor.trim() || 'A 2027 Wish',
      isUserAdded: true,
    };
    setWishes((prev) => [newWish, ...prev]);
    setWishDraft('');
    setWishAuthor('');
    triggerHeartShower(28);
  };

  const handleDeleteWish = (id: string) => {
    setWishes((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <>
      {/* Section 1: Flip Cards — Little Things */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#e8c88c]">Tap any card to flip</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#faf4f2] sm:text-4xl [text-wrap:balance]">
              Little things worth appreciating.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#c2b1b8]">
              Nothing overly dramatic—just the honest, everyday reasons you make life genuinely easier to enjoy.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LITTLE_NOTE_CARDS.map((card) => {
              const isFlipped = flippedIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={(e) => toggleFlip(card.id, e)}
                  className="flip-scene h-48 w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120c12] rounded-2xl"
                >
                  <div className={`flip-card relative h-full w-full ${isFlipped ? 'is-flipped' : ''}`}>
                    {/* Front */}
                    <div className="flip-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1b131b] p-6 transition-colors hover:border-[#f59eae]/40">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#e8c88c]">{card.frontHint}</span>
                        <Heart className="h-4 w-4 text-[#e86f86]/75" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-medium tracking-tight text-[#faf4f2]">
                          {card.frontLabel}
                        </h3>
                      </div>
                    </div>

                    {/* Back */}
                    <div className="flip-face flip-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#f59eae]/40 bg-gradient-to-br from-[#2a1722] to-[#1b131b] p-6">
                      <Heart className="h-4 w-4 fill-[#e86f86] text-[#e86f86]" />
                      <p className="text-sm leading-relaxed text-[#faf4f2]">{card.message}</p>
                      <span className="text-xs text-[#f59eae]">{card.frontLabel}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: 2027 Wish Jar */}
      <section id="wishes" className="scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#e8c88c]">2027 wish jar</p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#faf4f2] sm:text-4xl [text-wrap:balance]">
                Drop a wish for the year ahead.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#c2b1b8]">
                A place to stash small hopes, plans, or random goals for 2027. Wishes you add stay saved right here on your device.
              </p>

              <form onSubmit={handleAddWish} className="mt-7 space-y-3 rounded-2xl border border-white/10 bg-[#1b131b] p-5">
                <div>
                  <label htmlFor="wish-text" className="sr-only">
                    Write your wish for 2027
                  </label>
                  <textarea
                    id="wish-text"
                    rows={3}
                    maxLength={180}
                    value={wishDraft}
                    onChange={(e) => setWishDraft(e.target.value)}
                    placeholder="Something you hope happens in 2027..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#120c12] px-4 py-3 text-sm text-[#faf4f2] placeholder-[#8f7f86] focus:border-[#f59eae]/60 focus:outline-none focus:ring-2 focus:ring-[#f59eae]/25"
                  />
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="wish-author" className="sr-only">
                    Short label or name
                  </label>
                  <input
                    id="wish-author"
                    type="text"
                    maxLength={28}
                    value={wishAuthor}
                    onChange={(e) => setWishAuthor(e.target.value)}
                    placeholder="Label (optional)"
                    className="flex-1 rounded-full border border-white/10 bg-[#120c12] px-4 py-2.5 text-sm text-[#faf4f2] placeholder-[#8f7f86] focus:border-[#f59eae]/60 focus:outline-none focus:ring-2 focus:ring-[#f59eae]/25"
                  />
                  <button
                    type="submit"
                    disabled={!wishDraft.trim()}
                    className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#e86f86] px-5 py-2.5 text-sm font-medium text-white transition-all duration-150 hover:bg-[#ef7e94] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Add wish</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {wishes.map((wish) => (
                <div
                  key={wish.id}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1b131b]/85 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#e8c88c]/35"
                >
                  <p className="font-display text-lg leading-snug text-[#faf4f2]">“{wish.text}”</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3">
                    <span className="text-xs text-[#e8c88c]">{wish.author}</span>
                    {wish.isUserAdded ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteWish(wish.id)}
                        aria-label="Remove wish"
                        className="rounded-full p-1 text-[#c2b1b8] transition-colors hover:bg-white/10 hover:text-[#faf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <Heart className="h-3.5 w-3.5 text-[#e86f86]/70" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive Wax-Seal Envelope Note */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="text-center">
            <p className="text-xs font-medium text-[#e8c88c]">One last thing</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#faf4f2] sm:text-4xl">
              {KEEPSAKE_CONFIG.envelopeTitle}
            </h2>
          </div>

          <div className="mt-10">
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="group relative mx-auto flex w-full max-w-xl flex-col items-center justify-center rounded-3xl border border-[#f59eae]/25 bg-gradient-to-b from-[#231721] to-[#191118] px-6 py-10 text-center shadow-[0_24px_55px_-28px_rgba(232,111,134,0.45)] transition-all duration-300 hover:border-[#f59eae]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59eae]"
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-full border border-[#f59eae]/40 bg-[#e86f86] text-white shadow-lg transition-transform duration-300 ${
                  envelopeOpen ? 'scale-95' : 'animate-soft-beat group-hover:scale-105'
                }`}
              >
                {envelopeOpen ? <MailOpen className="h-7 w-7" /> : <Mail className="h-7 w-7" />}
              </div>

              <span className="mt-4 text-sm font-medium text-[#faf4f2]">
                {envelopeOpen ? 'Tap to fold the note back' : 'Tap the seal to open the note'}
              </span>
              <span className="mt-1 text-xs text-[#c2b1b8]">
                {envelopeOpen ? 'Happy New Year 2027' : 'Short, simple, and meant genuinely'}
              </span>
            </button>

            {envelopeOpen && (
              <div className="animate-modal-enter mx-auto mt-6 max-w-xl rounded-3xl border border-[#e8c88c]/25 bg-[#1e151d] p-7 text-left shadow-2xl sm:p-9">
                <p className="font-display text-2xl font-medium text-[#faf4f2]">
                  {KEEPSAKE_CONFIG.recipientName
                    ? `Hey ${KEEPSAKE_CONFIG.recipientName},`
                    : KEEPSAKE_CONFIG.envelopeGreeting}
                </p>

                <div className="mt-5 space-y-4 text-sm leading-7 text-[#ddd0d5] sm:text-[15px]">
                  {KEEPSAKE_CONFIG.envelopeParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <p className="font-display text-base italic text-[#f59eae]">
                    {KEEPSAKE_CONFIG.envelopeSignOff}
                  </p>
                  <Heart className="h-5 w-5 shrink-0 fill-[#e86f86] text-[#e86f86]" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
