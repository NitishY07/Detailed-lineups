// ═══════════════════════════════════════════════════════════
//  FOOTBALL LINEUP — App Logic & Animation Engine
// ═══════════════════════════════════════════════════════════
const $ = id => document.getElementById(id);
const qAll = s => [...document.querySelectorAll(s)];

/* ── BroadcastChannel to overlay.html ───────────────────── */
const broadcastCh = new BroadcastChannel("lineup_channel");

/* ── State ───────────────────────────────────────────────── */
let formation = "4-3-3";
let iconStyle = "jersey"; // jersey | circle | photo
let isAnimating = false;

/* ─────────────────────────────────────────────────────────
   PITCH SVG MARKINGS
   viewBox="0 0 105 68" (standard pitch proportions, metres)
───────────────────────────────────────────────────────── */
function drawPitchMarkings() {
  const svg = $("pitch-svg");
  const S = "rgba(255,255,255,0.32)";
  const F = "none";
  const sw = "0.6";

  // Helper: arc path for penalty arc (portion outside penalty area)
  // Penalty spot at x=11, radius=9.15; box right edge at x=16.5
  // At x=16.5: angle = acos((16.5-11)/9.15) => ~53°
  const arcAngleDeg = Math.acos(5.5 / 9.15) * 180 / Math.PI; // ~53°
  const aRad = (90 - arcAngleDeg) * Math.PI / 180;
  const arcY1 = (34 - 9.15 * Math.sin(arcAngleDeg * Math.PI / 180)).toFixed(2);
  const arcY2 = (34 + 9.15 * Math.sin(arcAngleDeg * Math.PI / 180)).toFixed(2);

  svg.innerHTML = `
    <!-- Grass base glow -->
    <defs>
      <radialGradient id="pitchGlow" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="rgba(30,90,50,0.25)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
    </defs>
    <rect width="105" height="68" fill="url(#pitchGlow)"/>

    <!-- Outer boundary -->
    <rect x="0.3" y="0.3" width="104.4" height="67.4" fill="${F}" stroke="${S}" stroke-width="0.8"/>

    <!-- Centre line -->
    <line x1="52.5" y1="0.3" x2="52.5" y2="67.7" stroke="${S}" stroke-width="${sw}"/>

    <!-- Centre circle + spot -->
    <circle cx="52.5" cy="34" r="9.15" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <circle cx="52.5" cy="34" r="0.6" fill="${S}"/>

    <!-- ── LEFT SIDE ── -->
    <!-- Penalty area -->
    <rect x="0.3" y="${(34-20.16).toFixed(2)}" width="16.5" height="40.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <!-- Goal area -->
    <rect x="0.3" y="${(34-9.16).toFixed(2)}" width="5.5" height="18.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <!-- Goal box -->
    <rect x="0" y="${(34-3.66).toFixed(2)}" width="0.3" height="7.32" fill="${S}"/>
    <!-- Penalty spot -->
    <circle cx="11" cy="34" r="0.55" fill="${S}"/>
    <!-- Penalty arc (outside box) -->
    <path d="M 16.5,${arcY1} A 9.15,9.15 0 0,1 16.5,${arcY2}" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <!-- Corner arcs TL, BL -->
    <path d="M 0.3,2.1 A 1.8,1.8 0 0,0 2.1,0.3" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <path d="M 2.1,67.7 A 1.8,1.8 0 0,0 0.3,65.9" fill="${F}" stroke="${S}" stroke-width="${sw}"/>

    <!-- ── RIGHT SIDE (mirror) ── -->
    <!-- Penalty area -->
    <rect x="${(105-16.5-0.3).toFixed(2)}" y="${(34-20.16).toFixed(2)}" width="16.5" height="40.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <!-- Goal area -->
    <rect x="${(105-5.5-0.3).toFixed(2)}" y="${(34-9.16).toFixed(2)}" width="5.5" height="18.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <!-- Penalty spot -->
    <circle cx="94" cy="34" r="0.55" fill="${S}"/>
    <!-- Penalty arc (outside box) -->
    <path d="M ${(105-16.5).toFixed(2)},${arcY1} A 9.15,9.15 0 0,0 ${(105-16.5).toFixed(2)},${arcY2}" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <!-- Corner arcs TR, BR -->
    <path d="M ${(105-2.1).toFixed(2)},0.3 A 1.8,1.8 0 0,0 104.7,2.1" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <path d="M 104.7,65.9 A 1.8,1.8 0 0,0 ${(105-2.1).toFixed(2)},67.7" fill="${F}" stroke="${S}" stroke-width="${sw}"/>

    <!-- Centre spot -->
    <circle cx="52.5" cy="34" r="0.6" fill="${S}"/>
  `;
}

/* ─────────────────────────────────────────────────────────
   JERSEY SVG BUILDER
───────────────────────────────────────────────────────── */
// Simple hex color operations
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return {r,g,b};
}
function lightenHex(hex, amt) {
  let {r,g,b} = hexToRgb(hex);
  r = Math.min(255, r+amt); g = Math.min(255, g+amt); b = Math.min(255, b+amt);
  return `rgb(${r},${g},${b})`;
}
function darkenHex(hex, amt) {
  let {r,g,b} = hexToRgb(hex);
  r = Math.max(0, r-amt); g = Math.max(0, g-amt); b = Math.max(0, b-amt);
  return `rgb(${r},${g},${b})`;
}

let _jerseyGradId = 0;
function makeJerseyNode(player, role, kitColor, numColor) {
  const id = "jg" + (++_jerseyGradId);
  const light = lightenHex(kitColor, 40);
  const dark  = darkenHex(kitColor, 30);
  const collar = darkenHex(kitColor, 50);
  const rm = ROLE_COLORS[role] || ROLE_COLORS.MID;

  const node = document.createElement("div");
  node.className = "pnode";
  node.innerHTML = `
    <div class="pjersey">
      <svg viewBox="0 0 44 50" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${id}" x1="0%" y1="0%" x2="60%" y2="100%">
            <stop offset="0%" stop-color="${light}"/>
            <stop offset="100%" stop-color="${dark}"/>
          </linearGradient>
        </defs>
        <!-- Jersey body + sleeves -->
        <path d="M14,4 Q22,12 30,4 L43,14 L37,24 L32,21 L32,46 L12,46 L12,21 L7,24 L1,14 Z"
              fill="url(#${id})" stroke="${numColor}55" stroke-width="0.6"/>
        <!-- Collar -->
        <path d="M14,4 Q22,12 30,4 Q26,9 22,10 Q18,9 14,4 Z" fill="${collar}" stroke="none"/>
        <!-- Shirt crease highlight -->
        <line x1="22" y1="14" x2="22" y2="44" stroke="rgba(255,255,255,0.12)" stroke-width="0.7"/>
        <!-- Role dot -->
        <circle cx="38" cy="8" r="3.2" fill="${rm.tc}" stroke="rgba(0,0,0,0.4)" stroke-width="0.8"/>
        <!-- Number -->
        <text x="22" y="36" text-anchor="middle" dominant-baseline="middle"
              font-family="Bebas Neue, sans-serif" font-size="15" fill="${numColor}" letter-spacing="1">
          ${player.num}
        </text>
      </svg>
    </div>
    <div class="ptag">${player.name}</div>
  `;
  return node;
}

/* ── Circle node ─────────────────────────────────────────── */
function makeCircleNode(player, role, kitColor, numColor) {
  const rm = ROLE_COLORS[role] || ROLE_COLORS.MID;
  const node = document.createElement("div");
  node.className = "pnode";
  node.innerHTML = `
    <div class="pdisc" style="background:${kitColor};border:2.5px solid ${numColor}66;">
      <span class="pnum" style="color:${numColor}">${player.num}</span>
      <span class="prole ${rm.dot}"></span>
    </div>
    <div class="ptag">${player.name}</div>
  `;
  return node;
}

/* ── Photo node ──────────────────────────────────────────── */
function makePhotoNode(player, role, kitColor, numColor) {
  const node = document.createElement("div");
  node.className = "pnode";
  // Generic SVG silhouette — user can replace src in the img tag with actual photo URLs
  node.innerHTML = `
    <div class="pphoto" style="border-color:${kitColor};">
      <svg viewBox="0 0 46 46" width="46" height="46">
        <circle cx="23" cy="16" r="9" fill="rgba(255,255,255,0.55)"/>
        <path d="M6,46 C6,30 12,24 23,24 C34,24 40,30 40,46 Z" fill="rgba(255,255,255,0.45)"/>
        <rect x="0" y="37" width="46" height="9" fill="${kitColor}cc"/>
      </svg>
      <div class="pphoto-num" style="color:${numColor}">${player.num}</div>
    </div>
    <div class="ptag">${player.name}</div>
  `;
  return node;
}

/* ── Build player node (dispatcher) ─────────────────────── */
function makePlayerNode(player, role, kitColor, numColor) {
  if (iconStyle === "jersey") return makeJerseyNode(player, role, kitColor, numColor);
  if (iconStyle === "photo")  return makePhotoNode(player, role, kitColor, numColor);
  return makeCircleNode(player, role, kitColor, numColor);
}

/* ─────────────────────────────────────────────────────────
   BUILD PITCH PLAYERS
   Pitch is 100%×100% div; pitch covers 105×68 metres conceptually.
   Home: left half  (x: 0→52.5)  depth maps to x directly
   Away: right half (x: 52.5→105) mirrored
   depth  0→100 = own-goalline → halfway
   lateral 0→100 = top→bottom
───────────────────────────────────────────────────────── */
function buildPlayers(formKey, squad, kitColor, numColor, isAway) {
  const form = FORMATIONS[formKey];
  if (!form) return [];
  const container = $("pitch-players");
  const nodes = [];
  let idx = 0;

  form.rows.forEach(row => {
    row.pts.forEach(([dep, lat]) => {
      const player = squad[idx] || { num: idx+1, name:"Player", pos:"MF" };
      idx++;

      // Map to percentage of full pitch
      // Home: depth 0→100 maps to 0%→50% of pitch width
      // Away: depth 0→100 maps to 100%→50% (mirrored)
      let xPct, yPct;
      if (!isAway) {
        xPct = (dep / 100) * 50;
      } else {
        xPct = 100 - (dep / 100) * 50;
      }
      yPct = lat;

      const node = makePlayerNode(player, row.r, kitColor, numColor);
      node.style.left = xPct + "%";
      node.style.top  = yPct + "%";
      container.appendChild(node);
      nodes.push(node);
    });
  });
  return nodes;
}

/* ─────────────────────────────────────────────────────────
   BUILD SIDEBAR ROSTER
───────────────────────────────────────────────────────── */
function buildRoster(containerEl, formKey, squad, subs, numColor) {
  containerEl.innerHTML = "";
  const form = FORMATIONS[formKey];
  if (!form) return;
  
  // Starting XI
  let idx = 0;
  form.rows.forEach(row => {
    row.pts.forEach(() => {
      const p = squad[idx] || { num:idx+1, name:"Player", pos:"MF" };
      idx++;
      const rm = ROLE_COLORS[row.r] || ROLE_COLORS.MID;
      const el = document.createElement("div");
      el.className = "sb-player";
      el.innerHTML = `
        <span class="sb-pnum" style="color:${numColor}">${p.num}</span>
        <span class="sb-pname">${p.name}</span>
        <span class="sb-ppos" style="background:${rm.bg};color:${rm.tc}">${p.pos}</span>
      `;
      containerEl.appendChild(el);
    });
  });

  // Substitutes
  if (subs && subs.length > 0) {
    const divider = document.createElement("div");
    divider.className = "sb-bench-divider";
    divider.textContent = "Bench";
    containerEl.appendChild(divider);

    subs.forEach(p => {
      const el = document.createElement("div");
      el.className = "sb-player sb-bench-player";
      el.innerHTML = `
        <span class="sb-pnum">${p.num}</span>
        <span class="sb-pname">${p.name}</span>
        <span class="sb-ppos" style="opacity:0.6">${p.pos}</span>
      `;
      containerEl.appendChild(el);
    });
  }
}

/* ─────────────────────────────────────────────────────────
   PLAYER EDITOR (admin panel inputs)
───────────────────────────────────────────────────────── */
function buildPlayerEditor(containerId, squad, isStartingXI = true) {
  const container = $(containerId);
  container.innerHTML = "";
  
  if (isStartingXI) {
    const form = FORMATIONS[formation];
    let idx = 0;
    if (form) {
      form.rows.forEach(row => {
        row.pts.forEach(() => {
          const p = squad[idx] || { num:idx+1, name:"Player", pos:"MF" };
          const rm = ROLE_COLORS[row.r] || ROLE_COLORS.MID;
          const row_el = createEditorRow(p, rm.tc, (newVal) => { squad[idx] = newVal; });
          container.appendChild(row_el);
          idx++;
        });
      });
    }
  } else {
    // Subs
    squad.forEach((p, idx) => {
      const row_el = createEditorRow(p, "rgba(255,255,255,0.3)", (newVal) => { squad[idx] = newVal; });
      container.appendChild(row_el);
    });
  }
}

function createEditorRow(p, dotColor, updateFn) {
  const row_el = document.createElement("div");
  row_el.className = "pe-row";

  const dot = document.createElement("span");
  dot.className = "pe-role-dot";
  dot.style.background = dotColor;

  const numInp  = document.createElement("input");
  numInp.type = "number"; numInp.className = "pe-num";
  numInp.value = p.num; numInp.min = 1; numInp.max = 99;

  const nameInp = document.createElement("input");
  nameInp.type = "text"; nameInp.className = "pe-name";
  nameInp.value = p.name; nameInp.maxLength = 16;

  const posInp  = document.createElement("input");
  posInp.type = "text"; posInp.className = "pe-pos";
  posInp.value = p.pos; posInp.maxLength = 4;

  const sync = () => {
    updateFn({ num: parseInt(numInp.value)||1, name: nameInp.value, pos: posInp.value });
  };

  numInp.addEventListener("input", sync);
  nameInp.addEventListener("input", sync);
  posInp.addEventListener("input", sync);

  row_el.appendChild(dot);
  row_el.appendChild(numInp);
  row_el.appendChild(nameInp);
  row_el.appendChild(posInp);
  return row_el;
}

function rebuildEditors() {
  buildPlayerEditor("pe-home-xi", SQUAD_HOME, true);
  buildPlayerEditor("pe-home-sub", SUBS_HOME, false);
  buildPlayerEditor("pe-away-xi", SQUAD_AWAY, true);
  buildPlayerEditor("pe-away-sub", SUBS_AWAY, false);
}

/* ─────────────────────────────────────────────────────────
   SYNC LABELS
───────────────────────────────────────────────────────── */
function syncLabels() {
  const hName = ($("homeTeamName").value || "HOME").toUpperCase();
  const aName = ($("awayTeamName").value || "AWAY").toUpperCase();
  $("home-name").textContent = hName; $("away-name").textContent = aName;
  $("home-initial").textContent = hName[0]; $("away-initial").textContent = aName[0];
  $("home-form-lbl").textContent = formation; $("away-form-lbl").textContent = formation;
  const hc = $("homeColor").value, ac = $("awayColor").value;
  $("home-name").style.color = hc; $("away-name").style.color = ac;
  $("home-badge-face").style.background = `linear-gradient(145deg,${hc}33,#0c1422)`;
  $("home-initial").style.color = hc;
  $("away-badge-face").style.background = `linear-gradient(145deg,${ac}33,#0c1422)`;
  $("away-initial").style.color = ac;
  $("hdr-comp").textContent = ($("matchTitle").value||"MATCH").toUpperCase();
  $("hdr-venue").textContent = $("matchVenue").value||"";
}

/* ─────────────────────────────────────────────────────────
   PARTICLES
───────────────────────────────────────────────────────── */
function initParticles() {
  const cv = $("particleCanvas"), ctx = cv.getContext("2d");
  const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; };
  resize(); window.addEventListener("resize", resize);
  const pts = Array.from({length:65}, () => ({
    x:Math.random()*cv.width, y:Math.random()*cv.height,
    r:Math.random()*1.3+0.25,
    vx:(Math.random()-.5)*.22, vy:-Math.random()*.3-.07,
    a:Math.random()*.4+.07, gold:Math.random()>.55
  }));
  (function draw() {
    ctx.clearRect(0,0,cv.width,cv.height);
    pts.forEach(p => {
      p.x+=p.vx; p.y+=p.vy;
      if(p.y<-4){p.y=cv.height+4;p.x=Math.random()*cv.width}
      if(p.x<-4)p.x=cv.width+4; if(p.x>cv.width+4)p.x=-4;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.gold?`rgba(201,169,110,${p.a})`:`rgba(255,255,255,${p.a*.4})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  })();
}

/* ─────────────────────────────────────────────────────────
   SET HIDDEN STATE
───────────────────────────────────────────────────────── */
function setHidden() {
  gsap.set("#header-strip",   { y:-40, autoAlpha:0 });
  gsap.set("#home-sidebar",   { x:-30, autoAlpha:0 });
  gsap.set("#away-sidebar",   { x:30,  autoAlpha:0 });
  gsap.set("#pitch-wrapper",  { scale:.94, autoAlpha:0 });
  gsap.set("#shine",          { x:"-120%" });
}

/* ─────────────────────────────────────────────────────────
   BROADCAST to overlay.html
───────────────────────────────────────────────────────── */
function broadcastShow() {
  broadcastCh.postMessage({
    type: "SHOW",
    payload: {
      formation,
      iconStyle,
      homeTeam:   $("homeTeamName").value,
      awayTeam:   $("awayTeamName").value,
      homeColor:  $("homeColor").value,
      homeAccent: $("homeAccent").value,
      awayColor:  $("awayColor").value,
      awayAccent: $("awayAccent").value,
      matchTitle: $("matchTitle").value,
      matchVenue: $("matchVenue").value,
      homeSquad:  SQUAD_HOME.map(p=>({...p})),
      awaySquad:  SQUAD_AWAY.map(p=>({...p})),
      homeSubs:   SUBS_HOME.map(p=>({...p})),
      awaySubs:   SUBS_AWAY.map(p=>({...p})),
    }
  });
}

function broadcastReset() {
  broadcastCh.postMessage({ type: "RESET" });
}

/* ─────────────────────────────────────────────────────────
   MAIN ANIMATE SEQUENCE
───────────────────────────────────────────────────────── */
function triggerLineup() {
  if (isAnimating) return;
  isAnimating = true;

  const hKit  = $("homeColor").value,  hNum  = $("homeAccent").value;
  const aKit  = $("awayColor").value,  aNum  = $("awayAccent").value;

  syncLabels();
  drawPitchMarkings();
  $("pitch-players").innerHTML = "";

  const homeNodes = buildPlayers(formation, SQUAD_HOME, hKit, hNum, false);
  const awayNodes = buildPlayers(formation, SQUAD_AWAY, aKit, aNum, true);
  buildRoster($("home-roster"), formation, SQUAD_HOME, SUBS_HOME, hNum);
  buildRoster($("away-roster"), formation, SQUAD_AWAY, SUBS_AWAY, aNum);

  // Hide new nodes for GSAP entry
  gsap.set([...homeNodes,...awayNodes], { scale:.05, autoAlpha:0, y:12 });
  gsap.set(qAll(".sb-player"),          { autoAlpha:0, x:-6 });

  // Also broadcast to overlay
  broadcastShow();

  const tl = gsap.timeline({ onComplete: () => { isAnimating=false; startIdle(); }});
  tl.fromTo("#bg-gradient",   { opacity:.3 }, { opacity:1, duration:.7, ease:"power2.out" }, 0);
  tl.to("#header-strip",  { y:0, autoAlpha:1, duration:.6, ease:"back.out(1.7)" }, .12);
  tl.to("#pitch-wrapper", { scale:1, autoAlpha:1, duration:.7, ease:"power3.out" }, .2);
  tl.to("#home-sidebar",  { x:0, autoAlpha:1, duration:.6, ease:"back.out(1.6)" }, .35);
  tl.to("#away-sidebar",  { x:0, autoAlpha:1, duration:.6, ease:"back.out(1.6)" }, .45);

  const maxN = Math.max(homeNodes.length, awayNodes.length);
  for (let i=0; i<maxN; i++) {
    const d = .85 + i*.065;
    if (homeNodes[i]) tl.to(homeNodes[i], { scale:1, autoAlpha:1, y:0, duration:.5, ease:"back.out(2.2)" }, d);
    if (awayNodes[i]) tl.to(awayNodes[i], { scale:1, autoAlpha:1, y:0, duration:.5, ease:"back.out(2.2)" }, d+.04);
  }

  const rosterAt = .85 + maxN*.065 + .05;
  const pills = qAll(".sb-player");
  tl.to(pills, { autoAlpha:1, x:0, duration:.3, stagger:.03, ease:"power2.out" }, rosterAt);
  tl.to("#shine", { x:"120%", duration:1.1, ease:"power2.inOut" }, rosterAt + pills.length*.03 + .3);
}

function startIdle() {
  // subtle VS glow pulse on the center line (pitch SVG)
}

/* ─────────────────────────────────────────────────────────
   RESET
───────────────────────────────────────────────────────── */
function reset() {
  gsap.killTweensOf("*");
  isAnimating = false;
  $("pitch-players").innerHTML = "";
  $("home-roster").innerHTML = "";
  $("away-roster").innerHTML = "";
  setHidden();
  broadcastReset();
}

/* ─────────────────────────────────────────────────────────
   FORMATION BUTTONS
───────────────────────────────────────────────────────── */
function buildFormButtons() {
  const grid = $("formationGrid");
  Object.keys(FORMATIONS).forEach(key => {
    const btn = document.createElement("button");
    btn.className = "form-btn" + (key===formation?" active":"");
    btn.textContent = key;
    btn.addEventListener("click", () => {
      qAll(".form-btn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      formation = key;
      syncLabels();
      rebuildEditors(); // rebuild editor rows for new formation
    });
    grid.appendChild(btn);
  });
}

/* ─────────────────────────────────────────────────────────
   PLAYER EDITOR TABS
───────────────────────────────────────────────────────── */
let activeTeam = 'home'; // home | away
let activeView = 'xi';   // xi | bench

function updateEditorVisibility() {
  // Hide all
  $("pe-home-xi").style.display = "none";
  $("pe-home-sub").style.display = "none";
  $("pe-away-xi").style.display = "none";
  $("pe-away-sub").style.display = "none";

  // Show active
  const targetId = `pe-${activeTeam}-${activeView === 'xi' ? 'xi' : 'sub'}`;
  $(targetId).style.display = "flex";
}

$("peTabHome").addEventListener("click", () => {
  activeTeam = 'home';
  $("peTabHome").classList.add("active");
  $("peTabAway").classList.remove("active");
  updateEditorVisibility();
});

$("peTabAway").addEventListener("click", () => {
  activeTeam = 'away';
  $("peTabAway").classList.add("active");
  $("peTabHome").classList.remove("active");
  updateEditorVisibility();
});

$("peSubXI").addEventListener("click", () => {
  activeView = 'xi';
  $("peSubXI").classList.add("active");
  $("peSubBench").classList.remove("active");
  updateEditorVisibility();
});

$("peSubBench").addEventListener("click", () => {
  activeView = 'bench';
  $("peSubBench").classList.add("active");
  $("peSubXI").classList.remove("active");
  updateEditorVisibility();
});

/* ─────────────────────────────────────────────────────────
   ICON STYLE TOGGLE
───────────────────────────────────────────────────────── */
qAll(".tog[data-style]").forEach(btn => {
  btn.addEventListener("click", () => {
    qAll(".tog[data-style]").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    iconStyle = btn.dataset.style;
  });
});

/* ─────────────────────────────────────────────────────────
   ADMIN INPUTS — live sync
───────────────────────────────────────────────────────── */
["homeTeamName","awayTeamName","homeColor","homeAccent","awayColor","awayAccent","matchTitle","matchVenue"]
  .forEach(id => $(id).addEventListener("input", syncLabels));

$("btnAnimate").addEventListener("click", () => { reset(); setTimeout(triggerLineup, 60); });
$("btnReset").addEventListener("click", reset);
$("btnOverlay").addEventListener("click", () => {
  window.open("http://localhost:7890/overlay.html", "LineupOverlay",
    "width=1280,height=720,menubar=no,toolbar=no,location=no,status=no");
});

/* ─────────────────────────────────────────────────────────
   BOOTSTRAP
───────────────────────────────────────────────────────── */
window.addEventListener("load", () => {
  buildFormButtons();
  rebuildEditors();
  initParticles();
  drawPitchMarkings();
  syncLabels();
  setHidden();
  setTimeout(triggerLineup, 700);
});
