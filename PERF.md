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
