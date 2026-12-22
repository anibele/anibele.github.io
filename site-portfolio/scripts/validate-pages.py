"""Validate deployable documents and their local references using Python 3."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--review", action="store_true", help="validate the private review output")
review = parser.parse_args().review
root = Path("verification/local-review" if review else "dist")
robots = (root / "robots.txt").read_text()
if review:
    assert "Disallow: /" in robots
else:
    for item in root.rglob("*"):
        assert not {"dg7-review", "gabriel-review", "ai-review", "verification"}.intersection(item.relative_to(root).parts), item
        assert item.suffix != ".map", item

languages = {"pt": "pt-BR", "en": "en", "es": "es"}
routes = {f"/{lang}/{tail}" for lang in languages for tail in
          ("", "projetos/dg7-imoveis/", "projetos/pizzaria-maua/", "projetos/adogte/", "projetos/gabriel-conterato/")}
locations = [n.text for n in ElementTree.parse(root / "sitemap.xml").findall(".//{*}loc")]
origin = urlsplit(locations[0]).scheme + "://" + urlsplit(locations[0]).netloc
assert origin.startswith("https://") and origin.endswith(".github.io")
if not review:
    assert f"Sitemap: {origin}/sitemap.xml" in robots
assert sorted(locations) == sorted(origin + path for path in routes)

class Document(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.tags = []
        self.feed(file.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

for file in root.rglob("*.html"):
    path = "/" + file.relative_to(root).as_posix().removesuffix("index.html")
    doc = Document(file)
    meta = {a.get("property", a.get("name")): a.get("content") for t, a in doc.tags if t == "meta"}
    links = [a for t, a in doc.tags if t == "link"]
    if review:
        assert meta["robots"] == "noindex"
    if "404" in path:
        assert meta["robots"] == "noindex"
    else:
        canonical = "/pt/" if path == "/" else path
        assert canonical in routes
        assert [a["href"] for a in links if a.get("rel") == "canonical"] == [origin + canonical]
        assert meta["og:url"] == origin + canonical and meta["og:title"] and meta["og:description"]
        suffix = canonical.split("/", 2)[2]
        alternates = {a["hreflang"]: a["href"] for a in links if "hreflang" in a}
        expected = {label: f"{origin}/{lang}/{suffix}" for lang, label in languages.items()}
        assert alternates == {**expected, "x-default": expected["pt-BR"]}, (path, alternates)
    for tag, attrs in doc.tags:
        refs = [attrs[k] for k in ("href", "src", "poster") if k in attrs]
        refs.extend(item.strip().split()[0] for item in attrs.get("srcset", "").split(",") if item.strip())
        for ref in refs:
            url = urlsplit(urljoin(origin + path, ref))
            if url.scheme == "mailto" or url.netloc != urlsplit(origin).netloc:
                continue
            target = root / url.path.lstrip("/")
            if review and url.path.startswith("/dg7-review/"):
                target = Path("verification/dg7-preview") / url.path.lstrip("/")
            if target.is_dir():
                target = target / "index.html"
            assert target.is_file() and target.stat().st_size, (path, ref)
            if url.fragment and target.suffix == ".html":
                assert any(a.get("id") == url.fragment for _, a in Document(target).tags), (path, ref)
for path in routes:
    assert (root / path.strip("/") / "index.html").is_file()
print(f"{len(routes)} localized routes, sitemap, metadata, internal references and fragments verified.")
