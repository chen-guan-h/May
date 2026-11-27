// ==========================================================================
// 楓葉世界（暫名）：遊戲資料（職業、技能、怪物、道具、掉寶、地圖）
// 規則與數值參考 v83 私服資料（Cosmic／HeavenMS）的設計；名稱、文字、地圖全部原創
// ==========================================================================
var MW = window.MW = window.MW || {};
// 經驗表（v83 數值）
MW.EXP = [15,15,34,57,92,135,372,560,840,1144,1242,1573,2144,2800,3640,4700,5893,7360,9144,11120,13477,16268,19320,22880,27008,31477,36600,42444,48720,55813,63800,86784,98208,110932,124432,139372,155865,173280,192400,213345,235372];
MW.expNeed = function (lv) { if (lv < MW.EXP.length) return MW.EXP[lv]; return Math.round(MW.EXP[MW.EXP.length - 1] * Math.pow(1.08, lv - MW.EXP.length + 1)); };
// 職業：主屬性、次屬性、傷害係數、HP／MP 成長、武器類型、普攻動作
MW.JOBS = {
  beginner: { n: '初心者', main: 'str', sub: 'dex', k: 4.0, hp: [12, 16], mp: [10, 12], wt: 'any', atk: 'slash', range: 70 },
  sword:   { n: '劍衛',   main: 'str', sub: 'dex', k: 4.0, hp: [24, 28], mp: [4, 6],  wt: 'sword', atk: 'slash', range: 80, req: 10 },
  arcane:  { n: '秘術師', main: 'int', sub: 'luk', k: 0,   hp: [10, 14], mp: [22, 24], wt: 'staff', atk: 'cast',  range: 300, req: 8, magic: true },
  ranger:  { n: '遊弓手', main: 'dex', sub: 'str', k: 3.4, hp: [20, 24], mp: [14, 16], wt: 'bow',   atk: 'shoot', range: 380, req: 10 },
  shade:   { n: '影行者', main: 'luk', sub: 'dex', k: 3.6, hp: [20, 24], mp: [14, 16], wt: 'claw',  atk: 'throw', range: 320, req: 10 },
  brawler: { n: '浪拳手', main: 'str', sub: 'dex', k: 4.8, hp: [22, 26], mp: [18, 22], wt: 'knuckle', atk: 'punch', range: 75, req: 10 }
};
// 技能：t=attack|buff|passive；dmg=百分比；hits=段數；mobs=最多幾隻；mp=消耗；anim=動作；fx=特效
MW.SKILLS = {
  b_rock:   { job: 'beginner', n: '擲石',     t: 'attack', max: 3,  dmg: l => 30 + l * 10, hits: 1, mobs: 1, mp: l => 0, range: 260, anim: 'throw', fx: 'rock', d: '撿起石頭丟向敵人' },
  b_rest:   { job: 'beginner', n: '休憩回復', t: 'passive', max: 3, d: '坐下時每 10 秒回復更多 HP', hpRegen: l => l * 10 },
  s_power:  { job: 'sword', n: '重斬',   t: 'attack', max: 20, dmg: l => 150 + l * 8, hits: 1, mobs: 1, mp: l => 4 + (l >> 2), range: 90, anim: 'slash', fx: 'slashBig', d: '集中力量斬擊一名敵人' },
  s_sweep:  { job: 'sword', n: '橫掃千軍', t: 'attack', max: 20, dmg: l => 65 + l * 4, hits: 1, mobs: 6, mp: l => 8 + (l >> 1), range: 130, anim: 'slash', fx: 'sweep', d: '橫掃前方最多 6 名敵人' },
  s_hp:     { job: 'sword', n: '鋼鐵體魄', t: 'passive', max: 10, d: '提升 HP 回復量', hpRegen: l => l * 4 },
  a_bolt:   { job: 'arcane', n: '魔力彈', t: 'attack', max: 20, dmg: l => 120 + l * 8, hits: 1, mobs: 1, mp: l => 6 + (l >> 2), range: 320, anim: 'cast', fx: 'bolt', magic: true, d: '射出魔力光彈' },
  a_guard:  { job: 'arcane', n: '魔力護盾', t: 'buff', max: 20, dur: l => 60 + l * 12, mp: l => 10 + l, guard: l => 20 + l * 2, anim: 'cast', d: '受到的傷害一部分由 MP 承受' },
  a_mp:     { job: 'arcane', n: '冥想',     t: 'passive', max: 10, d: '提升 MP 回復量', mpRegen: l => l * 3 },
  r_double: { job: 'ranger', n: '雙連矢', t: 'attack', max: 20, dmg: l => 85 + l * 3, hits: 2, mobs: 1, mp: l => 4 + (l >> 2), range: 400, anim: 'shoot', fx: 'arrow', d: '連續射出兩支箭' },
  r_focus:  { job: 'ranger', n: '凝神',   t: 'buff', max: 20, dur: l => 60 + l * 12, mp: l => 10 + l, crit: l => 5 + l, anim: 'shoot', d: '一段時間內提升爆擊率' },
  r_eye:    { job: 'ranger', n: '鷹眼',   t: 'passive', max: 10, d: '永久提升爆擊率', crit: l => l * 2 },
  h_star:   { job: 'shade', n: '雙星擲', t: 'attack', max: 20, dmg: l => 90 + l * 3, hits: 2, mobs: 1, mp: l => 4 + (l >> 2), range: 340, anim: 'throw', fx: 'star', d: '同時擲出兩枚飛鏢' },
  h_haste:  { job: 'shade', n: '疾影',   t: 'buff', max: 20, dur: l => 60 + l * 12, mp: l => 10 + l, speed: l => l, jump: l => l >> 1, anim: 'throw', d: '提升移動速度與跳躍力' },
  h_claw:   { job: 'shade', n: '爪術精通', t: 'passive', max: 10, d: '提升最小傷害', mastery: l => l * 3 },
  p_fist:   { job: 'brawler', n: '連環拳', t: 'attack', max: 20, dmg: l => 80 + l * 4, hits: 2, mobs: 3, mp: l => 5 + (l >> 2), range: 95, anim: 'punch', fx: 'fist', d: '對前方最多 3 名敵人連打兩拳' },
  p_dash:   { job: 'brawler', n: '衝刺',   t: 'buff', max: 20, dur: l => 30 + l * 6, mp: l => 10 + l, speed: l => 10 + l, anim: 'punch', d: '大幅提升移動速度' },
  p_body:   { job: 'brawler', n: '拳術精通', t: 'passive', max: 10, d: '提升最小傷害', mastery: l => l * 3 }
};
// 怪物：lv、hp、exp、atk（碰撞傷害）、def、speed、size；ai: walk|hop|still
MW.MOBS = {
  frog:    { n: '嫩葉蛙',   lv: 1,  hp: 15,  exp: 3,  atk: 6,  def: 0,  speed: 0,  ai: 'hop',  art: 'frog',    resp: 6 },
  opossum: { n: '草原鼬',   lv: 2,  hp: 25,  exp: 5,  atk: 9,  def: 0,  speed: 55, ai: 'walk', art: 'opossum', resp: 6 },
  slimeG:  { n: '綠泡泡',   lv: 4,  hp: 50,  exp: 9,  atk: 14, def: 2,  speed: 40, ai: 'walk', art: 'slimeG',  resp: 7 },
  slimeB:  { n: '藍泡泡',   lv: 7,  hp: 95,  exp: 15, atk: 22, def: 5,  speed: 45, ai: 'walk', art: 'slimeB',  resp: 7 },
  slimeR:  { n: '紅泡泡',   lv: 10, hp: 160, exp: 25, atk: 30, def: 8,  speed: 50, ai: 'walk', art: 'slimeR',  resp: 8 },
  slimeP:  { n: '紫泡泡王', lv: 15, hp: 2200, exp: 300, atk: 55, def: 15, speed: 35, ai: 'walk', art: 'slimeP', resp: 120, boss: 1 }
};
// 道具：type equip|use|etc|setup|cash；equip 的 slot、req、stats、upg（可衝次數）
MW.ITEMS = {
  // 消耗
  potR: { n: '紅色藥水', type: 'use', price: 25, hp: 50, d: '回復 HP 50' },
  potO: { n: '橙色藥水', type: 'use', price: 80, hp: 150, d: '回復 HP 150' },
  potB: { n: '藍色藥水', type: 'use', price: 100, mp: 100, d: '回復 MP 100' },
  potW: { n: '白色藥水', type: 'use', price: 160, hp: 300, d: '回復 HP 300' },
  // 卷軸（衝裝備）
  scW60: { n: '武器攻擊卷軸 60%', type: 'use', scroll: { for: 'weapon', rate: 60, add: { watk: 2, matk: 2 } }, price: 500, d: '成功時武器攻擊 +2' },
  scW10: { n: '武器攻擊卷軸 10%', type: 'use', scroll: { for: 'weapon', rate: 10, add: { watk: 5, matk: 5, str: 3, int: 3 } }, price: 500, d: '成功時武器攻擊 +5、主屬性 +3' },
  scW100: { n: '武器攻擊卷軸 100%', type: 'use', scroll: { for: 'weapon', rate: 100, add: { watk: 1, matk: 1 } }, price: 500, d: '必定成功：武器攻擊 +1' },
  scH60: { n: '頭盔防禦卷軸 60%', type: 'use', scroll: { for: 'hat', rate: 60, add: { def: 2, hpMax: 5 } }, price: 300, d: '成功時防禦 +2、HP +5' },
  scD30: { n: '黑暗武器卷軸 30%', type: 'use', scroll: { for: 'weapon', rate: 30, add: { watk: 5, matk: 5, str: 3, int: 3 }, boom: 50 }, price: 800, d: '成功時武器攻擊 +5；失敗有一半機率裝備損毀' },
  scWhite: { n: '白色卷軸 10%', type: 'use', scroll: { for: 'any', rate: 10, white: 1 }, price: 3000, d: '成功時恢復 1 次失敗的可衝次數' },
  scChaos: { n: '混沌卷軸 60%', type: 'use', scroll: { for: 'any', rate: 60, chaos: 1 }, price: 3000, d: '成功時每項既有屬性隨機 −5～+5' },
  // 其他
  goo: { n: '泡泡凝膠', type: 'etc', price: 6 }, frogLeg: { n: '蛙腿', type: 'etc', price: 4 }, fur: { n: '鼬鼠毛', type: 'etc', price: 5 }, crown: { n: '泡泡王冠碎片', type: 'etc', price: 300 },
  // 裝備（武器）
  wSword: { n: '木製短劍', type: 'equip', slot: 'weapon', wt: 'sword', req: { lv: 0 }, s: { watk: 17 }, upg: 7, price: 50 },
  wBlade: { n: '鐵刃長劍', type: 'equip', slot: 'weapon', wt: 'sword', req: { lv: 10, job: 'sword' }, s: { watk: 30 }, upg: 7, price: 800 },
  wStaff: { n: '學徒法杖', type: 'equip', slot: 'weapon', wt: 'staff', req: { lv: 8, job: 'arcane' }, s: { watk: 10, matk: 25 }, upg: 7, price: 800 },
  wBow: { n: '狩獵短弓', type: 'equip', slot: 'weapon', wt: 'bow', req: { lv: 10, job: 'ranger' }, s: { watk: 25 }, upg: 7, price: 800 },
  wClaw: { n: '鋼鐵拳刃', type: 'equip', slot: 'weapon', wt: 'claw', req: { lv: 10, job: 'shade' }, s: { watk: 15 }, upg: 7, price: 800 },
  wKnuckle: { n: '皮革指虎', type: 'equip', slot: 'weapon', wt: 'knuckle', req: { lv: 10, job: 'brawler' }, s: { watk: 27 }, upg: 7, price: 800 },
  // 裝備（防具）
  hCap: { n: '綠色小帽', type: 'equip', slot: 'hat', req: { lv: 5 }, s: { def: 5 }, upg: 7, price: 150 },
  hBand: { n: '紅色頭巾', type: 'equip', slot: 'hat', req: { lv: 10 }, s: { def: 10, hpMax: 10 }, upg: 7, price: 600 },
  tShirt: { n: '白色上衣', type: 'equip', slot: 'top', req: { lv: 0 }, s: { def: 3 }, upg: 7, price: 30 },
  tVest: { n: '皮製背心', type: 'equip', slot: 'top', req: { lv: 10 }, s: { def: 12, str: 1 }, upg: 7, price: 700 },
  bPants: { n: '藍色短褲', type: 'equip', slot: 'bottom', req: { lv: 0 }, s: { def: 2 }, upg: 7, price: 30 },
  sShoes: { n: '布鞋', type: 'equip', slot: 'shoes', req: { lv: 0 }, s: { def: 1 }, upg: 5, price: 20 },
  sBoots: { n: '輕快皮靴', type: 'equip', slot: 'shoes', req: { lv: 10 }, s: { def: 5, speed: 5 }, upg: 5, price: 500 },
  gGlove: { n: '工作手套', type: 'equip', slot: 'gloves', req: { lv: 10 }, s: { def: 3, watk: 1 }, upg: 5, price: 500 }
};
MW.SLOTS = [['weapon', '武器'], ['hat', '帽子'], ['top', '上衣'], ['bottom', '下衣'], ['shoes', '鞋子'], ['gloves', '手套']];
MW.TABS = [['equip', '裝備'], ['use', '消耗'], ['setup', '裝飾'], ['etc', '其他'], ['cash', '特殊']];
// 掉寶表：[道具, 機率(百分比), 數量下限, 上限]；meso=[下限, 上限]
MW.DROPS = {
  frog: { meso: [2, 6], items: [['frogLeg', 40, 1, 1], ['potR', 6, 1, 1], ['hCap', 0.8, 1, 1], ['scH60', 0.4, 1, 1]] },
  opossum: { meso: [3, 8], items: [['fur', 40, 1, 1], ['potR', 6, 1, 1], ['potB', 3, 1, 1], ['sShoes', 0.8, 1, 1], ['scW60', 0.4, 1, 1]] },
  slimeG: { meso: [5, 12], items: [['goo', 45, 1, 1], ['potR', 7, 1, 2], ['potB', 4, 1, 1], ['wSword', 0.8, 1, 1], ['scW60', 0.5, 1, 1], ['scW100', 0.3, 1, 1]] },
  slimeB: { meso: [8, 18], items: [['goo', 50, 1, 2], ['potO', 5, 1, 1], ['potB', 5, 1, 1], ['hBand', 0.6, 1, 1], ['tVest', 0.6, 1, 1], ['scW10', 0.3, 1, 1], ['scH60', 0.5, 1, 1]] },
  slimeR: { meso: [12, 26], items: [['goo', 55, 1, 2], ['potO', 6, 1, 1], ['potB', 6, 1, 1], ['sBoots', 0.6, 1, 1], ['gGlove', 0.6, 1, 1], ['scD30', 0.3, 1, 1], ['scChaos', 0.15, 1, 1], ['scWhite', 0.1, 1, 1]] },
  slimeP: { meso: [300, 600], items: [['crown', 100, 1, 1], ['potW', 60, 3, 5], ['scW10', 30, 1, 1], ['scChaos', 15, 1, 1], ['scWhite', 10, 1, 1], ['wBlade', 10, 1, 1], ['wStaff', 10, 1, 1], ['wBow', 10, 1, 1], ['wClaw', 10, 1, 1], ['wKnuckle', 10, 1, 1]] }
};
MW.SHOPS = {
  general: { n: '雜貨商人 莉莉', items: ['potR', 'potO', 'potB', 'potW', 'wSword', 'tShirt', 'bPants', 'sShoes'] },
  arms: { n: '武器商人 鐵叔', items: ['wBlade', 'wStaff', 'wBow', 'wClaw', 'wKnuckle', 'hCap', 'hBand', 'tVest', 'sBoots', 'gGlove'] }
};
MW.NPCS = {
  chief: { n: '村長 歐文', art: 'q_king', say: ['歡迎來到晨光村，年輕的冒險者。', '到右邊的嫩葉原野練練手吧，等你更強了再來找我。'] },
  lily: { n: '雜貨商人 莉莉', art: 'psx-28-hm', shop: 'general', say: ['藥水要帶夠喔！'] },
  iron: { n: '武器商人 鐵叔', art: 'q_farmer', shop: 'arms', say: ['好武器配好冒險者。'] },
  mentor: { n: '職業導師 艾莉絲', art: 'vr_testa', job: 1, say: ['到了 10 級（秘術師 8 級）就來找我轉職。'] },
  keeper: { n: '倉庫管理員 老貝', art: 'mx_akai', storage: 1, say: ['東西放我這裡，保證一件不少。'] }
};
// 地圖（單位＝世界像素；地面 y 往下增加）：ground＝不可下跳的地面、plat＝可下跳的平台、rope／ladder、portal、spawn、npc、deco
MW.MAPS = {
  town: {
    n: '晨光村', w: 2400, h: 900, back: 'town', safe: 1, spawnAt: [300, 760],
    ground: [[0, 2400, 760]],
    plat: [[700, 1040, 600], [1300, 1640, 600], [1000, 1360, 450]],
    ropes: [[760, 600, 760, 'ladder'], [1580, 600, 760, 'ladder'], [1300, 450, 600, 'rope']],
    portals: [{ id: 'east', x: 2340, y: 760, to: 'field1', tp: 'west' }],
    npcs: [['chief', 420, 760], ['lily', 900, 600], ['iron', 1100, 760], ['mentor', 1500, 600], ['keeper', 1250, 450]],
    deco: [['big-house', 120, 760, 3], ['wooden-house', 1800, 760, 3], ['tree', 600, 760, 3], ['pine', 2150, 760, 3], ['bush', 1000, 760, 3], ['sign', 2260, 760, 3], ['straw-house', 1180, 450, 2.2]]
  },
  field1: {
    n: '嫩葉原野', w: 3600, h: 1100, back: 'forest', spawnAt: [120, 960],
    ground: [[0, 1200, 960], [1200, 2400, 960], [2400, 3600, 960]],
    plat: [[300, 760, 800], [900, 1500, 780], [1700, 2200, 800], [2400, 3000, 780], [3100, 3500, 820], [500, 1000, 620], [1300, 1900, 620], [2100, 2700, 600], [2900, 3400, 640], [900, 1500, 450], [2300, 2900, 430]],
    ropes: [[700, 800, 960, 'rope'], [1450, 780, 960, 'rope'], [2150, 800, 960, 'ladder'], [2950, 780, 960, 'rope'], [960, 620, 780, 'rope'], [1350, 620, 780, 'ladder'], [2650, 600, 780, 'rope'], [3200, 640, 820, 'rope'], [1000, 450, 620, 'rope'], [2400, 430, 600, 'ladder']],
    portals: [{ id: 'west', x: 60, y: 960, to: 'town', tp: 'east' }],
    spawns: [['frog', 400, 960], ['frog', 800, 960], ['opossum', 1100, 960], ['opossum', 1600, 960], ['frog', 450, 800], ['opossum', 1100, 780], ['slimeG', 1900, 800], ['slimeG', 2000, 960], ['slimeG', 2600, 780], ['slimeG', 2300, 960],
      ['slimeB', 1500, 620], ['slimeB', 700, 620], ['slimeB', 2800, 960], ['slimeB', 3300, 820], ['slimeR', 2400, 600], ['slimeR', 3100, 640], ['slimeR', 3300, 960], ['slimeR', 1200, 450], ['slimeG', 2600, 430], ['slimeB', 3000, 960]],
    boss: ['slimeP', 2600, 960, 600],   // 每 10 分鐘出現一次的區域頭目
    deco: [['tree', 250, 960, 3], ['pine', 1250, 960, 3], ['rock-1', 1900, 960, 2.4], ['tree', 2700, 960, 3], ['bush', 3300, 960, 3], ['palm', 3480, 960, 2.4], ['shrooms', 600, 800, 3], ['skulls', 3200, 820, 3]]
  }
};
MW.GM_PASS = 'gm0001';   // 開發者選項密碼（可改）
