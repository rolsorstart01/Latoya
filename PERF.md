## Performance pass, 2026-12-31, branch perf-pass-2026-12-31

Conditions: byte count of local images each page asks for (no browser available). Command: `staticimg.py measure .` (counts eager `<img>` and CSS backgrounds; "all" includes lazy images). Measured, not estimated.

| Page | Eager images before | After | All images before | After |
|---|---|---|---|---|
| Home | 75.0 MB | 2.4 MB | 75.0 MB | 2.4 MB |
| Gallery | 9.6 MB | 0.4 MB | 259.8 MB | 2.8 MB |
| Menu | 9.6 MB | 0.4 MB | 9.6 MB | 0.4 MB |
| Contact | 9.6 MB | 0.4 MB | 9.6 MB | 0.4 MB |

Kept
- Every photo over 200 KB now has a resized copy (`*-opt.jpg`, longest side 1400 px, JPEG quality 80, progressive, EXIF rotation applied) and the pages point at it. 17 photos: 276 MB to 3.2 MB. Originals are still in the repo, untouched.
- `brunch.PNG` (no transparency) served as JPEG: 510 KB to under 200 KB.
- Home slider: only the first slide keeps `fetchpriority="high"`, so the hero and first slide are not competing with seven others.

Not changed (layout and motion untouched): fonts, CSS, JS, slider behaviour.

Found, not fixed: pages link `/assets/images/logos/Insta.png` but the file is `insta.png`. Vercel paths are case-sensitive, so the Instagram icon is likely broken on the live site.

Next: WebP/AVIF copies with `srcset` would save roughly another 30 to 40 percent (estimate).

## Slider and reviews update (asked for on Dec 31)

- About Us photo slider glitch fixed. Cause: `css/style.css` caps `.about-image img` at 450 px wide, which also hit the slider photos, so each photo was narrower than its slot and the slides drifted and showed two photos at once. The slider's wrapper also collapsed, so the slider showed as a narrow strip instead of the 60% width (100% on phones) its CSS asks for.
- Both the photos and the reviews now run on `js/carousel.js`: drag with a mouse, swipe on a phone (vertical swipes still scroll the page), arrow keys, dots and previous/next buttons, an endless loop and autoplay that pauses on hover, drag, focus, off screen and in a hidden tab. No autoplay for people who ask for reduced motion. Only `transform` and `opacity` animate (expo-out, 900 ms). Without JavaScript the old CSS versions still show.
- Removed a preload for `DSC03747.jpg`, a photo that isn't in the repo (it returned 404 on every visit).
- Checked in headless Chrome at 390 px and 1440 px: drag, touch swipe, buttons, wrap-around and autoplay all move one slide; no script errors.
