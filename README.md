# Mohamed Gassama | Portfolio

[Open the portfolio](https://modgass.github.io/)

The site includes working project demos, case studies, a dark theme, a print-ready résumé and links to the source repositories. Selected work includes [County Lens](https://modgass.github.io/Medicare-Market-Resilience/), [Next Play](https://modgass.github.io/Spotify-Chart-Duration-Forecast/) and [Tandem](https://modgass.github.io/tandem/).

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000. No build or package installation is required.

Project cards link directly to their repositories when JavaScript is disabled. With JavaScript enabled, each opens a case study with its methods, measured results and links. Keep the data-study keys in index.html and main.js aligned when adding a study.

Run `node --check main.js` and `python check_site.py` to verify the project references, page anchors, assets and résumé link. GitHub Pages serves the site from main. Fonts and license files are stored in assets/fonts.
