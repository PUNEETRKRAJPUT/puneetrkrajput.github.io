# Puneet Kumar

[Portfolio](https://puneetkumar.in/) · [Projects](https://puneetkumar.in/projects/) · [Learning library](https://puneetkumar.in/library.html)

This is the canonical portfolio. The site serves static HTML, local fonts and artwork. The home page progressively loads a local Three.js bundle to render the server. Individual products own their code and deployments. The directory links to those releases, so an update to a game or a tool does not require a second copy here.

[![Portfolio with an interactive illustration of the backend stack](assets/preview.png)](https://puneetkumar.in/)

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

## Skills, work history and contact

Edit `scripts/career.mjs` to change the skills, case studies and experience timeline. `scripts/skill-icons.mjs` holds local icon paths. Keep the accompanying [icon credits](assets/vendor/skill-icons-LICENSE.txt) with them. The public phone, email and professional profile links live in `scripts/build.mjs`. When changing contact details, check that the links inside the PDF match.

Replace `assets/Puneet-Kumar-Resume.pdf` with the reviewed one-page public résumé, then run the build and checks above. Verify the download from the homepage, experience section and footer. Never add the source documents or personal folder to the repository.

## Interactive hardware

The home page follows one order through an API, Kafka and storage. [The model](assets/machine.js) generates the geometry, textures and lighting locally. Scroll, drag across the model or activate it with Enter or Space. The SVG stays usable without WebGL or with data saving enabled. Reduced motion disables the scroll choreography. The appearance picker remembers your choice in local storage.

For routine edits, use the build command above. To rebuild the optional browser runtime, use the [entry module](scripts/three-entry.mjs) and keep the [Three.js MIT license](assets/vendor/three-LICENSE.txt) alongside the bundle.

```sh
tmp=$(mktemp -d)
npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund three@0.187.0 esbuild@0.28.2
NODE_PATH="$tmp/node_modules" "$tmp/node_modules/.bin/esbuild" scripts/three-entry.mjs --bundle --format=esm --minify --legal-comments=inline --outfile=assets/vendor/three.js
cp "$tmp/node_modules/three/LICENSE" assets/vendor/three-LICENSE.txt
```

## Sound

Sound starts off. The waveform button or Alt/Option+Shift+M turns on music and short interaction tones. The eight portfolio pages remember the choice and the current tab’s playback position. If a browser blocks playback, a tap or keypress resumes it. Muting clears the saved position. With storage disabled, use the control on each page.

After opt-in, the browser requests the four-minute [ambient loop](https://www.piyushgambhir.com/audio/portfolio-atmosphere.mp3) directly from [Piyush Gambhir’s portfolio](https://www.piyushgambhir.com/). The recording is externally hosted and is not distributed in this repository. The player fades in to 16% volume and pauses in hidden tabs. If playback fails or stalls for eight seconds, the browser plays the original synthesized score for that page instead. Muting releases the stream and audio context.

## Publishing and recovery

GitHub Pages serves the checked-in site on `main` at [puneetkumar.in](https://puneetkumar.in/). Keep the root `CNAME` set to `puneetkumar.in` and preserve `.nojekyll` and the existing course URLs. The repository name stays `puneetrkrajput.github.io`. Independent Pages projects use paths such as [/afterspan/](https://puneetkumar.in/afterspan/) and [/Redis-Quest/](https://puneetkumar.in/Redis-Quest/). Preserve their capitalization. Keep the profile README and repository website fields pointed to the live URLs.

If a release breaks a route, revert that commit, rerun the checks and push the revert. The generated project artwork is in [scripts/art.mjs](scripts/art.mjs). Inter and IBM Plex Mono ship with [their licenses](fonts). The separation of portfolio, project notes and documentation was inspired by [Piyush Gambhir’s portfolio](https://www.piyushgambhir.com/).
