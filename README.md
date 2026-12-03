# Microsoft Web IQ field guide

A public, dependency-free educational site that explains Microsoft Web IQ
through three routes: Home, Learn, and a recorded Demo showcase.

The showcase includes public-safe recorded Web IQ calls. The safe-pause scope
scenario remains explicitly illustrative until a billing-account scope is
configured. Credentials and cloud administration details are intentionally not
part of this repository.

## GitHub Pages

The site is a static ES-module application and deploys directly from the
repository root. The workflow at `.github/workflows/pages.yml` runs the model
tests and publishes to GitHub Pages on pushes to `main`.

## Run locally

Requirements: Node.js 20+ and Python 3.

```powershell
node --test .\tests\model.test.mjs
python -m http.server 4185 --bind 127.0.0.1 --directory .
```

Open `http://127.0.0.1:4185`.

## Content ownership

- `data.mjs` contains site copy, topology, and scenario events.
- `recording-projector.mjs` allowlists safe fields for a public recording.
- `model.mjs` validates topology, provenance, event order, and playback state.
- `app.mjs` renders routes and the player without evaluating supplied text as code.
- `concept.svg` is an authored placeholder illustration, not a generated asset.
- `assets/visuals-manifest.json` contains the MAI-Image-2.7 prompts and
  provenance. Optimized WebP deliverables live in `assets/generated/`; source
  PNG files and generation metadata remain alongside them.

Product claims are based on the official Microsoft Learn pages linked from the
Home page. Recheck product availability, pricing, limits, and integration details
before customer use.

## Cloud setup

The approved Azure resources are deployed in `rg-webiq-showcase`. Read-only
resource IDs and the Foundry endpoint are in `.azure/cloud-outputs.json`.
The Web IQ Developer Portal must still connect the new Web IQ account to an
AppID; the browser sign-in handoff is documented in `.azure/deployment-plan.md`.
API keys and tokens must not be added to this site.

## Preparing a real recording

Live capture requires an authorized Web IQ resource/AppID, a permitted
integration, approved source scopes, and a safe sample question.

1. Keep the original raw capture and source mapping outside this directory.
2. Remove or replace credentials, identities, private endpoints, internal paths,
   private customer data, and nonpublic logs.
3. Build the public event projection from the supported event boundaries.
4. Pass the projection through `projectRecording` and `validate`.
5. Review the actual projected JSON semantically.
6. Add `recording.runLabel`, `recording.integration`, and
   `recording.capturedAt`; do not add a private source-run identifier.
7. Include `recordedAtMs` only where a supported elapsed timestamp exists.
8. Scan the source and public payload again before recording or sharing.

Do not relabel illustrative pacing as captured latency. Do not publish a
restricted recording, and do not infer missing evidence, timing, scores, or
approval outcomes.

## Recording scripts

The showcase scenario scripts are:

1. **Fresh grounded answer:** ask a compatibility/current-information question,
   retrieve evidence, compose a cited response, and stop before action.
2. **Approved sources only:** require a named scope, show source provenance, and
   produce a bounded summary.
3. **Safe pause on missing scope:** demonstrate a scope failure and the
   application asking for remediation rather than retrying unrestricted.
4. **Multi-step Auto research:** show a harder question, the Auto Advanced
   research loop, claim-level evidence, and a human-reviewable brief.

Each is designed for a 60-120 second screen recording with the step detail pane
open or collapsed depending on the audience.
