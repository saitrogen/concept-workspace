# Frontend changes

Start with the [application guide](README.md) and [current architecture](../docs/architecture.md#unified-client). Run npm commands here.

- [index.html](index.html) owns the shell and [main.js](src/main.js) owns navigation and transfers. Keep styles and behavior with [each feature](src/features/). Keep gallery helpers and common styles in [shared](src/shared/).
- Read concept data through [library.js](src/shared/library.js). Follow [knowledge guidance](../knowledge/AGENTS.md) for edits. Keep Canvas effects in Composer and Three.js in Studio. Preserve the unavailable-graphics path.
- Serve only intentional public files from public/. Check [provenance](../assets/README.md) before changing media. Use relative URLs and fragment navigation.
- Run `npm test`, `npm run build` and `npm run test:static`. For visual changes compare desktop and narrow views. Verify the [workflow](../.github/workflows/workspace.yml) keeps deployment manual and uploads only app/dist.
