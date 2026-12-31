// The story, and what has come of it so far. Rules and words only, no drawing.
// One lamp at the top of the Cloud Stair lit every star, and twelve Elders took turns going up to it. The smallest of them ate it. The sky went dark, beasts lost their way,
// and each of the others went home to put things right alone, and is doing harm there. Beat one and trace its stars, and it can stop. The one that ate the lamp comes last.
//   p.story: open: the beginning has been told. helped: every Elder whose stars are back, and the how-manieth it was. tries: how often its stars got away. told: how many pieces of the old story have been seen. home: 1 when the last night at home is still to be shown, 2 when it has been
const ELDER_IDS = Object.keys(ELDERS), LAST_ELDER = 'lampmoth';
const hereAt = run => run && (run.at || run.region); // where you are standing: in a land, or in your own yard ('home') before you have set out at all
const storyOf = p => p.story || (p.story = { helped: {}, tries: {}, told: 0 });
const isHelped = (p, e) => !!(p && p.story && p.story.helped[e]), helpedN = p => p && p.story ? Object.keys(p.story.helped).length : 0;
const lastIsNext = p => ELDER_IDS.every(e => e === LAST_ELDER || isHelped(p, e));
// the Elders of a land who still need you. The Moth is not to be found before all the others have been helped
const troubledIn = (p, r) => ELDER_IDS.filter(e => ELDERS[e].region === r && !isHelped(p, e) && (e !== LAST_ELDER || lastIsNext(p)));
function whoWaits(p, r) { const L = troubledIn(p, r); return pick(p.run, L.length ? L : ELDER_IDS.filter(e => ELDERS[e].region === r && (e !== LAST_ELDER || isHelped(p, e)))); }
// The lands you may go to next. While there is somebody left to help, one of them is a land where they are. wait: which Elder is at the end of each
function setLands(p, L) {
  const run = p.run; if (!L.some(r => troubledIn(p, r).length)) { const more = shuffle(run, Object.keys(REGIONS).filter(r => !run.done.includes(r) && troubledIn(p, r).length)); if (more.length) L[L.length - 1] = more[0]; }
  run.regions = L; run.wait = {}; for (const r of L) run.wait[r] = whoWaits(p, r);
}
// its stars are back, or they got away. An Elder whose stars got away is found where it was, and more of them stay lit the next time
function storyTraced(p, e, won) { const t = storyOf(p); if (won) { if (!t.helped[e]) t.helped[e] = helpedN(p) + 1; if (e === LAST_ELDER) t.home = 1; } else if (!t.helped[e]) t.tries[e] = (t.tries[e] || 0) + 1; }
const TRY_LIT = 3, headStart = (p, e) => ELDERS[e] && p.story ? Math.min(9, TRY_LIT * (p.story.tries[e] || 0)) : 0;
// A piece of what happened is shown after the first, third, sixth, ninth and eleventh Elder, whoever they were
const PIECE_AT = [1, 3, 6, 9, 11], duePiece = p => p.story && p.story.told < PIECE_AT.length && helpedN(p) >= PIECE_AT[p.story.told] ? p.story.told : -1;

// Whose going brings the night back to a land. Over the others it comes back with whichever of its two Elders is helped first
const NIGHT_OF = { grave: 'vulture', deep: 'undertow', veil: 'lampmoth' };
const nightIn = (p, r) => NIGHT_OF[r] ? isHelped(p, NIGHT_OF[r]) : ELDER_IDS.some(e => ELDERS[e].region === r && isHelped(p, e));

// wrong: what is the matter with its land, seen from outside. why: what it is doing, when you meet it. mid: halfway through the fight. after: when its stars are back
const TROUBLE = {
  furnace: { wrong: 'The shores burn all night, every night.', why: 'It sets the islands on fire, so that there is a light to steer by.', mid: 'The fires sink for a moment. It lights them again.', after: 'The fires go out. You can see the shore by starlight.' },
  cauldron: { wrong: 'Ash has been falling here for years.', why: 'It buries every fire it finds in ash, and the homes next to them too.', mid: 'The ash thins out. It shakes down more.', after: 'The ash stops falling. By morning the air is clear.' },
  undertow: { wrong: 'Ships follow a light out there, and do not come back.', why: 'She holds up a light of her own. The ships steer for it, and hit her.', mid: 'Her light flickers. She lifts it higher.', after: 'She lets her light go dark. Far out, a ship turns for home.' },
  pincer: { wrong: 'The coast is smaller than it was last year.', why: 'It takes the shore away, so that no ship can run into it.', mid: 'It drops a piece of the shore, and picks it up again.', after: 'It puts the first stone back.' },
  briar: { wrong: 'Every path into the forest has grown shut.', why: 'He grew the thorns so that nobody else could get lost in there.', mid: 'The thorns come apart. He pulls them closed.', after: 'The thorns open. The paths are still where they were.' },
  thousandcap: { wrong: 'Everyone who went into the forest is asleep in there.', why: 'It keeps them all asleep. Nobody gets lost in their sleep.', mid: 'Somebody in the forest starts to wake. It breathes out again.', after: 'All over the forest, sleepers sit up and look around.' },
  vulture: { wrong: 'The sun has not set here in years.', why: 'It cannot light the night, so it will not let the night come.', mid: 'The sun slips. It drags it back up.', after: 'It lets go of the sun. Night comes to the Barrows.' },
  marrowmaw: { wrong: 'Every lamp in the Barrows has gone missing.', why: 'It has taken all the lamps and lies on top of them, so that nothing can eat them.', mid: 'A lamp rolls away from the heap. It snatches it back.', after: 'It gives the lamps back, one at a time.' },
  skybreaker: { wrong: 'There is lightning every night, and all of it goes up.', why: 'It throws lightning at the sky, trying to light it again.', mid: 'For a moment there are stars. It was only lightning.', after: 'The storm clears. There is a sky full of stars behind it.' },
  crag: { wrong: 'Somebody has been sitting on the stairs for a very long time.', why: 'It was next in line to carry the light up. It is still waiting.', mid: 'It looks up the stairs, and sits down again.', after: 'It stands up, for the first time in years.' },
  nobody: { wrong: 'One light is on in the palace, and something is guarding the door.', why: 'When all the others left, the cat stayed with the Moth.', mid: 'The cat looks back at the door.', after: 'The cat moves away from the door.' },
  lampmoth: { wrong: 'The door is open. The light is inside.', why: 'It ate the lamp, and it does not know how to give it back.', mid: 'The light shows through its wings. It folds them shut.', after: 'It cannot give the lamp back. It goes up the stairs itself.' }
};
const SLIPPED = 'Its stars got away, and it goes back to what it was doing.', FRIEND = 'It knows you now. It bows, and waits for you to begin.';
// the old story, told by the stars you have just traced
const PIECES_TOLD = [
  'There was one lamp, at the top of the Cloud Stair. Twelve Elders took turns going up to light it.',
  'The smallest of them never wanted to leave it up there.',
  'One night it did not light the lamp. It ate it.',
  'The others could not agree on what to do. Each of them went home, to put it right alone.',
  'The Moth is in the Dream Palace. It has been there since that night.'
];
const LAST_TOLD = ['The Moth cannot give the lamp back. So it goes up the stairs itself.', 'The Sleeping Crag goes with it. It was next in line.', 'It opens its wings.'];
// how it begins, in your own yard
const FIRST_NIGHT = {
  dark: 'The stars went out before you were born.', lost: 'Beasts used to find their way home by them.', who: 'Which one will you help?',
  chart: 'There is an old star chart on your wall, and this beast is on it. Trace its stars.', found: 'It sees its own stars, and comes to you.', other: 'Something else is out here. It is lost too, and frightened.',
  gate: 'They cannot find the way home without the stars.', gate1: 'It cannot find the way home without the stars.', go: 'Somebody has to bring them back.'
};
// for somebody who was already playing before any of this was told
const CATCH_UP = ['The stars went out before you were born. Beasts used to find their way home by them.', 'The twelve Elders are each trying to put it right alone, and making it worse.', 'Beat one and trace its stars, and its part of the sky comes back.'];
const BY_DAY = 'It goes up every evening, and comes down again in the morning.'; // so the Moth can be the light and travel with you too
const LAST_NIGHT = ['That night, every beast at your house can see the way home.', 'They all go.', 'In the morning they are back. They know the way here too.'];
// the Peddler is the one who talks. What it says depends on how many Elders have been helped
const PEDDLER_SAYS = [
  [0, 'No stars, no customers. Nobody can find the road.'], [1, 'There was a light in the sky last night. Was that you?'], [3, 'People can find my cart again. I am running out of paper to wrap things in.'],
  [6, 'The little one meant no harm, you know. It wanted to keep the light, that is all.'], [9, 'They are nearly all up there now. Only the palace is still dark.'], [11, 'So the cat let you past. Then only the Moth is left. Be kind to it.'], [12, 'A busy night. Nobody is lost, so everybody has time to shop.']
];
const peddlerSays = p => PEDDLER_SAYS.filter(s => helpedN(p) >= s[0]).pop()[1];
