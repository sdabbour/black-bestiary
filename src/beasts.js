// 144 beasts (six for every rune) and 12 Elders.
// Row: name (@ the id its saves and pictures go by, when the name has changed since) | body | other runes | in a fused name: the word it lends, then the animal it is | looks | page text
// Order inside each rune: three common, two uncommon, one rare.
const BEAST_ROWS = {
  ember: `Emberfox|fox|ember ash gale|Ember Fox|stripes mane|Its tail has never once gone out. Foresters learn to sleep in shifts.
Kiln Tortoise@kilnback|turtle|iron stone ember|Kiln Tortoise|cracks|Potters used to fire bowls in the hollow of its shell. It allowed this.
Cindermoth|moth|ash dream ember|Cinder Moth|spots|Born from warm chimneys. It is looking for the fire it remembers.
Hearth Hound|wolf|iron blood ember|Hearth Hound|mane cracks|It guards the last warm coal in the house, and will accept a biscuit.
Forge Salamander|lizard|glass venom ash|Forge Salamander|spots cracks|Sleeps inside furnaces and is annoyed when they are lit too gently.
Dawn Phoenix|phoenix|glass star ember|Dawn Phoenix|crest blaze|Every morning it burns down to an egg. Every morning it is surprised.`,
  ash: `Soot Raven@sootwing|crow|gale ember ash|Soot Raven|spots|Leaves one black feather on the sill of every house it likes.
Grey Hare|hare|shadow gale ash|Grey Hare|rings|You will only ever see where it was.
Ash Wisp|wisp|blood iron ash|Ash Wisp|lantern|A small light that will show you the way. It is often the way to more ash.
Smoke Dragon|longdragon|tide shadow ember|Smoke Dragon|mane beard|Lives in chimneys. The good weather is only it turning around.
Ashmane Lion|lion|ember glass ash|Smolder Lion|mane|Its mane goes out if you laugh at it. Nobody has had the nerve to check.
The Ashen Qilin|qilin|ember root star|Ashen Qilin|antler blaze|Walks through burnt fields, and flowers come up in the hoofprints.`,
  iron: `Ironbristle|boar|thorn stone iron|Iron Boar|spikes tusks|Blacksmiths leave out scrap for it, and find better scrap in the morning.
Bronze Scarab@rivet-beetle|beetle|storm stone iron|Bronze Scarab|spots horn|Every shell is stamped with a number. Nobody has found number one.
Gate Hound|wolf|stone mirror iron|Gate Mastiff|mask|It belongs to a door. It is very proud of the door.
Anvil Ram|ram|storm bone iron|Anvil Ram|ramhorn cracks|Each strike of its horns rings a different note. It is learning a song.
Chainmail Dragon|drake|blood shadow iron|Chainmail Drake|spikes|Seventy-one links, all polished. It adds one for each friend it makes.
The Iron Minotaur|minotaur|hunger mirror iron|Maze Minotaur|gem|It knows every turn of its maze. It gives directions, but far too many.`,
  glass: `Prism Dragonet|faerie|storm star glass|Prism Dragonet|gem|A faerie dragon no longer than your arm. The rainbows are it showing off.
Glass Caladrius@pane-finch|crow|mirror gale glass|Glass Caladrius|stripes|It drinks a fever out of you and flies it up to the sun, where it burns away.
Sunstone Snail@lens-snail|snail|ember moon glass|Sunstone Snail|rings|Whatever it looks at for too long begins to smoke.
Amber Cat@vitrine-cat|cat|shadow mirror glass|Amber Cat|stripes gem|Carved from one piece of old amber, and sits like it.
Crystal Golem|golem|storm ember glass|Crystal Golem|crystals|It lies on dunes with its arms open, waiting for lightning to finish it.
The Rainbow Simurgh|phoenix|star dream glass|Rainbow Simurgh|rainbow gem|A hundred colors to a wing. It folds up small as a pocketbook.`,
  tide: `Tide Hound@puddle-hound|wolf|tide salt moon|Rain Otterhound|spots fins|Made entirely of the sea that fell as rain on a lost dog.
Brine Karkinos@brineling|crab|salt stone tide|Brine Karkinos|spikes|It once took a hero by the heel, and has been in the stars ever since.
Tide Kelpie|horse|storm rot tide|Tide Kelpie|fins|A river that decided to be a horse. Do not get on. It will offer.
Bell Medusa@harbor-bell|jelly|echo dream tide|Bell Medusa|rings|Sailors hear it ringing and steer toward it. It only wanted company.
Reef Hippocamp|hippocamp|hunger root tide|Reef Hippocamp|fins|Half horse, half fish, wholly convinced it is faster than you.
The Reef Kraken|kraken|star hunger shadow|Coral Kraken|spots|Eight arms, and every one of them would like to shake hands.`,
  salt: `Salt Ibex@saltlick-goat|ram|stone thorn salt|Salt Ibex|ramhorn beard|It has licked the mountain into a shape it prefers.
Harbor Selkie|seal|moon rot salt|Harbor Selkie|spots|Hangs up its coat on dry land. Please do not move the coat.
Dune Fennec|fox|gale glass salt|Dune Fennec|stripes|Runs so lightly the sand does not notice.
White Heron|heron|frost mirror salt|White Heron|crest|Stands in the still sea on one leg. The other leg is a secret.
Crystal Tortoise|turtle|glass stone salt|Quartz Terrapin|crystals|Grows one facet a year. Birthdays are a very quiet affair.
The White Leviathan|whale|blood dream salt|Pearl Leviathan|crown fins|Maps call it an island. It has been too polite to correct them.`,
  frost: `Rimehare|hare|gale moon frost|Rime Leveret|spots|The first snow falls wherever it stops to scratch.
Frost Bat@icicle-bat|bat|echo bone frost|Frost Bat|gem|Hangs from the eaves until someone slams a door.
Sleet Hound|wolf|storm hunger frost|Sleet Direwolf|mane|Runs ahead of the bad weather and barks so you can bring the washing in.
Glacier Yeti|ape|stone bone frost|Glacier Yeti|mane|Throws the same boulder at the same cliff every hundred years.
Frost Dragon|drake|gale rot frost|Icicle Wyrm|spikes|Breathes snow. Is asked to every party in July.
The Aurora Dragon|longdragon|dream echo frost|Aurora Serpent|mane gem|The lights in the north are only it going home.`,
  moon: `Moon Rabbit|hare|dream gale moon|Moon Rabbit|stars rings|Lives up there. Comes down on Tuesdays for the clover.
Moonmilk Cat|cat|shadow root moon|Moonmilk Lynx|rings tails2|Drinks the light off puddles.
Tidecaller|crab|tide star moon|Ebb Crab|rings|Waves one claw, and the ocean considers it.
Moon Strix@wax-owl|owl|ember echo moon|Lunar Strix|spots|Its call is the hour between the last candle and the first light.
Silver Stag|stag|star mirror moon|Silver Stag|antler spots|Its antlers hold the shape of the last moon it saw.
The Moonlit Unicorn|horse|hunger shadow moon|Moonlit Unicorn|unihorn stars|You can only see it if you were not looking for it. Sorry.`,
  root: `Moss Bear@mosskin|bear|root stone thorn|Moss Bear|moss|Slept so long that a wood grew up on its back.
Erymanthian Boar@turnip-boar|boar|hunger spore root|Wildwood Tusker|moss tusks|It came down from the snow once. The valley still tells the children.
Sapling Treant|treant|thorn iron root|Sapling Treant|moss|Three hundred years old, and still not allowed out past dark.
Grove Ape@orchard-ape|ape|blood gale root|Grove Ape|moss|Throws fruit at strangers. Throws better fruit at friends.
Dryad Stag|stag|dream tide root|Dryad Hart|antler flowers|Apple blossom grows where its antlers should be.
The Walking Oak|treant|dream hunger root|Oaken Oak|flowers lights|It set off for the sea when it was an acorn. It is making good time.`,
  thorn: `Bramble Hedgehog|rat|venom hunger thorn|Bramble Hedgehog|quills|You do not catch it. You come away holding it.
Hedge Jackalope|hare|iron root thorn|Hedge Jackalope|antler|Defends a garden no one has asked it to. Undefeated.
Briar Fox@burr-fox|fox|gale root thorn|Briar Vixen|mane|Goes through any hedge. The hedge closes politely behind it.
Rose Unicorn|horse|dream blood thorn|Rose Unicorn|unihorn flowers|Smells wonderful, and knows it.
Thorn Owl@needle-owl|owl|storm shadow thorn|Thorn Owl|spikes|Keeps the one tree in the forest that nobody has ever climbed.
The Briar Manticore|manticore|blood root thorn|Barbed Manticore|mane wings|The roses were a gift. It is waiting to be thanked.`,
  venom: `Jewel Toad|toad|venom rot tide|Jewel Toad|gem spots|There is a jewel in its forehead. It says it was born with it.
Garden Naga|naga|glass shadow venom|Garden Naga|stripes gem|Guards one herb bed, and will discuss it at length.
Nightshade Moth|moth|thorn dream venom|Nightshade Hawkmoth|spots|Very pretty. Wash your hands.
Meadow Cockatrice|cockatrice|blood gale venom|Meadow Cockatrice|crest|Half rooster, half dragon. The rooster half is the scary one.
Basilisk Pup|lizard|stone mirror venom|Venom Basilisk|crown spots|It is practicing its stare. So far, one beetle has slowed down.
The Emerald Hydra|hydra|root blood venom|Emerald Hydra|spikes|Cut off one head and two grow back. It would rather you just asked.`,
  spore: `Fairy-Ring Toad@capling|toad|root dream spore|Fairy-Ring Natterjack|moss spots|Comes up overnight, in rings, facing inward.
Toadstool Bear@puffback|bear|gale stone spore|Toadstool Bruin|moss spots|Where it lies down, a ring comes up overnight.
Toadstool Dragonet|faerie|rot shadow spore|Puffball Wyrmling|spots|Steals buttons. Leaves mushrooms. Considers this fair.
Glowcap Beetle|beetle|hunger blood spore|Glowcap Beetle|moss horn|Carries its own garden, and its own reading light.
Lantern Cap|jelly|star venom spore|Lantern Jellyfish|spots|Hangs under old trees, glowing, humming what sounds like your name.
The Grand Wolpertinger|hare|echo hunger spore|Grand Wolpertinger|antler wings|A hare with wings, antlers and a great deal of confidence.`,
  bone: `Barrow Crow|crow|bone gale shadow|Barrow Crow|mask|Wears a gold mask it found. Nobody has asked where.
Ivory Sabercat|cat|echo storm bone|Ivory Sabercat|sabers mane|All tooth and no temper. It mostly opens letters.
Ivory Mouse@tooth-mouse|rat|hunger glass bone|Chalk Mouse|gem|It has yours. It has everyone's. It left a coin.
Goldtusk Boar|boar|blood stone bone|Gilded Razorback|tusks mask|Ploughs a straight line, and will not be talked out of it.
Barrow Griffin|griffin|moon root bone|Ancient Griffin|wings|Sits on gold for warmth. This does not work, but it looks good.
The Gate Cerberus|cerberus|iron echo bone|Watchful Cerberus|mane|Three heads, one bowl. They take turns being the good one.`,
  blood: `Heartfire Wisp|wisp|tide hunger blood|Heartfire Sprite|lantern|It beats faster when it likes you. It is doing it now.
Ruby Bat|bat|gale shadow blood|Ruby Bat|gem stripes|Tips its wings politely before and after.
Garnet Robin|crow|thorn iron blood|Garnet Robin|crest|First to sing in the morning, and very smug about it.
Heart Hare|hare|echo moon blood|Heart Hare|spots|You can hear it from across a field: two beats, a pause, two beats.
Barrow Lion|lion|iron hunger blood|Crimson Lion|mane crown|Has slept on the same king's doorstep for a thousand years.
The Scarlet Chimera|chimera|dream root blood|Scarlet Chimera|spots|Lion, goat and serpent. They vote on everything.`,
  hunger: `Hoard Mouse@pantry-mouse|rat|rot shadow hunger|Hoard Dormouse|stripes|The dragon has never missed a coin. The dragon has never counted.
Sun Koi|fish|tide dream hunger|Sun Koi|spots fins|Swims up waterfalls, in case there is something nice at the top.
Wild Hunt Hound|wolf|gale spore hunger|Wild Wolfhound|mane stripes|When the great hunt rides over, it is the one looking down at you.
Barrow Bear|bear|frost bone hunger|Spirit Bear|mask|Went to sleep hungry one winter and woke up a legend. Still hungry.
Ouroboros|ring|venom echo hunger|Endless Ouroboros|rings gem|It has almost finished. It has almost finished. It has almost finished.
The Golden Sphinx|sphinx|star shadow hunger|Golden Sphinx|wings stripes|Asks everyone the same riddle. It has forgotten the answer, and is hoping.`,
  rot: `Dusk Moth|moth|bone spore rot|Dusk Moth|rings|Brings the evening in on its wings, a little at a time.
Twilight Fox|fox|shadow tide rot|Twilight Reynard|spots|Seen only at the end of the day, looking as though it had a good one.
Heather Hound|wolf|shadow root rot|Heather Deerhound|flowers|A good dog, a thousand years ago. Still a good dog.
Dusk Swan|swan|mirror salt rot|Evening Swan|gem|Was told once that it was beautiful, and has kept the letter.
Barrow Wyvern|wyvern|stone venom rot|Sunset Wyvern|spikes|Naps on hilltops. From below it is hard to say which bit is hill.
The Dusk Peryton|stag|bone moon rot|Gloaming Peryton|antler wings|A stag with wings. Its shadow is a different shape, and waves.`,
  gale: `Wind Hare@kite-hare|hare|storm dream gale|Wind Jackrabbit|stripes|It has been carried off by every wind there is, and always comes back with news.
Whistling Bat|bat|echo star gale|Whistling Flittermouse|rings|The tune is always the one stuck in your head.
Cloud Fox|fox|ash glass gale|Cloud Fox|mane|A fox-shaped place where the wind goes round.
Golden-Comb Rooster@weathercock|crow|iron storm gale|Gale Rooster|crest|It crows from the top of the tallest tree, and every other rooster follows.
Cloud Pegasus|horse|blood star gale|Sky Pegasus|wings stars|It has never touched the ground, and is not sure what we see in it.
The Great Roc|roc|shadow frost gale|Great Roc|crest|Carries off elephants. Puts them back somewhere with a nicer view.`,
  storm: `Raiju@static-cat|cat|iron gale storm|Lightning Raiju|stripes tails2|The thunder's own cat. It sleeps in trees, and that is why they are struck.
Thunder Toad|toad|echo tide storm|Thunder Bullfrog|spots|Count the seconds between the croak and the flash.
Storm Scarab@spark-beetle|beetle|star iron storm|Storm Scarab|spots horn|Rolls the thunder uphill every evening, and lets go.
Storm Griffin|griffin|tide gale storm|Tempest Griffin|wings mane|Brings its own weather, and is baffled when people go indoors.
Bolt Ram|ram|bone stone storm|Bolt Bighorn|ramhorn cracks|Never charges the same hill twice.
The Thunderbird|roc|tide hunger storm|Squall Thunderbird|crest cracks|The lightning is its eyes. The thunder is it clearing its throat.`,
  stone: `Cairn Crab|crab|bone root stone|Cairn Crab|spikes|Travelers add a rock for luck. It is getting very lucky.
Mountain Ibex@scree-goat|ram|gale echo stone|Mountain Ibex|ramhorn|Has never once looked where it is going.
Stone Golem@pebble-golem|golem|root mirror stone|Stone Colossus|moss|Somebody stacked a few stones and wished. It has kept watch from that day.
Guardian Lion|lion|dream mirror stone|Guardian Lion|mane gem|There are always two. The other one is behind you, being polite.
Gargoyle Bat|bat|star shadow stone|Slate Gargoyle|cracks horn|Retired from the rooftops when they stopped building them high enough.
The World Tortoise|turtle|root bone stone|World Tortoise|moss village|There is a village on it. They think the seasons are strange.`,
  star: `Star Mouse@glimmer-mouse|rat|glass moon star|Star Mouse|stars|Steals only things that shine, including, once, a Tuesday.
Comet Kitsune|fox|ember frost star|Comet Kitsune|mane tails3|A tail for every hundred years. It is showing you all of them.
Night Carp|fish|tide dream star|Night Carp|stars fins|The sky is just very deep water to it.
Astral Owl|owl|mirror echo star|Astral Owl|stars|Has read ahead.
Meteor Tortoise|turtle|ember stone star|Meteor Tortoise|cracks spikes|Arrived suddenly. Has been slow ever since.
The Starlit Alicorn|horse|shadow moon star|Starlit Alicorn|wings unihorn stars|There is a gap in the northern sky about this size.`,
  shadow: `Midnight Black Dog|wolf|ember hunger shadow|Midnight Barghest|mane|Walks you home along the dark road, then goes back for the next one.
Night Bat@curtain-bat|bat|dream gale shadow|Shadow Bat|spots|It is the piece of the night that moves.
Cait Sith|cat|blood bone shadow|Witching Cait Sith|stars crown|King of the cats. The cats have not been told, but he is.
Inkling Kraken|kraken|tide mirror shadow|Ink Kraken|spots|Writes eight letters at once. The handwriting is dreadful.
Hooded Crane|heron|venom echo shadow|Hooded Crane|crest|It is standing behind the person it is standing behind.
The Nightmare|horse|dream hunger shadow|Shade Nightmare|blaze|It does not know it frightens you. It thinks you are playing.`,
  dream: `Dream Bear@pillow-bear|bear|root moon dream|Dream Bear|spots|Children draw it before they have met it.
Dream-Fleece Ram@counting-ram|ram|echo star dream|Slumber Ram|ramhorn|The one you never quite get to.
Moonshell Snail@drowsy-snail|snail|spore tide dream|Moonshell Snail|rings|Leaves a silver road behind it. Whoever follows wakes up at home.
Dream Baku|baku|shadow storm dream|Lullaby Baku|stripes|Eats bad dreams. Asks if you are going to finish that one.
Dream Medusa@lullaby-jelly|jelly|tide echo dream|Drifting Medusa|rings|Hums in a key that only sleepers can hear.
The Nine-Tailed Kitsune|fox|mirror blood dream|Foxfire Nine-Tails|tails9 gem|Nine tails, nine tales, and not one of them entirely true.`,
  echo: `Echo Bat@parrot-bat|bat|mirror gale echo|Echo Bat|stripes|Says what you were going to say. Says it better.
Well Toad|toad|tide stone echo|Wishing Toad|rings|Drop a coin and it will tell you what you wished.
Drum Beetle|beetle|storm bone echo|Drum Beetle|rings horn|One in the wall is a warning. Two is a party.
Refrain Wolf|wolf|star dream echo|Howling Wolf|stars|The pack is only one wolf and a very good valley.
Echo Selkie|seal|shadow salt echo|Singing Selkie|rings gem|Sings a note, waits for it to come back, and thanks it.
The Chorus Hydra|hydra|star bone echo|Chorus Hydra|crest|Three heads in close harmony. The fourth is having lessons.`,
  mirror: `Stymphalian Bird@tin-finch|crow|iron glass mirror|Brass Magpie|spots|Every feather is bronze, and it is fond of its own reflection in them.
Mirror Cat@puddle-cat|cat|tide moon mirror|Mirror Cat|rings|Look into still water, and it is looking back out.
Heikegani@copy-crab|crab|echo shadow mirror|Samurai Heikegani|stripes|It wears the face of a drowned samurai, and wears it with honor.
Twinned Hare|hare|gale dream mirror|Twinned Hare|stripes tails2|If you catch one, the other opens the cage.
Quicksilver Naga|naga|glass storm mirror|Quicksilver Naga|rings crown|Bows when you bow. Slightly better.
The Mirror Sphinx|sphinx|tide hunger mirror|Riddling Sphinx|wings gem|It knows what you will answer. It would still like to hear it.`
};

const REGIONS = {
  forge: { n: 'The Ember Isles', t: 'Islands of black glass and gold, where dragons come to get warm.', c: '#ff7a3a', c2: '#4a1c22', type: 'Fire' },
  deep:  { n: 'The Moonlit Deep', t: 'The sea keeps a palace here, and leaves the lamps on.', c: '#3f9dff', c2: '#0f2c52', type: 'Water' },
  wild:  { n: 'The Elderwood', t: 'The oldest trees in the world. A few of them are awake.', c: '#62cf5a', c2: '#123a2c', type: 'Wild' },
  grave: { n: 'The Golden Barrows', t: 'Heroes sleep under these hills. Their beasts still keep watch.', c: '#f5c043', c2: '#43263a', type: 'Spirit' },
  sky:   { n: 'The Cloud Stair', t: 'Climb until the weather is below you. Then keep climbing.', c: '#8feee6', c2: '#24386b', type: 'Sky' },
  veil:  { n: 'The Dream Palace', t: 'It has as many rooms as you can imagine. Try not to.', c: '#b986ff', c2: '#2c1b5a', type: 'Dream' }
};

const ELDER_ROWS = `cauldron|Old Cauldron|turtle|forge|ember iron stone ash|cracks|kiln|It was a mountain with an opinion. The opinion won.
furnace|The Furnace Stag|stag|forge|ember glass star iron|antler cracks crown|heat|Every fire is an ember fallen from its antlers. It would like them back.
undertow|Mother Undertow|angler|deep|tide hunger moon salt|lure fins|drag|She sings to the ships, and the ships, being wood, remember being trees by the water.
pincer|The Tide Collector|crab|deep|tide stone frost salt|crown rings|shell|Takes a little of the shore each day, and has kept all of it.
briar|Grandfather Briar|boar|wild|thorn root venom stone|spikes tusks moss|barbs|He planted this forest by being chased through it.
thousandcap|The Thousand-Cap|toad|wild|spore venom root dream|moss spots|spread|It breathes in once a year. Hold on to something.
vulture|The Sun Roc|roc|grave|bone rot hunger gale|gem|scent|It has carried the evening home on its back since evenings were invented.
marrowmaw|The Barrow Wyrm|drake|grave|bone blood hunger rot|crown gem|feast|It counted its gold once. It is not happy about the result.
skybreaker|Skybreaker|drake|sky|storm gale star iron|wings horn|static|The first storm was its temper. It has never apologized.
crag|The Sleeping Crag|bear|sky|stone frost echo dream|moss cracks|slab|Climbers have named every ridge on its back. None of them are flattering.
lampmoth|The Moth That Ate the Lamp|moth|veil|star shadow dream ember|rings crown|dark|It finally got the light. Now it does not know what to want.
nobody|Nobody's Cat|cat|veil|shadow mirror echo moon|rings stars|nine|It has never belonged to anyone. Several people have belonged to it.`;

// One rule each Elder plays by.
const ELDER_RULES = {
  kiln: 'Shields itself for 6 every turn.',
  heat: 'Its heat burns you for 2 every turn.',
  drag: 'Every third turn, you draw 2 fewer runes.',
  shell: 'No single hit can do more than 18 to it.',
  barbs: 'Has 3 thorns that never fade.',
  spread: 'Poisons you for 1 every turn.',
  scent: 'Hits 30% harder while you are under half health.',
  feast: 'Heals itself for a third of the damage it does.',
  static: 'Grows stronger every second turn.',
  slab: 'Takes half damage until you break its shield.',
  dark: 'Every other turn, you cannot see what it is about to do.',
  nine: 'Beat it once, and it gets back up with a third of its health.'
};

const BEASTS = {}, BEAST_IDS = [];
const RARITY = ['common', 'common', 'common', 'uncommon', 'uncommon', 'rare'];
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
for (const r in BEAST_ROWS) BEAST_ROWS[r].split('\n').forEach((row, i) => {
  const [called, body, runes, words, looks, lore] = row.split('|'), [name, was] = called.split('@'), id = was || slug(name), [, lends, kind] = words.match(/(\S+) (.+)/);
  BEASTS[id] = { id, name, body, lends, kind, runes: [r, ...runes.split(' ')], looks: looks.split(' '), lore, rarity: RARITY[i], region: RUNES[r].f };
  BEAST_IDS.push(id);
});
const ELDERS = {};
for (const row of ELDER_ROWS.split('\n')) {
  const [id, name, body, region, runes, looks, rule, lore] = row.split('|');
  ELDERS[id] = { id, name, body, region, runes: runes.split(' '), looks: looks.split(' '), rule, lore, rarity: 'elder', elder: true };
}

// Signature moves: one per rune, and a stronger one for each rare beast.
const SIGS = {
  ember: ['Wildfire Run', 'B6 a4'], ash: ['Cinder Cloud', 'a9'], iron: ['Close the Gate', 'w14'], glass: ['Burst Pane', 'd18'],
  tide: ['Pull Under', 'a6 N2'], salt: ['Scour Clean', 'd12 o1 e3'], frost: ['First Snow', 'C6 a3'], moon: ['Moonrise', 'n2 g8'],
  root: ['Deep Roots', 'r5 g8'], thorn: ['Bristle', 't7 g6'], venom: ['Venom Strike', 'p8'], spore: ['Spore Burst', 'P4 y1'],
  bone: ['Mighty Bite', 'd16'], blood: ['Lionheart', 'd9 e8'], hunger: ['The Hunt', 'H12'], rot: ['Twilight', 'k2 d8'],
  gale: ['Second Wind', 'n3'], storm: ['Struck Twice', 'm6'], stone: ['Hunker Down', 'g20'], star: ['Wish', 'v2 d6'],
  shadow: ['Out of Sight', 's2 d5'], dream: ['Lullaby', 'Z6'], echo: ['Again, Louder', 'd8 u1'], mirror: ['Look at Yourself', 'g10 t5']
};
const RARE_SIGS = {
  ember: ['Coronation of Fire', 'B12 a8'], ash: ['Phoenix Ash', 'a14 e8'], iron: ['Wall of Shields', 'w22 t5'], glass: ['Ten Colors of Morning', 'a18'],
  tide: ['Swim to the Light', 'd22 N2'], salt: ['Pearl Shield', 'e16 o1 w8'], frost: ['Silence Falls', 'C12 Z5'], moon: ['The Fifteenth Night', 'd14 n3'],
  root: ['The Forest Stands', 'r9 g16'], thorn: ['Hedge Maze', 't14 g12'], venom: ['Royal Venom', 'p14 z4'], spore: ['The Whole Meadow', 'P7 y2'],
  bone: ['Dragon\'s Bite', 'd28'], blood: ['King\'s Heart', 'd16 e16'], hunger: ['The Wild Hunt', 'H22'], rot: ['Last Light', 'k3 d18'],
  gale: ['Open Sky', 'n4 s1'], storm: ['The Sky Falls', 'a12 m4'], stone: ['The Mountain Wakes', 'g24 d14'], star: ['A Gap in the Sky', 'v3 d16'],
  shadow: ['Step Between Shadows', 's3 d12'], dream: ['The Long Dream', 'Z10 e8'], echo: ['Last Word', 'd18 u2'], mirror: ['The Other You', 'g18 d14']
};
const isGrand = b => b.hybrid ? isGrand(BEASTS[b.parents[0]]) : b.rarity === 'rare' || !!b.elder; // a fused beast has the big move of the one that gave its body
const sigOf = b => { if (b.sig) return b.sig; /* families.js */ const s = (isGrand(b) ? RARE_SIGS : SIGS)[b.runes[0]]; return { name: s[0], e: parseEff(s[1]), need: isGrand(b) ? 4 : 3 }; };

// What a beast does to you, by the runes it carries. Numbers are multiples of its strength.
const MOVES = {
  ember: { n: 'Scorch', d: .7, burn: .4 }, ash: { n: 'Choke', d: .6, snare: 1 }, iron: { n: 'Brace', d: .6, block: .9 }, glass: { n: 'Shatter', d: 1.6, self: .7 },
  tide: { n: 'Undertow', d: .8, snare: 1 }, salt: { n: 'Scour', d: .9, strip: 1 }, frost: { n: 'Numb', d: .6, numb: 1 }, moon: { n: 'Wax', d: .55, might: .25, block: .5 },
  root: { n: 'Mend', d: .55, heal: .9 }, thorn: { n: 'Bristle', d: .55, block: .7, thorns: .35 }, venom: { n: 'Envenom', d: .6, poison: .35 }, spore: { n: 'Spore Burst', d: .5, poison: .25, snare: 1 },
  bone: { n: 'Horn Rush', d: 1.25 }, blood: { n: 'Drain', d: .8, leech: 1 }, hunger: { n: 'Devour', d: .8, open: 1 }, rot: { n: 'Wither', d: .5, frail: 1 },
  gale: { n: 'Flurry', d: .38, x: 3 }, storm: { n: 'Gathering', wind: 1 }, stone: { n: 'Harden', d: .55, block: 1.1 }, star: { n: 'Omen', d: .7, might: .12 },
  shadow: { n: 'Vanish', d: .5, shroud: 1 }, dream: { n: 'Lull', d: .5, drain: 1 }, echo: { n: 'Repeat', d: .55, x: 2 }, mirror: { n: 'Mimic', d: .6, block: .6 }
};
const THUNDER = { n: 'Thunderbolt', d: 2.1 };

// Fusing: the first beast gives the body and the big move, the second its colors, both give runes, and one more rune is a surprise. The pairs that make something special are in families.js.
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// Its name is a word from the second and the animal of the first, which is the one you see: Emberfox and Ironbristle make an Iron Fox.
// Where a wild beast is already called that, both lend a word: a Briar-Ember Fox.
const letters = s => s.toLowerCase().replace(/^the /, '').replace(/[^a-z]/g, ''), WILD_NAMES = new Set([...Object.values(BEASTS), ...Object.values(ELDERS)].map(b => letters(b.name)));
function fuseName(A, B) { const n = `${B.lends} ${A.kind}`; return WILD_NAMES.has(letters(n)) ? `${B.lends}-${A.lends} ${A.kind}` : n; }
const hybridCache = {};
function hybridOf(id) {
  if (hybridCache[id]) return hybridCache[id]; const kin = kinOf(id); if (kin) return hybridCache[id] = { ...GREATS[kin], id, kin };
  const [, x, y] = id.split(':'), A = beast(x), B = beast(y), h = hashStr(id);
  const wild = RUNE_IDS[h % 24];
  const looks = [...new Set([A.looks[0], B.looks[0], ...(h & 32 ? [B.looks[1] || 'eyes3'] : [])])];
  return hybridCache[id] = {
    id, name: fuseName(A, B), body: A.body, runes: [A.runes[0], B.runes[0], A.runes[1], B.runes[1], wild], looks,
    rarity: 'hybrid', hybrid: true, rank: 1, region: A.region, parents: [x, y],
    lore: `${A.name} and ${B.name}, in one body.`
  };
}
const beast = id => id.includes('~') ? beast(id.split('~')[0]) /* the same beast with a coat on (clothes.js) */ : id.startsWith('fuse:') ? hybridOf(id) : BEASTS[id] || ELDERS[id] || GREATS[id];

const OLD_IDS = {
  'slagtoad': 'forge-salamander',
  'regent-salamander': 'dawn-phoenix',
  'urnback-crab': 'ash-wisp',
  'chimney-eel': 'smoke-dragon',
  'smotherling': 'ashmane-lion',
  'the-burnt-stag': 'the-ashen-qilin',
  'nailback': 'ironbristle',
  'chain-serpent': 'chainmail-dragon',
  'the-unworn-knight': 'the-iron-minotaur',
  'shardling': 'prism-dragonet',
  'fulgur-lizard': 'crystal-golem',
  'the-colored-glass-moth': 'the-rainbow-simurgh',
  'canal-eel': 'tide-kelpie',
  'undertoad': 'reef-hippocamp',
  'the-lantern-drowner': 'the-reef-kraken',
  'pickled-toad': 'harbor-selkie',
  'dune-skitter': 'dune-fennec',
  'the-preserver': 'the-white-leviathan',
  'glacier-ape': 'glacier-yeti',
  'frostbitten-drake': 'frost-dragon',
  'the-white-silence': 'the-aurora-dragon',
  'pale-hare': 'moon-rabbit',
  'the-wane': 'the-moonlit-unicorn',
  'barkback': 'sapling-treant',
  'weeping-stag': 'dryad-stag',
  'the-understory': 'the-walking-oak',
  'bramble-rat': 'bramble-hedgehog',
  'hedge-knightling': 'hedge-jackalope',
  'rose-serpent': 'rose-unicorn',
  'the-thicket-queen': 'the-briar-manticore',
  'mire-toad': 'jewel-toad',
  'vial-snake': 'garden-naga',
  'green-widow': 'nightshade-moth',
  'adder-heron': 'meadow-cockatrice',
  'the-apothecary': 'the-emerald-hydra',
  'mildew-moth': 'toadstool-dragonet',
  'host-beetle': 'glowcap-beetle',
  'the-many': 'the-grand-wolpertinger',
  'bonecrow': 'barrow-crow',
  'rattle-hound': 'ivory-sabercat',
  'marrow-boar': 'goldtusk-boar',
  'ribcage-heron': 'barrow-griffin',
  'the-ossuarist': 'the-gate-cerberus',
  'leechling': 'heartfire-wisp',
  'red-bat': 'ruby-bat',
  'butcher-shrike': 'garnet-robin',
  'rust-lion': 'barrow-lion',
  'the-vintner': 'the-scarlet-chimera',
  'pantry-rat': 'pantry-mouse',
  'gulper': 'sun-koi',
  'locust-hound': 'wild-hunt-hound',
  'hollow-bear': 'barrow-bear',
  'endless-tapeworm': 'ouroboros',
  'the-second-mouth': 'the-golden-sphinx',
  'carrion-moth': 'dusk-moth',
  'sump-rat': 'twilight-fox',
  'bog-hound': 'heather-hound',
  'spoilt-swan': 'dusk-swan',
  'sagging-ape': 'barrow-wyvern',
  'the-undertaker': 'the-dusk-peryton',
  'dust-fox': 'cloud-fox',
  'feather-serpent': 'cloud-pegasus',
  'the-open-window': 'the-great-roc',
  'squall-heron': 'storm-griffin',
  'the-ninth-wave': 'the-thunderbird',
  'pebble-toad': 'pebble-golem',
  'statue-hound': 'guardian-lion',
  'the-walking-hill': 'the-world-tortoise',
  'glimmer-rat': 'glimmer-mouse',
  'comet-fox': 'comet-kitsune',
  'the-lost-constellation': 'the-starlit-alicorn',
  'lamp-rat': 'midnight-black-dog',
  'alley-cat': 'cait-sith',
  'cloak-ray': 'inkling-kraken',
  'the-uninvited': 'the-nightmare',
  'nightmare-foal': 'dream-baku',
  'the-sleepwalker': 'the-nine-tailed-kitsune',
  'whisper-eel': 'echo-selkie',
  'the-last-word': 'the-chorus-hydra',
  'silver-mantis': 'quicksilver-naga',
  'the-face-in-the-well': 'the-mirror-sphinx'
};
