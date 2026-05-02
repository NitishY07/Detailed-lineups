// ═══════════════════════════════════════════════════════════
//  OVERLAY.JS — Receives commands from admin via BroadcastChannel
//  This page is the clean graphic output for OBS Browser Source
// ═══════════════════════════════════════════════════════════

const $ = id => document.getElementById(id);

/* ── BroadcastChannel listener ───────────────────────────── */
const ch = new BroadcastChannel("lineup_channel");
let isAnimating = false;
let _jgId = 0;

ch.onmessage = (e) => {
  const { type, payload } = e.data;
  if (type === "SHOW")  handleShow(payload);
  if (type === "RESET") handleReset();
  if (type === "PING")  ch.postMessage({ type: "PONG" }); // health check
};

/* ── Status indicator ────────────────────────────────────── */
function setStatus(state, text) {
  const dot  = $("status-dot");
  const span = $("status-text");
  dot.className = state;   // "live" | "waiting" | ""
  span.textContent = text;
}

/* ── Pitch markings (same logic as app.js) ───────────────── */
function drawPitchMarkings() {
  const svg = $("pitch-svg");
  const S = "rgba(255,255,255,0.32)", F = "none", sw = "0.6";
  const arcAngleDeg = Math.acos(5.5 / 9.15) * 180 / Math.PI;
  const arcY1 = (34 - 9.15 * Math.sin(arcAngleDeg * Math.PI / 180)).toFixed(2);
  const arcY2 = (34 + 9.15 * Math.sin(arcAngleDeg * Math.PI / 180)).toFixed(2);
  svg.innerHTML = `
    <defs>
      <radialGradient id="pg" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="rgba(30,90,50,0.25)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
    </defs>
    <rect width="105" height="68" fill="url(#pg)"/>
    <rect x="0.3" y="0.3" width="104.4" height="67.4" fill="${F}" stroke="${S}" stroke-width="0.8"/>
    <line x1="52.5" y1="0.3" x2="52.5" y2="67.7" stroke="${S}" stroke-width="${sw}"/>
    <circle cx="52.5" cy="34" r="9.15" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <circle cx="52.5" cy="34" r="0.6" fill="${S}"/>
    <rect x="0.3" y="${(34-20.16).toFixed(2)}" width="16.5" height="40.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <rect x="0.3" y="${(34-9.16).toFixed(2)}" width="5.5" height="18.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <circle cx="11" cy="34" r="0.55" fill="${S}"/>
    <path d="M 16.5,${arcY1} A 9.15,9.15 0 0,1 16.5,${arcY2}" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <path d="M 0.3,2.1 A 1.8,1.8 0 0,0 2.1,0.3" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <path d="M 2.1,67.7 A 1.8,1.8 0 0,0 0.3,65.9" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <rect x="${(105-16.5-0.3).toFixed(2)}" y="${(34-20.16).toFixed(2)}" width="16.5" height="40.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <rect x="${(105-5.5-0.3).toFixed(2)}" y="${(34-9.16).toFixed(2)}" width="5.5" height="18.32" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <circle cx="94" cy="34" r="0.55" fill="${S}"/>
    <path d="M ${(105-16.5).toFixed(2)},${arcY1} A 9.15,9.15 0 0,0 ${(105-16.5).toFixed(2)},${arcY2}" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <path d="M ${(105-2.1).toFixed(2)},0.3 A 1.8,1.8 0 0,0 104.7,2.1" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
    <path d="M 104.7,65.9 A 1.8,1.8 0 0,0 ${(105-2.1).toFixed(2)},67.7" fill="${F}" stroke="${S}" stroke-width="${sw}"/>
  `;
}

/* ── Node builders ───────────────────────────────────────── */
function hexToRgb(hex) {
  return { r:parseInt(hex.slice(1,3),16), g:parseInt(hex.slice(3,5),16), b:parseInt(hex.slice(5,7),16) };
}
function lightenHex(hex,a){const{r,g,b}=hexToRgb(hex);return `rgb(${Math.min(255,r+a)},${Math.min(255,g+a)},${Math.min(255,b+a)})`}
function darkenHex(hex,a){const{r,g,b}=hexToRgb(hex);return `rgb(${Math.max(0,r-a)},${Math.max(0,g-a)},${Math.max(0,b-a)})`}

function makeJerseyNode(player, role, kit, num) {
  const id = "jg"+(++_jgId);
  const rm = ROLE_COLORS[role]||ROLE_COLORS.MID;
  const node = document.createElement("div");
  node.className = "pnode";
  node.innerHTML = `
    <div class="pjersey"><svg viewBox="0 0 44 50" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0%" y1="0%" x2="60%" y2="100%">
        <stop offset="0%" stop-color="${lightenHex(kit,40)}"/>
        <stop offset="100%" stop-color="${darkenHex(kit,30)}"/>
      </linearGradient></defs>
      <path d="M14,4 Q22,12 30,4 L43,14 L37,24 L32,21 L32,46 L12,46 L12,21 L7,24 L1,14 Z" fill="url(#${id})" stroke="${num}55" stroke-width="0.6"/>
      <path d="M14,4 Q22,12 30,4 Q26,9 22,10 Q18,9 14,4 Z" fill="${darkenHex(kit,50)}"/>
      <line x1="22" y1="14" x2="22" y2="44" stroke="rgba(255,255,255,0.12)" stroke-width="0.7"/>
      <circle cx="38" cy="8" r="3.2" fill="${rm.tc}" stroke="rgba(0,0,0,0.4)" stroke-width="0.8"/>
      <text x="22" y="36" text-anchor="middle" dominant-baseline="middle" font-family="Bebas Neue,sans-serif" font-size="15" fill="${num}" letter-spacing="1">${player.num}</text>
    </svg></div>
    <div class="ptag">${player.name}</div>`;
  return node;
}

function makeCircleNode(player, role, kit, num) {
  const rm = ROLE_COLORS[role]||ROLE_COLORS.MID;
  const node = document.createElement("div");
  node.className = "pnode";
  node.innerHTML = `
    <div class="pdisc" style="background:${kit};border:2.5px solid ${num}66;">
      <span class="pnum" style="color:${num}">${player.num}</span>
      <span class="prole ${rm.dot}"></span>
    </div>
    <div class="ptag">${player.name}</div>`;
  return node;
}

function makePhotoNode(player, role, kit, num) {
  const node = document.createElement("div");
  node.className = "pnode";
  node.innerHTML = `
    <div class="pphoto" style="border-color:${kit};">
      <svg viewBox="0 0 46 46" width="46" height="46">
        <circle cx="23" cy="16" r="9" fill="rgba(255,255,255,0.55)"/>
        <path d="M6,46 C6,30 12,24 23,24 C34,24 40,30 40,46 Z" fill="rgba(255,255,255,0.45)"/>
        <rect x="0" y="37" width="46" height="9" fill="${kit}cc"/>
      </svg>
      <div class="pphoto-num" style="color:${num}">${player.num}</div>
    </div>
    <div class="ptag">${player.name}</div>`;
  return node;
}

function makeNode(player, role, kit, num, style) {
  if (style === "jersey") return makeJerseyNode(player, role, kit, num);
  if (style === "photo")  return makePhotoNode(player, role, kit, num);
  return makeCircleNode(player, role, kit, num);
}

/* ── Build pitch players ─────────────────────────────────── */
function buildPlayers(formKey, squad, kit, num, isAway, iconStyle) {
  const form = FORMATIONS[formKey]; if (!form) return [];
  const container = $("pitch-players");
  const nodes = [];
  let idx = 0;
  form.rows.forEach(row => {
    row.pts.forEach(([dep, lat]) => {
      const player = squad[idx]||{num:idx+1,name:"Player",pos:"MF"}; idx++;
      const xPct = isAway ? 100-(dep/100)*50 : (dep/100)*50;
      const yPct = lat;
      const node = makeNode(player, row.r, kit, num, iconStyle);
      node.style.left = xPct+"%"; node.style.top = yPct+"%";
      container.appendChild(node); nodes.push(node);
    });
  });
  return nodes;
}

/* ── Build roster sidebar ────────────────────────────────── */
function buildRoster(el, formKey, squad, subs, numColor) {
  el.innerHTML = "";
  const form = FORMATIONS[formKey]; if (!form) return;
  
  // XI
  let idx = 0;
  form.rows.forEach(row => {
    row.pts.forEach(() => {
      const p = squad[idx]||{num:idx+1,name:"Player",pos:"MF"}; idx++;
      const rm = ROLE_COLORS[row.r]||ROLE_COLORS.MID;
      const div = document.createElement("div"); div.className="sb-player";
      div.innerHTML=`<span class="sb-pnum" style="color:${numColor}">${p.num}</span><span class="sb-pname">${p.name}</span><span class="sb-ppos" style="background:${rm.bg};color:${rm.tc}">${p.pos}</span>`;
      el.appendChild(div);
    });
  });

  // Subs
  if (subs && subs.length > 0) {
    const divider = document.createElement("div");
    divider.className = "sb-bench-divider";
    divider.textContent = "Bench";
    el.appendChild(divider);

    subs.forEach(p => {
      const div = document.createElement("div");
      div.className = "sb-player sb-bench-player";
      div.innerHTML = `<span class="sb-pnum">${p.num}</span><span class="sb-pname">${p.name}</span><span class="sb-ppos" style="opacity:0.6">${p.pos}</span>`;
      el.appendChild(div);
    });
  }
}

/* ── GSAP hidden state ───────────────────────────────────── */
function setHidden() {
  gsap.set("#header-strip", { y:-40, autoAlpha:0 });
  gsap.set("#home-sidebar", { x:-30, autoAlpha:0 });
  gsap.set("#away-sidebar", { x:30,  autoAlpha:0 });
  gsap.set("#pitch-wrapper",{ scale:.94, autoAlpha:0 });
  gsap.set("#shine",        { x:"-120%" });
  $("bg-gradient").classList.remove("visible");
}

/* ── GSAP animate ────────────────────────────────────────── */
function animateIn(homeNodes, awayNodes) {
  $("bg-gradient").classList.add("visible");
  const allNodes = [...homeNodes,...awayNodes];
  gsap.set(allNodes, { scale:.05, autoAlpha:0, y:12 });
  gsap.set(document.querySelectorAll(".sb-player"), { autoAlpha:0, x:-6 });

  const tl = gsap.timeline({ onComplete:()=>{ isAnimating=false; setStatus("live","Lineup Live"); } });
  tl.to("#header-strip",  { y:0, autoAlpha:1, duration:.6, ease:"back.out(1.7)" }, .1);
  tl.to("#pitch-wrapper", { scale:1, autoAlpha:1, duration:.7, ease:"power3.out" }, .18);
  tl.to("#home-sidebar",  { x:0, autoAlpha:1, duration:.6, ease:"back.out(1.6)" }, .32);
  tl.to("#away-sidebar",  { x:0, autoAlpha:1, duration:.6, ease:"back.out(1.6)" }, .42);
  const maxN = Math.max(homeNodes.length, awayNodes.length);
  for (let i=0;i<maxN;i++) {
    const d = .8+i*.065;
    if(homeNodes[i]) tl.to(homeNodes[i],{scale:1,autoAlpha:1,y:0,duration:.5,ease:"back.out(2.2)"},d);
    if(awayNodes[i]) tl.to(awayNodes[i],{scale:1,autoAlpha:1,y:0,duration:.5,ease:"back.out(2.2)"},d+.04);
  }
  const rAt = .8+maxN*.065+.05;
  tl.to(document.querySelectorAll(".sb-player"),{autoAlpha:1,x:0,duration:.3,stagger:.03,ease:"power2.out"},rAt);
  tl.to("#shine",{x:"120%",duration:1.1,ease:"power2.inOut"},rAt + document.querySelectorAll(".sb-player").length*.03 + .3);
}

/* ── SHOW handler ────────────────────────────────────────── */
function handleShow(payload) {
  if (isAnimating) return;
  isAnimating = true;
  setStatus("waiting","Loading…");

  const { formation, homeTeam, awayTeam, homeColor, homeAccent, awayColor, awayAccent,
          matchTitle, matchVenue, homeSquad, awaySquad, homeSubs, awaySubs, iconStyle } = payload;

  // Update labels
  $("hdr-comp").textContent   = (matchTitle||"MATCH").toUpperCase();
  $("hdr-venue").textContent  = matchVenue||"";
  $("home-name").textContent  = (homeTeam||"HOME").toUpperCase();
  $("away-name").textContent  = (awayTeam||"AWAY").toUpperCase();
  $("home-initial").textContent = (homeTeam||"H")[0].toUpperCase();
  $("away-initial").textContent = (awayTeam||"A")[0].toUpperCase();
  $("home-form-lbl").textContent = formation;
  $("away-form-lbl").textContent = formation;
  $("home-name").style.color = homeColor;
  $("away-name").style.color = awayColor;
  $("home-badge-face").style.background = `linear-gradient(145deg,${homeColor}33,#0c1422)`;
  $("home-initial").style.color = homeColor;
  $("away-badge-face").style.background = `linear-gradient(145deg,${awayColor}33,#0c1422)`;
  $("away-initial").style.color = awayColor;

  // Swap squad data into global arrays
  homeSquad.forEach((p,i)=>{ if(SQUAD_HOME[i]) Object.assign(SQUAD_HOME[i],p); });
  awaySquad.forEach((p,i)=>{ if(SQUAD_AWAY[i]) Object.assign(SQUAD_AWAY[i],p); });

  drawPitchMarkings();
  $("pitch-players").innerHTML = "";

  const homeNodes = buildPlayers(formation, SQUAD_HOME, homeColor, homeAccent, false, iconStyle);
  const awayNodes = buildPlayers(formation, SQUAD_AWAY, awayColor, awayAccent, true,  iconStyle);
  buildRoster($("home-roster"), formation, SQUAD_HOME, homeSubs, homeAccent);
  buildRoster($("away-roster"), formation, SQUAD_AWAY, awaySubs, awayAccent);

  animateIn(homeNodes, awayNodes);
}

/* ── RESET handler ───────────────────────────────────────── */
function handleReset() {
  gsap.killTweensOf("*");
  isAnimating = false;
  $("pitch-players").innerHTML = "";
  $("home-roster").innerHTML   = "";
  $("away-roster").innerHTML   = "";
  setHidden();
  setStatus("waiting","Waiting for Admin…");
}

/* ── Particles ───────────────────────────────────────────── */
function initParticles() {
  const cv = $("particleCanvas"), ctx = cv.getContext("2d");
  const resize = ()=>{ cv.width=cv.offsetWidth; cv.height=cv.offsetHeight; };
  resize(); window.addEventListener("resize",resize);
  const pts = Array.from({length:55},()=>({
    x:Math.random()*cv.width, y:Math.random()*cv.height,
    r:Math.random()*1.2+.25, vx:(Math.random()-.5)*.2, vy:-Math.random()*.28-.06,
    a:Math.random()*.35+.06, gold:Math.random()>.55
  }));
  (function draw(){
    ctx.clearRect(0,0,cv.width,cv.height);
    pts.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.y<-4){p.y=cv.height+4;p.x=Math.random()*cv.width}
      if(p.x<-4)p.x=cv.width+4; if(p.x>cv.width+4)p.x=-4;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.gold?`rgba(201,169,110,${p.a})`:`rgba(255,255,255,${p.a*.35})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  })();
}

/* ── Bootstrap ───────────────────────────────────────────── */
window.addEventListener("load",()=>{
  initParticles();
  drawPitchMarkings();
  setHidden();
  setStatus("waiting","Waiting for Admin…");
});
