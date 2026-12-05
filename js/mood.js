// ReadMood shared code: moods, logo, header/footer, favourites, progress, book covers, book cards

const MOODS = {
  romantic:  { name: "Romantic",  emoji: "❤️", blurb: "Love stories, relationships and classic romance.",          c1: "#e85d75", c2: "#8e2a4a" },
  mystery:   { name: "Mystery",   emoji: "🔍", blurb: "Detective stories, puzzles, clues and suspense.",           c1: "#4a6fa5", c2: "#1d2b4a" },
  comfort:   { name: "Comfort",   emoji: "☕", blurb: "Cozy, peaceful, heartwarming stories.",                     c1: "#d9a066", c2: "#8a5a2b" },
  fantasy:   { name: "Fantasy",   emoji: "🪄", blurb: "Magic, imaginary worlds, adventures and fantasy.",           c1: "#8e6bd1", c2: "#3d2a7a" },
  emotional: { name: "Emotional", emoji: "🥺", blurb: "Deep stories, sadness, hope, sacrifice and human emotions.", c1: "#4fa3a5", c2: "#1f5557" },
  motivated: { name: "Motivated", emoji: "🔥", blurb: "Self-growth, discipline, wisdom and inspiration.",           c1: "#f08a3c", c2: "#a3340f" },
  fun:       { name: "Fun",       emoji: "😂", blurb: "Comedy, entertaining adventures and lighthearted stories.",  c1: "#f2c230", c2: "#c4701a" },
  thriller:  { name: "Thriller",  emoji: "🌑", blurb: "Dark fiction, horror, suspense and psychological tension.",  c1: "#5b5f6b", c2: "#14151a" },
};

// ---------------------------------------------------------------
// LOGO (pure SVG + CSS). uid keeps gradient ids unique on a page.
// ---------------------------------------------------------------
function logoIcon(uid = "a", size = 40) {
  return `
  <svg class="logo-icon" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <linearGradient id="t${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#5fb4c2"/><stop offset="1" stop-color="#1d6b7c"/>
      </linearGradient>
      <linearGradient id="p${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2a8798"/><stop offset="1" stop-color="#7cc4cf"/>
      </linearGradient>
      <radialGradient id="o${uid}">
        <stop offset="0" stop-color="#f6a35c" stop-opacity=".75"/>
        <stop offset="1" stop-color="#f6a35c" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path d="M56 11 A40 40 0 1 0 90 62" fill="none" stroke="url(#t${uid})" stroke-width="5" stroke-linecap="round"/>
    <circle cx="72" cy="24" r="17" fill="url(#o${uid})"/>
    <path d="M72 11 L75 21 L85 24 L75 27 L72 37 L69 27 L59 24 L69 21Z" fill="#f4a261"/>
    <path d="M58 33 L59.6 37.4 L64 39 L59.6 40.6 L58 45 L56.4 40.6 L52 39 L56.4 37.4Z" fill="#f4a261" opacity=".8"/>
    <path d="M50 60 C48 50 54 44 62 38" fill="none" stroke="url(#t${uid})" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M14 58 C30 49 43 53 50 62 L50 79 C43 70 30 66 14 74Z" fill="url(#t${uid})"/>
    <path d="M86 58 C70 49 57 53 50 62 L50 79 C57 70 70 66 86 74Z" fill="url(#p${uid})"/>
    <path d="M20 51 C32 45 43 48 50 55 M80 51 C68 45 57 48 50 55" fill="none" stroke="#2a8798" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

function logoHTML(uid = "a", size = 40) {
  return `${logoIcon(uid, size)}<span class="logo-text"><span class="l-read">Read</span><span class="l-mood">Mood</span></span>`;
}

// ---------------------------------------------------------------
// Header + footer are injected here, so every page shares them
// ---------------------------------------------------------------
function mountChrome() {
  const h = document.getElementById("site-header");
  if (h) {
    h.outerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a class="logo" href="index.html" aria-label="ReadMood home">${logoHTML("h", 38)}</a>
        <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
        <nav class="nav">
          <a href="index.html">Home</a>
          <a href="explore.html">Explore</a>
          <a href="favourites.html">Favourites</a>
        </nav>
      </div>
    </header>`;
  }
  const f = document.getElementById("site-footer");
  if (f) {
    f.outerHTML = `
    <footer class="site-footer">
      <div class="container">
        <strong>ReadMood</strong> · Every mood has a story.<br>
        Texts from public-domain books via Project Gutenberg.
      </div>
    </footer>`;
  }
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(a => {
    if (a.getAttribute("href") === here) a.classList.add("active");
  });
  const t = document.querySelector(".nav-toggle");
  if (t) t.addEventListener("click", () => {
    const open = document.querySelector(".nav").classList.toggle("open");
    t.setAttribute("aria-expanded", open);
  });
  // favicon = the logo icon
  document.head.insertAdjacentHTML("beforeend",
    `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logoIcon("f", 64).replace(' class="logo-icon"', ' xmlns="http://www.w3.org/2000/svg"'))}">`);
}
mountChrome();

// ---------------------------------------------------------------
// localStorage helpers
// ---------------------------------------------------------------
function loadJSON(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
  catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

const getFavourites = () => loadJSON("readmood:favs", []);
const isFavourite = id => getFavourites().includes(id);
function toggleFavourite(id) {
  let favs = getFavourites();
  favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
  saveJSON("readmood:favs", favs);
  return favs.includes(id);
}
const getProgress = id => loadJSON("readmood:progress:" + id, null);
const saveProgress = (id, data) => saveJSON("readmood:progress:" + id, data);

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------------------------------------------------------------
// BOOK COVERS: original SVG artwork, different for each mood + book
// If images/covers/<id>.jpg exists it is shown on top of the artwork.
// ---------------------------------------------------------------
function hashStr(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }

function wrapTitle(t, max = 14) {
  const lines = []; let cur = "";
  t.split(" ").forEach(w => {
    if (cur && (cur + " " + w).length > max) { lines.push(cur); cur = w; }
    else cur = cur ? cur + " " + w : w;
  });
  if (cur) lines.push(cur);
  return lines;
}

function coverArt(mood, m, r) {
  const W = "#fff";
  const heart = (x, y, s, o) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12 C-20 -2 -14 -20 0 -9 C14 -20 20 -2 0 12Z" fill="${W}" fill-opacity="${o}"/>`;
  const bat = (x, y, s) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M-18 0 Q-9 -10 0 -2 Q9 -10 18 0 Q9 -3 6 6 Q0 1 -6 6 Q-9 -3 -18 0Z" fill="#0b0c10"/>`;
  switch (mood) {
    case "romantic":
      return `<path d="M0 58 C-88 0 -58 -72 0 -30 C58 -72 88 0 0 58Z" fill="${W}" fill-opacity=".93"/>
        ${heart(-82, -52, 1.3, .7)}${heart(80, -40, 1, .6)}${heart(-70, 52, .9, .5)}${heart(78, 56, 1.4, .65)}${heart(0, -78, .8, .55)}`;
    case "mystery":
      return `<g transform="translate(-12 -8)"><circle r="50" fill="${W}" fill-opacity=".14"/>
        <circle r="50" fill="none" stroke="${W}" stroke-width="9"/>
        <line x1="36" y1="36" x2="84" y2="84" stroke="${W}" stroke-width="14" stroke-linecap="round"/>
        <path d="M-26 -14 q14 -22 38 -12" stroke="${W}" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/></g>
        <rect x="-110" y="72" width="120" height="6" rx="3" fill="${W}" fill-opacity=".25"/>
        <rect x="-60" y="86" width="150" height="6" rx="3" fill="${W}" fill-opacity=".18"/>`;
    case "comfort":
      return `<path d="M-52 -8 H42 V16 Q42 50 2 50 H-10 Q-52 50 -52 16Z" fill="${W}"/>
        <path d="M42 2 h10 q20 0 20 17 t-20 17 h-10" fill="none" stroke="${W}" stroke-width="7"/>
        <ellipse cx="-5" cy="58" rx="66" ry="9" fill="${W}" fill-opacity=".55"/>
        <g fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".85">
          <path d="M-28 -22 q-12 -16 0 -30 t0 -30"/><path d="M0 -22 q-12 -16 0 -30 t0 -30"/><path d="M26 -22 q-12 -16 0 -30 t0 -30"/>
        </g>${heart(-5, 20, 1.4, .0)}`;
    case "fantasy":
      return `<path d="M-100 -70 a24 24 0 1 0 24 32 a19 19 0 1 1 -24 -32Z" fill="#ffe9a8"/>
        <g fill="${W}" fill-opacity=".94">
          <rect x="-55" y="-10" width="110" height="70"/>
          <rect x="-66" y="-40" width="28" height="100"/><polygon points="-70,-40 -52,-70 -34,-40"/>
          <rect x="38" y="-40" width="28" height="100"/><polygon points="34,-40 52,-70 70,-40"/>
          <rect x="-16" y="-62" width="32" height="122"/><polygon points="-21,-62 0,-100 21,-62"/>
        </g>
        <path d="M-9 60 V34 a9 9 0 0 1 18 0 V60Z" fill="${m.c2}" fill-opacity=".7"/>
        <rect x="-5" y="-40" width="10" height="16" rx="5" fill="${m.c2}" fill-opacity=".7"/>`;
    case "emotional":
      return `<g stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".8">
          ${[...Array(9)].map((_, i) => { const a = Math.PI + i * Math.PI / 8; return `<line x1="${(Math.cos(a) * 52).toFixed(1)}" y1="${(Math.sin(a) * 52 + 20).toFixed(1)}" x2="${(Math.cos(a) * 70).toFixed(1)}" y2="${(Math.sin(a) * 70 + 20).toFixed(1)}"/>`; }).join("")}
        </g>
        <circle cy="20" r="42" fill="#ffe9a8"/>
        <path d="M-110 28 q27 -20 55 0 t55 0 t55 0 t55 0 V90 H-110Z" fill="${m.c2}" fill-opacity=".92"/>
        <path d="M-110 48 q27 -16 55 0 t55 0 t55 0 t55 0" fill="none" stroke="${W}" stroke-opacity=".5" stroke-width="3"/>
        <path d="M58 -50 q8 -10 16 0 q8 -10 16 0" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`;
    case "motivated":
      return `<circle cx="-58" cy="-52" r="26" fill="#ffe9a8"/>
        <polygon points="-112,64 -34,-42 -2,-2 34,-66 112,64" fill="${W}" fill-opacity=".94"/>
        <polygon points="34,-66 18,-42 30,-46 38,-36 48,-48 58,-42" fill="${m.c1}" fill-opacity=".45"/>
        <line x1="34" y1="-66" x2="34" y2="-98" stroke="${W}" stroke-width="3.5"/>
        <polygon points="34,-98 62,-89 34,-80" fill="#ffd36b"/>`;
    case "fun": {
      let conf = "";
      for (let i = 0; i < 16; i++) {
        const a = r() * Math.PI * 2, d = 70 + r() * 36;
        conf += `<rect x="${(Math.cos(a) * d).toFixed(0)}" y="${(Math.sin(a) * d * .8).toFixed(0)}" width="9" height="${4 + r() * 6 | 0}" rx="2" fill="${i % 3 ? W : m.c2}" fill-opacity=".85" transform="rotate(${r() * 180 | 0})"/>`;
      }
      return `<circle r="56" fill="${W}" fill-opacity=".96"/>
        <circle cx="-19" cy="-12" r="7" fill="${m.c2}"/><circle cx="19" cy="-12" r="7" fill="${m.c2}"/>
        <path d="M-30 12 Q0 46 30 12" stroke="${m.c2}" stroke-width="8" fill="none" stroke-linecap="round"/>${conf}`;
    }
    case "thriller":
      return `<circle cy="-8" r="58" fill="#f3ecc8"/>
        <circle cx="-20" cy="-26" r="11" fill="#000" fill-opacity=".07"/><circle cx="22" cy="6" r="14" fill="#000" fill-opacity=".07"/>
        ${bat(-62, -36, 1.2)}${bat(60, -60, 1)}${bat(8, -2, .8)}${bat(78, 4, .7)}
        <g stroke="#0b0c10" stroke-width="5" stroke-linecap="round" fill="none">
          <path d="M-96 66 L-82 24 M-82 24 L-100 -4 M-82 24 L-62 0 M-82 24 L-70 -14"/>
          <path d="M100 66 L88 30 M88 30 L106 8 M88 30 L72 10"/>
        </g>`;
  }
  return "";
}

function coverSVG(b) {
  const m = MOODS[b.mood], r = rng(hashStr(b.id)), gid = "cv" + b.id;
  let stars = "";
  for (let i = 0; i < 18; i++)
    stars += `<circle cx="${(r() * 270 + 15) | 0}" cy="${(r() * 220 + 12) | 0}" r="${(r() * 1.6 + .6).toFixed(1)}" fill="#fff" fill-opacity="${(r() * .5 + .25).toFixed(2)}"/>`;
  const lines = wrapTitle(b.title);
  const fs = lines.length > 3 ? 21 : 25, lh = fs * 1.22;
  const y0 = 282 - ((lines.length - 1) * lh) / 2;
  const title = lines.map((l, i) => `<tspan x="150" y="${(y0 + i * lh).toFixed(1)}">${esc(l)}</tspan>`).join("");
  const hue = (hashStr(b.id + "hue") % 61) - 30;   // every book gets its own colour shade
  return `
  <svg class="cover-svg" style="filter:hue-rotate(${hue}deg)" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(b.title)} cover">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${m.c1}"/><stop offset="1" stop-color="${m.c2}"/></linearGradient></defs>
    <rect width="300" height="400" fill="url(#${gid})"/>
    ${stars}
    <g transform="translate(150 118)">${coverArt(b.mood, m, r)}</g>
    <rect x="0" y="0" width="16" height="400" fill="#000" fill-opacity=".16"/>
    <rect x="16" y="0" width="2" height="400" fill="#fff" fill-opacity=".25"/>
    <rect x="30" y="14" width="256" height="372" rx="8" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
    <line x1="110" y1="${(y0 - fs - 6).toFixed(0)}" x2="190" y2="${(y0 - fs - 6).toFixed(0)}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
    <text font-family="Lora, Georgia, serif" font-weight="700" font-size="${fs}" fill="#fff" text-anchor="middle">${title}</text>
    <text x="158" y="366" font-family="Inter, Arial, sans-serif" font-size="11" letter-spacing="2" fill="#fff" fill-opacity=".92" text-anchor="middle">${esc(b.author.toUpperCase())}</text>
  </svg>`;
}

// ---------------------------------------------------------------
// Book cards
// ---------------------------------------------------------------
function bookCardHTML(b) {
  const m = MOODS[b.mood];
  const fav = isFavourite(b.id);
  const p = getProgress(b.id);
  const pct = p && p.pct ? Math.round(p.pct) : 0;
  return `
  <article class="book-card">
    <a class="cover" href="reader.html?book=${b.id}" aria-label="Read ${esc(b.title)}">
      ${coverSVG(b)}
      <img class="cover-img" src="images/covers/${b.id}.jpg" alt="" loading="lazy" onerror="this.remove()">
    </a>
    <div class="book-info">
      <div class="book-meta"><span class="chip" style="--c1:${m.c1}">${m.name}</span><span>${esc(b.year)}</span></div>
      <h3>${esc(b.title)}</h3>
      <p class="author">${esc(b.author)}</p>
      <p class="desc">${esc(b.desc)}</p>
      ${pct ? `<div class="mini-progress" title="${pct}% read"><span style="width:${pct}%"></span></div>` : ""}
      <div class="card-actions">
        <a class="btn btn-primary" href="reader.html?book=${b.id}">${pct ? "Continue" : "Read"}</a>
        <button class="btn fav-btn ${fav ? "active" : ""}" data-fav="${b.id}" aria-pressed="${fav}" aria-label="Toggle favourite">${fav ? "♥" : "♡"}</button>
      </div>
    </div>
  </article>`;
}

function bindFavouriteButtons(onChange) {
  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;
    const on = toggleFavourite(btn.dataset.fav);
    btn.classList.toggle("active", on);
    btn.textContent = on ? "♥" : "♡";
    btn.setAttribute("aria-pressed", on);
    if (onChange) onChange();
  });
}

function renderBooks(container, list, emptyMsg) {
  container.innerHTML = list.length
    ? list.map(bookCardHTML).join("")
    : `<p class="empty">${emptyMsg || "No books found."}</p>`;
}
