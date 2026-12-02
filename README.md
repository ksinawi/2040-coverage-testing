# 2048 coverage project

These are Jest tests for the core logic of Gabriele Cirulli's 2048 (https://github.com/gabrielecirulli/2048, commit 478b6ec).

## What's here

- `src/`: the original `tile.js`, `grid.js` and `game_manager.js`. The only change is a few `require` and `module.exports` lines, each marked with a comment, so Node and Jest can load the files. No game logic was changed.
- `tests/helpers.js`: stub input, display and storage objects, plus `loadBoard`/`readBoard`. These helpers let you write boards row by row, the way a player sees them.
- `tests/isp.test.js`: T1 to T15 from the report (Tables 2 and 3), their versions in the other directions, and the remaining Input Space Partitioning blocks C1 to C8.
- `tests/graph.test.js`: graph coverage tests for `findFarthestPosition`, `tileMatchesAvailable` and other `GameManager` branches.
- `tests/mutation.test.js`: 17 tests added after the first StrykerJS run (M1 to M17). Each one names the surviving mutant it kills.

`Math.random` is mocked so that every run gives the same result.

## Running in WebStorm (or IntelliJ IDEA Ultimate)

1. Install Node.js (LTS) from https://nodejs.org if it isn't installed yet.
2. Open this folder in WebStorm. When it asks, run `npm install`, or run it yourself in the built-in Terminal.
3. Right-click the `tests` folder and choose **Run 'All Tests' with Coverage**.
4. The Coverage tool window shows the percentage of statements and branches covered in each file. Covered lines in the editor have a green gutter mark, uncovered lines a red one, and partly covered branches a yellow one.

## Running from the command line

Use Node.js 22 (pinned in `.nvmrc`).

```
npm ci             # install the exact pinned dependency versions
npm test           # run the tests
npm run coverage   # tests + coverage (fails below the thresholds in package.json); coverage/index.html
npm run mutation   # StrykerJS mutation testing; reports/mutation/mutation.html
npm run ci         # everything the CI pipeline runs
```

## Continuous integration

`.github/workflows/ci.yml` runs `npm ci`, coverage and mutation testing on every push and pull request on GitHub Actions. To start using it, push this folder to a GitHub repository. The workflow then shows up under the repository's **Actions** tab.

## For the write-up

- Take screenshots of the Coverage window and of a file with red or yellow gutter marks.
- Write down every uncovered or partly covered branch and explain why the tests miss it.
- Note anything that went wrong while installing or configuring the tool.
