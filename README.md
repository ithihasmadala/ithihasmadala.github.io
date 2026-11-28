# ithihasmadala.github.io

My personal site: https://ithihasmadala.github.io

One page: what I do now as CEO of Opus Aether Industries, what I did as CTO of Aether Wealth, other things I've
built, my writing, and the journey before. The shape beside my name is a live Three.js particle field, built on
the GetLayers Particle Forms engine (`src/field/`). Scrolling is smoothed with Lenis, and the scroll effects run on
GSAP ScrollTrigger (`src/main.ts`).

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:4200
pnpm build      # static site in out/
pnpm preview    # serve out/ on http://localhost:4201
```

Pushing to `main` builds the site and publishes `out/` to the `gh-pages` branch, which GitHub Pages serves
(`.github/workflows/deploy.yml`). The workflow also runs every morning at 06:00 IST, so new posts on the Opus Aether
blog reach the Writing list without a push.

## Writing

The Writing list is made when the site builds (`build/site.ts`):

- **The Opus Aether blog:** the build reads https://opusaether.com/blog/feed.xml and lists each post with its
  author, linking back to opusaether.com. If the feed can't be read, the build carries on without it.
- **My own posts:** a Markdown file per post in `posts/`, named `posts/<slug>.md`, with a front matter:

  ```markdown
  ---
  title: The title
  date: 2026-12-01
  summary: One line for the list, the feed and link previews.
  kind: Build note
  ---

  The post, in Markdown.
  ```

  Each gets a page at `/writing/<slug>/`. Add `draft: true` to keep one out. Run `pnpm build && pnpm preview` to
  see the pages.

The section and its nav link only appear when there is at least one post. Everything goes into `/feed.xml`.
To preview with a local copy of the company feed: `FEED_URL=path/to/feed.xml pnpm dev`.

## Settings

`build/site.ts` holds the handles (X, Instagram), how many posts the home page lists, and whether the IRC 2023
result shows. An empty Instagram handle hides every Instagram link.

## Accessibility and speed

- `prefers-reduced-motion` turns off the smooth scroll, the reveals and the live shape (a still takes its place).
- Phones and low-memory devices get a lighter shape. It only draws while it's on screen.
- The particle engine loads after the page, as its own chunk.
- Light and dark: the page opens in the visitor's saved choice, else their system's, set in `<head>` before the first
  paint. The switch in the header remembers the choice (`localStorage`).
- The stylesheet is linked from `index.html`, so the page never paints unstyled. With motion on, a short loader
  covers the first moments (2.2s at most before it lifts); with reduced motion there is none.

Fonts are Inter and Space Grotesk (SIL Open Font License, in `public/fonts/`).
