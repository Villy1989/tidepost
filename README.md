# tidepost

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Villy1989/tidepost/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Villy1989/tidepost/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)


Sail through thirteen islands as a mail courier. Pick your own route to four ports, collect floating supply crates and return to Home Quay. The clock stops on the chart. Try a shorter route on your next voyage.

![Sailing to Ember Light](screenshots/1-sail.jpg)

## Play offline

Open game/index.html in desktop Chrome with WebGL enabled. No server, install or internet connection is needed. W/S or up/down accelerates or reverses. A/D or left/right steers. Hold Shift for a gust. Drag to look and scroll to zoom. Press M or click the minimap, then click any gold destination. The dashed line indicates bearing, so steer around land. Press E in the gold ring to deliver. P pauses. Finish at Home Quay and press Enter to restart.

## Package

Node 22.18+ runs node main.ts from the repository. Set MAKEFUN_OUTPUT_DIR to an empty destination or use the grader default /output. This copies the game and four Chrome screenshots and builds dossier.json.

## Credits

Original procedural scenery, geometry, water shader and game logic. Three.js r160 (MIT, see game/vendor/LICENSE). The make.fun starter provides the MIT dossier library under vendor.
