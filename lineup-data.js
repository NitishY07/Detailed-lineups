// ═══════════════════════════════════════════════════════
//  LINEUP DATA — Formations, Squads, Subs, Role Colors
// ═══════════════════════════════════════════════════════

const FORMATIONS = {
  "4-3-3": { rows:[
    { r:"GK",  pts:[[4,50]] },
    { r:"DEF", pts:[[26,12],[26,37],[26,63],[26,88]] },
    { r:"MID", pts:[[52,18],[56,50],[52,82]] },
    { r:"FWD", pts:[[82,12],[86,50],[82,88]] },
  ]},
  "4-4-2": { rows:[
    { r:"GK",  pts:[[4,50]] },
    { r:"DEF", pts:[[26,12],[26,37],[26,63],[26,88]] },
    { r:"MID", pts:[[52,12],[52,37],[52,63],[52,88]] },
    { r:"FWD", pts:[[82,33],[82,67]] },
  ]},
  "3-5-2": { rows:[
    { r:"GK",  pts:[[4,50]] },
    { r:"DEF", pts:[[26,22],[26,50],[26,78]] },
    { r:"MID", pts:[[48,8],[52,28],[56,50],[52,72],[48,92]] },
    { r:"FWD", pts:[[82,33],[82,67]] },
  ]},
  "4-2-3-1": { rows:[
    { r:"GK",  pts:[[4,50]] },
    { r:"DEF", pts:[[26,12],[26,37],[26,63],[26,88]] },
    { r:"MID", pts:[[44,33],[44,67]] },
    { r:"MID", pts:[[62,12],[62,50],[62,88]] },
    { r:"FWD", pts:[[84,50]] },
  ]},
  "3-4-3": { rows:[
    { r:"GK",  pts:[[4,50]] },
    { r:"DEF", pts:[[26,22],[26,50],[26,78]] },
    { r:"MID", pts:[[52,12],[52,37],[52,63],[52,88]] },
    { r:"FWD", pts:[[82,12],[86,50],[82,88]] },
  ]},
  "5-3-2": { rows:[
    { r:"GK",  pts:[[4,50]] },
    { r:"DEF", pts:[[26,8],[26,28],[26,50],[26,72],[26,92]] },
    { r:"MID", pts:[[52,18],[56,50],[52,82]] },
    { r:"FWD", pts:[[82,33],[82,67]] },
  ]},
};

// ── Starting XI ──────────────────────────────────────────
const SQUAD_HOME = [
  { num:1,  name:"Raya",       pos:"GK"  },
  { num:2,  name:"Ben White",  pos:"RB"  },
  { num:6,  name:"Gabriel",    pos:"CB"  },
  { num:12, name:"Kiwior",     pos:"CB"  },
  { num:35, name:"Zinchenko",  pos:"LB"  },
  { num:29, name:"Havertz",    pos:"CM"  },
  { num:8,  name:"Ødegaard",   pos:"CAM" },
  { num:41, name:"Rice",       pos:"DM"  },
  { num:11, name:"Martinelli", pos:"LW"  },
  { num:9,  name:"Jesus",      pos:"ST"  },
  { num:7,  name:"Saka",       pos:"RW"  },
];

const SQUAD_AWAY = [
  { num:1,  name:"Lunin",     pos:"GK"  },
  { num:2,  name:"Carvajal",  pos:"RB"  },
  { num:3,  name:"Militão",   pos:"CB"  },
  { num:4,  name:"Alaba",     pos:"CB"  },
  { num:23, name:"F.Mendy",   pos:"LB"  },
  { num:14, name:"Casemiro",  pos:"DM"  },
  { num:10, name:"Modrić",    pos:"CM"  },
  { num:8,  name:"Kroos",     pos:"CM"  },
  { num:11, name:"Rodrygo",   pos:"LW"  },
  { num:9,  name:"Benzema",   pos:"ST"  },
  { num:7,  name:"Vinicius",  pos:"RW"  },
];

// ── Substitutes (Bench) ───────────────────────────────────
const SUBS_HOME = [
  { num:16, name:"Turner",    pos:"GK" },
  { num:3,  name:"Tierney",   pos:"LB" },
  { num:20, name:"Jorginho",  pos:"CM" },
  { num:27, name:"Nketiah",   pos:"ST" },
  { num:19, name:"Trossard",  pos:"LW" },
  { num:25, name:"Nelson",    pos:"RW" },
  { num:34, name:"Elneny",    pos:"DM" },
];

const SUBS_AWAY = [
  { num:25, name:"Kepa",      pos:"GK" },
  { num:5,  name:"Vallejo",   pos:"CB" },
  { num:6,  name:"Nacho",     pos:"CB" },
  { num:16, name:"Camavinga", pos:"CM" },
  { num:18, name:"Tchouaméni",pos:"DM" },
  { num:20, name:"Asensio",   pos:"RW" },
  { num:15, name:"Valverde",  pos:"CM" },
];

// ── Role color map ────────────────────────────────────────
const ROLE_COLORS = {
  GK:  { dot:"role-gk",  bg:"rgba(74,56,0,0.9)",   tc:"#FFD700" },
  DEF: { dot:"role-def", bg:"rgba(0,48,102,0.9)",  tc:"#42AAFF" },
  MID: { dot:"role-mid", bg:"rgba(0,51,32,0.9)",   tc:"#66E085" },
  FWD: { dot:"role-fwd", bg:"rgba(61,0,0,0.9)",    tc:"#FF6B6B" },
};
