# Asser Moustafa

Personal research and engineering portfolio, published with GitHub Pages from the root of the `gh-pages` branch. Develop on `main`. Open [the website](https://asser22.github.io/Asser-Moustafa/).

## Local preview

Run `python3 -m http.server 8000` in this directory and open `http://localhost:8000`. The site uses plain HTML, CSS, and JavaScript. Fonts, portraits, the public résumé, and BibTeX records are served locally.

## Publishing

After committing on `main`, run `git push --atomic origin main main:gh-pages` to update the source and published site together. GitHub Pages builds from `gh-pages`.

## Editing

Update the biography, experience, and publication records in `index.html`. Keep the corresponding files in `citations/` and the downloadable résumé in `assets/` in sync. The interactive figure in `landscape.js` computes gradient descent on a synthetic two-dimensional function and respects reduced-motion preferences.
