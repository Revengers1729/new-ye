# Hello 2027 — New Year Keepsake

An animated, interactive New Year keepsake website featuring:
- Ambient floating heart & warm sparkle canvas (plus click-anywhere heart bursts & midnight fireworks)
- Live New Year 2027 countdown timer with a **Preview midnight** celebration button
- Cute photo memories gallery (`1` to `6`) with lightbox viewer and heart toggles
- Dedicated cinema video player for `00.mp4` (with automatic background music ducking)
- Continuous looping music player for `m.mp3` (with a soft chime fallback if `m.mp3` isn't added yet)
- 3D flip-to-reveal appreciation cards, persistent 2027 Wish Jar, and interactive wax-seal envelope note

## How to add your own photos, video & song

Before publishing on GitHub, drop your media files into the `public/` folder:

```text
public/
├── 00.mp4            <-- Your featured video
├── m.mp3             <-- Your background song (loops continuously)
└── photos/
    ├── 1.jpg         <-- (or 1.png / 1.jpeg / 1.webp)
    ├── 2.jpg         <-- (or 2.png / 2.jpeg / 2.webp)
    ├── 3.jpg         <-- (or 3.png / 3.jpeg / 3.webp)
    ├── 4.jpg         <-- (or 4.png / 4.jpeg / 4.webp)
    ├── 5.jpg         <-- (or 5.png / 5.jpeg / 5.webp)
    └── 6.jpg         <-- (or 6.png / 6.jpeg / 6.webp)
```

*(Note: Putting `00.mp4` or `m.mp3` inside `public/photos/` also works — the site checks both locations automatically!)*

## Customize text & captions

Open `src/data/keepsakeData.ts` to edit:
- Recipient name (`recipientName`)
- Photo titles, captions, dates, and locations
- Flip card notes & default wishes
- The note inside the envelope

## Deploy on GitHub Pages

1. Push this project to a GitHub repository (`main` branch).
2. In your repository on GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. GitHub will automatically run `.github/workflows/deploy.yml` and give you a live shareable link!
