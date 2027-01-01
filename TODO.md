# TODO

## Sites

- **Links hard to read**: the home page, the 14 pkgdown sites and the 4 Quarto sites use
  Bootswatch flatly, whose links are green (#18bc9c): a contrast of 2.4:1 on white, where text
  needs 4.5:1. The Shiny apps use #b45309 (5.0:1) in light mode (`shiny/apps.css`). For the
  pkgdown sites one rule in `pkgdown/sites.css` is enough.
- **Script of the package cards**: the daily job writes these cards, so the script at the end of
  `index.html` only shows a new site until the job's next run, a day at most. It asks GitHub's API
  at every visit and repeats the labels of `.github/scripts/build_sitemap.py` (`kinds` here, `LABELS`
  there: change both). Remove it?

## Search engines

- **Google hardly crawls the sites**: on 2026-12-28 Search Console knew 7 addresses and had indexed
  4, while the sitemaps list over 800. The sitemaps are right, but Google has probably not read
  them: it can skip the sitemap of a site it wants few pages of (low crawl demand, in its help).
  Left to do:
  - ask Google for the home page (Search Console, URL inspection, Request indexing), then for each
    site it links to, then for the best tutorials: about ten addresses a day;
  - get links from other sites, as those on GitHub are `nofollow`: R-bloggers takes
    `vignettes/feed.xml`;
  - look at the Pages report again in February.
- **Two addresses for each front page** (not urgent, Google joins them by itself): the home page and
  GitHub link to `rwf/`, the menus of the sites and the sitemaps to `rwf/index.html`, and no page
  says which one counts. On the Quarto sites `canonical-url: true` under `format: html:` names
  `.../`; pkgdown has no such option.

## Shiny apps

- **Bootstrap 3 rules of the shared files**: since 2026-12-14 the code of every app is on
  Bootstrap 5 (golemeurostat and golemworldbank were the last), but their copies on shinyapps.io
  serve Bootstrap 3 until they are deployed again. Push this site before deploying them: their
  Bootstrap 5 pages need the new `shiny/layout.css`. Once both are deployed (their page source
  shows `bootstrap-5`), these can go: `shiny/analytics.css`, the `html:not([data-bs-theme])` rules
  of `shiny/layout.css`, the Bootstrap 3 branches of `shiny/layout.js` (`.in`,
  `menu.collapse('hide')`), and the Bootstrap 3 rules of `shiny/apps.css`
  (`html.dark-mode:not([data-bs-theme])`, `html:not([data-bs-theme])`). The last color codes
  without a name in `shiny/apps.css` go with them: those in these rules, and the values for
  Bootstrap 3 inside `var()` in three other rules (`255, 255, 255`, `#f5f5f5` and `#ddd`).
- **Colors of the 3D charts**: `shiny/dark_mode.js` writes `#ddd` and `#555` for their axes in dark
  mode, as CSS does not reach them. They are `--sedz-text-dark` and `--sedz-border-strong-dark` of
  `shiny/apps.css`: a change there does not reach these charts, unless the script reads the names
  with `getComputedStyle()`.
