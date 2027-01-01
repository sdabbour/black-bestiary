# Task list

Nothing here is live until its branch is merged into `main` and pushed.

- [x] Make attack audio more aggressive again
- [x] Add timer to shadow game
- [x] Don't have star game give such crazy beast rewards
- [x] Some of the audio transitions need work so they're not choppy
- [x] When all beast is beaten, don't have ultimates become ready
- [x] When you get a new beast and you have no more space, make the UI easier to use including checking the details of each beast in party
- [x] Some beasts don't have full contact with the ground and their sprites look weird
- [x] Find more uses for stardust
- [x] Make it harder and have difficulty slider
- [x] When trinkets get large, just add a little menu to click and see all of them
- [x] Add a back button at the top of the customization menu
- [x] Add way more customization options

# Great beasts

Built on the `stars` branch. The rules are in `src/families.js`.

- [x] **Two beasts become one,** and can be separated at home. Both keep the levels they gained together.
- [x] **Special beasts.** Some pairs make a beast with a body, runes and a big move of its own.
- [x] **Great beasts.** The two special beasts of a family make one.
- [x] **The Stars family.** White Hart (a stag and a Stars beast), Ursa (a bear and a Stars beast), and the Wondrous Stag they make together.
- [x] **A Fusing page.** It shows what is still unknown as a dark shape, marks the beasts that have a special partner, and has a chart of the family.
- [x] **All clothes fit all three of them.**
- [x] Play the whole Stars family on a phone, and change what is not right before the other families are made.

The other eleven. In each, a special beast needs one certain kind of animal and any beast of the theme.

| Theme | Runes | Special beasts | Great beast |
|---|---|---|---|
| Fire | ember, ash | Firebird, Firedrake | Torch Dragon |
| Armor | iron, glass | Tarasque, Ant-Lion | Nemean Lion |
| Ocean | tide, salt | Shachihoko, Halcyon | Kunpeng |
| Winter | frost, moon | Akhlut, Snow Lion | Amarok |
| Forest | root, spore | Vegetable Lamb, Sasquatch | Behemoth |
| Poison | thorn, venom | Amphisbaena, Questing Beast | Orochi |
| The Hunt | bone, hunger | Hippogriff, Gabriel Hound | Sleipnir |
| Treasure | blood, rot | Winged Lion, Golden Fleece Ram | Fafnir |
| Storm | gale, storm | Longma, Yale | Bull of Heaven |
| Dreams | shadow, dream | Nue, Púca | Shen |
| Mirrors | echo, mirror | Enfield, Crocotta | White Tiger |

# The story

Built on the `story` branch.

- [x] **It begins at home.** An empty sky, three lost beasts, one to choose, and its stars to trace from the chart on your wall. The first fight, with all of its lessons, is in your yard too.
- [x] **Every land has something wrong with it,** and says so on its door.
- [x] **Elders act it out.** Halfway through the fight, what they are holding up slips.
- [x] **A land that stays well.** Night and stars over it once its Elder has been helped. New pictures of all six lands at night, and of your yard.
- [x] **Stars over your house,** one figure for every Elder you have helped.
- [x] **The old story in five pieces,** told by the lines you have just traced. They can be seen again in the Collection.
- [x] **The Moth comes last,** then the last night at home, and the morning after it.
- [x] **A friendly match** with an Elder you have already helped.
- [x] **The Peddler talks,** on the road and at home, about what has changed.
- [x] **Somebody who was already playing** is told how it began, once, in three lines. Elders beaten before this was built still need help.
- [x] Old saves open here, and saves made here open in the version before it
- [x] The whole story can be played from beginning to end (`test/story.js`)
- [x] Try it on a real phone

# Your beasts

Merged into `main` on 30 December 2026.

## 1. Your beasts are yours

- [x] **Choose your first beast.** A new game starts with three beasts to pick from, each with its own type and its own first fight. They are the Emberfox, the Harbor Selkie and the Star Mouse.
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
- [x] Try the iPhone Install steps on a real iPhone: does the save come along?
