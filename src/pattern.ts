export const motifs = ['Lucky cat', 'Salmon sushi', 'Daruma', 'Mount Fuji'];
export const colors = [
  '#d82339',
  '#08785d',
  '#2953bc',
  '#ee78ac',
  '#783caa',
  '#222239',
];
export const names = [
  'Cranberry',
  'Pine',
  'Cobalt',
  'Bubblegum',
  'Grape',
  'Midnight',
];
const cream = '#fff4d6',
  gold = '#ffc139',
  ink = '#241d32',
  pink = '#ff9098',
  red = '#f52d38',
  green = '#10946b';
const sprites = [
  [
    '..............kkkkk.......',
    '............kkrrrrrkk.....',
    '...........krrrrrrrrrk....',
    '..........krrrwwwwrrrk....',
    '.....kk..krrwwwwwwwrrkk...',
    '....kpkkkwwwwwwwwwwwkwwk..',
    '....kppkwwwwwwwwwwwwkwwk..',
    '....kppwwkkkkkkkkkwwkkk...',
    '....kwwwwwwwwwwwwwwwk.....',
    '...kwwwwwwwwwwwwwwwwwk....',
    '...kwwwkkwwwwwwwkkwwwk....',
    'kkkwwwkwwkwwwwwkwwkwwk....',
    'kwwkwwwwwwwpppwwwwwwwkkk..',
    'kwwkwppwwwwwkwwwwwppwk....',
    'kwwkwwwwwkwkwkwkwwwwwkkk..',
    'kppkwwwwwwkwkwkwwwwwk.....',
    'kwwkwwwwwwwwwwwwwwwk......',
    'kwwwkkrrrrrrrrrrrkk.......',
    '.kwwwkrrrkyyykrrrkwk......',
    '..kwwwwwkyykyykwkkyyk.....',
    '...kwwwwwkyyykwkyyywyk....',
    '...kwwwwwwkkkwkyykkyyk....',
    '...kwwwwwwwwwkyykyyykwk...',
    '...kwwwwwwwwwkyykkkykwk...',
    '...kwwwwwwwwwkyykyykwk....',
    '...kwwwkkwwwwwkyyykwwk....',
    '..kwwwwwwkwwwkwkkwwwwwk...',
    '..kwwwwwwkwwwkwwwwwwwwk...',
    '...kkkkkkkkkkkkkkkkkkk....',
  ],
  [
    '......kkkkkkkkkkkkk.....',
    '....kkrrrwrrrrwrrrrkk...',
    '...krrrrwrrrrwrrrrwrrk..',
    '..krrrrwrrrrwrrrrwrrrrk.',
    '.krrrrwrrrrwrrrrwrrrrrk.',
    'krrrrwrrrrwrrrrwrrrrwrk.',
    'krrrwrrrrwrrrrwrrrrwrrk.',
    'krrwrrrrwrrrrwrrrrwrrrk.',
    '.kkkkkkkkkkkkkkkkkkkkk..',
    '..kwwwwwwwwwwwwwwwwwk...',
    '..kwwwkkwwwwwwwkkwwwk...',
    '..kwwwkkwwwwwwwkkwwwk...',
    '..kwppwwwkwkwkwwwppwk...',
    '...kwwwwwwkwkwwwwwwk....',
    '....kkkkkkkkkkkkkkk.....',
  ],
  [
    '.......kkkkkkkk.......',
    '.....kkrrrrrrrrkk.....',
    '....krrrwwwwwwrrrk....',
    '...krrwwwwwwwwwwrrk...',
    '..krrwkkkwwwwkkkwrrk..',
    '..krwwwwwkwwkwwwwwrk..',
    '.krwwkkkkwwwwkkkkwwrk.',
    '.krwwkkkkwwwwkkkkwwrk.',
    '.krwwkkkkwwwwkkkkwwrk.',
    'krwwwwwwwwkkwwwwwwwwrk',
    'krrwwwwkkkkkkkkwwwwrrk',
    'krrwwkkwwwrrwwwkkwwrrk',
    'krrrwwwwwwwwwwwwwwrrrk',
    'krrrrrwwwwwwwwwwrrrrrk',
    'krryyrrryyyyyyrrryyrrk',
    'kryrryrrrryyrrrryrryrk',
    '.krryrrryyyyyyrrryrrk.',
    '.kryrrrrrryyrrrrrryrk.',
    '..krrryryyyyyyryrrrk..',
    '...kkrrrrrrrrrrrrkk...',
    '.....kkkkkkkkkkkk.....',
  ],
  [
    '................rrr.....',
    '...............rrrrr....',
    '.........kkkkkkrrrrrr...',
    '........kwwwwwwkrrrrr...',
    '.......kwwwwwwwwkrrr....',
    '.......kwwwwwwwwkrr.....',
    '......kbwwbwwbwwbk......',
    '.....kbbwbbyybbwbbk.....',
    '.....kbbbbbbbbbbbbk.....',
    '....kbbbkbbbbbbkbbbk....',
    '...kbbbbkbbbbbbkbbbbk...',
    '..kbbbppbbkbbkbbppbbbk..',
    '.kbbbbbbbbbkkbbbbbbbbbk.',
    'kbbbbbbbbbbbbbbbbbbbbbbk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ],
];
export function sprite(id: number) {
  const rows = sprites[id]!,
    el = document.createElement('canvas');
  el.width = 32;
  el.height = 32;
  const c = el.getContext('2d')!,
    palette: Record<string, string> = {
      k: ink,
      r: red,
      p: pink,
      w: cream,
      y: gold,
      b: '#5096da',
    };
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== '.') {
        c.fillStyle = palette[ch]!;
        c.fillRect(
          Math.floor((32 - row.length) / 2) + i,
          Math.floor((32 - rows.length) / 2) + j,
          1,
          1,
        );
      }
    }),
  );
  return el;
}
const icons = motifs.map((_, i) => sprite(i));
const flake = [
  '....x....',
  '.x..x..x.',
  '..x.x.x..',
  '...xxx...',
  'xxxxxxxxx',
  '...xxx...',
  '..x.x.x..',
  '.x..x..x.',
  '....x....',
];
const heart = [
  '.xx.xx.',
  'xxxxxxx',
  'xxxxxxx',
  '.xxxxx.',
  '..xxx..',
  '...x...',
];
const tree = [
  '...x...',
  '..xxx..',
  '.xxxxx.',
  '..xxx..',
  '.xxxxx.',
  'xxxxxxx',
  '...x...',
];
const star = ['..x..', '..x..', 'xxxxx', '..x..', '..x..'];
export type Spec = {
  motif: number;
  color: number;
  chaos: number;
  seed: number;
};
export function knit({ motif, color, chaos, seed }: Spec) {
  const el = document.createElement('canvas');
  el.width = 288;
  el.height = 168;
  const c = el.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  const base = colors[color]!,
    accent = [green, red, red, '#8e2154', '#ff64ad', green][color]!;
  let state = seed;
  function rand() {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  }
  function rect(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function stamp(rows: string[], x: number, y: number, col: string, s = 1) {
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === 'x')
          rect(
            x + (i - (row.length >> 1)) * s,
            y + (j - (rows.length >> 1)) * s,
            s,
            s,
            col,
          );
      }),
    );
  }
  rect(0, 0, 288, 168, base);
  for (let y = 2; y < 151; y += 5)
    for (let x = (y % 2) * 4; x < 288; x += 8) {
      if (rand() * 112 < chaos) rect(x, y, 1, 1, rand() < 0.8 ? cream : gold);
    }
  for (const y of [34, 129]) {
    rect(0, y - 11, 288, 23, accent);
    for (const sign of [-1, 1]) {
      rect(0, y + sign * 12, 288, 2, cream);
      for (let i = 0; i < 288; i++) {
        rect(i, y + sign * (14 + Math.abs((i % 12) - 6)), 1, 2, cream);
        if (i % 6 === 0) rect(i, y + sign * 9, 2, 1, gold);
      }
    }
    for (let i = 0; i < 288; i += 24) {
      stamp(
        [flake, tree, heart][(seed + (y === 34 ? 0 : 1)) % 3]!,
        i,
        y,
        cream,
        2,
      );
      stamp(seed % 2 ? heart : star, i + 12, y, gold);
    }
  }
  for (const center of [0, 144, 288]) {
    for (const side of [-1, 1]) {
      stamp(heart, center + side * 35, 65, gold);
      stamp(flake, center + side * 35, 83, cream);
      stamp(star, center + side * 30, 102, cream);
    }
    if (chaos >= 75) {
      for (const side of [-1, 1]) {
        c.drawImage(
          icons[(motif + 1) % 4]!,
          center + side * 32 - 9,
          53,
          18,
          21,
        );
        c.drawImage(
          icons[(motif + 2) % 4]!,
          center + side * 32 - 9,
          92,
          18,
          21,
        );
      }
    }
    for (let i = 0; i < Math.floor(chaos / 7); i++) {
      const x = center + Math.round((rand() - 0.5) * 68),
        y = 56 + Math.round(rand() * 51);
      if (chaos < 75 && (Math.abs(x - center) > 25 || motif !== 0))
        stamp(rand() > 0.5 ? heart : star, x, y, rand() > 0.5 ? gold : cream);
    }
    c.drawImage(icons[motif]!, center - 27, 49, 54, 64);
  }
  // Sleeves sample the outer columns on either side of the chest.
  for (const x of [72, 216]) {
    rect(x - 24, 55, 48, 53, base);
    for (let j = 0; j < 3; j++) {
      for (let i = -1; i <= 1; i++)
        stamp(
          (j + i + seed) % 2 ? flake : heart,
          x + 16 * i,
          63 + j * 18,
          j === 1 ? gold : cream,
        );
    }
    if (chaos > 45) c.drawImage(icons[motif]!, x - 12, 65, 24, 32);
  }
  return el;
}
