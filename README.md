# Wowacintanka — first iteration (not published)

Working title pending Sarah's final approval; rename = title/header/manifest/storage-key strings.

Preview locally: `cd app && python3 -m http.server 8765` then open http://127.0.0.1:8765
On a phone on the same network, use the computer's LAN IP instead. Install: Safari → Share → Add to Home Screen (needs HTTPS hosting for full PWA/service-worker behavior; GitHub Pages later, not yet deployed).

Built: onboarding + prominent disclaimer, pause/check-in/ride/re-check loop with wave timer, smart lesson routing by feeling + shuffle-bag/cooldowns, daily lesson, 135-lesson browse/search library, 24 paraphrased workbook-style exercises, Dime Game (10 questions, coin bank, wise-mind override), snack shelf (onboarding + settings) with generic + fast-food better-choice suggestions, slip flow, stats (outcome bars, 14-day chart, streaks, trigger map, hunger drop), 3D carousel game picker ordered by soothe style, games (tic-tac-toe, memory match, solitaire, mahjong tiles), localStorage only, JSON backup export/import, manifest + service worker + icons.

Known gaps: solitaire is simplified (stock draws to shortest column, no waste-pile cycling/drag); mahjong is a flat 36-tile board with edge-free rule (no stacked layout); no cope-ahead planner or pros/cons worksheet persistence yet; icons are generated placeholders; name/branding pending approval; not tested on a real iPhone yet.
