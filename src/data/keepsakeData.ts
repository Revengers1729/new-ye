import fallback1 from '../assets/images/memory_golden_hour_1798717651814.jpg';
import fallback2 from '../assets/images/memory_coffee_date_1798717651291.jpg';
import fallback3 from '../assets/images/memory_sparklers_1798717652252.jpg';
import fallback4 from '../assets/images/memory_flower_bouquet_1798717651974.jpg';
import fallback5 from '../assets/images/memory_winter_lights_1798717651487.jpg';
import fallback6 from '../assets/images/memory_city_lights_1798717651534.jpg';

export type MemoryCategory = 'all' | 'candid' | 'favorites';

export interface MemoryItem {
  id: number;
  title: string;
  caption: string;
  dateLabel: string;
  locationLabel: string;
  category: Exclude<MemoryCategory, 'all'>;
  fallbackSrc: string;
  /** File base number inside public/photos/ (looks for 1.jpg, 1.png, 1.jpeg, 1.webp) */
  photoIndex: number;
  /** Subtle polaroid tilt on desktop hover/rest */
  tiltClass: string;
  objectPosition?: string;
}

export interface LittleNoteCard {
  id: number;
  frontLabel: string;
  frontHint: string;
  message: string;
}

export interface WishItem {
  id: string;
  text: string;
  author: string;
  isUserAdded?: boolean;
}

/**
 * Easy customization section:
 * Update the name, intro lines, note, and captions below before pushing to GitHub.
 */
export const KEEPSAKE_CONFIG = {
  brandTitle: 'Hello 2027',
  targetYear: 2027,
  /** ISO string in local timezone (no trailing Z so it matches the viewer's midnight!) */
  targetDateIso: '2027-01-01T00:00:00',
  heroKicker: 'December 31, 2026 · A little year-end pause',
  heroHeadline: 'A quiet little thank you for making this year brighter.',
  heroLead:
    'Nothing over the top—just a handful of favorite frames, a short reel, good music, and a few reasons 2026 was genuinely better with you around.',
  /** Optional first name to personalize the envelope note (leave blank for a warm general greeting) */
  recipientName: '',
  envelopeTitle: 'Before the clock strikes twelve',
  envelopeGreeting: 'Hey,',
  envelopeParagraphs: [
    'We do not always stop to say it out loud, but having you around made the ordinary days this year noticeably lighter, funnier, and a whole lot warmer.',
    'Here is to fewer rushed mornings, more spontaneous coffee stops, louder laughs over nothing important, and another year of memories worth saving.',
    'Hope 2027 brings you calm mornings, good surprises, and everything you have been quietly wishing for.',
  ],
  envelopeSignOff: 'Happy New Year, always cheering for you.',
  videoTitle: 'One reel to replay',
  videoSubtitle: 'A favorite clip saved just for this page. Turn the sound up—the background song pauses gently on its own.',
  musicLabel: 'New Year Soundtrack',
  footerLine: 'Made thoughtfully for the turn of the year · 2026 to 2027',
};

/**
 * Photo memories mapped to public/photos/1.(jpg|png|jpeg|webp) ... 6.(jpg|png|jpeg|webp).
 * Built-in fallback images display until you drop your real files into public/photos/.
 */
export const MEMORY_ITEMS: MemoryItem[] = [
  {
    id: 1,
    photoIndex: 1,
    title: 'Golden hour outlook',
    caption: 'The kind of evening where nobody checked their phone once and the sky just kept getting better.',
    dateLabel: 'Late Summer',
    locationLabel: 'Hillside View',
    category: 'favorites',
    fallbackSrc: fallback1,
    tiltClass: 'md:-rotate-1',
  },
  {
    id: 2,
    photoIndex: 2,
    title: 'Slow coffee morning',
    caption: 'Good caffeine, unhurried conversations, and splitting the last flaky bite.',
    dateLabel: 'Sunday Morning',
    locationLabel: 'Corner Café',
    category: 'candid',
    fallbackSrc: fallback2,
    tiltClass: 'md:rotate-1',
  },
  {
    id: 3,
    photoIndex: 3,
    title: 'Sparkler energy',
    caption: 'Tiny lights, chilly air, and that effortless laugh that instantly makes a photo feel alive.',
    dateLabel: 'December Night',
    locationLabel: 'Rooftop',
    category: 'favorites',
    fallbackSrc: fallback3,
    tiltClass: 'md:-rotate-[0.8deg]',
  },
  {
    id: 4,
    photoIndex: 4,
    title: 'Simple little joys',
    caption: 'No big occasion needed—just fresh flowers by the window and a calm afternoon.',
    dateLabel: 'Spring Day',
    locationLabel: 'By the Window',
    category: 'candid',
    fallbackSrc: fallback4,
    tiltClass: 'md:rotate-[1.2deg]',
  },
  {
    id: 5,
    photoIndex: 5,
    title: 'Walks under the lights',
    caption: 'When the streets glow gold and an ordinary walk suddenly turns into a core memory.',
    dateLabel: 'Winter Walk',
    locationLabel: 'Old Lane',
    category: 'candid',
    fallbackSrc: fallback5,
    tiltClass: 'md:-rotate-1',
  },
  {
    id: 6,
    photoIndex: 6,
    title: 'To one more great year',
    caption: 'String lights overhead, everyone laughing at the same joke, and midnight getting closer.',
    dateLabel: 'Year End',
    locationLabel: 'Terrace Night',
    category: 'favorites',
    fallbackSrc: fallback6,
    tiltClass: 'md:rotate-[0.8deg]',
    objectPosition: 'object-left',
  },
];

export const LITTLE_NOTE_CARDS: LittleNoteCard[] = [
  {
    id: 1,
    frontLabel: '01. Your laugh',
    frontHint: 'Tap to reveal',
    message: 'Easily the quickest way to turn a slow, tired day completely around without even trying.',
  },
  {
    id: 2,
    frontLabel: '02. Easy company',
    frontHint: 'Tap to reveal',
    message: 'Sitting in silence feels just as comfortable as talking for three straight hours.',
  },
  {
    id: 3,
    frontLabel: '03. The small details',
    frontHint: 'Tap to reveal',
    message: 'You somehow remember the tiny things people mention in passing—that is genuinely rare.',
  },
  {
    id: 4,
    frontLabel: '04. Good energy',
    frontHint: 'Tap to reveal',
    message: 'Zero unnecessary drama, honest vibes, and a calm way of handling chaotic days.',
  },
  {
    id: 5,
    frontLabel: '05. Playlist & plans',
    frontHint: 'Tap to reveal',
    message: 'Whether it is a late-night drive or a random snack run, everything ends up more fun.',
  },
  {
    id: 6,
    frontLabel: '06. Ahead in 2027',
    frontHint: 'Tap to reveal',
    message: 'Looking forward to filling up six more photo slots and making even better stories this year.',
  },
];

export const INITIAL_WISHES: WishItem[] = [
  {
    id: 'w1',
    text: 'Peaceful mornings, great sleep, and coffee that hits just right every single time.',
    author: 'For 2027',
  },
  {
    id: 'w2',
    text: 'At least two spontaneous trips with way too many blurry, happy photos.',
    author: 'Travel Wish',
  },
  {
    id: 'w3',
    text: 'Loud laughter around the table with people who always show up.',
    author: 'Good Times',
  },
  {
    id: 'w4',
    text: 'Every quiet goal you worked hard for turning into something you are proud of.',
    author: 'Big Hope',
  },
];

export const MARQUEE_PHRASES = [
  'Happy New Year 2027',
  'Saved Moments',
  'Good Music Only',
  'Little Things Matter',
  'Here Is To Next Year',
  'More Laughs Ahead',
];

export function resolveCandidatePaths(photoIndex: number): string[] {
  return [
    `./photos/${photoIndex}.jpg`,
    `./photos/${photoIndex}.png`,
    `./photos/${photoIndex}.jpeg`,
    `./photos/${photoIndex}.webp`,
    `./photos/${photoIndex}.JPG`,
    `./photos/${photoIndex}.PNG`,
  ];
}
