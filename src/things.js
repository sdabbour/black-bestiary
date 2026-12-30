// Gear, relics, talents and events. All of them speak the same small language of "mods".
const MOD_TEXT = {
  hp: '+# maximum health', power: 'Spells are #% stronger', ward0: 'Start each fight with # armor', block0: 'Start each fight with a shield of #', might0: 'Start each fight with # strength',
  thorns0: 'Start each fight with # thorns', regen0: 'Start each fight with # healing', shroud0: 'Start each fight hidden: the first hit does half', charge0: 'Your beasts gain # charge as each fight begins',
  draw1: 'Draw # more runes on the first turn', hand: 'Hold # more rune', redraw: '# more swap each turn', spells: 'Use # more rune each turn', healAfter: 'Heal # after each fight',
  killHeal: 'Heal # whenever you beat a beast', newDraw: 'Draw # when you find a new spell', newPow: 'New spells are #% stronger the first time', sigBlock: 'Gain a shield of # when you use a big move',
  redrawBlock: 'Gain a shield of # when you swap runes', burnX: 'Whenever you burn, add # more', poisonX: 'Whenever you poison, add # more', chillX: 'Whenever you chill, add # more',
  litX: 'Each hit on a weak spot lights # more star', drowseX: 'Whenever you make something sleepy, add # more', bleedX: 'Whenever you cause bleeding, add # more', blockX: 'Shields from spells are #% stronger', lowPow: 'Spells are #% stronger under half health',
  soloPow: 'One-rune spells are #% stronger', pairPow: 'Two-rune spells are #% stronger', triPow: 'Three-rune spells are #% stronger', purePow: 'Spells of one repeated rune are #% stronger',
  greatPow: 'Great Spells are #% stronger', marrow: 'Find #% more stardust', xp: 'Gain #% more experience', foeBurn: 'Foes start with # burn', foePoison: 'Foes start with # poison',
  foeChill: 'Foes start with # chill', foeCrack: 'Foes start cracked for # turns', foeDrowse: 'Foes start # sleepy', keep: 'Keep #% of your shield each turn', stale: 'Repeated spells fade #% less',
  forge: 'Fire runes are #% stronger', deep: 'Water runes are #% stronger', wild: 'Wild runes are #% stronger', grave: 'Spirit runes are #% stronger', sky: 'Sky runes are #% stronger', veil: 'Dream runes are #% stronger'
};
const parseMods = s => Object.fromEntries(s.split(' ').map(x => { const [k, v] = x.split(':'); return [k, +v]; }));
const modText = (m, mul = 1) => Object.keys(m).map(k => MOD_TEXT[k].replace('#', m[k] * mul).replace(/(\d+) more (rune|swap)s?\b/, (_, n, w) => `${n} more ${w}${n === '1' ? '' : 's'}`)).join('. ') + '.';

const TRINKETS = {};
// name|what it does|a note|the name it is shown under, when that has changed since somebody saved a game
for (const row of `Cinder in a Jar|foeBurn:4|It hums when it is happy.|Ember in a Jar
Left Boot of a Giant|block0:8|You live in it, briefly, at the start of each fight.
Moth-Eaten Cloak|shroud0:1|Soft, and very hard to see.|Moth-Wing Cloak
Jar of Teeth|power:8|He says you can keep it.|Giant's Marble
Hollow Coin|marrow:40|Lands on neither side.
Widow's Thimble|thorns0:4|Do not squeeze.|Hedgehog Thimble
Tin Heart|hp:10|Beats when you are nervous.|Golden Heart
Butcher's Whistle|killHeal:5|Everybody cheers.|Victory Whistle
Spare Tongue|newDraw:1|Knows a few words you do not.|Talking Feather
Cartographer's Eye|newPow:25|Rolls toward the unknown.
Rat King's Crown|soloPow:35|Fits a mouse.|Mouse King's Crown
Twin Bells|pairPow:18|One is always slightly late.
Three-Legged Stool|triPow:15|The witch wants it back.
Broken Record|purePow:45|Again, again, again.
Matchbox Coffin|burnX:1|Someone small is asleep in there.|Matchbox Dragon
Bitter Lozenge|poisonX:1|For throwing, not for eating.|Toadstool Drop
Snowball, Unmelted|chillX:1|Thrown in another century.
Music Box|drowseX:1|Plays the last few notes of something.
Barber's Razor|bleedX:1|Shed on purpose, as a gift.|Griffin's Claw
Brick with a Face|blockX:25|It is on your side.
Red Thread|lowPow:30|Tied to something very far away.
Moon in a Bucket|charge0:1|Careful. It spills.
Pocket Storm|sky:18|Smells of tin and Tuesday.
Coal Rosette|forge:18|Pinned on by the sun itself.|Sun Rosette
Bottled Fog|deep:18|Shake before use.
Pressed Nettle|wild:18|Page 88 of a very angry diary.
Knuckle Dice|grave:18|They like you.|Lucky Dice
Someone's Pillow|veil:18|Still warm.
Loose Page|draw1:2|Torn from this very book.
Long Spoon|healAfter:4|For dining with bad company.
Mended Lantern|ward0:5|Mended by whom?
Dried Heart|regen0:3|Opens every morning.|Dew Blossom
Angry Letter|might0:1|First prize.|Champion's Ribbon
Folded Paper Bird|redrawBlock:5|Unfolds into a smaller bird.
Collar, No Tag|sigBlock:7|It answered to something wonderful.|Silver Collar
Crooked Nail|foeCrack:2|Finds the one note that cracks a rock.|Tuning Fork
Warm Milk|foeDrowse:4|Left out for someone.
Spoiled Apple|foePoison:3|One bite missing.|Witch's Apple
Borrowed Winter|foeChill:4|Due back in March.
Unfinished Poem|greatPow:30|The last line is missing. You almost have it.
Sixth Finger|hand:1|Very useful for holding things.|Extra Mitten
Second-Hand Watch|redraw:1|Runs backward if you ask nicely.
Student's Notebook|xp:30|The margins are the interesting part.
Beeswax Seal|stale:15|Keeps old words fresh.
Sleeping Brick|keep:40|It dreams of walls.
Stoker's Glove|burnX:1 forge:8|Still warm.|Smith's Glove
Slag Button|foeBurn:2 might0:1|Off a very hot coat.|Salamander Button
Barnacled Key|deep:10 draw1:1|Opens the sea, a little.
Bottled Drip|foeChill:2 ward0:3|From the first storm of the year.|Bottled Raindrop
Bramble Bracelet|wild:10 thorns0:2|A gift. Nobody admits to it.|Bramble Bracelet
Mouldy Acorn|foePoison:2 regen0:2|There is a very old oak in there.|Humming Acorn
Coffin Nail|bleedX:1 foeCrack:1|Always points at trouble.|Thorned Compass
Unbroken Wishbone|grave:10 killHeal:3|Two wishes, one bone.|Wishbone
Weathercock's Beak|sky:10 redrawBlock:3|Always knows which way to go.|Weathercock's Feather
Thunder Egg|block0:5 triPow:8|Do not sit on it.|Thunder Egg
Odd Slipper|veil:10 shroud0:1|The other one is still dancing.|Glass Slipper
Sheep Number Nine|drowseX:1 foeDrowse:2|You never get as far as ten.`.split('\n')) { const [n, m, t, now] = row.split('|'); const id = slug(n); TRINKETS[id] = { id, n: now || n, m: parseMods(m), t }; }

// Where a trinket belongs, and which runes it needs to be any use. Offers are chosen with these, so they fit the region and the team.
const HOME = { foeBurn: 'forge', burnX: 'forge', forge: 'forge', might0: 'forge', foeChill: 'deep', chillX: 'deep', deep: 'deep', draw1: 'deep', ward0: 'deep', foePoison: 'wild', poisonX: 'wild', wild: 'wild', thorns0: 'wild', regen0: 'wild', foeCrack: 'grave', bleedX: 'grave', grave: 'grave', killHeal: 'grave', lowPow: 'grave', sky: 'sky', block0: 'sky', triPow: 'sky', redrawBlock: 'sky', foeDrowse: 'veil', drowseX: 'veil', veil: 'veil', shroud0: 'veil', purePow: 'veil' };
const NEEDS = { burnX: ['ember'], chillX: ['frost'], poisonX: ['venom', 'spore'], drowseX: ['dream'], bleedX: ['blood', 'glass', 'iron'], blockX: ['stone', 'root', 'moon', 'thorn', 'mirror'], keep: ['stone', 'root', 'moon', 'thorn', 'mirror'] };
for (const f in REGIONS) NEEDS[f] = RUNE_IDS.filter(r => RUNES[r].f === f);
const homeOf = id => { const m = TRINKETS[id].m, k = Object.keys(m).find(x => REGIONS[x]) || Object.keys(m).find(x => HOME[x]); return k ? HOME[k] : null; };

const RELICS = {};
for (const row of `cauldron|Cauldron's Lid|ward0:4
furnace|Antler Ember|burnX:1
undertow|Lantern of the Deep|newPow:15
pincer|Shoreline Ring|healAfter:3
briar|Tusk of the Old Wood|thorns0:3
thousandcap|Cap Nine Hundred and Four|poisonX:1
vulture|Golden Pinion|lowPow:15
marrowmaw|Crumb of the Mountain|killHeal:3
skybreaker|Splinter of Weather|triPow:8
crag|Pebble That Snores|foeDrowse:2
lampmoth|The Swallowed Light|greatPow:20
nobody|A Bell Nobody Wears|charge0:1`.split('\n')) { const [e, n, m] = row.split('|'); RELICS[e] = { id: e, n, m: parseMods(m) }; }

const TALENTS = {
  vigor:  { n: 'Vigor', max: 8, cost: 1, m: { hp: 6 } },
  voice:  { n: 'Louder Voice', max: 8, cost: 1, m: { power: 6 } },
  skin:   { n: 'Thick Skin', max: 4, cost: 1, m: { ward0: 3 } },
  curious:{ n: 'Curiosity', max: 3, cost: 1, m: { newPow: 15, xp: 10 } },
  mend:   { n: 'Kind Hands', max: 3, cost: 1, m: { healAfter: 2 } },
  second: { n: 'Second Thoughts', max: 2, cost: 2, m: { redraw: 1 } },
  kin:    { n: 'Kinship', max: 2, cost: 2, m: { charge0: 1 } },
  hands:  { n: 'Wide Hands', max: 1, cost: 4, m: { hand: 1 } },
  breath: { n: 'Deep Breath', max: 1, cost: 5, m: { spells: 1 } },
  ear:    { n: 'Stargazer', max: 1, cost: 2, m: { litX: 1 } },
  hush:   { n: 'Hush', max: 1, cost: 2, art: true, d: 'Once per fight: the beast forgets what it was about to do.' },
  unspool:{ n: 'Unspool', max: 1, cost: 2, art: true, d: 'Once per fight: swap all your runes for new ones.' },
  borrow: { n: 'Borrowed Voice', max: 1, cost: 3, art: true, d: 'Once per fight: copy up to three runes from the beast you are fighting.' },
  oath:   { n: "Lion's Oath", max: 1, cost: 3, art: true, d: 'Once per fight: lose 6 health and gain 3 strength.' }
};

// fx codes: hp±n, max±n, marrow±n, xp+n, trinket, wear (something from clothes.js), word, name, beast, sharpen. "50?a:b" picks a or b by chance.
const EVENTS = [
  { id: 'well', n: 'A Talking Well', t: 'A voice from the well knows your name, and asks if you have a moment.', o: [
    ['Lean in and listen', 'word', 'It whispers part of a Great Spell. Your ears are wet for hours.'],
    ['Drop in some stardust', 'marrow-10 max+5', 'A splash, then a warm glow. You feel stronger.'],
    ['Keep walking', '', 'It calls after you, a little hurt.']] },
  { id: 'peddler', n: 'The Wandering Peddler', t: 'The kitsune sells clothes for beasts. Everything else on the cart is wrapped in silver paper, and nobody will say what is inside.', o: [
    ['Buy a silver parcel', 'marrow-15 trinket', 'You unwrap it around the corner. It is just what you needed.'],
    ['Help push the cart', 'hp-9 trinket', 'Uphill, both ways. The kitsune bows twice.'],
    ['Not today', '', '"Next time," says the kitsune, with a flick of nine tails.']] },
  { id: 'washing', n: 'Somebody\'s Washing Line', t: 'Clothes hang between two trees, still dripping. They were made for beasts. There is nobody about.', o: [
    ['Try something on', '65?wear:hp-9', 'You pull at a sleeve.'],
    ['Leave stardust for it', 'marrow-20 wear', 'You leave the stardust in a peg bag. That seems fair.'],
    ['Fold it all neatly', 'xp+14', 'Whoever it belongs to will be very pleased, or very surprised.']] },
  { id: 'cage', n: 'An Open Cage', t: 'The trapper has run away. The cage is open, and somebody shy is still inside.', o: [
    ['Sit with it a while', 'hp-5 beast', 'It nips your finger, thinks about it, and decides to come along.'],
    ['Search the camp', 'marrow+18', 'The trapper left in a hurry, and left this behind.']] },
  { id: 'mirrorpool', n: 'The Mirror Pool', t: 'Your reflection is doing something else.', o: [
    ['Copy it', '55?sharpen:hp-8', 'You raise your left hand. So does it. The water flashes.'],
    ['Look away first', 'xp+12', 'You win, just.']] },
  { id: 'choir', n: 'Eleven Toads, Rehearsing', t: 'They stop when you arrive. The conductor looks at you. The conductor is also a toad.', o: [
    ['Applaud', 'hp+14', 'They bow. The encore makes you feel much better.'],
    ['Join in', '60?word:hp-6', 'You take the low part. There is a spell hidden in the song.']] },
  { id: 'grave', n: 'The Stone with Your Name', t: 'Somebody has carved your name here, very neatly. The flowers are fresh.', o: [
    ['Dig underneath', '50?trinket:hp-10', 'You dig until the shovel hits something.'],
    ['Tidy the flowers', 'max+4', 'It seems only polite.']] },
  { id: 'library', n: 'One Shelf of a Library', t: 'The rest of the building floated away. This shelf stayed.', o: [
    ['Read about Elders', 'name', 'Someone has underlined a rune, three times.'],
    ['Read about spells', 'word', 'A page about a Great Spell. One corner has been nibbled.'],
    ['Nap by the fireplace', 'hp+16', 'You wake up warm, with a book on your face.']] },
  { id: 'smith', n: 'The Claw Smith', t: 'The minotaur polishes horns and sharpens claws, and is looking at your beasts.', o: [
    ['Pay 8 stardust', 'marrow-8 sharpen', 'Sparks. A happy growl.'],
    ['Work the bellows', 'hp-7 sharpen', 'Hot work, but worth it.'],
    ['Not today', '', 'The minotaur shrugs and goes back to sharpening the rain.']] },
  { id: 'toll', n: 'The Toll Bridge', t: 'There is no river. There is a bridge, and a very small stone golem, and a very serious sign.', o: [
    ['Pay the toll', 'marrow-6 xp+15', 'The golem nods, once. You feel you have learned something.'],
    ['Walk around it', '50?marrow+12:hp-6', 'The golem watches you go around. It has seen this before.']] },
  { id: 'feast', n: 'A Table Laid for Nine', t: 'Eight chairs are pushed in. The soup is hot.', o: [
    ['Sit and eat', '70?hp+20:hp-8', 'You do not ask what is in it.'],
    ['Pocket the silverware', 'marrow+14', 'Eight chairs slide back at once. You are already gone.']] },
  { id: 'egg', n: 'Something Is Hatching', t: 'The egg is the size of a barrel, and somebody inside is knocking politely.', o: [
    ['Knock back', '65?beast:hp-9', 'The shell gives way.'],
    ['Leave it be', 'xp+10', 'You write down everything you saw. It fills a page.']] },
  { id: 'scale', n: 'The Honest Scale', t: 'It hangs from an old tree. One pan is empty. The other holds a small, heavy light.', o: [
    ['Put yourself on it', 'max-4 trinket', 'It balances. You climb down a little lighter.'],
    ['Put stardust on it', 'marrow-20 name', 'It balances. The light says one syllable.'],
    ['Take the light', '50?xp+25:hp-10', 'It is very bright, and it belongs to someone.']] }
];
