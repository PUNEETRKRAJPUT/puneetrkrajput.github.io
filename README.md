# Puneet Kumar

[Portfolio](https://puneetrkrajput.github.io/) · [Projects](https://puneetrkrajput.github.io/projects/) · [Learning library](https://puneetrkrajput.github.io/library.html)

This is the canonical portfolio. The root site is static and has no third-party runtime dependencies. Individual products own their code and deployments. The directory links to those releases, so an update to a game or a tool does not require a second copy here.

[![Portfolio with an interactive illustration of the backend stack](assets/preview.png)](https://puneetrkrajput.github.io/)

## Update the directory

1. Edit [projects.json](projects.json). Use the exact public repository name as the slug, a plain-language summary, primary language, category, year, fork flag and an HTTPS source link. Use null for missing demo and docs. Check each destination before adding it. Keep drafts and private projects out.
2. For a full project page, add notes, stack, label and action using an existing entry as a guide. The slug determines the stable lowercase path. Featured artwork and the curated reading list are selected in [the generator](scripts/build.mjs).
3. Build with Node 22 or later. Review the generated HTML and commit it with the source. No install step is required.

```sh
node scripts/build.mjs
node scripts/check.mjs --public
python3 -m http.server 4179 --bind 127.0.0.1
```

Open [the local home](http://127.0.0.1:4179/). Try a search, reload a filtered URL, navigate using the keyboard and test a narrow screen. Run `node scripts/check.mjs` alone for offline validation. The public check compares the directory with GitHub’s public repository list and checks linked Pages destinations. It runs every Monday and on manual dispatch. It only reports changes. New descriptions and links require editorial review.

## Publishing and recovery

GitHub Pages serves the checked-in site on main. Keep .nojekyll and existing course URLs intact. Product paths such as /afterspan/ and /Redis-Quest/ are independent Pages projects. Preserve their capitalization. Keep the profile README and repository website fields pointed to the live URLs.

If a release breaks a route, revert that commit, rerun the checks and push the revert. The generated project artwork is in [scripts/art.mjs](scripts/art.mjs). Inter and IBM Plex Mono ship with [their licenses](fonts). The separation of portfolio, project notes and documentation was inspired by [Piyush Gambhir’s portfolio](https://www.piyushgambhir.com/).
