"""Rebuild sitemap.xml, the index of the sitemaps of every GitHub Pages site under https://<owner>.github.io/,
and the package cards of the home page.

Run by .github/workflows/sitemap.yml every day and on demand. It
- lists the owner's public repositories that publish a GitHub Pages site (GitHub API),
- finds the sitemaps of each site: <site>/sitemap.xml, or, for a site without one (vignettes holds
  several Quarto sites behind a hub page), the sitemap.xml of each folder its landing page links to,
- keeps the sitemaps that load and list pages (<urlset>),
- writes sitemap-packages.xml: the pages of the package sites, without the thin pages that pkgdown
  puts in their own sitemaps (see drop_thin_pages),
- writes sitemap-home.xml: the home page, plus the landing page of every site with no sitemap at its
  root, since no other sitemap lists those pages,
- writes sitemap.xml, the index of these two files and of the sitemaps of the other sites,
- writes the package cards into index.html (see write_cards).
A file is rewritten only when its content changes. If a site cannot be reached (an error other than
404), nothing is written, so a short outage does not drop a site from the index.

Run locally from the repository root:  python .github/scripts/build_sitemap.py
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urljoin
from xml.sax.saxutils import escape

OWNER = os.environ.get("GITHUB_REPOSITORY_OWNER", "sedzinfo")
BASE = f"https://{OWNER.lower()}.github.io/"
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
HEADER = "<!-- Written by .github/scripts/build_sitemap.py (workflow: .github/workflows/sitemap.yml). Do not edit by hand. -->\n"
# how pkgdown writes the desc that _pkgdown.yml gives to a group of internal functions
INTERNAL = '<div class="section-desc"><p>Internal functions'
# the label of a package card, by topic of the repository
LABELS = {"r-package": "R package", "shiny": "Shiny application", "quarto": "Quarto website"}
CARD = """\
      <div class="col" data-repo="{name}">
        <a class="card h-100 site-card" href="{name}/">
          <div class="card-body">
            <h2 class="card-title h5">{name}</h2>
            <p class="card-text">{text}</p>
          </div>
          <div class="card-footer text-muted small">{label}</div>
        </a>
      </div>
"""


def fetch(url, api=False):
    """Return the body of url, or None on 404. A server error (5xx) or a failed connection is tried again
    after 20 s and after 60 s more: GitHub Pages answers 503 at times, for a few seconds. Any other
    failure, or the third, stops the script."""
    headers = {"User-Agent": f"{OWNER}-sitemap-bot"}
    if api:
        headers["Accept"] = "application/vnd.github+json"
        if os.environ.get("GITHUB_TOKEN"):
            headers["Authorization"] = f"Bearer {os.environ['GITHUB_TOKEN']}"
    for wait in (20, 60, None):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            if error.code < 500 or wait is None:
                sys.exit(f"::error::{url} answered {error.code}; sitemap.xml was not changed")
            problem = f"answered {error.code}"
        except (urllib.error.URLError, TimeoutError) as error:
            if wait is None:
                sys.exit(f"::error::{url} could not be reached ({error}); sitemap.xml was not changed")
            problem = f"could not be reached ({error})"
        print(f"::warning::{url} {problem}; trying again in {wait} s")
        time.sleep(wait)


def lists_pages(url):
    """The pages that the sitemap at url lists (<urlset>): none for a missing file or a sitemap index."""
    body = fetch(url)
    if body is None:
        return []
    try:
        return [loc.text.strip() for loc in ET.fromstring(body).findall(f"{NS}url/{NS}loc")]
    except ET.ParseError:
        print(f"::warning::{url} is not valid XML; left out")
        return []


def drop_thin_pages(site, pages):
    """The pages of a site without the thin ones, which no search should lead to:
    - 404.html, and TODO.html, which pkgdown makes of a package's TODO.md,
    - LICENSE-text.html, the same long license text on every site,
    - the help pages that the site's reference index does not link to. pkgdown lets only internal
      functions (@keywords internal) be missing there; the pages of functions that were renamed or
      removed, which pkgdown does not delete, are missing too,
    - the help pages that the index lists under a description that starts with "Internal functions",
      as it does for the modules of golemeurostat and golemworldbank."""
    index = site + "reference/index.html"
    help_pages = {page for page in pages if page.startswith(site + "reference/")} - {index}
    public = set()
    if help_pages:
        for section in (fetch(index) or b"").decode("utf-8", "replace").split("<h2"):
            if INTERNAL not in section:
                public |= {urljoin(index, href) for href in re.findall(r'href="([^"#?]+)', section)}
        if not public & help_pages:
            print(f"::warning::{index} links to no help page; all of them are kept")
            public = help_pages
    thin = (help_pages - public) | {site + page for page in ("404.html", "TODO.html", "LICENSE-text.html")}
    return [page for page in pages if page not in thin]


def pages_repos():
    """The owner's public repositories that publish a GitHub Pages site, by name, except the user site."""
    sites, page = [], 1
    while True:
        repos = json.loads(fetch(f"https://api.github.com/users/{OWNER}/repos?type=owner&per_page=100&page={page}", api=True))
        if not repos:
            return sorted(sites, key=lambda r: r["name"].lower())
        sites += [r for r in repos if r.get("has_pages") and r["name"].lower() != f"{OWNER.lower()}.github.io"]
        page += 1


def linked_folders(site):
    """Folders of site that its landing page links to, such as <site>/example/."""
    html = fetch(site)
    if html is None:
        return None
    folders = set()
    for href in re.findall(r'href="([^"#?]+)', html.decode("utf-8", "replace")):
        url = urljoin(site, href)
        rest = url[len(site):] if url.startswith(site) else ""
        if "/" in rest:
            folders.add(site + rest.split("/")[0] + "/")
    return sorted(folders)


def write(path, text):
    if Path(path).exists() and Path(path).read_text(encoding="utf-8") == text:
        print(f"{path}: unchanged")
        return
    Path(path).write_text(text, encoding="utf-8", newline="\n")
    print(f"{path}: written")


def write_urlset(path, pages):
    """Write a sitemap that lists pages."""
    write(path,
          '<?xml version="1.0" encoding="UTF-8"?>\n' + HEADER
          + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + "".join(f"  <url><loc>{escape(u)}</loc></url>\n" for u in pages)
          + "</urlset>\n")


def card_label(repo):
    """The label of a repository's card: that of its first topic in LABELS, else "R package" for an R
    repository, else its language."""
    for topic in repo["topics"]:
        if topic in LABELS:
            return LABELS[topic]
    return "R package" if repo["language"] == "R" else repo["language"] or ""


def write_cards(repos):
    """Write a card for each site into index.html, between the two comments on the package cards, so that
    search engines find the sites without running the page's script. The text is the description of the
    repository on GitHub. Forks and archived repositories get no card, nor does a repository with a card
    written by hand elsewhere in the page (rwf, and vignettes under Tutorials)."""
    page = Path("index.html").read_text(encoding="utf-8")
    match = re.fullmatch(r"(.*<!-- package cards:.*?-->\n)(.*?)( *<!-- end of the package cards -->.*)", page, re.S)
    if match is None:
        sys.exit("::error::index.html has no comments around its package cards; the cards were not changed")
    before, _, after = match.groups()
    by_hand = re.findall(r'data-repo="([^"]+)"', before + after)
    cards = [CARD.format(name=r["name"], text=escape(r["description"] or ""), label=escape(card_label(r)))
             for r in repos if not (r["fork"] or r["archived"] or r["name"] in by_hand)]
    write("index.html", before + "".join(cards) + after)


repos = pages_repos()
if not repos:
    sys.exit("::error::GitHub listed no repository with a site; nothing was changed")
sitemaps, home, packages = [], [BASE], []
for repo in repos:
    site = f"{BASE}{repo['name']}/"
    pages = lists_pages(site + "sitemap.xml")
    if pages:
        kept = drop_thin_pages(site, pages)
        if kept == pages:
            sitemaps.append(site + "sitemap.xml")
        else:
            packages += kept
            print(f"{site}: {len(kept)} of {len(pages)} pages kept")
        continue
    folders = linked_folders(site)
    if folders is None:
        print(f"::warning::{site} answered 404; left out")
        continue
    home.append(site)
    found = [f + "sitemap.xml" for f in folders if lists_pages(f + "sitemap.xml")]
    sitemaps += found
    if not found:
        print(f"::warning::{site} has no sitemap; only its landing page is listed, in sitemap-home.xml")

write_urlset("sitemap-home.xml", home)
write_urlset("sitemap-packages.xml", packages)
write("sitemap.xml",
      '<?xml version="1.0" encoding="UTF-8"?>\n' + HEADER
      + '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + "".join(f"  <sitemap><loc>{escape(u)}</loc></sitemap>\n"
                for u in [BASE + "sitemap-home.xml", BASE + "sitemap-packages.xml"] + sitemaps)
      + "</sitemapindex>\n")
print(f"{len(packages)} pages of package sites; {len(sitemaps)} other sitemaps; home pages: {', '.join(home)}")
write_cards(repos)
