"""Check portfolio links using only the Python standard library."""
from html.parser import HTMLParser
from pathlib import Path
import re


class Scan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.studies, self.links = set(), set(), []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if "id" in data:
            assert data["id"] not in self.ids, data["id"]
            self.ids.add(data["id"])
        if "data-study" in data:
            self.studies.add(data["data-study"])
            assert data["href"].startswith("https://github.com/moDgass/")
        for attr in ("href", "src"):
            if attr in data:
                self.links.append(data[attr])


if __name__ == "__main__":
    scan = Scan()
    scan.feed(Path("index.html").read_text(encoding="utf8"))
    script = Path("main.js").read_text(encoding="utf8")
    assert {"county","spotify","search","connect"} <= scan.studies
    for key in scan.studies:
        assert re.search(r"^  " + re.escape(key) + r": \{", script, re.M), key
    for link in scan.links:
        if link.startswith("#"):
            assert link[1:] in scan.ids, link
        elif not link.startswith(("https://", "mailto:","tel:")):
            assert Path(link).is_file(), link
    assert "Mohamed-Gassama.pdf" in scan.links
    print(f"Checked {len(scan.links)} references and {len(scan.studies)} case studies")
