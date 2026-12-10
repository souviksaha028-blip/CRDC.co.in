# Kutila Uchen Calligraphic

A broad-pen calligraphic font built from your "Kutila / Uchen — Latin type study" sheet.
Every letter A–Z and a–z is traced from that drawing. Numbers 0–9 and punctuation
(. , : ; - ' " ‘ ’ ! ? & ( ) / @) are drawn with a simulated broad pen held at 35° so they match.

## Use on a website
```css
@font-face {
  font-family: "Kutila Uchen Calligraphic";
  src: url("/fonts/KutilaUchenCalligraphic-Regular.woff2") format("woff2");
  font-display: swap;
}
h1, h2, .lead { font-family: "Kutila Uchen Calligraphic", serif; }
```
Best at 24px and above.

## Swash capitals
The font also has 26 swash capitals traced from the "L.F.D." alphabet plate (Lewis F. Day, c. 1900, `swash_source.jpg`).
They replace the standard capitals when the OpenType feature `swsh` (or `ss01` / `salt`) is on:
```css
h1 { font-feature-settings: "swsh" 1; }                 /* whole heading in swash caps */
p.intro::first-letter {                                 /* swash drop cap */
  font-feature-settings: "swsh" 1; float: left; font-size: 4em; line-height: .8; margin: .1em .12em 0 0;
}
```
They're drawn heavier and narrower than the standard capitals, so use them for titles and opening letters, not body text.

## Files
- `KutilaUchenCalligraphic-Regular.woff2`: for websites
- `KutilaUchenCalligraphic-Regular.otf` / `.ttf`: to install on a computer
- `build.py` + `segment.py` + `segment_swash.py`: rebuild the font from `study.png` and `swash_source.jpg` (run the two segment scripts first)

## Known limits (prototype)
- The letters are traced from a 1536×1024 image, so the edges are slightly soft. A higher-resolution scan (300+ dpi) gives a sharper font.
- No kerning yet. Spacing is automatic.
