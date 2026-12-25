# Concept Workspace

Use Node 24 (CI) or Node 26 (tested locally) and Google Chrome. From this directory run `npm ci`, then `npm run dev`. Use [Explorer](http://127.0.0.1:4173/#explore), [Composer](http://127.0.0.1:4173/#compose) and [3D studio](http://127.0.0.1:4173/#studio). One Vite server serves all views.

## Visual walkthrough

1. Start on [All areas](http://127.0.0.1:4173/#explore). Follow a question to its category, or press **/** and describe an idea in your own words. Search covers every area. Save a concept, open details, compare and choose **Use in Composer**. Shot size, Full shot and Close-up also open the Apollo 11 comparison.
2. Pick an item in each group. The coastal illustration uses fixed panels and crops with simulated lighting and style. The prompt describes intent. Copy uses the browser clipboard on localhost or HTTPS and selects text for manual copying if blocked.
3. **Try this shot and angle in 3D** sends only framing and angle to the robot. The example angles are −15°, 0° and 30°. Lighting and style presets do not translate directly to this scene.
4. Turn on **Rule of thirds**. Move the subject left or right and farther or closer, then rotate it. These are scene units and degrees relative to the original pose. The camera orbits the original eye line. The four shot sizes change field of view and vertical framing. Moving the subject can take it outside a close-up. Switch to Wide or reset to recover.
5. Rotate the key light. Its arrow points to the source in plan view, with front on the camera side. Zero intensity leaves fill light and luminous eyes. Studio reset restores the original pose, full shot at eye level, −45° key at 100% and grid off. Composer reset restores its own defaults.

6. Open **Rule of thirds** in Arrangement, **Relative size** in Depth or **Side lighting** in Lighting for attributes, distinctions, sources and related concepts. Choose **Try in 3D** to compare presets or drag the active slider. Reset restarts the lesson. Exit restores free Studio controls. Direct links use `#studio/rule-of-thirds`, `#studio/side-lighting` and `#studio/relative-size`.

Navigation retains view state until reload. Only bookmarks persist in browser storage. Existing Explorer bookmarks carry over at the same origin and browser profile. They do not travel between ports, hosts or devices.

## Checks and static build

Run `npm run model` once after installation. It downloads the search model, about 24 MB, and checks it. Without it, search compares words only and the browser tests of search by meaning fail. Run `npm run knowledge` after each edit in knowledge/.

Run these commands from app/ after installation. Tests start and stop their own local servers.

```sh
npm test
npm run build
npm run test:static
npm run preview
```

The last command serves [the local build under a subpath](http://127.0.0.1:4190/concept-workspace/). Stop it with Ctrl+C. The [test runner](tests/run.js) checks the catalog and runs [Chrome regressions](tests/workspace.js) against development or dist/. The static check uses a nested URL with SPA fallback disabled.

Coverage includes all 77 records in five areas and 63 moving pictures, copying the words with every choice, play once, Stop motion, reduced motion, migration of saved positions, guided comparisons, restoration of free Studio settings, search, comparison, saves, details, related concepts, transfers, clipboard, 144 desktop prompt and Canvas combinations, 12 camera views per width, subject controls, lighting, grid, reset, photo loading and unavailable WebGL. The fallback test deliberately blocks WebGL and can log an expected renderer error. Widths are 1360 and 390 CSS pixels. Other browsers and device performance remain unverified. Vite warns about the lazy Three.js chunk at about 547 kB minified.

## Deployment after owner approval

Review the [asset record](../assets/README.md) and distribution rights first. For ordinary static hosting, serve only the contents of app/dist/ over HTTPS with index.html as directory index. Keep images, hashed assets, the search folder and the license files together. Relative URLs and hash links require no rewrites. Opening a file directly from disk is unsupported.

The [Workspace workflow](../.github/workflows/workspace.yml) runs tests, build and static checks on pushes, pull requests and manual runs. Only a manual default-branch run with **deploy** selected can upload and deploy the tested output.

1. After approval, place the reviewed revision on the GitHub repository's default branch. In Settings → Pages select **GitHub Actions** as the source. Restrict the **github-pages** environment to that branch and configure owner review where available.
2. In Actions → Workspace → Run workflow choose the default branch and enable **deploy**. Alternatively, from a configured repository checkout with authenticated GitHub CLI, run the command below.
3. Approve the environment if required. Open the deployment URL from the job. Check all three views, a direct reload of #studio, one saved card and prompt copying.

```sh
gh workflow run workspace.yml --ref "$(gh repo view --json defaultBranchRef --jq '.defaultBranchRef.name')" -f deploy=true
```

See [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). A local build cannot verify GitHub permissions or environment protection.

## Area walkthrough

The list beside Explorer shows every area, and the categories of the open one. Open [UI/UX](http://127.0.0.1:4173/#explore/ui-ux) and open Text contrast or Use of color. The picture plays once. Use Replay or Slow motion, change a choice in the sentence and select **Copy words**. Addresses use `#explore/<area>/<category>`. [Saved](http://127.0.0.1:4173/#explore/saved) lists bookmarks from all areas. Composer and Studio appear as tabs inside [Image composition](http://127.0.0.1:4173/#explore/image-composition) because they work with image concepts only. Planned areas show draft questions and no concepts. The [static pilot](http://127.0.0.1:4190/concept-workspace/#explore/ui-ux) uses the same fragment.

The tester can run `npm run check:catalog` for the fast content checks included in both suites. Follow [role separation](../AGENTS.md#separate-testing-and-visual-acceptance) before requesting an independent verdict.
