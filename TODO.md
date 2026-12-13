# TODO

## Sitemaps

- **Thin pages in the sitemaps**: of the 809 pages, 10 are pkgdown `404.html` pages, and about
  400 are reference pages of the internals of the golem apps (`button_colors()`,
  `mod_about_server()` and the like). Search engines may see them as thin or as soft 404s.
  Leave them out of the sitemaps (`build_sitemap.py`) or mark them `noindex`, or keep them.
  Check Search Console, Pages, before you decide.
