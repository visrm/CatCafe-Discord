# Self-hosted fonts

These fonts are bundled (latin subset, woff2) so production builds never fetch
them from Google Fonts at build time. Google occasionally returns font URLs
without a file extension, which crashes `next/font/google` on some builds
(see vercel/next.js#99114). They're loaded in `src/app/layout.tsx` with
`next/font/local`.

| Font | Weights used | License |
| --- | --- | --- |
| Fredoka | 500, 600, 700 | SIL OFL 1.1 — `OFL-Fredoka.txt` |
| Space Grotesk | 400, 500, 600 | SIL OFL 1.1 — `OFL-Space-Grotesk.txt` |
| IBM Plex Mono | 500, 600 | SIL OFL 1.1 — `OFL-IBM-Plex-Mono.txt` |

To add a weight, copy the matching `*-latin-<weight>-normal.woff2` from the
`@fontsource/<font-name>` npm package and list it in `layout.tsx`.
