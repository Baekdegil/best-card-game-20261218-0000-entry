// The card pool and the five escalating rivals. All names and art are original.
// ability: shield (+3 shield) · surge (draw 1) · drain (heal 2) ·
//          pierce (excess damage hits life) · bloom (+3 health to your lane cards) ·
//          blast (2 damage to the card opposite)
export const CARDS = [
  // Ember — aggression and blast
  { id: 'cinder-imp',    name: 'Cinder Imp',    el: 'ember', cost: 1, atk: 2, hp: 1, ability: 'blast',  text: 'Blast 2 opposite' },
  { id: 'ember-fox',     name: 'Ember Fox',     el: 'ember', cost: 2, atk: 3, hp: 2, ability: 'pierce', text: 'Pierce excess' },
  { id: 'ash-knight',    name: 'Ash Knight',    el: 'ember', cost: 3, atk: 3, hp: 4, ability: 'shield', text: 'Shield +3' },
  { id: 'magma-brute',   name: 'Magma Brute',   el: 'ember', cost: 4, atk: 5, hp: 4, ability: 'blast',  text: 'Blast 2 opposite' },
  { id: 'phoenix-ward',  name: 'Phoenix Ward',  el: 'ember', cost: 5, atk: 5, hp: 6, ability: 'drain',  text: 'Drain: heal 2' },
  { id: 'sunforge-titan',name: 'Sunforge Titan',el: 'ember', cost: 6, atk: 8, hp: 7, ability: 'pierce', text: 'Pierce excess' },
  // Tide — draw and control
  { id: 'puddle-sprite', name: 'Puddle Sprite', el: 'tide',  cost: 1, atk: 1, hp: 2, ability: 'surge',  text: 'Surge: draw 1' },
  { id: 'reef-lancer',   name: 'Reef Lancer',   el: 'tide',  cost: 2, atk: 3, hp: 3, ability: 'pierce', text: 'Pierce excess' },
  { id: 'wave-warden',   name: 'Wave Warden',   el: 'tide',  cost: 3, atk: 2, hp: 6, ability: 'shield', text: 'Shield +3' },
  { id: 'mist-oracle',   name: 'Mist Oracle',   el: 'tide',  cost: 3, atk: 3, hp: 3, ability: 'surge',  text: 'Surge: draw 1' },
  { id: 'abyss-serpent', name: 'Abyss Serpent', el: 'tide',  cost: 5, atk: 6, hp: 5, ability: 'drain',  text: 'Drain: heal 2' },
  { id: 'tidal-colossus',name: 'Tidal Colossus',el: 'tide',  cost: 6, atk: 7, hp: 9, ability: 'shield', text: 'Shield +3' },
  // Thorn — growth and staying power
  { id: 'sproutling',    name: 'Sproutling',    el: 'thorn', cost: 1, atk: 1, hp: 3, ability: 'bloom',  text: 'Bloom: lane +3♥' },
  { id: 'briar-wolf',    name: 'Briar Wolf',    el: 'thorn', cost: 2, atk: 3, hp: 3, ability: 'drain',  text: 'Drain: heal 2' },
  { id: 'thorn-archer',  name: 'Thorn Archer',  el: 'thorn', cost: 3, atk: 4, hp: 3, ability: 'blast',  text: 'Blast 2 opposite' },
  { id: 'grove-guardian',name: 'Grove Guardian',el: 'thorn', cost: 4, atk: 3, hp: 7, ability: 'bloom',  text: 'Bloom: lane +3♥' },
  { id: 'venom-dryad',   name: 'Venom Dryad',   el: 'thorn', cost: 4, atk: 5, hp: 4, ability: 'pierce', text: 'Pierce excess' },
  { id: 'elder-treant',  name: 'Elder Treant',  el: 'thorn', cost: 6, atk: 6, hp: 10, ability: 'bloom', text: 'Bloom: lane +3♥' },
  // Star — combos and burst
  { id: 'spark-mote',    name: 'Spark Mote',    el: 'star',  cost: 1, atk: 2, hp: 1, ability: 'surge',  text: 'Surge: draw 1' },
  { id: 'comet-rider',   name: 'Comet Rider',   el: 'star',  cost: 2, atk: 4, hp: 2, ability: 'pierce', text: 'Pierce excess' },
  { id: 'void-acolyte',  name: 'Void Acolyte',  el: 'star',  cost: 3, atk: 3, hp: 4, ability: 'drain',  text: 'Drain: heal 2' },
  { id: 'nova-duellist', name: 'Nova Duellist', el: 'star',  cost: 4, atk: 5, hp: 5, ability: 'blast',  text: 'Blast 2 opposite' },
  { id: 'astral-sphinx', name: 'Astral Sphinx', el: 'star',  cost: 5, atk: 4, hp: 7, ability: 'surge',  text: 'Surge: draw 1' },
  { id: 'eclipse-dragon',name: 'Eclipse Dragon',el: 'star',  cost: 6, atk: 9, hp: 6, ability: 'blast',  text: 'Blast 2 opposite' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// Starter deck: two copies of the cheap core, one of each mid card.
export const STARTER_DECK = [
  'cinder-imp', 'cinder-imp', 'ember-fox', 'ash-knight',
  'puddle-sprite', 'puddle-sprite', 'reef-lancer', 'wave-warden',
  'sproutling', 'sproutling', 'briar-wolf', 'thorn-archer',
  'spark-mote', 'spark-mote', 'comet-rider', 'void-acolyte',
  'magma-brute', 'grove-guardian',
];

// Five rivals, each with a themed deck, more life and a sharper brain.
export const RIVALS = [
  { name: 'Pippa Ember',  title: 'the Spark',        life: 16, el: 'ember', skill: 0.35,
    deck: ['cinder-imp', 'cinder-imp', 'ember-fox', 'ember-fox', 'spark-mote', 'ash-knight', 'briar-wolf', 'puddle-sprite', 'sproutling', 'comet-rider', 'magma-brute', 'thorn-archer'] },
  { name: 'Marlo Tide',   title: 'the Undertow',     life: 20, el: 'tide',  skill: 0.5,
    deck: ['puddle-sprite', 'puddle-sprite', 'reef-lancer', 'reef-lancer', 'wave-warden', 'mist-oracle', 'briar-wolf', 'ember-fox', 'sproutling', 'void-acolyte', 'abyss-serpent', 'grove-guardian'] },
  { name: 'Sister Bramble', title: 'the Hedgewitch', life: 24, el: 'thorn', skill: 0.65,
    deck: ['sproutling', 'sproutling', 'briar-wolf', 'briar-wolf', 'thorn-archer', 'grove-guardian', 'venom-dryad', 'wave-warden', 'ash-knight', 'mist-oracle', 'elder-treant', 'nova-duellist'] },
  { name: 'Vex Starfall', title: 'the Comet Thief',  life: 28, el: 'star',  skill: 0.8,
    deck: ['spark-mote', 'spark-mote', 'comet-rider', 'comet-rider', 'void-acolyte', 'nova-duellist', 'ember-fox', 'reef-lancer', 'astral-sphinx', 'magma-brute', 'venom-dryad', 'eclipse-dragon'] },
  { name: 'The Emberfall', title: 'Champion of Ash', life: 34, el: 'ember', skill: 0.95,
    deck: ['cinder-imp', 'ember-fox', 'ash-knight', 'magma-brute', 'phoenix-ward', 'sunforge-titan', 'comet-rider', 'nova-duellist', 'abyss-serpent', 'elder-treant', 'eclipse-dragon', 'tidal-colossus', 'venom-dryad', 'astral-sphinx'] },
];
