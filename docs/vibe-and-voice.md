# Vibe and voice

What the site should feel and sound like. Read it before designing anything or writing any visible words.

**Last updated:** 2026-12-29. Rebuilt on that date from `docs/decisions.md`, the code and old PRs: the original lived in the
old Claude project and couldn't be read. Quotes are Morgan's, as recorded in `decisions.md` or on the site.

**What it is:** Morgan's "personal replacement for social media (inspired by the IndieWeb, Neocities, etc.)". Old web spirit,
modern craft: retro is welcome; broken, inaccessible or untested isn't.

## Design pillars

The old doc numbered them, and the repo still cites a few numbers. Pillars 6 and 7 are certain, 9 is close, and the rest of the
numbering is lost.

- **Night is home** (6). Dark is the default and the design target. Brighter looks are the visitor's choice, never the landing
  state. Whites are lamp-lit cream. No light theme.
- **Cultivate an atmosphere** (7). Set a vibe and reward people for noticing. Easter eggs are quiet, discoverable, never in
  the way and never at the cost of accessibility.
- **One surface each** (cited as 9). A thing sits on one surface: no stacked sheets, no decoration over text.
- **Not sterile.** "We don't want this website to feel sterile." Plain boxes are the warning sign. The other ditch is "a bit
  much": too busy, layered paper, too much handwriting.
- **Nimble, not enterprise.** Best practice yes, overhead no. A check earns its place if it runs itself and only speaks up when
  something is wrong. Nothing should need tending.

Older pillars survive only as headings in `ideas-later.md` §4, which was grouped by them. The wording here is inferred:

- **Alive:** the site changes on its own, from real data.
- **Visitors take part:** people can leave something behind.
- **Playful to navigate:** moving around is part of the fun; ← → always change page.

`[TODO: Morgan]` anything missing or wrong here, and the original wording if the old doc turns up.

## Heuristics

- **Real or true.** Live data is real, and the joke must be true. Never a made-up number: show a resting line, or nothing.
- **Subdued wins.** "Sleek, elegant, and subdued" is how Morgan described the Home page to aim for. Given a quiet and a busy option,
  lead with the quiet one.
- **Its own look, not an embed.** Services appear in the site's style, without their iframes or scripts.
- **Hand-picked and live don't mix.** What Morgan chose and what a feed reports stay in separate places.
- **Finished without the feed.** A panel looks complete before its data arrives, and holds still when it does.
- **Shelve, don't lose.** Turned-down work gets a line in `decisions.md` or `ideas-later.md`.

## Look

- **Palette** (`src/styles.scss`): near-black green `#001211`, night blue `#001d2c`, white text, gold `#c9922a` for labels, ranks
  and hover. OSRS gold `#ffd700` and Minecraft green `#9fe0a8` only for those games. Red `#ff4d4d` is for danger; the project
  ribbon has its own.
- **Type:** JetBrains Mono for everything. Caveat only where someone's handwriting belongs (polaroid captions, visitors' credits).
- **Background:** Morgan's own painting with the real sky behind it, seen past a dark glass card.
- **Signatures:** gold `[ brackets ]` on what's current, hovered or a way in; ☾ for the sky; 88×31 buttons with a bevel;
  caution tape for anything unfinished.
- **Motion:** slow and small, and all of it respects reduced motion.

## Voice

First person, casual, dry, short. Often lowercase, especially for asides and small lines; page titles and names keep their capitals.
Deadpan beats a punchline, and the self-deprecation is light. (This description is inferred from the lines below. `[TODO: Morgan]` correct it.)

Lines that are Morgan's own, or approved by Morgan:

- "a real human man"
- "currently testing in production"
- "relentlessly creating shareholder value"
- "a place for everyone to gather, come kick it"
- "the room where it happens"
- "home to the world's greatest gaming prodigies"
- "the thing you're looking at."

**Rules**

- The words are Morgan's. Draft them short, say they're a draft, and mark them in the code until Morgan approves.
- Never invent a fact, opinion or memory: write `[TODO: Morgan]`. That includes who made something and where a photo was taken.
- Some text is never drafted: Favorite Media blurbs, photo captions, mailbag answers and the `/now` note.
- The lab log carries no dates or times.

**Avoid**

- Marketing or portfolio-speak. Professional info stays, but isn't the focus.
- Spite: the old jokes about it were taken off the site on purpose.
- Pointing at an easter egg too loudly.
- Cookies, analytics and trackers.
