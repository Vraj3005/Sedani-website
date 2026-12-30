# Sedani Digital homepage

Two responsive homepage designs share the same content, photography and compiled Tailwind CSS.

| Edition | Entry file | Preview path |
| --- | --- | --- |
| Noir (default) | [index.html](index.html) | `/` |
| White | [white/index.html](white/index.html) | `/white/` |

## Preview

Use the repository root as the static site directory. Open either entry file directly, or run `python3 -m http.server 8000 --bind 127.0.0.1` from the root and visit [Noir](http://127.0.0.1:8000/) or [White](http://127.0.0.1:8000/white/). No installation, build command or JavaScript runtime is needed.

## Review notes

- Use a recent Chromium browser for the full scroll sequence. Reduced motion and browsers without CSS view timelines use simpler layouts.
- Product and legal links retain their original destinations. FinTax24 returned HTTP 526 during the link check.
- The employment heading retains the source spelling “Digial” pending editorial review.

## Assets

The `assets/` directory separates brand marks, team and workplace photos, community photos, illustrations, styles, fonts and licenses. The shared utility stylesheet was compiled with Tailwind CSS 4.1.18.
