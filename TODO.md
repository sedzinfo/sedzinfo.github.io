# TODO

## Sitemaps

- **Thin pages in the sitemaps**: of the 809 pages, 10 are pkgdown `404.html` pages, and about
  400 are reference pages of the internals of the golem apps (`button_colors()`,
  `mod_about_server()` and the like). Search engines may see them as thin or as soft 404s.
  Leave them out of the sitemaps (`build_sitemap.py`) or mark them `noindex`, or keep them.
  Check Search Console, Pages, before you decide.

## Shiny apps

- **Link color in dark mode differs between the apps**: Bootstrap 5 makes it from each app's
  `bs_theme(primary = )`. golemcrypto gets light orange (#fabe76), golemstockindices light
  teal, and golemcat and golemirt light blue (#6ea8fe). The Bootstrap 3 apps get #6ea8fe from
  `shiny/apps.css`. The user prefers golemcrypto's yellow everywhere. `apps.css` repeats its
  colors as plain hex codes (#3a3a3a 14 times, #2b2b2b 11 times), without named variables.
