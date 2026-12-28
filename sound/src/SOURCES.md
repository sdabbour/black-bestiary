# Where the beasts' voices come from

The beasts' voices (`sound/res/v-*.m4a`, made by `sound/src/voices.mjs`) are cut from real animals recorded in the wild. Every recording is public domain or CC0, so none of them needs credit in the game; they are listed here anyway. `node sound/src/fetch.mjs` downloads them all into `sound/src/raw/`, which is not kept in git. After that, `node sound/src/make.mjs voice` remakes the voices.

Each recording is cleaned of background noise (`sound/src/clean.mjs`), trimmed to the call, and for the storied beasts slowed, sped up or layered. The rest of the game's sounds are made from nothing, in the other recipe files.

## Public domain

These are works of the US government, made by the National Park Service and the Fish and Wildlife Service.

| Files | What | Source |
|---|---|---|
| `nps/*.mp3` | bear cubs, a bighorn ram's head-clash, geese, chickens, coyotes, elk, a pig frog, a spotted owl | [NPS Sound Gallery](https://www.nps.gov/subjects/sound/gallery.htm) (credited "NPS") |
| `yell/*.mp3` | grizzly bears, wolves, coyotes, a red fox, elk, bison, a golden eagle, a raven, a magpie, sandhill cranes, a loon | [Yellowstone Sound Library](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm) (credited "NPS") |
| `fws/*.ogg` | alligator bellows, a rattlesnake, loons, tundra swans, a little blue heron | US Fish and Wildlife Service, by way of [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Audio_files_of_animal_sounds_from_the_United_States_Fish_and_Wildlife_Service) |
| `cm/Fennec_Singing.ogg` | a fennec fox singing | Eosin-Y, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fennec_Singing.ogg), released to the public domain |

## CC0 (no rights reserved)

| Files | What | Source |
|---|---|---|
| `bsb/*.mp3` | cats (meowing, growling, fighting, a kitten), a horse neighing and snorting, goats, a rooster, tawny owls, bats, a mouse, a hedgehog, a dormouse, a frog, small dogs, a creature's grunts, sika deer | [BigSoundBank](https://bigsoundbank.com/licenses.html), Joseph Sardin |
| `cm/Elephant_voice_-_trumpeting.ogg` | an elephant trumpeting (the baku) | தகவலுழவன், [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Elephant_voice_-_trumpeting.ogg) |

## Which voice each beast speaks with

That is set in `src/samples.js` (`VOICE`, and `OWN` for the few whose story differs from their body). A body with no recorded voice keeps the voice built while you play: moths, beetles, dragonets, wisps, snails, golems, treants, crabs, jellyfish and fish.
