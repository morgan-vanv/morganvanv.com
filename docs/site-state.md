# Site state

The short briefing: what the site is today and where things live. Read it at the start of any work; the detail is in
`.github/copilot-instructions.md` (how everything works), `docs/decisions.md` (why) and `docs/ideas-later.md` (what's next).

**Last updated:** 2026-12-29, against site `18701ed` (#167) and backend `75f2e6f`.
Rebuilt from the two repos on that date: the original lived in the old Claude project and couldn't be read.

## Pages

In nav order (`src/shared/main-routes.ts`).

| Page | What's there | Status |
|---|---|---|
| `/` | The greeting: name, typed tagline, two ways in, two hidden doors | live |
| `/home` | Welcome, every page as a row, Contact form, the porch (live strip) | live |
| `/now` | Lately (live rows), the pinned project, Buttons (88×31s) | live; Morgan's written note is empty, so it's hidden (`now.content.ts`) |
| `/background` | The professional notes, and Ada | live |
| `/social` | You Asked (mailbag), shoutbox, photo wall, The Discord, The Server, My Friends | live |
| `/interests` | Music, OSRS, Favorite Media, My Photos | live; Books has two open slots, no blurbs yet; the Assorted photo collection is empty |
| `/projects` | Posters: Valkenburg Castle, Minecraft, VideoJoker, Foundry VTT, this site; a next-project slot | live |
| `/homelab` | The rack, On the air, everything running, the lab log (`/lab` redirects here) | live |
| `/blog` | | 🚧 the only page in `UNDER_CONSTRUCTION` |
| `/colophon` | How it's built; a side route off Projects, not in the nav | live |

Everywhere: tonight's sky behind the page (☾ menu, look up, name a star), the webring line and the visitor count.

**Copy still marked as a draft** in the code, waiting on Morgan: the lab log, the Homelab page, the Minecraft lines, the
Interests tiles, and small lines on the greeting, Home's porch and front desk, the Discord panel and the next-project slot.
`grep -rni draft src` finds them.

## Two repos

| | morganvanv.com | morganvanv.com-backend |
|---|---|---|
| What | The static Angular site | Three Cloudflare Workers, one folder each |
| Default branch | `master` | `main` |
| A merge | deploys the whole site to GitHub Pages | deploys the Worker(s) whose folder changed |
| Required checks | Lint, Build, Test, Lighthouse, Layout, Visitor scope | Ask tests, Campfire tests, Lab status tests |
| Dependabot merges itself for | GitHub Actions | GitHub Actions and the dev-tools groups |

- **`ask/`**: the Contact form and star names, to Morgan's Discord, with "Publish as PR" links.
- **`campfire/`**: the shoutbox and the visitor count.
- **`lab-status/`**: whether the homelab's public services are up, and the Minecraft player count.

They meet at three URLs in `src/shared/config/site.config.ts`. A change to what a Worker accepts or answers usually needs a
PR in each repo: ship the side that tolerates both shapes first. Each Worker's README covers its API and setup.

## External integrations

| Source | For | Read |
|---|---|---|
| stats.fm | Listening, top lists | live, in the browser |
| Wise Old Man, RuneProfile | OSRS | live |
| Discord widget | Counts, games, whether VideoJoker is online | live; counts only, never names |
| Open-Meteo | Weather badge | live |
| GitHub API | "updated N ago", Building | live |
| Letterboxd RSS | The film diary, Watched | at deploy, and daily |
| Lighthouse, GitHub checks | Badges on `/now` | at deploy |

Plus the three Workers above. No cookies, no analytics.

## Architecture guardrails

- Static only. Anything needing a server or a secret is a Worker in the backend repo.
- Every page is prerendered; live data arrives in the browser, and its absence or lateness never breaks or moves the page.
- A new API means adding its origin to `CONNECT_ORIGINS` (`src/shared/csp/csp.ts`).
- Counts, never people: no visitor data stored, no usernames shown from Discord or Minecraft.
- The Homelab shows names, models and specs, never addresses, except the two Morgan chose (the front desk, the Minecraft server).
- Visitor content reaches the site only through a PR that Morgan merges (`content/`).
- Photos are served with all metadata stripped; no place is named for Morgan.

## Key files

| For | Look in |
|---|---|
| Pages and nav order | `src/shared/main-routes.ts`, `src/app/app.routes.ts` |
| Handles, URLs, endpoints | `src/shared/config/site.config.ts` |
| Colours, type, breakpoints | `src/styles.scss`; shared mixins in `src/shared/shared-styles.scss` |
| Lists Morgan edits | `src/shared/constants/` (projects, favorite media, photos, friends, lab, lab log, subtitles) |
| What's unfinished | `src/shared/constants/under-construction.const.ts` |
| The sky | `src/shared/sky/`, `scripts/build-landscape.py`, `art/painting.png` |
| CI and deploy | `.github/workflows/`, `lighthouserc.cjs`, `scripts/check-layout.mjs` |

## Workflow

- Work on a branch, open a PR, Morgan merges (squash). The hard rules are in `CLAUDE.md`.
- `npm run check` before calling work done, and `npm run layout` after a layout change. CI and the
  deploy use Node 24; Claude's sandbox may start on 22 (`node -v`), which installs with a warning but isn't what ships.
- Visual changes are mocked up as a few options for Morgan to pick from, then come with screenshots. Past mockups are on the
  "morganvanv.com face-lift" canvas (Morgan's claude.ai artifacts): history, not a spec. What shipped is the code.
- What's open changes too fast to list here: look at the open PRs and branches in both repos.
- Branches to leave alone: `archived-old-website` (permanent) and `feat/sky-turntable` (the shelved sky, kept on purpose).

## Keeping this current

Update it in the same PR as the change, along with the date and commits at the top, when a page is added, removed or finished; an
integration or Worker is added; a guardrail or key file changes; or deploy, CI or workflow changes. Keep it to about a page.
