# sedzinfo.github.io

Home page for the sites published from the [sedzinfo](https://github.com/sedzinfo) repositories with GitHub Pages: https://sedzinfo.github.io/

## Package cards

Every day `.github/workflows/sitemap.yml` writes a card into `index.html` for each public repository
that has a GitHub Pages site. Its text is the description of the repository on GitHub, and its label
comes from the topics (`r-package`, `shiny` or `quarto`), so change a card there. To write a card by
hand, as for rwf, put it outside the two comments around these cards: the job then writes none for
that repository. To see a new site or a changed text at once, run the job from the Actions tab ("Run
workflow").

## Files shared by the sites and the Shiny apps

Each file below is kept here only, and loaded by its full address (`https://sedzinfo.github.io/...`),
so a fix reaches every site and app that uses it without deploying them again. Browsers may keep
the old file for up to 10 minutes after a push. Push this repository before an app or a site that
starts using a new file is published, or it asks for a file that is not there yet.

| File | What it does | Used by |
|---|---|---|
| `consent.js` | cookie banner; loads Google Analytics only after the visitor accepts | every site and app with analytics |
| `footer.js` | the footer of the sites | the home page and the vignettes sites |
| `pkgdown/sites.css` | the stylesheet of the pkgdown sites: wide code, the footer and captions, and on phones plotly's toolbar, chart titles, formulas and wide tables; each site imports it in its `pkgdown/extra.css`, which keeps only its own rules | all 14 pkgdown sites |
| `shiny/apps.css` | the stylesheet of the apps: dark mode, plotly's toolbar, the About tab, the footer, tap targets on phones; each app keeps only its own rules | all 7 apps |
| `shiny/layout.css` | the layout of the apps whose tabs are charts under a navbar: a compact navbar, charts that fill the window, and on phones a page that scrolls, with entries big enough for a finger | golemeurostat, golemworldbank |
| `shiny/layout.js` | the charts of those apps laid out for a phone (smaller font and margins, wrapped titles, the animation buttons under the chart), also in the articles and help pages of a pkgdown site that loads it | golemeurostat, golemworldbank (the app and the site) |
| `shiny/analytics.js` | reports the tabs and the downloads of an app to Google Analytics, after consent | golemcat, golemcrypto, golemenviro, golemeurostat, golemirt, golemstockindices, golemworldbank |
| `shiny/analytics.css` | the cookie banner and the footer on the Bootstrap 3 apps | golemenviro, golemeurostat, golemworldbank |
| `shiny/keep_alive.js` | a ping every 15 seconds, so that proxies keep an idle app connected | golemcat, golemcrypto, golemirt, golemstockindices (run with `keep_alive = TRUE`) |
| `shiny/dark_mode.js` | the moon/sun button and the dark mode of the apps that draw their own; it also fits the charts of a tab to the page when the tab opens | golemenviro, golemeurostat, golemirt, golemworldbank |

The privacy note (`privacy.html`) describes what `consent.js` and `shiny/analytics.js` do: keep it in step.


![Stars](https://img.shields.io/github/stars/sedzinfo/sedzinfo.github.io)
![Watchers](https://img.shields.io/github/watchers/sedzinfo/sedzinfo.github.io)
![Repo Size](https://img.shields.io/github/repo-size/sedzinfo/sedzinfo.github.io)
![Open Issues](https://img.shields.io/github/issues/sedzinfo/sedzinfo.github.io)
![Forks](https://img.shields.io/github/forks/sedzinfo/sedzinfo.github.io)
![Last Commit](https://img.shields.io/github/last-commit/sedzinfo/sedzinfo.github.io)
![Contributors](https://img.shields.io/github/contributors/sedzinfo/sedzinfo.github.io)
![License](https://img.shields.io/github/license/sedzinfo/sedzinfo.github.io)
