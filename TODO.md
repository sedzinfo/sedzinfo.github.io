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
  (`html.dark-mode:not([data-bs-theme])`, `html:not([data-bs-theme])`).
- **Colors without a name in `shiny/apps.css`**: `#aaa` (the zero lines of the charts in dark mode)
  and `#6c757d` (the active button of the charts' menus in golemcrypto and golemstockindices, in
  dark mode) are written as codes, while the comment of the first section asks for names.
