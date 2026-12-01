const $ = (id) => document.getElementById(id);
const DUR = 5; 

// state
let idx = -1,
  t = 0,
  playing = true,
  started = false, 
  shuffleOn = false,
  repeatOn = false,
  view = "home";

// helpers
const ini = (p) => p.name.trim()[0].toUpperCase();
const EQ = '<span class="eq"><i></i><i></i><i></i></span>';
const cover = (p, cls = "", eq = true) =>
  `<div class="cover ${cls}" style="background:linear-gradient(135deg,${p.tint},#181818)">${p.cover ? `<img src="${p.cover}" alt="">` : p.icon || ini(p)}${eq ? EQ : ""}</div>`;
const esc = (s) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const fmt = (n) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
const svg = (d) =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="${d}"/></svg>`;
const PLAY = svg("M8 5v14l11-7z");
const PAUSE = svg("M6 5h4v14H6zM14 5h4v14h-4z");

// which project comes next / before
function nextIndex() {
  if (shuffleOn && projects.length > 1) {
    let n;
    do {
      n = Math.floor(Math.random() * projects.length);
    } while (n === idx);
    return n;
  }
  return (idx + 1) % projects.length;
}
const prevIndex = () => (idx - 1 + projects.length) % projects.length;

// right sidebar: project tiles
function renderGrid() {
  $("grid").innerHTML = projects
    .map(
      (p, i) =>
        `<button class="card ${i === idx ? "on" : ""}" data-i="${i}" title="${esc(p.name)}">${cover(p)}<div class="n">${esc(p.name)}</div><div class="s">${esc(p.type)}</div></button>`,
    )
    .join("");
  $("grid")
    .querySelectorAll(".card")
    .forEach((b) => (b.onclick = () => go(+b.dataset.i, true)));
}

// bottom player
function renderPlayer() {
  const p = projects[idx];
  $("rcover").innerHTML = cover(p, "", false);
  $("rcover").onclick = openProject;
  $("rtitle").textContent = p.name;
  $("rsub").textContent = OWNER + " • " + p.type;
}

// project page (center)
function renderProject() {
  const p = projects[idx];
  const photos = (p.photos || []).length
  ? `<section><h2>Photos</h2><div class="photos">${p.photos.map((src, n) => `<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="${esc(p.name)} photo ${n + 1}" loading="lazy"></a>`).join("")}</div></section>`
  : "";
  $("proj").innerHTML =
    `<div class="nav"><button class="back" id="back">← Back to main page</button></div>
    <div class="pv-hero" style="--tint:${p.tint}">${cover(p, "", false)}<div><div class="kicker">Project</div><h1>${esc(p.name)}</h1><div class="meta">${esc(OWNER)} • ${esc(p.type)} • ${p.year}</div></div></div>
    <section><h2>About the project</h2><p class="pdesc">${esc(p.desc)}</p></section>
    ${photos}
    <section><h2>Built with</h2><div class="chips">${p.stack.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div></section>
    <section><h2>Highlights</h2><div class="hl">${p.highlights.map((h) => `<div>${esc(h[0])}<small>${esc(h[1])}</small></div>`).join("")}</div></section>
    <section><div class="rlinks">${p.links.map((l) => `<a class="pill" href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}</div></section>`;
  $("back").onclick = () => show("home");
}

function show(v) {
  view = v;
  $("home").hidden = v !== "home";
  $("proj").hidden = v !== "project";
  $("main").scrollTop = 0;
  window.scrollTo(0, 0); 
  fitIntro();
}

function openProject() {
  renderProject();
  show("project");
}

function progress() {
  $("fill").style.width = (t / DUR) * 100 + "%";
  $("cur").textContent = fmt(t);
  $("tot").textContent = fmt(DUR);
}

function icon() {
  $("pp").innerHTML = playing ? PAUSE : PLAY;
  $("pp").setAttribute("aria-label", playing ? "Pause" : "Play");
  $("app").classList.toggle("paused", !playing);
}

// pick a project
function go(i, open) {
  idx = i;
  t = 0;
  started = true;
  $("player").hidden = false; 
  renderGrid();
  renderPlayer();
  progress();
  if (open || view === "project") openProject();
}

// runs every 0.25s to move the progress bar
function tick() {
  if (!playing || !started) return;
  t += 0.25;
  if (t >= DUR) {
    if (view === "project" || repeatOn) t = 0; 
    else {
      go(nextIndex(), false);
      return;
    }
  }
  progress();
}

// buttons
$("pp").onclick = () => {
  playing = !playing;
  icon();
};
$("next").onclick = () => go(nextIndex(), false);
$("prev").onclick = () => go(prevIndex(), false);
$("open").onclick = openProject;
$("shuffle").onclick = () => {
  shuffleOn = !shuffleOn;
  $("shuffle").classList.toggle("on", shuffleOn);
  $("shuffle").setAttribute("aria-pressed", shuffleOn);
};
$("repeat").onclick = () => {
  repeatOn = !repeatOn;
  $("repeat").classList.toggle("on", repeatOn);
  $("repeat").setAttribute("aria-pressed", repeatOn);
};
$("close").onclick = () => {
  started = false;
  idx = -1; 
  playing = true; 
  $("player").hidden = true;
  renderGrid(); 
  icon();
};

function fitIntro() {
  const intro = $("about");
  const nav = document.querySelector("#home .nav");
  if (window.matchMedia("(max-width: 900px)").matches || $("home").hidden) {
    intro.style.minHeight = ""; 
    return;
  }
  intro.style.minHeight = $("main").clientHeight - nav.offsetHeight + "px";
}

// start up
$("brand").textContent = OWNER + "'s portfolio";
document.querySelectorAll(".ownerName").forEach((e) => (e.textContent = OWNER));
document.title = OWNER + "'s portfolio";
new ResizeObserver(fitIntro).observe($("main"));
fitIntro();
renderGrid();
icon();
setInterval(tick, 250);