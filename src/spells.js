// Runes, and every spell they can make.
// Effect codes: a letter plus a number, e.g. "d4 b2" = 4 damage and 2 burn.
//  d damage   a damage to all   m hits of 3 on random foes   G glass damage   H hunger damage   S salt damage
//  b burn  B burn all   p poison  P poison all   c chill  C chill all   z drowse  Z drowse all
//  k cracked   l bleed   y grow every ailment on target
//  g block   w ward   t thorns   r regen   e heal   s shroud   i block a share of the incoming hit
//  n draw now   N draw next turn   u charge signatures   v fervor   o cleanse   x the next spell is twice as strong
const RUNES = {
  ember:  { n: 'Ember',  f: 'forge', c: '#ff6a2b', e: 'b4',    adj: 'Burning',     t: 'Burns it. Fire hurts each time its turn starts.', g: 'M12 3L6 13L9 21H15L18 13ZM12 12L10 17H14Z' },
  ash:    { n: 'Ash',    f: 'forge', c: '#ff9d7d', e: 'a4',    adj: 'Ashen',       t: 'Hits every foe.', g: 'M6 4L12 9L18 4M6 10L12 15L18 10M12 15V21' },
  iron:   { n: 'Iron',   f: 'forge', c: '#e5533c', e: 'd3 w5',    adj: 'Iron',        t: 'A small hit, and armor that stays.', g: 'M4 5H20L16 12H8ZM12 12V20M7 20H17' },
  glass:  { n: 'Glass',  f: 'forge', c: '#ffb454', e: 'G10',    adj: 'Shattered',   t: 'A huge hit, but only half if you are shielded.', g: 'M12 2L18 10L12 22L6 10ZM6 10H18M12 2V22' },
  tide:   { n: 'Tide',   f: 'deep',  c: '#2f8cf0', e: 'd4 N1', adj: 'Drowning',    t: 'A hit, and one more rune next turn.', g: 'M3 9L7 5L12 9L17 5L21 9M3 18L7 14L12 18L17 14L21 18' },
  salt:   { n: 'Salt',   f: 'deep',  c: '#a3d2ff', e: 'S4',    adj: 'Salted',      t: 'Hits harder if it is burning, poisoned or chilled.', g: 'M12 3L20 8V16L12 21L4 16V8ZM4 8L12 13L20 8M12 13V21' },
  frost:  { n: 'Frost',  f: 'deep',  c: '#5cc6ff', e: 'c4 d3', adj: 'Frozen',      t: 'Chills it, so its next attack is weaker.', g: 'M12 2V22M4 7L20 17M20 7L4 17M9 4L12 7L15 4M9 20L12 17L15 20' },
  moon:   { n: 'Moon',   f: 'deep',  c: '#8098ff', e: 'u1 g2', adj: 'Moonlit',     t: 'Charges the big move of every beast you have.', g: 'M16 3L8 6L5 12L8 18L16 21L12 16L11 12L12 8Z' },
  root:   { n: 'Root',   f: 'wild',  c: '#a3b84a', e: 'r2 g2', adj: 'Rooted',      t: 'Heals you a little each turn.', g: 'M12 3V21M12 8L7 3M12 8L17 3M12 13L5 20M12 13L19 20' },
  thorn:  { n: 'Thorn',  f: 'wild',  c: '#4fc157', e: 't3 g2', adj: 'Barbed',      t: 'Hurts whatever attacks you.', g: 'M12 2V22M12 8L19 4M12 13L5 9M12 18L19 14' },
  venom:  { n: 'Venom',  f: 'wild',  c: '#a8e02a', e: 'p4',    adj: 'Venomous',    t: 'Poisons it. It hurts every turn, slowly fading.', g: 'M5 3L8 13L12 5L16 13L19 3M12 13L9 18L12 22L15 18Z' },
  spore:  { n: 'Spore',  f: 'wild',  c: '#35cf93', e: 'p1 y1', adj: 'Blooming',    t: 'Makes burn, poison and chill on it grow.', g: 'M3 11L8 4H16L21 11ZM10 11V21H14V11M6 16V17M18 16V17' },
  bone:   { n: 'Fang',   f: 'grave', c: '#ffe3a3', e: 'd7',    adj: 'Fanged',    t: 'A strong, simple hit.', g: 'M7 7L17 17M7 7L3 8M7 7L8 3M17 17L21 16M17 17L16 21' },
  blood:  { n: 'Heart',  f: 'grave', c: '#f7ae3b', e: 'd4 e1', adj: 'Golden',     t: 'A hit that heals you.', g: 'M12 2L6 12L8 19L12 21L16 19L18 12ZM9 13L11 17' },
  hunger: { n: 'Hunt', f: 'grave', c: '#ead04e', e: 'H5',    adj: 'Hunting',    t: 'Twice as strong once it is under half health.', g: 'M3 4L6 11L9 4L12 11L15 4L18 11L21 4M4 20L8 14L12 20L16 14L20 20' },
  rot:    { n: 'Dusk',    f: 'grave', c: '#dba268', e: 'd3 k1', adj: 'Dusky',     t: 'Cracks its hide, so your hits do more.', g: 'M5 4H19V10L16 13V19M5 4V10L8 13V17M12 13V22M9 7V9M15 7V9' },
  gale:   { n: 'Gale',   f: 'sky',   c: '#8ff5e0', e: 'd4 n1', adj: 'Howling',     t: 'A hit, and a new rune right away.', g: 'M3 8H14L18 4M3 13H21M3 18H12L16 22' },
  storm:  { n: 'Storm',  f: 'sky',   c: '#c4faff', e: 'm2',    adj: 'Thundering',  t: 'Two quick hits on any foe.', g: 'M14 2L6 13H12L10 22L18 10H12Z' },
  stone:  { n: 'Stone',  f: 'sky',   c: '#a7c6c9', e: 'd3 g6',    adj: 'Stonebound',  t: 'A small hit, and a big shield for this turn.', g: 'M2 20L9 5L14 13L17 9L22 20ZM9 5L11 13' },
  star:   { n: 'Star',   f: 'sky',   c: '#ecfffb', e: 'd4',    adj: 'Starlit',     t: 'Makes the runes you join it with much stronger.', g: 'M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z' },
  shadow: { n: 'Shadow', f: 'veil',  c: '#8a6bff', e: 'd4 s1', adj: 'Veiled',      t: 'A hit, and you vanish: the next blow does half.', g: 'M2 12L8 6H16L22 12L16 18H8ZM5 21L19 3' },
  dream:  { n: 'Dream',  f: 'veil',  c: '#ff8fe0', e: 'z3',    adj: 'Dreaming',    t: 'Makes it sleepy. Asleep, it misses its turn.', g: 'M3 9L8 14H16L21 9M6 13L3 17M12 14V19M18 13L21 17' },
  echo:   { n: 'Echo',   f: 'veil',  c: '#c78cff', e: 'd3',    adj: 'Echoing',     t: 'Your whole spell happens again, softer.', g: 'M4 9V15M8 6L10 12L8 18M13 4L16 12L13 20M18 2L22 12L18 22' },
  mirror: { n: 'Mirror', f: 'veil',  c: '#dcc6ff', e: 'i4 g2', adj: 'Mirrored',    t: 'A shield half as big as the blow that is coming.', g: 'M12 2V22M9 6L3 12L9 18ZM15 6L21 12L15 18Z' }
};
const RUNE_IDS = Object.keys(RUNES);
const RUNE_ORD = Object.fromEntries(RUNE_IDS.map((r, i) => [r, i]));

// Two of the same rune.
const DOUBLES = `ember=Inferno:b4;ash=Ashstorm:a4;iron=Full Plate:w5;glass=Shardburst:d6;tide=Deluge:a3 N1;salt=Salt Desert:d6;frost=Deep Freeze:c4;moon=Full Moon:u1 g4;root=Taproot:r3;thorn=Thicket:t4;venom=Purple Vial:p4;spore=Overgrowth:P1 y1;bone=Great Fang:d5 g2;blood=Pure Heart:l3 e1;hunger=The Long Hunt:d6;rot=Deep Dusk:k2;gale=Cyclone:n1 a2;storm=Thunderclap:m2;stone=Mountain:g7;star=Supernova:a6;shadow=Nightfall:s1 d2;dream=Deep Sleep:z4;echo=Cacophony:d6;mirror=Endless Corridor:g5`;

// Every pair of different runes. Each has its own name and its own twist.
const PAIRS = {
  ember: `ash=Cinderfall:a3 b1;iron=Brandmark:b2 w2;glass=Molten Shard:d4 b2;tide=Scald:a4;salt=Crackling Brine:d5;frost=Steamburst:a3 c2;moon=Banked Coals:b3 u1;root=Wildfire:B3;thorn=Burning Bramble:t3 b1;venom=Caustic Flame:b2 p2;spore=Flashover:B2 y1;bone=Burning Fang:d4 b1;blood=Fever:b2 e2;hunger=Feeding Fire:b4;rot=Will-o'-Wisp:b2 k1;gale=Firestorm:a5;storm=Skyfire:m1 b2;stone=Magma:g4 b2;star=Falling Ember:d6;shadow=Smokescreen:s1 b1;dream=Fever Dream:z2 b2;echo=Backdraft:b3 d2;mirror=Heat Haze:g4 b1`,
  ash: `iron=Soot Armor:w4;glass=Blackglass:d3 a2;tide=Grey Tide:a2 N1;salt=Lye:d3 k1;frost=Grey Winter:C2 a1;moon=Ashen Moon:a2 u1;root=Burnt Soil:r2 a1;thorn=Charred Briar:t2 a2;venom=Bitter Dust:P2;spore=Soot Spores:P1 a2;bone=Bonfire:a4;blood=Warm Ashes:e3 a1;hunger=Hungry Smoke:a4;rot=Ash Drift:a2 k1;gale=Dust Devil:a3 n1;storm=Pyroclasm:a2 m1;stone=Buried Palace:g4 a2;star=Red Giant:a5;shadow=Smoke Veil:s1 a1;dream=Grey Sleep:Z2;echo=Fallout:a4;mirror=Smoked Mirror:g3 a2`,
  iron: `glass=Razor Edge:l2 d2;tide=Anchor:w3 N1;salt=Rustbite:d2 k1;frost=Cold Iron:w2 c2;moon=Silvered Blade:d3 u1;root=Ironbark:w3 r1;thorn=Barbed Wire:t3 w1;venom=Venom Blade:d2 p2;spore=Red Rust:k1 p1;bone=Iron Fang:d5;blood=Lancet:l2 e1;hunger=Bear Trap:d4 l1;rot=Corrosion:k2;gale=Thrown Knives:m2;storm=Lightning Rod:w2 m1;stone=Bulwark:w5;star=Meteoric Iron:d3 w2;shadow=Hidden Blade:d4 l1;dream=Sleepwalker:z2 d3;echo=Anvil Song:w2 d3;mirror=Polished Shield:w3 t1`,
  glass: `tide=Sea Glass:d3 N1;salt=Crystal Lattice:d3 g3;frost=Ice Lens:d3 c2;moon=Moonlens:d3 u1;root=Greenhouse:r2 d2;thorn=Caltrops:t4;venom=Broken Vial:p4;spore=Bell Jar:p2 y1;bone=Splinter Fang:d3 l2;blood=Rose Window:d3 e2;hunger=Glass Teeth:l3;rot=Clouded Pane:d2 k1;gale=Shatterwind:a4;storm=Fulgurite:d3 m1;stone=Obsidian:d4 g2;star=Prism:d6;shadow=Dark Lens:d5;dream=Crystal Sleep:z3;echo=Resonant Crack:d3 k1;mirror=Hall of Mirrors:g3 s1`,
  tide: `salt=Open Sea:d2 o1 N1;frost=Black Ice:c3 N1;moon=Spring Tide:N1 u1;root=Mangrove:r2 g2;thorn=Sea Urchin:t3 d1;venom=Jellyfish Sting:p3;spore=Algal Bloom:P2;bone=Shipwreck:d5;blood=Shark's Tooth:d2 l2;hunger=Riptide:d4 N1;rot=Sunken Dusk:k1 p1;gale=Waterspout:a3 N1;storm=Squall:m2;stone=Sea Cave:g5;star=Phosphorescence:d3 u1;shadow=Undertow:d2 k1;dream=Siren Song:z3;echo=Whalesong:z2 r1;mirror=Still Water:g4 o1`,
  salt: `frost=Hoarfrost:c2 d2;moon=Salt Circle:g4 u1;root=Barren Field:d5;thorn=Salted Briar:t2 d2;venom=Antidote:o1 r2;spore=Desiccate:d3 y1;bone=White Fang:d5;blood=Sting:l3;hunger=Thirst:d3 e2;rot=Traveler's Supper:e4;gale=Sandblast:a3;storm=Dry Lightning:m1 d2;stone=Salt Pillar:g5;star=Evaporate:d5;shadow=Shadow Salt:d3 k1;dream=Sleeping Sea:z2 d2;echo=Crystallize:w3;mirror=Salt Flat:g3 o1`,
  frost: `moon=Winter Moon:c2 u1;root=Permafrost:c2 g3;thorn=Icicle Crown:t2 c2;venom=Coldblood:p2 c2;spore=Snow Mold:c1 y1;bone=Glacier Spine:d3 c2;blood=Frozen Heart:c2 l1;hunger=Winter Hunt:c3 d2;rot=Frozen Dusk:k1 c1 p1;gale=Blizzard:C3;storm=Hailstorm:m2;stone=Avalanche:d3 g3;star=Aurora:c2 r2;shadow=Long Night:c2 s1;dream=Hibernate:r3;echo=Cold Snap:c2 d3;mirror=Frozen Lake:g3 c2`,
  moon: `root=Night Garden:r2 u1;thorn=Moonthorn:t2 u1;venom=Nightshade:p2 u1;spore=Pale Ring:p2 r1;bone=Moonfang:d3 u1;blood=Harvest Moon:e2 u1;hunger=Howl:v1 d2;rot=Waning:k1 u1;gale=Nightwind:n1 u1;storm=Heat Lightning:m1 u1;stone=Standing Stone:g4 u1;star=Constellation:u2;shadow=Eclipse:s1 u1;dream=Lunacy:z2 u1;echo=Lunar Cycle:u1 N1;mirror=Reflected Light:g3 u1`,
  root: `thorn=Briar Wall:t2 g3;venom=Hemlock:p3;spore=Mycelium:r2 y1;bone=Root and Fang:r2 d2;blood=Heartwood:r1 e3;hunger=Strangler Fig:d3 r1;rot=Compost:r3;gale=Seed Drift:r1 n1;storm=Split Oak:m1 g2;stone=Old Growth:g5;star=Sunseed:r3;shadow=Deep Wood:s1 r1;dream=Poppy Field:z2 r1;echo=Tree Rings:r2 g2;mirror=Twin Trunks:g3 r1`,
  thorn: `venom=Scorpion Kiss:p2 t2;spore=Nettle Rash:t2 p2;bone=Thorn Cage:t2 g3;blood=Wild Rose:t2 e2;hunger=Flytrap:t2 d3;rot=Deep Splinter:k1 l1;gale=Quill Volley:m2;storm=Static Burr:t2 m1;stone=Thorned Cairn:t3 g2;star=Morning Star:d4 t1;shadow=Black Rose:t2 s1;dream=Spindle:z3 t1;echo=Repeating Barb:t4;mirror=Spite:t3 g1`,
  venom: `spore=Toadstool:p2 y1;bone=Hollow Fang:d2 p2;blood=Bitter Heart:p2 l1;hunger=Slow Swallow:p3 d1;rot=Withering:p2 k1;gale=Miasma:P3;storm=Acid Rain:P2 a1;stone=Basilisk Stare:z2 p1;star=Wormwood:p4;shadow=Poisoner's Cup:p2 d3;dream=Opiate:z2 p2;echo=Second Dose:p4;mirror=Taster's Due:p2 g3`,
  spore: `bone=Stinging Bloom:p1 d3;blood=Healing Moss:e3 p1;hunger=Wild Growth:y2;rot=Dusk Bloom:y1 k1;gale=Spore Cloud:P2;storm=Burst Cap:a3;stone=Lichen:g3 r1;star=Foxfire:b2 y1;shadow=Mushroom Cave:s1 p1;dream=Mushroom Trance:z2 y1;echo=Colony:y2;mirror=Symbiosis:r2 g2`,
  bone: `blood=Lionheart:d3 e2;hunger=Pounce:d5;rot=Ambush:d3 k1;gale=War Horn:d2 n1;storm=Snapping Jaws:m2;stone=Stone Tusk:d2 g4;star=Elder Tooth:d6;shadow=Silent Fang:d3 N1;dream=Sleeping Lion:z2 d2;echo=Double Bite:d5;mirror=War Mask:d2 g3`,
  blood: `hunger=Victory Feast:d2 e3;rot=Fading Heart:l2 k1;gale=Golden Mist:a2 e2;storm=Pulse:m1 e2;stone=Heartstone:g3 e2;star=Birthright:v1 e1;shadow=Vampire Kiss:d3 e2;dream=Sweet Dreams:z1 e3;echo=Heartbeat:e2 d2;mirror=Twin Hearts:e3 g2`,
  hunger: `rot=Twilight Hunt:d3 k1;gale=Locust Wind:a3;storm=Frenzy:m2;stone=Stalking Stone:g3 d2;star=Devouring Light:d5;shadow=Night Hunt:d5;dream=Dream Hunt:z2 d3;echo=Second Helping:d3 N1;mirror=Ouroboros:d3 e2`,
  rot: `gale=Dusk Wind:a2 k1;storm=Evening Storm:m1 k1;stone=Sinkhole:k2;star=Last Light:d3 k1;shadow=Creeping Shadow:k1 s1;dream=Falling Asleep:z2 k1;echo=Long Goodbye:p2 k1;mirror=Old Portrait:k1 g3`,
  gale: `storm=Tempest:a2 m1;stone=Eroded Arch:g4 N1;star=Solar Wind:n1 d2;shadow=Vanishing Step:s1 n1;dream=Drifting Off:z2 N1;echo=Windsong:n1 r1;mirror=Changing Wind:n1 g2`,
  storm: `stone=Thunderstone:m1 g3;star=Starfall:m3;shadow=Black Cloud:m1 s1;dream=Restless Sky:m1 z2;echo=Rolling Thunder:m2;mirror=Storm Glass:m1 g2`,
  stone: `star=Meteor:d6;shadow=Monolith:g3 s1;dream=Statue Garden:z2 g3;echo=Canyon:g5;mirror=Twin Peaks:g4 t1`,
  star: `shadow=Black Hole:d3 k1;dream=Stargazer:z2 u1;echo=Pulsar:m2;mirror=Binary Star:d4 g2`,
  shadow: `dream=Night Terror:z2 d3;echo=Footsteps Behind:s1 d2;mirror=Doppelganger:s1 g2`,
  dream: `echo=Recurring Dream:z3;mirror=Lucid Moment:z2 N1`,
  echo: `mirror=Infinite Regress:d3 N1`
};

// Great Spells: secret three-rune spells, far stronger than the sum of their parts.
const GREAT = `ember ember ember=The First Fire:b14
ash ash ash=What Remains:a14
iron iron iron=The Siege:w18
glass glass glass=Ten Thousand Edges:d18
tide tide tide=The Flood:a10 N2
salt salt salt=Nothing Grows Here:d16
frost frost frost=Absolute Zero:c12 d6
moon moon moon=Moonstruck:u3
root root root=The Tree Under the World:r9
thorn thorn thorn=The Impassable:t14
venom venom venom=The Queen's Poison:p12
spore spore spore=The Quiet Takeover:P4 y3
bone bone bone=Dragon's Teeth:d20
blood blood blood=Heart of the Lion:l6 e8
hunger hunger hunger=The Wild Hunt:d18
rot rot rot=The Last Sunset:k4 d8
gale gale gale=Eye of the Hurricane:n3
storm storm storm=The Sky Breaks:m6
stone stone stone=Immovable:g26
star star star=Night of Falling Stars:a16
shadow shadow shadow=Lights Out:s3
dream dream dream=The Long Sleep:z12
echo echo echo=Every Word at Once:d12
mirror mirror mirror=You, Again:g14 t6
ember gale root=The Forest's Last Night:B6 a6
ember frost tide=The Great Steam:a10 C4
ember iron stone=Volcano's Heart:d14 w6
ember blood hunger=The Phoenix Feast:d10 e6 b5
ember dream shadow=What the Candle Saw:b8 z4 s1
ember moon star=Second Sunrise:a8 e6 u1
ash bone gale=The Grey Procession:a12 k1
ash root spore=After the Fire, Green:r5 P4
ash shadow echo=City of Embers:a8 s1 k1
ash tide salt=Tears of the Mountain:a9 o1 N1
iron blood thorn=The Golden Cage:l4 t6 d6
iron storm star=Sky-Forged:m5 w6
iron rot tide=Shipbreaker:k2 d14
iron dream mirror=Knight of Nobody:w12 t4
glass star mirror=Kaleidoscope:d18
glass storm gale=Shrapnel Sky:m6
glass blood moon=The Rose Lens:d12 e6 u1
glass frost dream=Snow Globe:c8 z6
tide moon dream=Moontide Lullaby:Z6 u1
tide hunger shadow=The Kraken Wakes:d20
tide stone bone=Reef of Wrecks:d10 g10
tide storm gale=Maelstrom:a10 m2
salt blood bone=The Mermaid's Cure:e12 o1
salt frost star=Comet's Tail:d12 c5
salt root rot=The Withered Field:p6 k2
salt mirror tide=Dead Calm:Z4 g8
frost hunger bone=The Last Winter:c6 d14
frost stone shadow=Frozen Monument:g14 c6
frost echo gale=Whiteout:C6 s1
moon blood hunger=The Changing Night:v3 e6
moon stone star=Eye of the Henge:g10 u2
moon shadow mirror=The Dark Side:s2 u1 d6
moon root dream=Midnight Orchard:r5 z5
root thorn stone=Walls of the Old Wood:g12 t5
root blood bone=What the Roots Remember:d10 r5
root star gale=Dandelion Sky:r5 n2
thorn venom blood=The Rose Queen's Kiss:p6 l3 t3
thorn dream moon=Hundred-Year Sleep:z10 t4
thorn mirror echo=Everything You Do to Me:t10
venom spore rot=The Great Unmaking:p7 y2 k1
venom dream tide=The Lotus Shore:Z5 P3
venom shadow glass=The Alchemist's Alphabet:p10
venom star gale=Comet Dust:P6
spore dream echo=One Mind, Many Caps:Z4 y3
spore bone storm=Morel Thunder:m4 P3
spore hunger root=The Walking Forest:y3 r4
bone echo shadow=Dance of the Spirits:d8 m3
bone star stone=The Giant's Knuckle:d22
bone rot dream=The Pharaoh's Dream:d10 k1 N2
blood storm echo=Thunder in the Veins:m4 e6
blood mirror shadow=The Other You:d12 e8
hunger storm gale=The Year of Wings:a13
hunger star shadow=The Dark Between:d18 k1
hunger rot spore=The Circle Turns:e8 y2
rot stone gale=Landslide:a12 k1
rot moon tide=The Moon Below:k2 u2
gale dream star=Flight Without Wings:n3 u1
storm dream mirror=The Weather Inside:m4 z5
stone echo gale=Song of the Canyon:g12 n1
star echo dream=The Last Thought:n2 z5 d8
shadow dream echo=What Follows You:s2 z6
star mirror shadow=The Negative Star:d16 s1`;

// ---- lookup tables ----
const EFF_KEYS = 'dGHSmaBbPpCcZzklygwtrensNuviox';
// These count things, so spell power never scales them.
const FLAT = new Set(['n', 'N', 'u', 'k', 's', 'o', 'm', 'v', 'y', 'x']);
function parseEff(str) {
  const o = {};
  for (const tok of str.split(' ')) if (tok) o[tok[0]] = (o[tok[0]] || 0) + (+tok.slice(1) || 1);
  return o;
}
const RUNE_EFF = Object.fromEntries(RUNE_IDS.map(r => [r, parseEff(RUNES[r].e)]));
const spellKey = rs => rs.slice().sort((a, b) => RUNE_ORD[a] - RUNE_ORD[b]).join('+');
const PAIR = {};
for (const row of DOUBLES.split(';')) {
  const [r, rest] = row.split('='); const [name, e] = rest.split(':');
  PAIR[r + '+' + r] = { name, e: parseEff(e) };
}
for (const a in PAIRS) for (const row of PAIRS[a].split(';')) {
  const [b, rest] = row.split('='); const [name, e] = rest.split(':');
  PAIR[spellKey([a, b])] = { name, e: parseEff(e) };
}
const GREAT_WORDS = {};
for (const row of GREAT.split('\n')) {
  const [rs, rest] = row.split('='); const i = rest.lastIndexOf(':');
  GREAT_WORDS[spellKey(rs.split(' '))] = { name: rest.slice(0, i), e: parseEff(rest.slice(i + 1)) };
}
const EFF_WORTH = { d: 1, G: 1, H: 1, S: 1, m: 3, a: 1.3, b: 1.2, B: 1.8, p: 1.5, P: 2.2, c: 1, C: 1.5, z: 1.1, Z: 1.7, k: 2.6, l: 1.6, y: 2.4, g: .8, w: 1.1, t: 1, r: 1.7, e: 1.1, n: 2.6, s: 3, N: 2, u: 2.2, v: 3.5, i: 1, o: 1, x: 30 };
const effWorth = e => Object.keys(e).reduce((s, k) => s + e[k] * EFF_WORTH[k], 0);
const addEff = (into, e, mul = 1) => { for (const k in e) into[k] = (into[k] || 0) + (mul < 1 && FLAT.has(k) ? 0 : e[k] * mul); return into; };

const spellCache = {};
// What a set of one to three runes makes, before power is applied.
function spellOf(runes) {
  const key = spellKey(runes);
  if (spellCache[key]) return spellCache[key];
  const rs = key.split('+');
  const base = {}, bonus = {};
  const stars = rs.filter(r => r === 'star').length;
  const lift = rs.length > 1 ? 1 + .4 * stars : 1;
  for (const r of rs) addEff(base, RUNE_EFF[r], 1), r !== 'star' && lift > 1 && Object.keys(RUNE_EFF[r]).forEach(k => { if (!FLAT.has(k)) base[k] += RUNE_EFF[r][k] * (lift - 1); });
  let name, great = false;
  if (rs.length === 1) name = RUNES[rs[0]].n;
  else if (rs.length === 2) { const p = PAIR[key]; name = p.name; addEff(bonus, p.e); }
  else {
    const opts = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].map(([a, b, c]) => ({ p: PAIR[spellKey([rs[a], rs[b]])], c: rs[c] }));
    opts.sort((x, y) => effWorth(y.p.e) - effWorth(x.p.e));
    const g = GREAT_WORDS[key];
    if (g) { name = g.name; great = true; addEff(bonus, g.e); addEff(bonus, opts[0].p.e, .5); }
    else { name = RUNES[opts[0].c].adj + ' ' + opts[0].p.name; addEff(bonus, opts[0].p.e); addEff(bonus, opts[1].p.e, .5); addEff(bonus, opts[2].p.e, .5); }
  }
  return spellCache[key] = { key, runes: rs, name, great, base, bonus, echoes: rs.filter(r => r === 'echo').length, size: rs.length };
}
function allSpellKeys() {
  const out = [], n = RUNE_IDS.length;
  for (let a = 0; a < n; a++) { out.push(RUNE_IDS[a]); for (let b = a; b < n; b++) { out.push(RUNE_IDS[a] + '+' + RUNE_IDS[b]); for (let c = b; c < n; c++) out.push([RUNE_IDS[a], RUNE_IDS[b], RUNE_IDS[c]].join('+')); } }
  return out;
}
const SPELL_TOTAL = 24 + 300 + 2600;
