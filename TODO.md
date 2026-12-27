# TODO

## Sitemaps

- **Thin pages in the sitemaps**: of the 809 pages, 10 are pkgdown `404.html` pages, and about
  400 are reference pages of the internals of the golem apps (`generate_button_colors()`,
  `mod_about_server()` and the like). Search engines may see them as thin or as soft 404s.
  Leave them out of the sitemaps (`build_sitemap.py`) or mark them `noindex`, or keep them.
  Check Search Console, Pages, before you decide.

## Sites

- **Links hard to read**: the home page, the 14 pkgdown sites and the 4 Quarto sites use
  Bootswatch flatly, whose links are green (#18bc9c): a contrast of 2.4:1 on white, where text
  needs 4.5:1. The Shiny apps use #b45309 (5.0:1) in light mode (`shiny/apps.css`).
- **No shared stylesheet for the pkgdown sites**: each keeps a copy of `pkgdown/extra.css`. 11 are
  the same; golemcrypto and rwf add rules (wide DT tables, wide tables), and golemworldbank's
  copy lacks the phone rules for wide math and SVGs that the others have.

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
