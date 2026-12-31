# Mohamed Gassama | Portfolio

[Open the portfolio](https://modgass.github.io/)

The site includes working project demos, case studies, a dark theme, a print-ready résumé and links to the source repositories. Selected work includes [County Lens](https://modgass.github.io/Medicare-Market-Resilience/) and [Next Play](https://modgass.github.io/Spotify-Chart-Duration-Forecast/).

## Featured apps

- [TallyVeil](https://tallyveil.pages.dev/app) lets you grade chatbot answers blind and retest a fix. [Try the fictional retail case](https://tallyveil.pages.dev/app?temporary=release) or [view the source](https://github.com/moDgass/tallyveil).
- [Plate & Pace](https://plateandpace.pages.dev/) compares the cost of a serving with the full checkout total. [Compare packages](https://plateandpace.pages.dev/#packs-bloomington) or [view the source](https://github.com/moDgass/plateandpace).

The app buttons and examples link directly to Cloudflare. Leave `tandem/index.html` in place for existing GitHub Pages bookmarks.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000. No build or package installation is required.

Project cards link directly to their repositories when JavaScript is disabled. With JavaScript enabled, each opens a case study with its methods, measured results and links. Match each card's data-study value with a study template in index.html.

## Publishing changes

After editing main.js or style.css, run `python check_site.py --update-integrity` and commit index.html together with the changed assets. Use the local HTTP server for previews so browsers can check the file hashes. The security policy permits local scripts, images, styles and fonts. It blocks inline scripts, network connections from scripts, embedded frames and form posts. The portfolio saves only its color preference. Other projects on the same origin share browser storage.

Run `node --check main.js` and `python check_site.py` to verify the project references, page anchors, assets and résumé link. GitHub Pages serves the site from main. Fonts and license files are stored in assets/fonts.

## Link to a study

Open a project and use **Copy case link** to share its analysis. Visitors can open the [StairSignal explanation](https://modgass.github.io/#case-stairs), [County Lens scenario](https://modgass.github.io/#case-county), [Spotify evaluation](https://modgass.github.io/#case-spotify), [recorded outcome analysis](https://modgass.github.io/#case-search) or [cognitive assessment comparison](https://modgass.github.io/#case-cognition) directly. The links preserve the selected study and omit query parameters.
