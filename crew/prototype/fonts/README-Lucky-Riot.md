# Lucky Riot typography

The title is hand-lettered in marquee.js. The UI uses Jua for Korean display labels, Lilita One and Fredoka for short Latin labels, and Riot Text for longer explanations. Platform glyph fallback is used for unlisted characters in player names.

- Riot Display is a glyph subset of Jua-Regular.ttf in this directory. See OFL-Jua.txt.
- Riot Text is a renamed glyph subset of [Pretendard SemiBold](https://github.com/orioncactus/pretendard). See OFL-Pretendard.txt. [Upstream font](https://raw.githubusercontent.com/orioncactus/pretendard/main/packages/pretendard/dist/web/static/woff2/Pretendard-SemiBold.woff2).
- Keep the original licenses alongside the fonts. Rebuild both subsets after changing UI copy with `python3 tools/pack_type.py /path/to/Pretendard-SemiBold.woff2` using fontTools and Brotli.
