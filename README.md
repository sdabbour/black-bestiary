# Runewild

A phone game about mythical beasts. Draw runes into spells, befriend beasts by tracing their stars, and bring back the stars.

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

**To see an update on a phone, open the game while online and tap Update ready on the home page.** The button appears once the new version is downloaded. Without it, fully close the game and open it again.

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

## The story

One lamp at the top of the Cloud Stair lit every star, and twelve Elders took turns going up to it. The smallest of them, the Moth, ate it. The sky went dark before you were born. Beasts find their way home by the stars, so now they are lost, and they fight because they are frightened. Each of the other Elders is trying to put it right alone, and is ruining its own land.

The words and the rules are in `src/story.js`. Elders never speak: what they do is said in one line at most. The kitsune who sells clothes is the only one who talks.

- **The first night.** It begins in your own yard. You choose a lost beast, trace its stars from the chart on your wall, and meet another one in the first fight. Then you set out (`src/yard.js`).
- **An Elder.** A land says what is wrong with it before you go there. Halfway through the fight, what the Elder is holding up slips for a moment. Trace its stars after the fight and it can stop: its land stays well from then on, and its figure hangs over your house. If its stars get away nothing changes, and more of them stay lit the next time.
- **What happened long ago.** After the first, third, sixth, ninth and eleventh Elder, whoever they were, the lines you have just traced move and show a piece of it (`src/skytale.js`). They can be seen again in the Collection.
- **The Moth comes last.** It is not to be found before the other eleven have been helped. After it comes one last night at home.
- **Again.** An Elder you have helped bows and fights you for the fun of it.

## How a fight works

The rules are in `src/engine.js`, and what makes one turn different from the next is in `src/clash.js`:

- **Your beasts.** You choose the first one, and up to three to set out with. Every beast still with you when a journey ends is yours for good. You can rename and dress them.
- **Three runes a turn.** Use them together or one at a time. The rest stay in your hand.
- **Setting things off.** Burn, chill, poison and sleepiness stay on a beast until a later spell with the right type of rune sets them off (`SETOFF`).
- **Clothes.** A beast wears one thing on its head, one around its neck and one on its body. Each piece is one of a kind, and most of them help while the beast that wears them travels with you. Wild beasts and Elders wear them until you beat them, some turn up as prizes, and the Peddler sells six at a time for stardust. Any piece can be dyed (`DYES`). Beasts are dressed at home, on the page with all of your beasts, so what is found on a journey waits until it is over (`CLOTHES` in `src/clothes.js`, drawn by `src/wear.js`).
- **Big moves.** A beast's own runes fill the ring around it, and so does every beast you beat.
- **Habits.** Each shape of beast behaves in its own way (`HABITS`). Some gather for a huge blow, which a hit on the weak spot, or setting something off, will stop.
- **Gifts.** Beating an Elder clears its land and offers a gift that changes a rule for the rest of the journey (`GIFTS`). Each Elder keeps its own.
- **Difficulty.** Chosen at home, above the Play button: Easy, Medium, Hard and Brutal, all open from the start (`LEVELS`). Harder ones make beasts tougher, hit harder and shorten the clock in the shadow game, and pay more experience and stardust.
- **Stardust.** It buys clothes and dyes, raises a beast a level at home, and on a journey buys healing and a fresh choice of prizes (`PRICE`).
- **Suggestions.** Every cast from your hand is tried out on a copy of the fight, and the best one is suggested (`src/advice.js`). It is usually the hardest hit. When it is not, the spellbook says why.

The shadow game has its own rules, in `src/shadow.js`: you slide beasts about to shape their shadows, and press the button before the time is up. When it runs out, they strike as they stand.

After changing any numbers, check that good choices still matter. A careful player should win far more often than one throwing random runes:

```bash
node test/sim.mjs 100 4             # a careful player
BOT=mash node test/sim.mjs 100 4    # random runes
BOT=advice node test/sim.mjs 40 3   # always what the game suggests, and checks that it does what it promised
HARD=3 node test/sim.mjs 40 4       # how hard: 0 Easy, 1 Medium, 2 Hard, 3 Brutal
node test/families.mjs              # fuses every pair and takes it apart again
```

## Fusing

At home, two beasts can become one. The rules are in `src/families.js`, and the page is in `src/fusing.js`.

- **Most pairs** make a stronger beast, with the first one's body and the second one's colors.
- **Some pairs** make a special beast, with a body, runes and a big move of its own. It takes a certain kind of animal and any beast of the family's theme: a stag and a Stars beast make the White Hart.
- **The two special beasts of a family** make its great beast.
- **They can be separated,** at home and for nothing. Both keep the levels they gained together.
- **There is one of each.** A beast you meet on its own is often one that you still lack for a great beast (`gaps`).

Stars is the first family. To add another, put its rows in `FAMILIES` and `GREATS`, model its three beasts in `art/src/roster/great.cpp`, and draw them with `art/src/pack.sh`.

The id of a fused beast lists the beasts inside it, like `fuse:silver-stag:glimmer-mouse`. Keep it that way: it lets an older version of the game open a newer save.

## What is where

| Folder | What it holds |
|---|---|
| `src/` | The game |
| `art/res/` | Finished pictures of beasts, places and clothes, which the game uses. `art/res/c` has one picture for every coat on every beast |
| `art/src/` | The tools that draw them: beasts (`art/src/pack.sh`), places in each of their lights (`art/src/places.sh`), coats and hats (`art/src/clothes.sh`), where a hat sits on each head (`node art/src/hats.mjs`), and where the feet touch the ground (`node art/src/soles.mjs`). Run the last two after a new beast |
| `sound/res/` | Finished sounds, which the game uses |
| `sound/src/` | The scripts that make them (`node sound/src/make.mjs`) |
| `test/` | Checks and preview pages. `test/story.js` plays the whole story, `test/clicker.js` taps at random, `test/tales.js` plays every encounter: load one on the game's page. `test/setup.js` puts a well-travelled player there, to look at any screen |
| `sketches/` | Pictures of how the game has looked, and early experiments |
| `phone/` | The built page. Only its icons are in git |

`node build.mjs` also makes `Runewild.html`, the whole game in one file for a computer.
