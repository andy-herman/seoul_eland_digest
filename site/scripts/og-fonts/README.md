# Share-card fonts

Used only at build time by `src/integrations/shareCards.mjs` to draw the
per-article share images in `/og/`. They are never sent to readers.

| File | Source | Licence |
| --- | --- | --- |
| `Newsreader-SemiBold.ttf`, `Newsreader-Bold.ttf` | Newsreader (Production Type), google/fonts, variable font instanced at opsz 72, weights 650 and 700 | SIL OFL 1.1, `Newsreader-OFL.txt` |
| `GowunBatang-Bold.ttf` | Gowun Batang Bold (Yanghee Ryu), google/fonts | SIL OFL 1.1, `GowunBatang-OFL.txt` |
| `Pretendard-Bold.ttf` | Pretendard Variable instanced at weight 700 | SIL OFL 1.1, `/public/fonts/Pretendard-OFL.txt` |
| `NotoSerifJP-Bold.ttf` | Noto Serif JP (Google), google/fonts, variable font instanced at weight 700 | SIL OFL 1.1, `NotoSerifJP-OFL.txt` |

The first four are subset to Latin, Latin-1 and Latin Extended-A plus the 2,350 KS X 1001
Hangul syllables and compatibility jamo, which keeps them small. U+2011
(non-breaking hyphen) is mapped to the ordinary hyphen glyph so that "E-Land"
and scorelines like "0-2" never split across lines. A Korean title that uses a
syllable outside KS X 1001 would draw that syllable as a blank; widen the subset
if that ever happens.

Noto Serif JP draws the Japanese edition's cards. It is subset to Latin, the
Japanese punctuation, hiragana, katakana and full-width forms, and the 6,355
JIS X 0208 kanji, with the same U+2011 mapping. A kanji outside JIS X 0208
would draw as a blank; add it to the subset if that happens.
