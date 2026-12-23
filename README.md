# JamMate

A browser-based backing-track mixer for musicians. Choose a key, tonality, chord progression, tempo, and style; adjust each virtual instrument's performance, level, and pan; then jam along.

## Run locally

No build or package installation is required. Serve the repository root over HTTP, for example:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ and press Play. Browsers may require a user gesture to start audio.

## GitHub Pages

Publish from the `main` branch, `/(root)`. Audio and other resources use relative paths, so this also works under a project subdirectory.

## Audio assets

The sampled instrument banks are generated from the bundled TimGM6mb General MIDI soundfont. Its source, rendering script, copyright notices, and GPL version 2 license are included in `samples/`. See `samples/COPYRIGHT.txt` and `samples/LICENSE-GPL-2.txt` for attribution and applicable terms. The soundfont is separate from the JamMate application. No separate license for the application code has been selected.

## Source

Imported from the published JamMate mixing-console prototype, Site version 6 (source commit `ffc5ae584c7990cf78de8609015d426b6c43b0b4`).
