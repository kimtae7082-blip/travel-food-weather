"use strict";
/* 첫 화면(입체 지도), 대시보드(추천 여행지·일정·지도·소리), 화면 이동 */
const names = Object.keys(REGIONS);
const useIcon = (id) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("aria-hidden", "true"); s.innerHTML = `<use href="#${id}"/>`; return s; };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollTo_ = (id) => $(id).scrollIntoView({ behavior: calm ? "auto" : "smooth" });
let drawToken = 0, showAll = false;

// 그림을 먼저 받아 둔 다음 부드럽게 바꿉니다.
async function swap(image, src, alt, token) {
  if (image.getAttribute("src") === src) return;
  const next = new Image(); next.src = src;
  try { await next.decode(); } catch { return; }
  if (token !== drawToken) return;
  if (image.getAttribute("src") && !calm) await image.animate([{ opacity: 1 }, { opacity: 0 }], 180).finished;
  if (token !== drawToken) return;
  image.src = src; image.alt = alt;
  if (!calm) image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });
}

/* ---------- 화면 이동: 주소 끝의 #이름으로 한 화면씩 보여 줍니다(뒤로 가기도 됩니다) ---------- */
const VIEWS = ["destination", "home", "explore", "guide"];
const viewName = () => { const v = location.hash.slice(1); return VIEWS.includes(v) ? v : VIEWS[0]; };
function showView(focus) {
  const view = viewName(), section = $(`#${view}`);
  document.body.dataset.view = view;
  document.querySelectorAll('.rail a[href^="#"]:not(.logo)').forEach((a) => { const on = a.hash === `#${view}`; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  scrollTo({ top: 0, behavior: "instant" });
  if (view === "home" || view === "explore") loadIfNeeded();
  if (focus) section.querySelector("h1").focus({ preventScroll: true });
}
function openView(view) { if (viewName() === view && location.hash) showView(true); else location.hash = view; }

/* 첫 화면에서 지역 넘겨 보기 */
function browseRegion(name) {
  state.region = name; state.q = ""; state.page = 1; needLoad = true;
  $("#region").value = name; $("#keyword").value = ""; pickCategory("all");
  drawRegion();
}

/* 지역을 고르면 모든 화면·날씨·검색이 함께 바뀝니다. */
function chooseRegion(name, options = {}) {
  if (!REGIONS[name]) return;
  $("#region").value = name;
  $("#keyword").value = options.q || "";
  pickCategory(options.category || "all");
  $("#search-form").requestSubmit();
  if (options.go) openView(options.go);
}

function drawRegion() {
  const name = REGIONS[state.region] ? state.region : store.get("region", "대구");
  const r = REGIONS[name] || REGIONS["대구"], token = ++drawToken;
  store.set("region", name);
  $("#hero-city").textContent = r.city;
  $("#hero-region").textContent = r.city === name ? "대한민국" : name;
  $("#hero-line").textContent = r.theme;
  swap($("#hero-image"), `/static/images/oil/${r.code}.webp`, `${name}의 풍경을 유화처럼 그린 일러스트`, token);
  $("#player-image").src = `/static/images/oil/${r.code}-s.webp`;

  const picks = [name, ...POPULAR.filter((n) => n !== name)].slice(0, 3);
  $("#hero-thumbs").replaceChildren(...picks.map((n) => {
    const b = el("button", n === name ? "on" : ""), image = el("img");
    b.type = "button"; b.setAttribute("aria-label", `${n} 보기`); b.setAttribute("aria-pressed", String(n === name));
    image.src = `/static/images/oil/${REGIONS[n].code}-s.webp`; image.alt = ""; b.append(image);
    b.addEventListener("click", () => chooseRegion(n)); return b;
  }));
  const more = el("button", "more", "+"); more.type = "button"; more.setAttribute("aria-label", "17개 지역 모두 보기");
  more.addEventListener("click", () => { toggleAll(true); scrollTo_("#popular-title"); });
  $("#hero-thumbs").append(more);

  // 여행지 화면
  $("#poster-title").textContent = r.en;
  $("#poster-title").setAttribute("aria-label", name);
  $("#poster-region").value = name; $("#back-name").textContent = name;
  $("#search-title").textContent = state.region === "전체" ? "어떤 여행을 떠나볼까요?" : `${name}, 어디부터 가볼까요?`;
  $("#poster-line").textContent = r.line;
  $("#poster-more").textContent = `${name}의 장소 찾아보기`;
  swap($("#poster-image"), `/static/images/poster/${r.code}.webp`, `찢어진 지도 위로 ${name}의 풍경이 솟아오른 입체 일러스트`, token);
  $("#spots").replaceChildren(...r.spots.map(([icon, title, note, q], i) => {
    const li = el("li"), b = el("button"); b.type = "button"; li.style.setProperty("--i", i);
    b.append(useIcon(`s-${icon}`), el("strong", "", title), el("span", "", note));
    b.setAttribute("aria-label", `${title}, ${note}. 장소 검색`);
    b.addEventListener("click", () => chooseRegion(name, { q: q || title, go: "explore" }));
    li.append(b); return li;
  }));
  document.querySelectorAll("#korea-map path").forEach((p) => p.classList.toggle("on", p.dataset.code === r.code));
  $("#map-name").textContent = name;
}

function drawCards() {
  const list = showAll ? [...POPULAR, ...names.filter((n) => !POPULAR.includes(n))] : POPULAR;
  $("#popular-cards").replaceChildren(...list.map((name) => {
    const r = REGIONS[name], box = el("article", "region-card"), open = el("button", "open"), pic = el("div", "pic"), image = el("img"), text = el("div", "txt"), go = el("span", "round");
    image.src = `/static/images/oil/${r.code}-m.webp`; image.alt = ""; image.loading = "lazy"; pic.append(image);
    text.append(el("strong", "", r.city), el("small", "", r.city === name ? r.theme : `${name} · ${r.theme}`)); go.append(useIcon("i-next"));
    open.type = "button"; open.setAttribute("aria-label", `${r.city} 여행지 보기`); open.append(pic, text, go);
    open.addEventListener("click", () => { browseRegion(name); openView("destination"); });
    box.append(open); return box;
  }));
}
function toggleAll(open) {
  showAll = open;
  $("#all-regions").textContent = open ? "접기" : "17개 지역 모두 보기 →";
  $("#all-regions").setAttribute("aria-expanded", String(open));
  drawCards();
}

/* ---------- 일정 ---------- */
const dayText = (v) => { const d = new Date(`${v}T00:00`); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
function drawTrip() {
  const trip = store.get("trip", null), card = $("#trip-card");
  $("#edit-trip").textContent = trip ? "바꾸기 →" : "일정 짜기 →";
  const image = el("img"); image.alt = "";
  if (!trip || !REGIONS[trip.region]) {
    image.src = `/static/images/oil/${REGIONS["전남"].code}-s.webp`;
    const text = el("div"); text.append(el("strong", "", "아직 일정이 없어요"), el("span", "", "가고 싶은 곳과 날짜를 정해 보세요."));
    card.replaceChildren(image, text); return;
  }
  const r = REGIONS[trip.region], text = el("div"), date = el("span"), people = el("span");
  image.src = `/static/images/oil/${r.code}-s.webp`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(`${trip.start}T00:00`) - today) / 864e5), over = new Date(`${trip.end}T00:00`) < today;
  date.append(useIcon("i-date"), trip.start === trip.end ? dayText(trip.start) : `${dayText(trip.start)} ~ ${dayText(trip.end)}`);
  people.append(useIcon("i-people"), `${trip.people}명 · ${over ? "다녀온 여행" : days > 0 ? `D-${days}` : days === 0 ? "오늘 출발" : "여행 중"}`);
  text.append(el("strong", "", `${r.city} 여행`), date, people);
  const go = el("button", "round"); go.type = "button"; go.setAttribute("aria-label", `${r.city} 여행지 보기`); go.append(useIcon("i-next"));
  go.addEventListener("click", () => { browseRegion(trip.region); openView("destination"); });
  card.replaceChildren(image, text, go);
}
function setupTrip() {
  const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
  $("#trip-region").append(...names.map((n) => { const o = el("option", "", `${REGIONS[n].city}${REGIONS[n].city === n ? "" : ` (${n})`}`); o.value = n; return o; }));
  $("#edit-trip").addEventListener("click", () => {
    const trip = store.get("trip", null);
    $("#trip-region").value = trip?.region || (REGIONS[state.region] ? state.region : "대구");
    $("#trip-start").value = trip?.start || ""; $("#trip-end").value = trip?.end || ""; $("#trip-people").value = trip?.people || 2;
    $("#trip-start").min = today; $("#trip-end").min = $("#trip-start").value || today;
    if (trip && trip.start < today) $("#trip-start").min = trip.start;
    $("#trip-delete").hidden = !trip; $("#trip-error").hidden = true; $("#trip-dialog").showModal();
  });
  $("#trip-start").addEventListener("change", () => { const v = $("#trip-start").value; $("#trip-end").min = v || today; if ($("#trip-end").value < v) $("#trip-end").value = v; });
  $("#trip-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const trip = { region: $("#trip-region").value, start: $("#trip-start").value, end: $("#trip-end").value, people: Number($("#trip-people").value) };
    if (trip.end < trip.start) { $("#trip-error").hidden = false; $("#trip-error").textContent = "돌아오는 날은 떠나는 날과 같거나 그 뒤여야 해요."; return; }
    store.set("trip", trip); $("#trip-dialog").close(); drawTrip();
  });
  $("#trip-delete").addEventListener("click", () => { store.set("trip", null); $("#trip-dialog").close(); drawTrip(); });
}

/* ---------- 지도 ---------- */
async function setupMap() {
  try {
    const response = await fetch("/static/korea.svg"); if (!response.ok) throw new Error();
    $("#korea-map").innerHTML = await response.text();
  } catch { $("#map-name").textContent = "지도를 불러오지 못했어요"; return; }
  $("#korea-map svg").setAttribute("role", "group"); $("#korea-map svg").setAttribute("aria-label", "17개 시·도 지도");
  document.querySelectorAll("#korea-map path").forEach((path) => {
    const name = names.find((n) => REGIONS[n].code === path.dataset.code);
    path.tabIndex = 0; path.setAttribute("role", "button"); path.setAttribute("aria-label", name);
    const show = () => { $("#map-name").textContent = name; }, back = () => { $("#map-name").textContent = store.get("region", "대구"); };
    path.addEventListener("pointerenter", show); path.addEventListener("focus", show); path.addEventListener("pointerleave", back); path.addEventListener("blur", back);
    const pick = () => { browseRegion(name); openView("destination"); };
    path.addEventListener("click", pick);
    path.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pick(); } });
  });
}

/* ---------- 여행 소리: 녹음 파일 없이 브라우저가 직접 만듭니다 ---------- */
const TRACKS = [
  { name: "파도 소리", type: "lowpass", freq: 620, swing: 420, speed: .11, dip: .75 },
  { name: "숲속 바람", type: "bandpass", freq: 520, swing: 260, speed: .07, dip: .5 },
  { name: "잔잔한 빗소리", type: "highpass", freq: 1500, swing: 120, speed: .3, dip: .08 }
];
const sound = { index: 0, on: false };
function startSound() {
  const t = TRACKS[sound.index];
  if (!sound.ctx) {
    sound.ctx = new (window.AudioContext || window.webkitAudioContext)();
    sound.master = sound.ctx.createGain(); sound.master.connect(sound.ctx.destination);
    const rate = sound.ctx.sampleRate; sound.buffer = sound.ctx.createBuffer(2, rate * 8, rate);
    for (let c = 0; c < 2; c++) { const d = sound.buffer.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .099; b1 = .963 * b1 + w * .297; b2 = .57 * b2 + w * 1.05; d[i] = (b0 + b1 + b2 + w * .18) * .16; } }
  }
  stopNodes();
  const ctx = sound.ctx, src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(), lfo = ctx.createOscillator(), toFreq = ctx.createGain(), toGain = ctx.createGain();
  src.buffer = sound.buffer; src.loop = true; filter.type = t.type; filter.frequency.value = t.freq; filter.Q.value = .4;
  gain.gain.value = 1 - t.dip / 2; lfo.frequency.value = t.speed; toFreq.gain.value = t.swing; toGain.gain.value = t.dip / 2;
  lfo.connect(toFreq).connect(filter.frequency); lfo.connect(toGain).connect(gain.gain); src.connect(filter).connect(gain).connect(sound.master);
  src.start(); lfo.start(); sound.nodes = [src, lfo]; ctx.resume(); setVolume();
}
function stopNodes() { (sound.nodes || []).forEach((n) => { n.stop(); n.disconnect(); }); sound.nodes = null; }
function setVolume() { if (sound.master) sound.master.gain.setTargetAtTime(($("#volume").value / 100) ** 1.6 * 1.4, sound.ctx.currentTime, .15); }
function drawPlayer() {
  $("#track-name").textContent = TRACKS[sound.index].name;
  $("#track-play").setAttribute("aria-label", sound.on ? "멈춤" : "재생");
  $("#track-play use").setAttribute("href", sound.on ? "#i-pause" : "#i-play");
}
function setupPlayer() {
  $("#track-play").addEventListener("click", () => { sound.on = !sound.on; if (sound.on) startSound(); else stopNodes(); drawPlayer(); });
  const move = (step) => { sound.index = (sound.index + step + TRACKS.length) % TRACKS.length; if (sound.on) startSound(); drawPlayer(); };
  $("#track-prev").addEventListener("click", () => move(-1)); $("#track-next").addEventListener("click", () => move(1));
  $("#volume").addEventListener("input", setVolume);
}

/* ---------- 시작 ---------- */
function setup() {
  const hour = new Date().getHours();
  $("#greeting").textContent = hour < 5 ? "늦은 밤이에요" : hour < 11 ? "좋은 아침이에요" : hour < 18 ? "안녕하세요" : "좋은 저녁이에요";
  $("#region-names").append(...names.flatMap((n) => [...new Set([n, REGIONS[n].city])]).map((n) => { const o = el("option"); o.value = n; return o; }));
  $("#inspire-image").src = "/static/images/oil/jeonnam.webp";
  $("#quick-search").addEventListener("submit", (event) => {
    event.preventDefault();
    const word = $("#quick-input").value.trim(); if (!word) return;
    const region = names.find((n) => n === word || REGIONS[n].city === word);
    if (region) { browseRegion(region); openView("destination"); }
    else { $("#region").value = "전체"; $("#keyword").value = word; pickCategory("all"); $("#search-form").requestSubmit(); openView("explore"); }
  });
  document.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => { pickCategory(b.dataset.jump); needLoad = true; openView("explore"); }));
  $("#open-saved").addEventListener("click", () => { pickCategory("saved"); needLoad = true; openView("explore"); });
  $("#all-regions").addEventListener("click", () => toggleAll(!showAll));
  const turn = (step) => { const now = names.indexOf(store.get("region", "대구")); browseRegion(names[(now + step + names.length) % names.length]); };
  $("#poster-prev").addEventListener("click", () => turn(-1)); $("#poster-next").addEventListener("click", () => turn(1));
  $("#poster-region").append(...names.map((n) => { const o = el("option", "", REGIONS[n].city === n ? n : `${n} · ${REGIONS[n].city}`); o.value = n; return o; }));
  $("#poster-region").addEventListener("change", (event) => browseRegion(event.target.value));
  $("#poster-more").addEventListener("click", () => chooseRegion(store.get("region", "대구"), { go: "explore" }));
  $("#hero-more").addEventListener("click", (event) => { event.preventDefault(); chooseRegion(store.get("region", "대구"), { go: "explore" }); });
  addEventListener("regionpicked", drawRegion);
  addEventListener("hashchange", () => showView(true));

  // 첫 화면은 열릴 때 차례로 펼쳐집니다.
  if (!calm) document.documentElement.classList.add("motion");
  new IntersectionObserver((entries, observer) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); observer.disconnect(); } }), { threshold: .12 }).observe($("#destination"));
  drawRegion(); drawCards(); setupTrip(); drawTrip(); setupPlayer(); drawPlayer();
  setupMap().then(drawRegion);
  showView(false);
}
setup();
