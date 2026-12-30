# Your beasts: task list

What is being built on the `your-beasts` branch. Nothing here is live until the branch is merged into `main`.

## 1. Your beasts are yours

- [x] **Choose your first beast.** A new game starts with three beasts to pick from, each with its own type and its own first fight.
- [x] **Choose who comes with you.** Up to three beasts, picked on the home screen and remembered. Nothing extra to tap if you are happy with them.
- [x] **Every beast you end a run with joins your collection,** win or lose. One you already have goes up a level instead.
- [x] **Customize a beast:** its name and its clothes. Always the same painted animal underneath.
- [x] ~~Weapons and tinted coats~~ Replaced by clothes, see 6.

## 2. Fights explain themselves

- [x] **Guarding shows its zones.** Where "good" and "perfect" are, which beast is being hit, for how much, and afterwards what your tap was worth or whether it was early or late.
- [x] **Sleep makes sense.** How far a beast is from falling asleep, that it is asleep, that it will miss exactly one turn, and when it wakes.
- [x] **Combos are explained.** What joining runes gives, what sets off what, and the sum behind a big number.
- [x] **A tutorial for the star tracing** after a fight, with the clock stopped while you read.
- [x] **A tutorial that names things.** Points at each part of the fight in turn and says what it is for. Can be played again.

## 3. Shadows

- [x] **A tutorial for the shadow game,** with an easy first layout.
- [x] **Less janky.** You strike when you say so and not when a finger lifts, beasts slide around things in place of getting stuck, and shadows join and part smoothly.

## 4. Rewarding deaths

- [x] **Longer, different deaths.** How a beast falls follows its body and what finished it. The last one of a fight gets the whole stage. A tap hurries it.
- [x] **They give you something.** Its light flies to your beasts, and each of them is one step closer to its big move.
- [x] **A death cry of its own** for every kind of beast.

## 5. Easy to install

- [x] **One Install button** that is always easy to find. One tap on Android and on computers.
- [x] **On iPhone,** where Apple does not let a site install itself: a picture guide that points at the real buttons, and your progress comes along.

## 6. After the first look

- [x] **The Install card comes up by itself,** like the one seen before. Where the phone allows it, its button really installs.
- [x] **The shield has a dark red center.**
- [x] **No word over a beaten beast.**
- [x] **Clothes in place of weapons and coat colors.** 17 hats and 11 coats and suits of armor, each one designed, and cut to fit every beast.
- [x] **Found and unlocked.** Some wild beasts wear a piece, and beating them wins it. Every Elder wears what its land is known for. More in chests, lairs, the shadow game and a new encounter, the washing line. Six crowns are earned.
- [x] **Most pieces help a little,** some are only for looks.
- [x] **Something to buy.** The Peddler's cart, at home and on the road.
- [x] **Dressed at home.** What is found on a journey can be put on once you are back on the home page. Nothing asks you to: a dot shows that something new is waiting.
- [x] **A page for all of your beasts.** A tile for each one. Tap it to dress it or name it.
- [x] **A pink outfit and a fairy hat.** The rose petal dress, and a pink cone with ribbons and a gold star.
- [ ] Later: a wild refuge, where you see your beasts run around and play (`refuge` in `src/yours.js` is what it replaces).

## Before merging

- [x] Old saves still open, with everything in them
- [x] A careful player still wins far more often than a careless one (`test/sim.mjs`)
- [x] Random tapping breaks nothing (`test/clicker.js`)
- [x] The README and the help pages match the game
- [ ] Try the iPhone Install steps on a real iPhone: does the save come along?
