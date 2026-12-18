// Emberfall Duels — canvas geometry, table layout and the four elements.
// Every element is a colour AND a shape, so suits read at thumbnail size.
export const W = 1280;
export const H = 800;

export const ELEMENTS = {
  ember: { name: 'Ember', shape: 'flame', main: '#ff7a26', deep: '#8a2c07', soft: '#ffd9b0', ink: '#3a1402' },
  tide:  { name: 'Tide',  shape: 'drop',  main: '#2ea8ff', deep: '#0b4a7d', soft: '#c4e9ff', ink: '#04263f' },
  thorn: { name: 'Thorn', shape: 'leaf',  main: '#37c95e', deep: '#145c2a', soft: '#c9f5d4', ink: '#06300f' },
  star:  { name: 'Star',  shape: 'star',  main: '#b06bff', deep: '#4c1d8f', soft: '#e7d4ff', ink: '#260a4a' },
};
export const ELEMENT_KEYS = Object.keys(ELEMENTS);

// Table geometry: side panels for life/energy, three lanes in the middle.
export const LANE_X = [430, 640, 850];       // lane column centres
export const RIVAL_LANE_Y = 162;             // top of rival lane cards
export const PLAYER_LANE_Y = 338;            // top of player lane cards
export const LANE_CARD_W = 150;
export const LANE_CARD_H = 160;
export const RIVAL_HAND_Y = 44;
export const RIVAL_CARD_W = 104;
export const RIVAL_CARD_H = 112;
export const PLAYER_HAND_Y = 540;
export const PLAYER_CARD_W = 158;
export const PLAYER_CARD_H = 212;

export const END_TURN_BTN = { x: 1096, y: 292, w: 168, h: 92 };
export const PLAY_BTN = { x: 490, y: 600, w: 300, h: 84 };
export const AGAIN_BTN = { x: 490, y: 620, w: 300, h: 80 };

export const PLAYER_MAX_LIFE = 24;
export const HAND_LIMIT = 7;
export const COMBO_BONUS = 2;
export const CHAIN_BONUS = 4;   // third card of one element in a turn

// One omen rules each duel: cards of the omen element gain +1 attack when
// played, for both sides. The omen rotates, so drafting toward next round's
// omen is a real decision, and the rival's themed deck sometimes holds it.
export const OMEN_ORDER = ['ember', 'tide', 'thorn', 'star', 'ember'];
export function omenElForRound(round) {
  return OMEN_ORDER[Math.min(Math.max(round, 1), OMEN_ORDER.length) - 1];
}

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const TITLE_FONT = '"Georgia", "Trebuchet MS", serif';
