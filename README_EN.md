# <h4 align="right"><strong>English | <a href="README.md">简体中文</a></strong></h4>

<h1 align="center">Szoxidy Websites</h1>
<p align="center"><strong>Minimal personal start page and bookmark navigator</strong></p>

<p align="center">
  <a href="https://www.szoxidy.com/websites/">Live Site</a> ·
  <a href="https://www.szoxidy.com/">Homepage</a> ·
  <a href="https://blog.szoxidy.com/">Blog</a>
</p>

---

## Preview

![Light mode preview](.github/previews/light-mode.webp)

![Dark mode preview](.github/previews/dark-mode.webp)

---

## Features

- **Quick Multi-Engine Search**: Defaults to Bing; type an engine keyword (e.g. `google`, `deepseek`, `github`, `bilibili`) and press `Tab` to switch providers, with `Shift+Tab` navigation, `Esc` / outside-click dismissal, clickable right search button, URL/IP direct navigation, and unsafe local-path blocking.
- **Light & Dark Themes**: Follows system preference with manual toggle.
- **Live Clock**: Real-time Beijing clock powered by native `Intl.DateTimeFormat`.
- **Curated Bookmarks**: Two-row quick grid for AI, development, cloud hosting, social, and daily tools; all icons and `.cur` cursors are self-hosted locally.
- **Responsive & Lightweight**: Pure Vue 3 + TypeScript + SCSS with zero external runtime dependencies.

---

## Tech Stack

- **Framework**: Vue 3 (Composition API) + TypeScript
- **Build**: Vite 8 + SCSS + `vite-svg-loader`
- **Package Manager**: pnpm

---

## Development

Requires Node.js 20+ and pnpm:

```bash
git clone https://github.com/szoxidy/websites.git
cd websites
pnpm install --frozen-lockfile
pnpm dev      # Local dev server
pnpm test     # Run search & URL parsing tests
pnpm build    # Type-check with vue-tsc and build dist/
```

---

## Links

- Live site: [https://www.szoxidy.com/websites/](https://www.szoxidy.com/websites/)
- Contact: [szoxidy@gmail.com](mailto:szoxidy@gmail.com)

> Personal non-commercial build adapted with the original author's permission.
