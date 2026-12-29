// All the motion on the page. The site works the same without this file.
{
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, G = window.gsap;
const $ = id => document.getElementById(id);

/* 1. The black hole in the hero, drawn on a canvas */
const cv = $("hole"), hero = cv.parentElement, c = cv.getContext("2d");
const TILT = -.3, FLAT = .3, BANDS = ["#fff0d9", "#ffc98f", "#ff9a47", "#ff7a1a", "#b8450c"];
const P = d => new Path2D(d);
const JUNK = [ // [filled shape, lines drawn on top], each about 80 units wide
  [P("M-32-24H32Q38-24 38-14V-8Q44-8 44 0V20H-44V0Q-44-8-38-8V-14Q-38-24-32-24Z"), P("M-30-8V8H30V-8M0-24V8M-34 20V27M34 20V27")],
  [P("M-28-24H28V26H-28Z"), P("M-28-8H28M-7-24V-8M7-24V-8")],
  [P("M0-28A28 28 0 1 0 .1-28ZM0-12A12 12 0 1 1-.1-12Z"), P("M-20 0A20 20 0 0 1 0-20M20 0A20 20 0 0 1 0 20")],
  [P("M-20-42H20V40H-20Z"), P("M-20-10H20M12-28V-18M12-2V12")],
  [P("M-14-36H14L26-2H-26ZM-4-2H4V30H18V37H-18V30H-4Z"), P("M-26-2H26")],
  [P("M-42-18H42Q46-18 46-12V14Q46 20 42 20H-42Q-46 20-46 14V-12Q-46-18-42-18Z"), P("M-46 0H46M-20-18V20M10-18V20")]
];
let W, H, R, X, Y, dots = [], stars = [], pull = 0, seen = true, last = 0, raf = 0, held = null, flash = 0;
const items = JUNK.map((shape, i) => ({ shape, col: ["#ff7a1a", "#ffc46b", "#f4eefb", "#b79bff", "#ffe2ba", "#8a62f0"][i], t: i / JUNK.length, a: i * 2.4, spin: i }));
function size() {
  const b = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), narrow = b.width < 800;
  W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  R = narrow ? Math.min(W * .17, 76) : Math.min(W * .088, H * .185, 132);
  X = narrow ? W * .54 : W * .755; Y = narrow ? H - R * 2.6 : H * .5;
  $("hint").style.left = X + "px"; $("hint").style.top = Y + R * (narrow ? 2.05 : 2.45) + "px";
  dots = Array.from({ length: narrow ? 650 : 1700 }, () => { const u = Math.random() ** 1.5; return { r: 1.3 + u * 1.55, a: Math.random() * 6.283, w: .6 + Math.random() * 1.7 }; });
  stars = Array.from({ length: Math.round(W * H / 7500) }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.1 + .3, .25 + Math.random() * .6, ["#fff", "#fff", "#fff", "#ffc46b", "#b79bff"][Math.random() * 5 | 0]]);
}
const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
const at = (r, a, flat) => { const x = Math.cos(a) * r * R, y = Math.sin(a) * r * R * flat; return [X + x * cosT - y * sinT, Y + x * sinT + y * cosT]; };
function disc(front) {
  c.lineCap = "round";
  BANDS.forEach((col, b) => {
    c.strokeStyle = col; c.globalAlpha = .8 - b * .1; c.lineWidth = 1.35 - b * .12; c.beginPath();
    for (const d of dots) {
      if (Math.min(4, Math.floor((d.r - 1.3) / .31)) !== b || (Math.sin(d.a) > 0) !== front) continue;
      const [x, y] = at(d.r, d.a, FLAT), [u, v] = at(d.r, d.a - .24 / d.r, FLAT); c.moveTo(u, v); c.lineTo(x, y);
    }
    c.stroke();
  });
  c.globalAlpha = 1;
}
function junk(front) {
  for (const o of items) {
    if (o.free) { if (front) paint(o, o.x, o.y, o.s, 1); continue; }
    const near = Math.pow(o.t, 1.7), r = 3.15 - near * 2.3, a = o.a + near * 7;
    if ((Math.sin(a) > 0) !== front) continue;
    const [x, y] = at(r, a, .62), s = R / 100 * Math.min(1, o.t * 9) * (1 - near * .86);
    o.x = x; o.y = y; o.s = s; o.turn = o.spin + near * 5; paint(o, x, y, s, 1 + near * .7);
  }
}
function paint(o, x, y, s, stretch) {
    c.save(); c.translate(x, y); c.rotate(o.turn); c.scale(s * stretch, s);
    c.fillStyle = o.col; c.fill(o.shape[0], "evenodd"); c.strokeStyle = "#160b26"; c.lineWidth = 3.5; c.stroke(o.shape[1]); c.restore();
}
function draw() {
  c.clearRect(0, 0, W, H);
  for (const [x, y, r, a, col] of stars) { c.fillStyle = col; c.globalAlpha = a; c.fillRect(x, y, r * 1.6, r * 1.6); }
  c.globalAlpha = 1;
  const g = c.createRadialGradient(X, Y, R * .9, X, Y, R * 3.2);
  g.addColorStop(0, "rgba(255,122,26,.42)"); g.addColorStop(.35, "rgba(110,50,220,.3)"); g.addColorStop(1, "rgba(110,50,220,0)");
  c.fillStyle = g; c.fillRect(X - R * 3.2, Y - R * 3.2, R * 6.4, R * 6.4);
  disc(false); junk(false);
  c.fillStyle = "#000"; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill();
  c.strokeStyle = "#ffd7a8"; c.lineWidth = R * (.035 + flash * .09); c.shadowColor = "#ff7a1a"; c.shadowBlur = R * (.35 + flash * .9); c.beginPath(); c.arc(X, Y, R * 1.02, 0, 7); c.stroke(); c.shadowBlur = 0;
  disc(true); junk(true);
}
function tick(now) {
  const dt = Math.min(50, now - last) / 1000; last = now; pull *= Math.pow(.15, dt);
  for (const d of dots) d.a += dt * (1 + pull) * 1.15 / Math.pow(d.r, 1.5);
  flash *= Math.pow(.05, dt);
  for (const o of items) { if (o.free) { fall(o, dt); continue; } o.t += dt * (1 + pull * 2) / 24; o.spin += dt * .16; if (o.t >= 1) { o.t -= 1; o.a = Math.random() * 6.283; } }
  draw(); raf = seen && !document.hidden ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!calm && !raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
size(); draw(); wake();
new ResizeObserver(() => { const b = hero.getBoundingClientRect(); if (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1) return; size(); draw(); }).observe(hero);
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(hero);
document.addEventListener("visibilitychange", wake);
let sy = scrollY; addEventListener("scroll", () => { pull = Math.min(5, pull + Math.abs(scrollY - sy) / 90); sy = scrollY; }, { passive: true }); // scrolling strengthens the pull

/* Grab the junk: pick a piece up, throw it, and the black hole pulls it back in */
function fall(o, dt) {
  if (o === held) return;
  const dx = X - o.x, dy = Y - o.y, d = Math.hypot(dx, dy) || 1, g = Math.max(2.4, Math.min(26, 15 / Math.pow(d / R, 2))) * R;
  o.age += dt;
  const ux = dx / d, uy = dy / d, into = (o.vx * ux + o.vy * uy + g * dt) * Math.exp(-dt * .25); // speed towards the hole
  const side = Math.exp(-dt * (.5 + o.age * .9 + (d < R * 2 ? 1.6 : 0)));                         // sideways speed fades, so every throw spirals in
  const sx = (o.vx - (o.vx * ux + o.vy * uy) * ux) * side, sy = (o.vy - (o.vx * ux + o.vy * uy) * uy) * side;
  o.vx = ux * into + sx; o.vy = uy * into + sy;
  o.x += o.vx * dt; o.y += o.vy * dt; o.turn += o.vr * dt;
  if (o.x < 0 || o.x > W) { o.x = Math.max(0, Math.min(W, o.x)); o.vx *= -.55; }
  if (o.y < 0 || o.y > H) { o.y = Math.max(0, Math.min(H, o.y)); o.vy *= -.55; }
  o.s = o.size * Math.max(.12, Math.min(1, (d / R - .75) / 1.1));
  if (d < R * .92) { o.free = false; o.t = 0; o.a = Math.random() * 6.283; flash = 1; pull = Math.min(5, pull + 2.5); }
}
const spot = ev => { const b = cv.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
function under(x, y) {
  let best = null, near = 1e9;
  for (const o of items) { if (!(o.s > .05)) continue; const d = Math.hypot(o.x - x, o.y - y); if (d < Math.max(30, o.s * 52) && d < near) { near = d; best = o; } }
  return best;
}
cv.addEventListener("touchstart", ev => { const t = ev.touches[0]; if (under(...spot(t))) ev.preventDefault(); }, { passive: false }); // touching a piece grabs it; anywhere else still scrolls
cv.addEventListener("pointerdown", ev => {
  if (held || ev.button) return;
  const [x, y] = spot(ev), o = under(x, y); if (!o) return;
  held = o; o.free = true; o.age = 0; o.vx = o.vy = 0; o.vr = 0; o.size = Math.max(o.s, R / 100); o.s = o.size * 1.12; o.gx = o.x - x; o.gy = o.y - y; o.px = x; o.py = y; o.when = ev.timeStamp;
  cv.setPointerCapture(ev.pointerId); cv.style.cursor = "grabbing"; $("hint").classList.add("gone"); if (calm) draw();
});
cv.addEventListener("pointermove", ev => {
  const [x, y] = spot(ev);
  if (!held) { if (ev.pointerType === "mouse") cv.style.cursor = under(x, y) ? "grab" : ""; return; }
  const dt = Math.max(8, ev.timeStamp - held.when) / 1000, top = v => Math.max(-1700, Math.min(1700, v));
  held.vx = held.vx * .55 + top((x - held.px) / dt) * .45; held.vy = held.vy * .55 + top((y - held.py) / dt) * .45;
  held.px = x; held.py = y; held.when = ev.timeStamp; held.x = x + held.gx; held.y = y + held.gy; if (calm) draw();
});
const drop = ev => {
  if (!held) return;
  if (ev.timeStamp - held.when > 90) held.vx = held.vy = 0; // held still before letting go
  held.vr = held.vx / 130; held.s = held.size; held = null; cv.style.cursor = ""; if (calm) draw();
};
cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop); cv.addEventListener("lostpointercapture", drop);

/* 2. The garage empties into the truck as you scroll past it */
if (G && window.ScrollTrigger && !calm) {
  G.registerPlugin(ScrollTrigger);
  const t = G.timeline({ scrollTrigger: { trigger: "#garage", start: "top 62%", end: "bottom 58%", scrub: .6 } });
  G.utils.toArray("#garage .thing").forEach((el, i) => {
    const b = el.getBBox();
    t.to(el, { x: 505 - b.x - b.width / 2, duration: 1, ease: "power2.inOut" }, i * .5)
     .to(el, { y: 250 - b.y - b.height / 2 - 46, duration: .5, ease: "power2.out" }, i * .5)
     .to(el, { y: 262 - b.y - b.height / 2, scale: .3, transformOrigin: "50% 50%", duration: .5, ease: "power2.in" }, i * .5 + .5)
     .to("#cargo", { attr: { y: 310 - 142 * (i + 1) / 6, height: 142 * (i + 1) / 6 }, duration: .15 }, i * .5 + .92)
     .to(el, { opacity: 0, duration: .05 }, i * .5 + 1);
  });
  t.to("#rig", { x: 330, duration: 1.1, ease: "power2.in" }, "+=.25");
}

/* 3. Estimate form: quick feedback that shows what changed */
const OUT = "cubic-bezier(.23,1,.32,1)";
window.fx = {
  // A chip travels from what you tapped into the truck. Skipped for keyboard use.
  load(from, viaPointer) {
    if (calm || !viaPointer || !from.animate) return;
    const truck = $("truck").getBoundingClientRect(), bar = $("bar");
    const to = truck.bottom > 0 && truck.top < innerHeight ? truck : !bar.hidden && bar.offsetHeight ? $("barTotal").getBoundingClientRect() : null;
    if (!to) return;
    const a = from.getBoundingClientRect(), el = document.createElement("i"); el.className = "chip"; document.body.append(el);
    const x = a.left + a.width / 2, y = a.top + a.height / 2, dx = to.left + to.width * .3 - x, dy = to.top + to.height * .4 - y;
    el.style.left = x + "px"; el.style.top = y + "px";
    el.animate([{ transform: "translate(-50%,-50%)" }, { transform: `translate(calc(-50% + ${dx * .55}px),calc(-50% + ${dy * .55 - 50}px)) rotate(110deg)`, offset: .5 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(200deg) scale(.5)`, opacity: .6 }], { duration: 420, easing: "cubic-bezier(.77,0,.175,1)" }).onfinish = () => el.remove();
  },
  step(el, dir) { if (!calm && el.animate) el.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: OUT }); },
  sent() { if (calm || !G) return; $("sum").scrollIntoView({ block: "nearest" }); G.fromTo("#truck", { x: 0 }, { x: 420, duration: 1.1, ease: "power2.in", onComplete: () => G.fromTo("#truck", { x: -420 }, { x: 0, duration: .9, ease: "power3.out" }) }); }
};
}
