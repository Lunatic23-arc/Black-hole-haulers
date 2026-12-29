{
const cfg = window.BHH, $ = id => document.getElementById(id), all = (q, r = document) => [...r.querySelectorAll(q)];
const money = n => "$" + n.toLocaleString("en-US");
const FIELDS = ["city", "day", "time", "stairs", "notes", "name", "phone"];
const KEY = "bhh-draft-2";
const fresh = () => ({ mode: "size", counts: {}, size: null, onsite: [], stairs: false, step: 0, group: cfg.items[0].group, fields: {} });
let state = fresh();
try { state = Object.assign(state, JSON.parse(sessionStorage.getItem(KEY)) || {}); } catch (e) {}
let photos = []; // kept in memory only: { blob, url, name }
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

// Contact details from config.js
const digits = cfg.phone.replace(/\D/g, "");
if (digits) all("[data-call]").forEach(a => { a.href = "tel:+1" + digits.slice(-10); a.textContent = "Call " + cfg.phone; a.hidden = false; });
if (cfg.email) all("[data-mail]").forEach(a => { a.href = "mailto:" + cfg.email; a.textContent = cfg.email; a.hidden = false; });

if (cfg.jobPhotos.length) {
  $("shots").replaceChildren(...cfg.jobPhotos.map(p => {
    const f = document.createElement("figure"), img = new Image(), cap = document.createElement("figcaption");
    img.src = "photos/" + p.file; img.alt = cap.textContent = p.caption; img.loading = "lazy"; f.append(img, cap); return f;
  }));
  $("jobs").hidden = false;
}

// Build the choices
const itemRow = i => `<div class="item" data-item="${i.id}" data-group="${i.group}"><span>${i.name}${i.fee ? `<small>+${money(i.fee)} disposal each</small>` : ""}</span>
<span class="step"><button type="button" class="minus" aria-label="Remove one: ${i.name}">−</button><output>0</output><button type="button" class="plus" aria-label="Add one: ${i.name}">+</button></span></div>`;
$("items").innerHTML = cfg.items.map(itemRow).join("");
$("fees").innerHTML = cfg.items.filter(i => i.fee).map(itemRow).join("");
$("groups").innerHTML = [...new Set(cfg.items.map(i => i.group))].map(g => `<button type="button" class="pill" data-g="${g}">${g}</button>`).join("");
$("sizes").innerHTML = cfg.sizes.map(s => `<button type="button" class="size" data-size="${s.id}"><b><span>${s.name}</span><span>${money(s.price)}</span></b>${s.like}, up to ${s.maxCuFt} cubic feet</button>`).join("") + `<button type="button" class="size" data-size="unsure"><b>Not sure</b>Price it from my photo</button>`;
$("onsite").innerHTML = cfg.onsite.map(o => `<button type="button" class="pill" data-onsite="${o.id}">${o.name}</button>`).join("");
$("city").insertAdjacentHTML("beforeend", cfg.cities.map(c => `<option>${c}</option>`).join(""));
$("towns").textContent = cfg.cities.slice(0, -1).join(", ") + ", and everywhere in between.";
$("stairsText").textContent = `Some of it is above the 2nd floor (+${money(cfg.stairsFee)})`;
const now = new Date(), today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
$("day").min = today;
FIELDS.forEach(f => { const v = state.fields[f]; if (v !== undefined) f === "stairs" ? $(f).checked = v : $(f).value = v; });

function priceText(e) { return e.hasLoad ? money(e.total) + (e.onsite.length ? " +" : "") : e.onsite.length ? "Priced after a look" : photos.length ? "Priced from your photo" : "$0"; }

function render() {
  const e = estimate(cfg, state), press = (q, k, on) => all(q).forEach(b => b.setAttribute("aria-pressed", on(b.dataset[k])));
  press("[data-mode]", "mode", v => v === state.mode);
  press("[data-g]", "g", v => v === state.group);
  press("[data-size]", "size", v => v === state.size);
  press("[data-onsite]", "onsite", v => state.onsite.includes(v));
  $("byItems").hidden = state.mode !== "items"; $("bySize").hidden = state.mode !== "size";
  all(".item").forEach(r => {
    const n = state.counts[r.dataset.item] || 0;
    r.querySelector("output").textContent = n; r.querySelector(".minus").disabled = !n; r.classList.toggle("has", n > 0);
    if (r.parentNode.id === "items") r.hidden = r.dataset.group !== state.group;
  });
  const sent = !$("done").hidden;
  all("[data-step]").forEach(s => s.hidden = sent || +s.dataset.step !== state.step);
  all(".prog li").forEach((li, i) => { li.className = sent || i <= state.step ? "on" : ""; !sent && i === state.step ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });

  $("total").textContent = $("barTotal").textContent = priceText(e);
  $("total").classList.toggle("txt", !e.hasLoad && (e.onsite.length > 0 || photos.length > 0));
  $("barTotal").classList.toggle("txt", !e.hasLoad);
  $("bar").hidden = !(e.hasLoad || e.onsite.length || photos.length) || sent;
  $("fill").style.transform = `scaleX(${Math.min(e.fill, 1)})`;
  $("fillText").textContent = !e.hasLoad ? photos.length ? "Pick a size if you want a price right now." : "Pick a size and watch the truck fill up."
    : e.fill > 1 ? `About ${(Math.ceil(e.fill * 10) / 10)} truckloads` : state.mode === "size" ? `Up to ${e.cuFt} cubic feet of a 15-foot truck` : `About ${e.cuFt} cubic feet. Fills about ${Math.max(1, Math.round(e.fill * 100))}% of a 15-foot truck`;
  $("lines").innerHTML = e.lines.map(l => `<li><span>${l.label}</span><span>${money(l.amount)}</span></li>`).join("") + e.onsite.map(o => `<li><span>${o.name}</span><span>After a look</span></li>`).join("");
  $("next").textContent = e.hasLoad && e.nextUp ? `If it takes up more room than expected, the next size brings it to ${money(e.nextUp.total)}.` : "";
  save();
}

function go(step) { const dir = step >= state.step ? 1 : -1; state.step = step; render(); window.fx?.step(document.querySelector(`[data-step="${step}"]`), dir); $("form").scrollIntoView({ block: "start" }); document.querySelector(`[data-step="${step}"] h3`).focus({ preventScroll: true }); }

function bad(id, msg) { const f = $(id).closest(".f"); f.classList.toggle("bad", !!msg); f.querySelector(".err").textContent = msg; $(id).setAttribute("aria-invalid", !!msg); return msg ? id : null; }
function check(step) {
  if (step === 0) {
    const e = estimate(cfg, state), ok = e.hasLoad || e.onsite.length || photos.length;
    $("err0").textContent = ok ? "" : state.size === "unsure" ? "Add a photo so we can price it for you." : "Add a photo or pick a size to continue.";
    return !!ok;
  }
  const v = id => $(id).value.trim(), phone = v("phone").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  const errs = [bad("name", v("name") ? "" : "Enter your name."), bad("phone", phone.length === 10 ? "" : "Enter a 10-digit phone number."),
    bad("city", v("city") ? "" : "Choose your city."), bad("day", v("day") && v("day") < today ? "Pick today or a later day." : "")];
  const first = errs.find(Boolean); if (first === "day") $("extra").open = true; if (first) $(first).focus();
  return !first;
}

function details() {
  const e = estimate(cfg, state), v = id => $(id).value.trim();
  const list = cfg.items.filter(i => state.counts[i.id] && (state.mode === "items" || i.fee)).map(i => `${state.counts[i.id]} × ${i.name}`);
  if (state.mode === "size" && e.hasLoad) list.unshift(cfg.sizes.find(s => s.id === state.size).name);
  return { Estimate: priceText(e), Load: list.concat(e.onsite.map(o => o.name + " (needs a quote)")).join(", ") || "See photos",
    "Cubic feet": e.hasLoad ? (state.mode === "size" ? "Up to " : "About ") + e.cuFt : "Not given", Photos: String(photos.length),
    City: v("city"), Stairs: state.stairs ? "Above 2nd floor" : "No", Preferred: (v("day") || "Any day") + ", " + v("time").toLowerCase(),
    Notes: v("notes") || "None", Name: v("name"), Phone: v("phone") };
}

function finish(sent, text, lostPhotos) {
  $("done").hidden = false;
  const attach = photos.length ? " Attach your photos before you send it." : "";
  $("doneTitle").textContent = sent ? "Request sent" : digits || cfg.email ? "Last step: send it to us" : "Your request is ready, but not sent yet";
  $("doneText").textContent = sent ? (lostPhotos ? "Your photos didn't come through, so have them ready when we contact you. " : "") + "We'll contact you with your price and a pickup time. Here's a copy."
    : digits ? `Your request is written out for you. Tap to text it to ${cfg.phone}.${attach}` : cfg.email ? `Your request is written out for you. Email it to ${cfg.email}.${attach}` : "Copy your request to keep it.";
  $("mail").hidden = sent || !cfg.email;
  if (cfg.email) $("mail").href = `mailto:${cfg.email}?subject=` + encodeURIComponent("Junk pickup request") + "&body=" + encodeURIComponent(text);
  $("summary").textContent = text;
  if (digits) { $("sms").href = `sms:+1${digits.slice(-10)}?&body=` + encodeURIComponent(text); $("sms").hidden = sent; }
  render(); $("form").scrollIntoView({ block: "start" }); $("doneTitle").focus({ preventScroll: true }); if (sent) window.fx?.sent();
}

// Photos: shrink on the phone so they upload quickly
async function shrink(file) {
  try {
    const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .82));
    if (blob) return { blob, url: URL.createObjectURL(blob), name: file.name.replace(/\.\w+$/, "") + ".jpg" };
  } catch (e) {}
  return { blob: file, url: null, name: file.name }; // e.g. a format this browser can't open: send as is
}
function drawPhotos() {
  $("thumbs").replaceChildren(...photos.map((p, i) => {
    const t = document.createElement("div"), x = document.createElement("button"); t.className = "thumb";
    const pic = document.createElement(p.url ? "img" : "span"); if (p.url) { pic.src = p.url; pic.alt = "Photo " + (i + 1); } else pic.textContent = "Photo added";
    x.type = "button"; x.setAttribute("aria-label", "Remove photo " + (i + 1));
    x.onclick = () => { if (p.url) URL.revokeObjectURL(p.url); photos.splice(photos.indexOf(p), 1); drawPhotos(); render(); };
    t.append(pic, x); return t;
  }));
  document.querySelector("#drop b").textContent = photos.length ? "Add another photo" : "Add photos";
}
async function addPhotos(files) {
  $("photoErr").textContent = $("err0").textContent = "";
  for (const f of files) {
    if (photos.length >= cfg.maxPhotos) { $("photoErr").textContent = `You can add up to ${cfg.maxPhotos} photos.`; break; }
    if (!f.type.startsWith("image/") && !/\.hei[cf]$/i.test(f.name)) { $("photoErr").textContent = "Only photos can be added here."; continue; }
    if (f.size > 25e6) { $("photoErr").textContent = "That photo is over 25 MB. Try a smaller one."; continue; }
    photos.push(await shrink(f));
  }
  drawPhotos(); render();
  if (photos.length) window.fx?.load($("thumbs").lastElementChild, true);
}
$("photos").addEventListener("change", async ev => { const files = [...ev.target.files]; ev.target.value = ""; await addPhotos(files); });
["dragover", "dragleave", "drop"].forEach(n => $("drop").addEventListener(n, ev => {
  ev.preventDefault(); $("drop").classList.toggle("over", n === "dragover"); if (n === "drop") addPhotos([...ev.dataTransfer.files]);
}));

$("form").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  const d = b.dataset, row = b.closest(".item");
  if (row && b.closest(".step")) { const id = row.dataset.item; state.counts[id] = Math.min(99, Math.max(0, (state.counts[id] || 0) + (b.classList.contains("plus") ? 1 : -1))); }
  else if (d.mode) state.mode = d.mode;
  else if (d.g) state.group = d.g;
  else if (d.size) state.size = d.size;
  else if (d.onsite) state.onsite = state.onsite.includes(d.onsite) ? state.onsite.filter(x => x !== d.onsite) : [...state.onsite, d.onsite];
  else if (b.classList.contains("next")) { if (check(state.step)) go(state.step + 1); return; }
  else if (b.classList.contains("back")) return go(state.step - 1);
  else if (b.id === "again") { state = fresh(); photos.forEach(p => URL.revokeObjectURL(p.url)); photos = []; drawPhotos(); $("form").reset(); $("done").hidden = true; return go(0); }
  else if (b.id === "copy") {
    navigator.clipboard.writeText($("summary").textContent).then(() => b.textContent = "Copied", () => { getSelection().selectAllChildren($("summary")); b.textContent = "Selected, now copy"; });
    return;
  } else return;
  $("err0").textContent = ""; render();
  if (b.classList.contains("plus") || (d.size && d.size !== "unsure")) window.fx?.load(b, ev.detail > 0);
});
$("form").addEventListener("input", ev => {
  const t = ev.target; if (!FIELDS.includes(t.id)) return;
  state.fields[t.id] = t.type === "checkbox" ? t.checked : t.value;
  state.stairs = $("stairs").checked;
  if (t.closest(".f.bad")) bad(t.id, "");
  render();
});
$("form").addEventListener("submit", async ev => {
  ev.preventDefault();
  if (state.step < 1) { if (check(state.step)) go(state.step + 1); return; }
  if (!$("done").hidden || $("send").disabled || !check(1)) return;
  const d = details(), text = "Junk pickup request\n" + Object.entries(d).map(([k, v]) => `${k}: ${v}`).join("\n");
  if (!cfg.formEndpoint) return finish(false, text);
  $("sendErr").textContent = ""; $("send").disabled = true; $("send").textContent = "Sending";
  try {
    const post = withPhotos => {
      const body = new FormData();
      Object.entries({ ...d, _subject: `Junk pickup: ${d.Estimate}, ${d.City}`, _gotcha: $("gotcha").value }).forEach(([k, v]) => body.append(k, v));
      if (withPhotos) photos.forEach(p => body.append("upload", p.blob, p.name));
      else if (photos.length) body.append("Photo problem", "Customer added photos but they did not upload. Ask for them by text.");
      return fetch(cfg.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body });
    };
    let r = await post(true), lost = false;
    // If the form service refuses the photos, still send the request so the lead isn't lost.
    if (!r.ok && photos.length && r.status >= 400 && r.status < 500 && r.status !== 429) { r = await post(false); lost = true; }
    if (!r.ok) throw new Error(r.status);
    finish(true, text, lost);
  } catch (e) {
    $("sendErr").textContent = "That didn't send. Check your connection and try again" + (cfg.phone ? `, or call ${cfg.phone}.` : ".");
  }
  $("send").disabled = false; $("send").textContent = "Get my price";
});
render();
}
