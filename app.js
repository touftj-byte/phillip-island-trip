(() => {
const $ = id => document.getElementById(id);
const KEY = "phillip-island-2027";
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const dayIds = DAYS.map(d => d.id);
const allItems = Object.fromEntries([...STOPS, ...IDEAS].map(s => [s.id, s]));
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k in n && typeof v !== "string") n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.filter(k => k != null));
  return n;
};
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const nice = t => { let [h, m] = t.split(":").map(Number); const ap = h % 24 < 12 ? "am" : "pm"; h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`; };

/* ---------- saved state ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const clean = s => {
  const out = { gone: [], add: {}, time: {} };
  if (!s || typeof s !== "object") return out;
  for (const id of Array.isArray(s.gone) ? s.gone : []) if (STOPS.some(x => x.id === id && x.status !== "booked")) out.gone.push(id);
  for (const [id, d] of Object.entries(s.add || {})) if (IDEAS.some(x => x.id === id) && dayIds.includes(d)) out.add[id] = d;
  for (const [id, t] of Object.entries(s.time || {})) if (Object.hasOwn(allItems, id) && allItems[id].status !== "booked" && TIME.test(t)) out.time[id] = t;
  return out;
};
let state = clean(load(KEY, null));
let fromLink = false;
const readHash = () => {
  const m = location.hash.match(/^#p=([\w-]+)$/);
  if (!m) return false;
  try { state = clean(JSON.parse(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))); return true; } catch { return false; }
};
fromLink = readHash();
const save = () => {
  store(KEY, state);
  if (location.hash.startsWith("#p=")) history.replaceState(null, "", location.pathname + location.search);
  fromLink = false; $("sharednote").hidden = true;
};
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(new Date());
let day = (DAYS.find(d => d.date === today) || DAYS[0]).id;
const itemsFor = id => [
  ...STOPS.filter(s => s.day === id && !state.gone.includes(s.id)),
  ...IDEAS.filter(s => state.add[s.id] === id).map(s => ({ ...s, idea: true }))
].map(s => ({ ...s, day: id, time: state.time[s.id] || s.time })).sort((a, b) => mins(a.time) - mins(b.time));

let toastTimer;
const toast = msg => { $("toast").textContent = msg; $("toast").classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 3500); };

/* ---------- tide chart ---------- */
function chart() {
  const d = DAYS.find(x => x.id === day), narrow = innerWidth < 640;
  const W = narrow ? 420 : 1160, H = narrow ? 230 : 270, from = 360, to = 1410, pad = narrow ? 22 : 34;
  const x = m => pad + (m - from) / (to - from) * (W - pad * 2);
  const y = h => H - 48 - h / 2.6 * (H - (narrow ? 120 : 130));
  const T = d.tides.map(([t, h]) => [mins(t), h]);
  const height = m => {
    for (let i = 0; i < T.length - 1; i++) if (m >= T[i][0] && m <= T[i + 1][0]) {
      const k = (m - T[i][0]) / (T[i + 1][0] - T[i][0]);
      return T[i][1] + (T[i + 1][1] - T[i][1]) * (1 - Math.cos(Math.PI * k)) / 2;
    }
    return m < T[0][0] ? T[0][1] : T[T.length - 1][1];
  };
  const last = T[T.length - 1][0], start = Math.max(0, T[0][0]), end = last;
  let line = "";
  for (let m = start; m <= end; m += 5) line += `${line ? "L" : "M"}${x(m).toFixed(1)} ${y(height(m)).toFixed(1)}`;
  const sx = x(mins(d.sunset));
  const ticks = (narrow ? [6, 12, 18] : [6, 9, 12, 15, 18, 21]).map(h =>
    `<text x="${x(h * 60)}" y="${H - 12}" fill="#cfe3ea" font-size="13" text-anchor="${h === 6 ? "start" : "middle"}">${h % 12 || 12} ${h < 12 ? "am" : "pm"}</text>`).join("");
  const marks = d.tides.filter(([t]) => mins(t) >= from && mins(t) <= to).map(([t, h]) => {
    const lo = h < 1;
    return `<text x="${Math.min(x(mins(t)), W - 74)}" y="${y(h) + (lo ? 26 : -22)}" fill="#fff" font-size="13" text-anchor="${mins(t) < 480 ? "start" : "middle"}">${lo ? "Low" : "High"} ${nice(t)}</text>`;
  }).join("");
  const pts = itemsFor(day).filter(s => mins(s.time) >= from && mins(s.time) <= to).map(s => {
    const m = mins(s.time), b = s.status === "booked";
    return `<g class="pt" tabindex="0" role="button" data-id="${s.id}" aria-label="${nice(s.time)}, ${s.name.replace(/"/g, "")}"><title>${nice(s.time)}, ${s.name}</title><circle cx="${x(m)}" cy="${y(height(m))}" r="17" fill="transparent"/><circle class="dot" cx="${x(m)}" cy="${y(height(m))}" r="${b ? 9 : 6.5}" fill="${b ? "#f2a03d" : "#fff"}" stroke="#17395c" stroke-width="2.5"/></g>`;
  }).join("");
  $("chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Tide on ${d.name}, with each stop marked by time">
    <rect x="${sx}" y="0" width="3000" height="${H}" fill="#0f2844"/>
    <path d="${line}L${x(end)} ${H}L${x(start)} ${H}Z" fill="#2f6d92"/>
    <path d="${line}" fill="none" stroke="#8fc1d4" stroke-width="3"/>
    <text x="${sx - 8}" y="22" fill="#f8c27c" font-size="13" text-anchor="end">Sunset ${nice(d.sunset)}</text>
    ${ticks}${marks}${pts}
    <circle cx="${pad + 6}" cy="18" r="6" fill="#f2a03d"/><text x="${pad + 18}" y="22" fill="#cfe3ea" font-size="13">Booked</text></svg>`;
  $("chart").querySelectorAll(".pt").forEach(g => {
    const go = () => focusStop(g.dataset.id);
    g.addEventListener("click", go);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}
function focusStop(id) {
  const n = document.querySelector(`[data-stop="${id}"]`); if (!n) return;
  n.scrollIntoView({ block: "center" }); n.classList.add("hit"); setTimeout(() => n.classList.remove("hit"), 1600);
}

/* ---------- plan ---------- */
function tabs() {
  $("tabs").replaceChildren(...DAYS.map(d => el("button", {
    type: "button", role: "tab", id: "tab-" + d.id, "aria-selected": String(d.id === day), "aria-controls": "plan", tabIndex: d.id === day ? 0 : -1,
    onclick: () => { day = d.id; render(); },
    onkeydown: e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
      day = dayIds[(dayIds.indexOf(day) + step + 3) % 3]; render(); $("tab-" + day).focus();
    }
  }, d.name + " " + Number(d.date.slice(-2)))));
}
function plan() {
  const d = DAYS.find(x => x.id === day);
  $("daytitle").textContent = d.title;
  const w = d.weather, src = w.live ? `Live forecast, updated ${w.live}.` : "Forecast from 30 December.";
  $("weather").replaceChildren(el("strong", {}, `${w.lo} to ${w.hi}°C, ${sky(w.code)}`), el("span", {}, `${w.rain}% chance of rain`), el("span", {}, `Gusts to ${w.gust} km/h`), el("span", { class: "src" }, src));
  let n = 0;
  $("stops").replaceChildren(...itemsFor(day).map(s => {
    const fixed = s.status === "booked", p = PLACES[s.place];
    const time = fixed ? el("div", { class: "t" }, nice(s.time)) : el("input", {
      type: "time", value: s.time, "aria-label": `Time for ${s.name}`,
      onchange: e => { if (TIME.test(e.target.value)) { state.time[s.id] = e.target.value; save(); render(); toast(`Moved to ${nice(e.target.value)}`); } }
    });
    return el("li", { class: "stop", "data-stop": s.id }, el("div", {}, time), el("div", {},
      el("h3", {}, s.name),
      s.status ? el("span", { class: "tag " + s.status }, fixed ? "Booked" : "Still to book") : null,
      el("p", {}, s.note),
      el("div", { class: "row" },
        p ? el("button", { type: "button", class: "textbtn", onclick: () => showOnMap(s.place) }, "Show on map") : null,
        p && s.place !== "base" ? el("a", { href: `https://www.google.com/maps/dir/?api=1&destination=${p.drive || p.ll}`, target: "_blank", rel: "noopener" }, "Directions") : null,
        s.link ? el("a", { href: s.link, target: "_blank", rel: "noopener" }, "Details and tickets") : null,
        fixed ? null : el("button", { type: "button", class: "textbtn", "aria-label": `Remove ${s.name}`, onclick: () => {
          if (s.idea) delete state.add[s.id]; else state.gone.push(s.id);
          save(); render(); toast(`Removed ${s.name}`);
        } }, "Remove"))));
  }));
  $("reset").hidden = !(state.gone.length || Object.keys(state.add).length || Object.keys(state.time).length);
}
$("reset").onclick = () => { if (confirm("Put the plan back to how it started? Your changes will be lost.")) { state = clean(null); save(); render(); toast("Plan reset"); } };

/* ---------- ideas ---------- */
let kind = "All";
function ideas() {
  const kinds = ["All", ...new Set(IDEAS.map(i => i.kind))];
  $("filters").replaceChildren(...kinds.map(k => el("button", { type: "button", "aria-pressed": String(k === kind), onclick: () => { kind = k; ideas(); } }, k)));
  $("idealist").replaceChildren(...IDEAS.filter(i => kind === "All" || i.kind === kind).map(i => {
    const on = state.add[i.id];
    const pick = el("select", { "aria-label": `Day for ${i.name}` }, ...DAYS.map(d => el("option", { value: d.id, selected: d.id === i.day }, d.name)));
    return el("li", {}, el("h3", {}, i.name, el("span", {}, i.cost)), el("p", {}, i.note),
      el("div", { class: "addrow" }, ...(on
        ? [el("span", { class: "added" }, `In ${DAYS.find(d => d.id === on).name}'s plan`), el("button", { type: "button", class: "textbtn", onclick: () => { delete state.add[i.id]; save(); render(); toast(`Removed ${i.name}`); } }, "Remove")]
        : [pick, el("button", { type: "button", class: "btn", "aria-label": `Add ${i.name}`, onclick: () => {
            state.add[i.id] = pick.value; day = pick.value; save(); render();
            toast(`Added to ${DAYS.find(d => d.id === day).name} at ${nice(state.time[i.id] || i.time)}`);
          } }, "Add to plan")])));
  }));
}

/* ---------- map ---------- */
let map, layer, pins = {};
function initMap() {
  if (!window.L) { $("map").textContent = "The map couldn't load. Use the Directions links in the plan."; return; }
  map = L.map("map", { scrollWheelZoom: false }).setView([-38.495, 145.24], 11);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  layer = L.layerGroup().addTo(map);
}
function drawMap(fit = true) {
  if (!map) return;
  layer.clearLayers(); pins = {};
  const show = $("alldays").checked ? dayIds : [day], spots = {};
  for (const id of show) {
    let n = 0, prev = null;
    for (const s of itemsFor(id)) {
      if (!s.place) continue;
      if (s.place !== "base" && s.place !== prev) n++;
      prev = s.place;
      (spots[s.place] ||= { cls: id, n, list: [] }).list.push(`${show.length > 1 ? DAYS.find(d => d.id === id).name + " " : ""}${nice(s.time)}: ${s.name}`);
    }
  }
  spots.base ||= { list: [] };
  for (const [k, v] of Object.entries(spots)) {
    const p = PLACES[k], base = k === "base";
    const icon = L.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 34], popupAnchor: [0, -32], html: `<div class="pin ${base ? "base" : v.cls}"><b>${base ? "⌂" : v.n}</b></div>` });
    const pop = el("div", {}, el("strong", {}, p.name), ...v.list.map(t => el("div", {}, t)));
    pins[k] = L.marker(p.ll, { icon, title: p.name, alt: p.name }).bindPopup(pop).addTo(layer);
  }
  if (fit) map.fitBounds(Object.keys(spots).map(k => PLACES[k].ll), { padding: [44, 44], maxZoom: 14 });
}
function showOnMap(k) {
  if (!map || !pins[k]) return;
  $("map").scrollIntoView({ block: "nearest" });
  map.setView(PLACES[k].ll, 14, { animate: false }); pins[k].openPopup();
}
$("alldays").onchange = () => drawMap();

/* ---------- packing ---------- */
let packed = load(KEY + "-packed", []), extra = load(KEY + "-extra", []);
if (!Array.isArray(packed)) packed = []; if (!Array.isArray(extra)) extra = [];
function pack() {
  const groups = [...PACK, ...(extra.length ? [{ group: "Added by you", items: extra }] : [])];
  const every = groups.flatMap(g => g.items);
  $("packcount").textContent = `${every.filter(i => packed.includes(i)).length} of ${every.length} packed`;
  $("packlist").replaceChildren(...groups.map(g => el("div", {}, el("h3", {}, g.group), ...g.items.map(i => el("label", {},
    el("input", { type: "checkbox", checked: packed.includes(i), onchange: e => {
      packed = e.target.checked ? [...packed, i] : packed.filter(x => x !== i); store(KEY + "-packed", packed);
      $("packcount").textContent = `${every.filter(x => packed.includes(x)).length} of ${every.length} packed`;
    } }), el("span", {}, i))))));
}
$("packadd").onsubmit = e => {
  e.preventDefault(); const v = $("packinput").value.trim();
  if (!v) return; if (!extra.includes(v) && !PACK.some(g => g.items.includes(v))) extra.push(v);
  store(KEY + "-extra", extra); $("packinput").value = ""; pack();
};

/* ---------- weather ---------- */
function sky(c) { return c === 0 ? "clear" : c <= 2 ? "mostly clear" : c === 3 ? "cloudy" : c <= 48 ? "foggy" : c <= 57 ? "drizzle" : c <= 67 ? "rain" : c <= 77 ? "sleet" : c <= 82 ? "showers" : "storms"; }
async function weather() {
  try {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-38.49&longitude=145.24&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max&timezone=Australia%2FMelbourne&start_date=2027-01-01&end_date=2027-01-03");
    if (!r.ok) return;
    const { daily: q } = await r.json(), at = new Date().toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" });
    DAYS.forEach(d => {
      const i = q.time.indexOf(d.date), v = [q.temperature_2m_max[i], q.temperature_2m_min[i], q.precipitation_probability_max[i], q.wind_gusts_10m_max[i], q.weather_code[i]];
      if (i < 0 || v.some(n => typeof n !== "number")) return;
      const [hi, lo, rain, gust, code] = v.map(Math.round); d.weather = { hi, lo, rain, gust, code, live: at };
    });
    plan();
  } catch { /* keep the saved forecast */ }
}

/* ---------- share ---------- */
$("share").onclick = async () => {
  const url = location.origin + location.pathname + "#p=" + btoa(JSON.stringify(state)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); toast("Link copied, with your changes included"); } catch { prompt("Copy this link:", url); }
};

function render() { tabs(); chart(); plan(); ideas(); drawMap(); }
initMap(); render(); pack(); weather();
if (fromLink) { $("sharednote").textContent = "You're looking at a shared version of the plan. If you change anything, it saves to this device only."; $("sharednote").hidden = false; }
addEventListener("hashchange", () => { if (readHash()) location.reload(); });
let rw = innerWidth; addEventListener("resize", () => { if (innerWidth !== rw) { rw = innerWidth; chart(); } });
})();
