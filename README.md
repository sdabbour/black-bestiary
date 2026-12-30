# Runewild

A phone game about mythical beasts. Draw runes into spells, befriend beasts by tracing their stars, and wake the Elders.

**Play it:** https://sdabbour.github.io/runewild/ (made for a phone held upright; the Install button puts it on the home screen, and it works with no signal)

It is plain JavaScript with nothing to install. You only need [Node](https://nodejs.org) 22 or newer to build it.

## Publishing

**Whatever is pushed to `main` goes live**, usually within a couple of minutes.

1. Edit the files in `src/`. Never edit the built files in `phone/`: each build replaces them, and they are not in git.
2. Look at it on your computer:

   ```bash
   node build.mjs
   python3 -m http.server 8767 --bind 127.0.0.1
   ```

   Then open http://localhost:8767/test/phone.html, which shows the game at the size of a phone.
3. Save and publish:

   ```bash
   git add -A
   git commit -m "What changed"
   git push
   ```

GitHub then checks the code, plays some whole games with a bot, builds the game and publishes it (`.github/workflows/publish.yml`). Follow it on the [Actions page](https://github.com/sdabbour/runewild/actions). If a check fails, nothing is published and the page stays as it was.

**To see an update on a phone, open the game twice while online.** The first time downloads it, and the second shows it.

### Work that is not ready

Keep it on a branch. Only `main` is published.

```bash
git switch -c my-change
git push -u origin my-change
```

When it is ready:

```bash
git switch main
git pull
git merge my-change
git push
```

### Going back

To undo the last change and publish the version before it:

```bash
git revert --no-edit HEAD
git push
```

If the last commit was a merge, use `git revert --no-edit -m 1 HEAD` instead. For an older change, put its id from `git log --oneline` in place of `HEAD`. Saved games keep working in both directions.

The pages published before 27 December 2026, including the first storybook art, are kept as finished files on the `page-archive` branch.

## Rules that protect players

- Never change `SAVE_KEY` in `src/ui.js`. It still has the game's old name, `black-bestiary`, and changing it would lose everybody's progress.
- An iPhone keeps an app on the home screen apart from Safari. When the Install pictures are shown, `src/install.js` puts the save in the page's address so that it goes along. Do not drop that, or people start again from nothing.
- Never rename this repository. The page's address would change, and home-screen copies would stop updating.
- This repository is public, history included. Keep private things out of it.

## How a fight works

The rules are in `src/engine.js`, and what makes one turn different from the next is in `src/clash.js`:

- **Your beasts.** You choose the first one, and up to three to set out with. Every beast still with you when a journey ends is yours for good. Names, coats and crowns are looks only (`src/arms.js`, `src/wear.js`).
- **Three runes a turn.** Use them together or one at a time. The rest stay in your hand.
- **Setting things off.** Burn, chill, poison and sleepiness stay on a beast until a later spell with the right type of rune sets them off (`SETOFF`).
- **Weapons.** A beast carries one, and it strikes along with that beast the first time each turn you use one of its runes (`src/arms.js`).
- **Big moves.** A beast's own runes fill the ring around it, and so does every beast you beat.
- **Habits.** Each shape of beast behaves in its own way (`HABITS`). Some gather for a huge blow, which a hit on the weak spot, or setting something off, will stop.
- **Gifts.** Beating an Elder clears its land and offers a gift that changes a rule for the rest of the journey (`GIFTS`). Each Elder keeps its own.
- **Challenges.** The first two add a new rule each (`TWISTS`), and all of them make beasts tougher.

The shadow game has its own rules, in `src/shadow.js`: you slide beasts about to shape their shadows, and nothing strikes until you press the button.

After changing any numbers, check that good choices still matter. A careful player should win far more often than one throwing random runes:

```bash
node test/sim.mjs 100 4             # a careful player
BOT=mash node test/sim.mjs 100 4    # random runes
DEPTH=up node test/sim.mjs 40 8     # always at the hardest Challenge that is open
```

## What is where

| Folder | What it holds |
|---|---|
| `src/` | The game |
| `art/res/` | Finished pictures of beasts, places, weapons and crowns, which the game uses |
| `art/src/` | The tools that draw them: beasts and places (`art/src/pack.sh`), weapons and crowns (`art/src/arms.sh`) |
| `sound/res/` | Finished sounds, which the game uses |
| `sound/src/` | The scripts that make them (`node sound/src/make.mjs`) |
| `test/` | Checks and preview pages |
| `sketches/` | Pictures of how the game has looked, and early experiments |
| `phone/` | The built page. Only its icons are in git |

`node build.mjs` also makes `Runewild.html`, the whole game in one file for a computer.
