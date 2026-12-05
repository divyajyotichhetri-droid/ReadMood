// Reader: loads a book .txt, cleans it, splits into chapters, paginates with CSS columns.

const params = new URLSearchParams(location.search);
const book = BOOKS.find(b => b.id === params.get("book"));

const el = {
  title: document.getElementById("book-title"),
  author: document.getElementById("book-author"),
  viewport: document.getElementById("viewport"),
  content: document.getElementById("page-content"),
  status: document.getElementById("status"),
  chapterSelect: document.getElementById("chapter-select"),
  pageInfo: document.getElementById("page-info"),
  bar: document.getElementById("progress-bar"),
  pct: document.getElementById("progress-pct"),
  fontMinus: document.getElementById("font-minus"),
  fontPlus: document.getElementById("font-plus"),
  theme: document.getElementById("theme"),
  fav: document.getElementById("reader-fav"),
  reader: document.getElementById("reader"),
};
const prevBtns = document.querySelectorAll(".js-prev");
const nextBtns = document.querySelectorAll(".js-next");

let chapters = [];
let chapterIdx = 0;
let pageIdx = 0;
let pageCount = 1;
let totalChars = 0;
let charsBefore = [];
let settings = loadJSON("readmood:settings", { font: window.innerWidth < 720 ? 17 : 19, theme: "light" });

// ---------- Text processing ----------
function cleanGutenberg(raw) {
  let t = raw.replace(/\r\n?/g, "\n");
  const start = t.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i);
  if (start !== -1) t = t.slice(t.indexOf("\n", start) + 1);
  const end = t.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i);
  if (end !== -1) t = t.slice(0, end);
  return t.trim();
}

const HEADING = /^\s*((CHAPTER|Chapter|LETTER|Letter|BOOK|Book|STAVE|Stave|PART|Part|ADVENTURE|Adventure|VOLUME|Volume)\s+[A-Za-z0-9IVXLCivxlc.,:—–-]+.*|[IVXLC]{1,7}\.\s+[A-Z][^\n]{2,70}|[IVXLC]{1,7}\.?)\s*$/;

function splitChapters(text) {
  const lines = text.split("\n");
  const heads = [];
  lines.forEach((ln, i) => {
    const s = ln.trim();
    if (s && s.length < 90 && HEADING.test(ln)) heads.push({ i, title: s });
  });

  // The table of contents repeats headings: keep only the LAST occurrence of each title
  const lastIdx = new Map();
  heads.forEach((h, k) => lastIdx.set(h.title, k));
  const unique = heads.filter((h, k) => lastIdx.get(h.title) === k);

  if (unique.length < 3) return fallbackSplit(text);

  const raw = [];
  const pre = lines.slice(0, unique[0].i).join("\n").trim();
  if (pre.length > 400) raw.push({ title: "Beginning", body: pre });
  unique.forEach((h, k) => {
    const end = k + 1 < unique.length ? unique[k + 1].i : lines.length;
    raw.push({ title: h.title, body: lines.slice(h.i + 1, end).join("\n").trim() });
  });

  // Merge very short sections (e.g. "BOOK ONE" title pages) into the next chapter
  const merged = [];
  let carry = "";
  raw.forEach(c => {
    if (c.body.length < 300) { carry += (carry ? "\n\n" : "") + c.title + (c.body ? "\n\n" + c.body : ""); return; }
    merged.push({ title: c.title, body: carry ? carry + "\n\n" + c.body : c.body });
    carry = "";
  });
  if (!merged.length) return fallbackSplit(text);
  return merged;
}

function fallbackSplit(text) {
  const paras = text.split(/\n\s*\n/);
  const out = [];
  let cur = [], len = 0;
  paras.forEach(p => {
    cur.push(p); len += p.length;
    if (len > 12000) { out.push({ title: "Part " + (out.length + 1), body: cur.join("\n\n") }); cur = []; len = 0; }
  });
  if (cur.length) out.push({ title: "Part " + (out.length + 1), body: cur.join("\n\n") });
  return out;
}

function toParagraphHTML(body) {
  return body
    .split(/\n\s*\n/)
    .map(p => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
    .map(p => `<p>${esc(p)}</p>`)
    .join("");
}

// ---------- Rendering / pagination ----------
function applySettings() {
  el.reader.dataset.theme = settings.theme;
  el.theme.value = settings.theme;
  el.content.style.fontSize = settings.font + "px";
  saveJSON("readmood:settings", settings);
}

function layoutPages(keepFraction) {
  const w = el.viewport.clientWidth;
  const h = el.viewport.clientHeight;
  el.content.style.height = h + "px";
  el.content.style.columnWidth = w + "px";
  el.content.style.columnGap = "0px";
  el.content.style.width = w + "px";
  pageCount = Math.max(1, Math.round(el.content.scrollWidth / w));
  pageIdx = Math.min(pageCount - 1, Math.max(0, Math.round(keepFraction * pageCount - 0.0001)));
  showPage();
}

function showPage() {
  const w = el.viewport.clientWidth;
  el.content.style.transform = `translateX(${-pageIdx * w}px)`;
  el.pageInfo.textContent = `Page ${pageIdx + 1} / ${pageCount}`;
  const atStart = chapterIdx === 0 && pageIdx === 0;
  const atEnd = chapterIdx === chapters.length - 1 && pageIdx === pageCount - 1;
  prevBtns.forEach(b => (b.disabled = atStart));
  nextBtns.forEach(b => (b.disabled = atEnd));
  updateProgress();
}

function updateProgress() {
  const within = pageCount > 1 ? pageIdx / (pageCount - 1) : 1;
  const done = charsBefore[chapterIdx] + within * chapters[chapterIdx].body.length;
  const pct = Math.min(100, (done / totalChars) * 100);
  el.bar.style.width = pct + "%";
  el.pct.textContent = Math.round(pct) + "% read";
  saveProgress(book.id, { chapter: chapterIdx, frac: pageCount > 1 ? pageIdx / pageCount : 0, pct });
}

function openChapter(idx, where = "start") {
  chapterIdx = Math.min(chapters.length - 1, Math.max(0, idx));
  const c = chapters[chapterIdx];
  el.content.innerHTML = `<h2 class="chapter-title">${esc(c.title)}</h2>` + toParagraphHTML(c.body);
  el.chapterSelect.value = chapterIdx;
  el.content.style.transition = "none";
  layoutPages(0);
  if (where === "end") { pageIdx = pageCount - 1; showPage(); }
  requestAnimationFrame(() => (el.content.style.transition = ""));
}

function nextPage() {
  if (pageIdx < pageCount - 1) { pageIdx++; showPage(); }
  else if (chapterIdx < chapters.length - 1) openChapter(chapterIdx + 1);
}
function prevPage() {
  if (pageIdx > 0) { pageIdx--; showPage(); }
  else if (chapterIdx > 0) openChapter(chapterIdx - 1, "end");
}

// ---------- Init ----------
async function init() {
  if (!book) {
    el.status.innerHTML = 'Book not found. <a href="explore.html"><u>Browse the library</u></a>.';
    return;
  }
  document.title = `${book.title} · ReadMood`;
  el.title.textContent = book.title;
  el.author.textContent = book.author + " · " + book.year;
  setFavUI();
  applySettings();

  let raw;
  try {
    const res = await fetch(book.file);
    if (!res.ok) throw new Error(res.status);
    raw = await res.text();
  } catch (err) {
    el.status.innerHTML =
      `Could not load <code>${esc(book.file)}</code>.<br>
       1) Run <code>node download_books.js</code> to download the book texts.<br>
       2) Open the site with Live Server / a local server, not by double-clicking the file.`;
    return;
  }

  chapters = splitChapters(cleanGutenberg(raw));
  charsBefore = [];
  totalChars = 0;
  chapters.forEach(c => { charsBefore.push(totalChars); totalChars += c.body.length; });
  totalChars = Math.max(totalChars, 1);

  el.chapterSelect.innerHTML = chapters
    .map((c, i) => `<option value="${i}">${esc(c.title.length > 55 ? c.title.slice(0, 55) + "…" : c.title)}</option>`)
    .join("");

  el.status.hidden = true;
  el.viewport.hidden = false;

  const saved = getProgress(book.id);
  openChapter(saved ? saved.chapter : 0);
  if (saved && saved.frac) layoutPages(saved.frac);
}

function setFavUI() {
  const on = isFavourite(book.id);
  el.fav.innerHTML = on ? '♥<span class="hide-sm"> Favourited</span>' : '♡<span class="hide-sm"> Favourite</span>';
  el.fav.classList.toggle("active", on);
}

// ---------- Events ----------
nextBtns.forEach(b => b.addEventListener("click", nextPage));
prevBtns.forEach(b => b.addEventListener("click", prevPage));
el.chapterSelect.addEventListener("change", e => openChapter(+e.target.value));
el.fontPlus.addEventListener("click", () => changeFont(1));
el.fontMinus.addEventListener("click", () => changeFont(-1));
el.theme.addEventListener("change", e => { settings.theme = e.target.value; applySettings(); });
el.fav.addEventListener("click", () => { toggleFavourite(book.id); setFavUI(); });

function changeFont(d) {
  settings.font = Math.min(30, Math.max(14, settings.font + d));
  applySettings();
  if (!chapters.length) return;
  layoutPages(pageCount > 1 ? pageIdx / pageCount : 0);
}

document.addEventListener("keydown", e => {
  if (e.target.tagName === "SELECT") return;
  if (e.key === "ArrowRight") nextPage();
  if (e.key === "ArrowLeft") prevPage();
});

// Swipe support on touch screens
let touchX = null;
el.viewport.addEventListener("touchstart", e => (touchX = e.touches[0].clientX), { passive: true });
el.viewport.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) dx < 0 ? nextPage() : prevPage();
  touchX = null;
});

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => chapters.length && layoutPages(pageCount > 1 ? pageIdx / pageCount : 0), 150);
});

init();
