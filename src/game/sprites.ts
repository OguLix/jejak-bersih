import { TrashId } from './types';

function makeSpriteCanvas(
  grid: string[],
  palette: Record<string, string>
): HTMLCanvasElement {
  const h = grid.length;
  const w = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

// 14 distinct 16x16 pixel-art trash item sprites
const TRASH_GRIDS: Record<TrashId, { grid: string[]; palette: Record<string, string> }> = {
  kulit_pisang: {
    palette: {
      o: '#3b2412',
      y: '#facc15',
      l: '#fef08a',
      d: '#ca8a04',
      b: '#713f12',
      w: '#fef9c3',
    },
    grid: [
      '................',
      '.......oo.......',
      '......obbo......',
      '......oyyo......',
      '.....ooyyoo.....',
      '....oyywwyyo....',
      '...oyylwwoyyo...',
      '..oyyloo.ooyyo..',
      '.oyydo....odyyo.',
      '.oddo..oo..oddo.',
      '..oo..oyyo..oo..',
      '.....oylyyo.....',
      '....oyyddyyo....',
      '....odoooooo....',
      '.....oo.........',
      '................',
    ],
  },
  daun_kering: {
    palette: {
      o: '#3b2010',
      b: '#9a4f1f',
      l: '#d97706',
      h: '#f59e0b',
      d: '#6b3410',
    },
    grid: [
      '................',
      '...........oo...',
      '.........oohho..',
      '.......oohllbo..',
      '......ohllbbbo..',
      '.....ohlbbdbbo..',
      '....ohlbdbbdo...',
      '...ohlbbdbdo....',
      '...olbbdbdo.....',
      '..olbbdbdo......',
      '..obbddbo.......',
      '..obddbo........',
      '..odooo.........',
      '.odo............',
      '.oo.............',
      '................',
    ],
  },
  sisa_nasi: {
    palette: {
      o: '#332920',
      w: '#ffffff',
      c: '#f5f0e1',
      s: '#d6ccb8',
      g: '#16a34a',
      d: '#15803d',
    },
    grid: [
      '................',
      '................',
      '......oooo......',
      '....oowwwwoo....',
      '...owwcwwcwoo...',
      '..owwwcwccwwoo..',
      '..owcwwcwwcswo..',
      '.ooocwwcwwcswoo.',
      '.oggooooooooooo.',
      '.oggdggggggddgo.',
      '..ogddddddddgo..',
      '...oooooooooo...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  tulang_ikan: {
    palette: {
      o: '#292524',
      w: '#f8fafc',
      s: '#cbd5e1',
      d: '#94a3b8',
    },
    grid: [
      '................',
      '................',
      '................',
      '....oo....oo....',
      '...owwo..o.oo...',
      '..owoswo.o.o.oo.',
      '.owwwoowwwwwowo.',
      '.owwwoowssswowo.',
      '..owwwwo.o.o.oo.',
      '...owdo..o.oo...',
      '....oo....oo....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  kulit_telur: {
    palette: {
      o: '#422c1d',
      e: '#f5d0a9',
      l: '#ffedd5',
      s: '#d6a57a',
      w: '#ffffff',
    },
    grid: [
      '................',
      '................',
      '.....oo..oo.....',
      '....oeeooeeo....',
      '...oelwooeeoo...',
      '..oelwwo.oeeeo..',
      '..oelwo...oeeo..',
      '.oelleo...oeeeo.',
      '.oeeeso...oesoo.',
      '.oeeesoo.oesso..',
      '..oesesooesso...',
      '..oosssssssoo...',
      '...ooooooooo....',
      '................',
      '................',
      '................',
    ],
  },
  sayur_layu: {
    palette: {
      o: '#1f3314',
      g: '#65a30d',
      l: '#a3e635',
      d: '#3f6212',
      y: '#ca8a04',
      w: '#ecfccb',
    },
    grid: [
      '................',
      '........ooo.....',
      '......oolglo....',
      '.....olgggygo...',
      '....olggdgydo...',
      '...oggddggddo...',
      '..oglgdggddo....',
      '..oggdwwddo.....',
      '...odgwwdo......',
      '...oowwwo.......',
      '....owwwo.......',
      '....owwdo.......',
      '.....ooo........',
      '................',
      '................',
      '................',
    ],
  },
  ampas_teh: {
    palette: {
      o: '#291c12',
      b: '#78350f',
      d: '#451a03',
      t: '#d6c3a5',
      w: '#f5efe6',
      r: '#dc2626',
    },
    grid: [
      '................',
      '.......oo.......',
      '......o..o......',
      '.....o....o.....',
      '....o......o....',
      '...ooowwwwooo...',
      '...owttttttwo...',
      '...owtbbbtbwo...',
      '...owtbdbbbwo...',
      '...owtbbddbwo...',
      '...owtbbbbtwo...',
      '...owttttttwo...',
      '....oooooooo....',
      '............or..',
      '............oo..',
      '................',
    ],
  },
  botol_plastik: {
    palette: {
      o: '#1e293b',
      c: '#38bdf8',
      l: '#bae6fd',
      w: '#f0f9ff',
      b: '#0284c7',
      r: '#ef4444',
    },
    grid: [
      '................',
      '......oooo......',
      '......orro......',
      '......oooo......',
      '.....olwclo.....',
      '....olwccclo....',
      '....olwcccbo....',
      '....obbbbbbo....',
      '....obwwwwbo....',
      '....obbbbbbo....',
      '....olwcccbo....',
      '....olwcccbo....',
      '....olccccbo....',
      '.....obbbbo.....',
      '......oooo......',
      '................',
    ],
  },
  bungkus_snack: {
    palette: {
      o: '#2e1065',
      r: '#f97316',
      l: '#fdba74',
      y: '#fde047',
      d: '#c2410c',
      w: '#ffffff',
    },
    grid: [
      '................',
      '..oo.oo.oo.oo...',
      '..orrrrrrrrrro..',
      '...orllrrddro...',
      '...orlryyrddo...',
      '...orlywwyrdo...',
      '...orlywwyrdo...',
      '...orlryyrddo...',
      '...orrrrrddro...',
      '...orllllrrdo...',
      '...orrrrrddro...',
      '..orrrrrrrrrro..',
      '..oo.oo.oo.oo...',
      '................',
      '................',
      '................',
    ],
  },
  kantong_kresek: {
    palette: {
      o: '#334155',
      p: '#f472b6',
      l: '#fbcfe8',
      d: '#db2777',
      w: '#fdf2f8',
    },
    grid: [
      '................',
      '...ooo....ooo...',
      '..opppo..opppo..',
      '..op.po..op.po..',
      '..op.po..op.po..',
      '..oppppooppppo..',
      '..oplwppppppdo..',
      '..oplwppppppdo..',
      '..oplppppppddo..',
      '..oppppppppddo..',
      '..opppddpppddo..',
      '..opddddddddd...',
      '...oooooooooo...',
      '................',
      '................',
      '................',
    ],
  },
  kaleng: {
    palette: {
      o: '#1e293b',
      s: '#cbd5e1',
      w: '#f8fafc',
      r: '#ef4444',
      d: '#b91c1c',
      l: '#fca5a5',
    },
    grid: [
      '................',
      '.....oooooo.....',
      '....oswwwwso....',
      '....oooooooo....',
      '....orlrrrdo....',
      '....orlwwrdo....',
      '....orlwrrdo....',
      '....orlrrrdo....',
      '....orlwwrdo....',
      '....orlrrrdo....',
      '....orrrrrdo....',
      '....osssssso....',
      '.....oooooo.....',
      '................',
      '................',
      '................',
    ],
  },
  sedotan: {
    palette: {
      o: '#1e293b',
      r: '#ec4899',
      w: '#ffffff',
      l: '#fbcfe8',
    },
    grid: [
      '................',
      '.........oooo...',
      '........orwroo..',
      '.......orwro....',
      '.......oroo.....',
      '......orwo......',
      '......owro......',
      '.....orwo.......',
      '.....owro.......',
      '....orwo........',
      '....owro........',
      '...orwo.........',
      '...owro.........',
      '..orwo..........',
      '..ooo...........',
      '................',
    ],
  },
  gelas_plastik: {
    palette: {
      o: '#1e293b',
      c: '#e0f2fe',
      s: '#93c5fd',
      w: '#ffffff',
      g: '#22c55e',
      r: '#f43f5e',
    },
    grid: [
      '................',
      '........oo......',
      '.......orro.....',
      '.......orro.....',
      '...oooooooooo...',
      '..owccccccccwo..',
      '...oooooooooo...',
      '...ocwccccsco...',
      '...ocwccccsco...',
      '....ocwccsco....',
      '....ocwccsco....',
      '....ocwccsco....',
      '.....occsso.....',
      '......oooo......',
      '................',
      '................',
    ],
  },
  styrofoam: {
    palette: {
      o: '#475569',
      w: '#ffffff',
      c: '#f1f5f9',
      s: '#cbd5e1',
      d: '#94a3b8',
    },
    grid: [
      '................',
      '................',
      '....oooooooo....',
      '...owwwwwwwwo...',
      '..owwwccccwwwo..',
      '.owwccccccccwwo.',
      '.oooooooooooooo.',
      '.owwwwwwwwwwwso.',
      '.occcccccccccso.',
      '.ocssssssssssdo.',
      '..oddddddddddo..',
      '...oooooooooo...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

// Player (Relawan / Pelajar Indonesia dengan rompi hijau KKN & tas punggung) 18x26
const PLAYER_PALETTE: Record<string, string> = {
  o: '#1f1612', // dark outline
  h: '#2c1d16', // hair
  H: '#4a3225', // hair highlight
  s: '#f3c19d', // skin
  S: '#d99e77', // skin shadow
  w: '#f8fafc', // white shirt
  g: '#15803d', // volunteer vest green
  G: '#22c55e', // vest highlight
  y: '#facc15', // vest badge / accent
  b: '#2563eb', // backpack blue
  B: '#1d4ed8', // backpack dark
  p: '#334155', // shorts/pants slate
  P: '#1e293b', // pants dark
  k: '#78350f', // shoes brown
  r: '#dc2626', // red headband / scarf accent
};

const PLAYER_IDLE_GRID = [
  '......oooooo......',
  '.....ohhhhhho.....',
  '....ohHHhhhHho....',
  '....ohrrrrrrho....',
  '....ohssssssho....',
  '....osossossso....',
  '....osssssssso....',
  '.....osSssSso.....',
  '......oooooo......',
  '...ooowwwwwwo.....',
  '..obbogGggGgo.....',
  '..obBogGygggo.....',
  '..obBogGggggo.....',
  '..oBBoggggggo.....',
  '...oooggggggo.....',
  '.....osooooos.....',
  '.....ooppppoo.....',
  '.....ooppppoo.....',
  '.....oopPPpoo.....',
  '.....oop..poo.....',
  '.....oos..soo.....',
  '.....ook..koo.....',
  '....ookk..kkoo....',
  '....oooo..oooo....',
];

const PLAYER_WALK1_GRID = [
  '......oooooo......',
  '.....ohhhhhho.....',
  '....ohHHhhhHho....',
  '....ohrrrrrrho....',
  '....ohssssssho....',
  '....osossossso....',
  '....osssssssso....',
  '.....osSssSso.....',
  '......oooooo......',
  '...ooowwwwwwo.....',
  '..obbogGggGgo.....',
  '..obBogGygggo.....',
  '..obBogGggggos....',
  '..oBBoggggggoo....',
  '...oooggggggo.....',
  '.....ooppppoo.....',
  '.....ooppppoo.....',
  '....oopp..ppoo....',
  '...oopp....ppoo...',
  '...oos......soo...',
  '..ookk......kkoo..',
  '..oooo......oooo..',
  '..................',
  '..................',
];

const PLAYER_WALK2_GRID = [
  '..................',
  '......oooooo......',
  '.....ohhhhhho.....',
  '....ohHHhhhHho....',
  '....ohrrrrrrho....',
  '....ohssssssho....',
  '....osossossso....',
  '....osssssssso....',
  '.....osSssSso.....',
  '......oooooo......',
  '...ooowwwwwwo.....',
  '..obbogGggGgo.....',
  '..obBogGygggo.....',
  '..obBogGggggo.....',
  '..oBBoggggggo.....',
  '...oooggggggo.....',
  '.....ooppppoo.....',
  '.....oopPPpoo.....',
  '.....oop.ppoo.....',
  '.....oos..soo.....',
  '.....ook..kkoo....',
  '.....ooo..oooo....',
  '..................',
  '..................',
];

const PLAYER_DASH_GRID = [
  '.......oooooo.....',
  '......ohhhhhho....',
  '.....ohHHhhhHho...',
  '....oohrrrrrrho...',
  '...orrohssssssho..',
  '....ooosossossso..',
  '......osssssssso..',
  '.......osSssSso...',
  '....oooooooooo....',
  '..obbogGggGggo....',
  '.obBBogGyggggo....',
  '.obBBogGgggggos...',
  '..ooBogggggggoo...',
  '....oopppppoo.....',
  '...oopp...ppoo....',
  '..oopp.....ppoo...',
  '.ookk.......kkoo..',
  '.oooo.......oooo..',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
];

// Companion "Lina" (Cute pixel leaf eco-mascot) 14x16
const LINA_PALETTE: Record<string, string> = {
  o: '#1b2e16',
  g: '#4ade80',
  G: '#16a34a',
  l: '#bbf7d0',
  y: '#fef08a',
  c: '#fffbeb',
  p: '#fb7185',
  b: '#38bdf8',
  w: '#ffffff',
};

const LINA_FRAME1 = [
  '......oo......',
  '.....oGgo.....',
  '....oGglgo....',
  '.....ooGoo....',
  '....oooooo....',
  '...occcccco...',
  '..ocwccccwco..',
  '..ococcccoco..',
  '..ocpccccpco..',
  '...occcccco...',
  '...obbbbbbo...',
  '..ogGggggGgo..',
  '..ogGggggGgo..',
  '...oGGggGGo...',
  '....oo..oo....',
  '..............',
];

const LINA_FRAME2 = [
  '.....oo.......',
  '....oGgo......',
  '....oGglgo....',
  '.....ooGoo....',
  '....oooooo....',
  '...occcccco...',
  '..ocwccccwco..',
  '..ococcccoco..',
  '..ocpccccpco..',
  '...occcccco...',
  '...obbbbbbo...',
  '.oogGggggGgoo.',
  '..ogGggggGgo..',
  '...oGGggGGo...',
  '....oo..oo....',
  '..............',
];

// Bins (20x26)
function buildBinSprite(type: 'organik' | 'anorganik', open: boolean): HTMLCanvasElement {
  const palette: Record<string, string> =
    type === 'organik'
      ? {
          o: '#142918',
          m: '#16a34a',
          l: '#4ade80',
          d: '#15803d',
          D: '#166534',
          w: '#f0fdf4',
          s: '#bbf7d0',
        }
      : {
          o: '#2b1f09',
          m: '#eab308',
          l: '#fde047',
          d: '#ca8a04',
          D: '#a16207',
          w: '#fefce8',
          s: '#fef08a',
        };

  const lidClosed = [
    '......oooooooo......',
    '.....ooollllooo.....',
    '..oooooooooooooooo..',
    '.ollllllllllllllllo.',
    '.ommmmmmmmmmmmmmmmo.',
    '..oooooooooooooooo..',
  ];

  const lidOpen = [
    '..oooooo............',
    '.ollllllo...........',
    '..ommmmmmo..........',
    '...ooooooo..........',
    '..oDDDDDDDDDDDDDDo..',
    '..oooooooooooooooo..',
  ];

  const body = [
    '...olmmmmmmmmmmmdo..',
    '...olmmmmmmmmmmmdo..',
    '...olmmdmmmmmdmmdo..',
    '...olmmmdmmmdmmmdo..',
    '...olmmwwwwwwmmmdo..',
    '...olmwsssssswmmdo..',
    '...olmwswwwwswmmdo..',
    '...olmwswmmwswmmdo..',
    '...olmwswwwwswmmdo..',
    '...olmwsssssswmmdo..',
    '...olmmwwwwwwmmmdo..',
    '...olmmmmmmmmmmmdo..',
    '...olmmDDDDDDmmmdo..',
    '...olmmmmmmmmmmmdo..',
    '...odddddddddddddo..',
    '....oDDDDDDDDDDDo...',
    '....ooooooooooooo...',
    '.....oo.......oo....',
  ];

  return makeSpriteCanvas([...(open ? lidOpen : lidClosed), ...body], palette);
}

// Wastafel Sabun (26x30)
function buildSinkSprite(): HTMLCanvasElement {
  const palette: Record<string, string> = {
    o: '#1e293b',
    w: '#f8fafc',
    c: '#e2e8f0',
    s: '#94a3b8',
    b: '#38bdf8',
    B: '#0284c7',
    p: '#ec4899',
    P: '#f9a8d4',
    m: '#64748b',
    g: '#22c55e',
  };

  const grid = [
    '..........................',
    '..........oooooo..........',
    '.........oswwwwso.........',
    '.........oswbbwso.........',
    '.........oswbbwso.........',
    '.........oswwwwso.........',
    '..........oooooo..........',
    '............oo............',
    '...........ommo...........',
    '..........ommmo....oo.....',
    '.........om..mo...oppo....',
    '.........ob..mo...opPo....',
    '..........b..mo...oppo....',
    '...oooooooooooooooooooo...',
    '..owwwwwwwwwwwwwwwwwwwwo..',
    '..owccccccccccccccccccso..',
    '..owccbbbbbbbbbbbbbbccso..',
    '..owccccccccccccccccccso..',
    '...osssssssssssssssssso...',
    '....oooooooooooooooooo....',
    '.......oswwwwwwso.........',
    '.......oswccccwso.........',
    '.......oswccccwso.........',
    '.......oswccccwso.........',
    '.......oswccccwso.........',
    '.......oswccccwso.........',
    '.......oswccccwso.........',
    '......oossssssssoo........',
    '......oooooooooooo........',
    '..........................',
  ];
  return makeSpriteCanvas(grid, palette);
}

export interface SpriteAtlas {
  trash: Record<TrashId, HTMLCanvasElement>;
  trashDataUrls: Record<TrashId, string>;
  player: {
    idle: HTMLCanvasElement;
    walk1: HTMLCanvasElement;
    walk2: HTMLCanvasElement;
    dash: HTMLCanvasElement;
  };
  lina: {
    frame1: HTMLCanvasElement;
    frame2: HTMLCanvasElement;
  };
  bins: {
    organikClosed: HTMLCanvasElement;
    organikOpen: HTMLCanvasElement;
    anorganikClosed: HTMLCanvasElement;
    anorganikOpen: HTMLCanvasElement;
  };
  sink: HTMLCanvasElement;
}

let cachedAtlas: SpriteAtlas | null = null;

export function getSpriteAtlas(): SpriteAtlas {
  if (cachedAtlas) return cachedAtlas;

  const trash = {} as Record<TrashId, HTMLCanvasElement>;
  const trashDataUrls = {} as Record<TrashId, string>;

  (Object.keys(TRASH_GRIDS) as TrashId[]).forEach((id) => {
    const { grid, palette } = TRASH_GRIDS[id];
    const c = makeSpriteCanvas(grid, palette);
    trash[id] = c;
    trashDataUrls[id] = c.toDataURL();
  });

  cachedAtlas = {
    trash,
    trashDataUrls,
    player: {
      idle: makeSpriteCanvas(PLAYER_IDLE_GRID, PLAYER_PALETTE),
      walk1: makeSpriteCanvas(PLAYER_WALK1_GRID, PLAYER_PALETTE),
      walk2: makeSpriteCanvas(PLAYER_WALK2_GRID, PLAYER_PALETTE),
      dash: makeSpriteCanvas(PLAYER_DASH_GRID, PLAYER_PALETTE),
    },
    lina: {
      frame1: makeSpriteCanvas(LINA_FRAME1, LINA_PALETTE),
      frame2: makeSpriteCanvas(LINA_FRAME2, LINA_PALETTE),
    },
    bins: {
      organikClosed: buildBinSprite('organik', false),
      organikOpen: buildBinSprite('organik', true),
      anorganikClosed: buildBinSprite('anorganik', false),
      anorganikOpen: buildBinSprite('anorganik', true),
    },
    sink: buildSinkSprite(),
  };

  return cachedAtlas;
}
