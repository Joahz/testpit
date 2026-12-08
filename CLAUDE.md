# CLAUDE.md

## Git workflow

When a change is done, don't ask for permission at any step:

1. Commit it.
2. Push the branch.
3. Open a pull request into `master`.
4. Merge the pull request.

Then tell me what was merged, with the PR link.

## Project notes

- The app is called **Giftdar** (domain giftdar.com). It's for every occasion, not just Christmas. The folders are still named `gift-tracker/` and `gift-tracker-app/`.

- `gift-tracker/index.html` is a self-contained gift tracker: one HTML file with inline CSS and JS, no build step.
- It is also published as a claude.ai artifact. After changing it, republish the artifact as well as merging.
- `gift-tracker-app/` is the Expo (React Native, Expo Router) version. Routes are in `src/app/`; data logic is in `src/lib/core.js`. Install packages with `npx expo install`. Check changes with `CI=1 npx expo export --platform web` and `npx expo-doctor`.
- Both versions use the same saved-data shape, so data can be copied between them. Keep them in step when the data model changes.
- Saved data is a JSON blob in `localStorage` (key `xmas-gift-tracker-v1`), synced through the artifact's `db`. Keep older saved data loading when the data shape changes (see `migrate()`).
