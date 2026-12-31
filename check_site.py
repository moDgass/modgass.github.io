"""Check portfolio links using only the Python standard library."""
from base64 import b64encode
from hashlib import sha384
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit


def fingerprint(html):
    """Version asset URLs and bind the exact bytes to the document."""
    for name in ("style.css", "main.js"):
        digest = sha384(Path(name).read_bytes()).digest()
        version = digest.hex()[:16]
        integrity = b64encode(digest).decode("ascii")
        pattern = '"' + re.escape(name) + r'(?:\?v=[0-9a-f]+)?"(?: integrity="[^"]*")?'
        html, count = re.subn(pattern, f'"{name}?v={version}" integrity="sha384-{integrity}"', html)
        assert count == 1, name
    return html


class Scan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.studies, self.links = set(), set(), []
        self.templates = set()
        self.policy = set()
        self.referrer = None

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        assert not any(k.startswith("on") or k == "style" for k in data), tag
        assert tag not in ("iframe", "base", "object", "embed", "style"), tag
        if tag == "meta" and data.get("http-equiv", "").lower() == "content-security-policy":
            assert not self.policy and not self.links
            self.policy = {part.strip() for part in data["content"].split(";")}
        if tag == "meta" and data.get("name") == "referrer":
            self.referrer = data["content"]
        if tag == "script":
            assert data.get("src", "").split("?")[0] == "main.js"
        if tag == "template":
            assert data["id"].startswith("study-") and data["data-label"]
            self.templates.add(data["id"][6:])
        if data.get("target") == "_blank":
            assert {"noopener", "noreferrer"} <= set(data.get("rel", "").split())
        if "id" in data:
            assert data["id"] not in self.ids, data["id"]
            self.ids.add(data["id"])
        if "data-study" in data:
            self.studies.add(data["data-study"])
            assert re.fullmatch(r"https://github\.com/moDgass/[a-zA-Z0-9_-]+", data["href"])
        for attr in ("href", "src"):
            if attr in data:
                self.links.append(data[attr])


if __name__ == "__main__":
    path = Path("index.html")
    html = path.read_text(encoding="utf8")
    if sys.argv[1:] == ["--update-integrity"]:
        html = fingerprint(html)
        path.write_bytes(html.encode("utf8"))
    assert html == fingerprint(html), "Run python check_site.py --update-integrity"
    scan = Scan()
    scan.feed(html)
    script = Path("main.js").read_text(encoding="utf8")
    assert not re.search(r"\b(innerHTML|outerHTML|insertAdjacentHTML|eval)\b", script)
    assert scan.referrer == "no-referrer"
    assert {"script-src 'self'", "style-src 'self'", "img-src 'self'", "font-src 'self'",
            "require-trusted-types-for 'script'", "trusted-types 'none'"} <= scan.policy
    for name in ("default-src", "base-uri", "connect-src", "frame-src", "form-action",
                 "script-src-attr", "object-src", "worker-src"):
        assert name + " 'none'" in scan.policy, name
    assert len(scan.policy) == len({part.split()[0] for part in scan.policy})
    assert {"county","spotify","search","connect","stairs","cognition"} <= scan.studies
    assert {"copy-study","copy-status"} <= scan.ids
    assert scan.studies == scan.templates
    for link in scan.links:
        if link.startswith("#"):
            assert link[1:] in scan.ids, link
        elif link.startswith("https://"):
            assert urlsplit(link).netloc in {"github.com", "modgass.github.io", "www.linkedin.com", "tallyveil.pages.dev", "plateandpace.pages.dev"}, link
        elif not link.startswith(("mailto:", "tel:")):
            url = urlsplit(link)
            assert not url.scheme and not url.netloc
            asset = Path(url.path).resolve()
            assert Path.cwd() in asset.parents and asset.is_file(), link
    assert "Mohamed-Gassama.pdf" in scan.links
    for app, url in (("tallyveil", "https://tallyveil.pages.dev/app"), ("plateandpace", "https://plateandpace.pages.dev/")):
        assert url in scan.links and f"https://github.com/moDgass/{app}" in scan.links
        assert not any(link.startswith(f"https://modgass.github.io/{app}/") for link in scan.links)
    print(f"Checked {len(scan.links)} references and {len(scan.studies)} case studies")
