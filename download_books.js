// Run: node download_books.js
const fs = require('fs/promises');
const path = require('path');

// Finds each book's Gutenberg number from the files already in your project
async function walk(dir, out = []) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (['node_modules', 'books-html', '.git', 'images'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else out.push(p);
  }
  return out;
}

async function findBooks() {
  const books = {};
  for (const file of await walk(__dirname)) {
    if (!/\.txt$/i.test(file)) continue;
    const m = (await fs.readFile(file, 'utf8')).match(/\[e-?book\s*#(\d+)\]/i);
    if (!m) continue;
    let slug = path.basename(file, path.extname(file));
    if (/^(book|content|text|index)$/i.test(slug)) slug = path.basename(path.dirname(file));
    books[slug] = Number(m[1]);
  }
  // backup: a line in download_books.js holding the book name and exactly one number
  const code = await fs.readFile(path.join(__dirname, 'download_books.js'), 'utf8').catch(() => '');
  for (const line of code.split('\n')) {
    const name = line.match(/["'`]([a-z0-9]+(?:-[a-z0-9]+)+)["'`]/);
    if (!name || books[name[1]]) continue;
    const nums = line.replace(name[0], '').match(/\b\d{1,6}\b/g);
    if (nums && nums.length === 1) books[name[1]] = Number(nums[0]);
  }
  return books;
}

const STYLE = `<style>
  body { max-width: 760px; margin: 0 auto !important; padding: 20px; line-height: 1.7; font-family: Georgia, serif; }
  img { max-width: 100%; height: auto; }
  .back { display: inline-block; margin-bottom: 20px; }
</style>`;

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status + ' ' + url);
  return res;
}

async function download(slug, id) {
  const url = `https://www.gutenberg.org/cache/epub/${id}/pg${id}-images.html`;
  const folder = path.join(__dirname, 'books-html', slug);
  await fs.mkdir(folder, { recursive: true });
  let html = await (await get(url)).text();

  const images = [...new Set([...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)].map(m => m[1]))]
    .filter(src => !/^(https?:|data:|\/)/i.test(src) && !src.includes('..'));

  let done = 0, failed = 0, inRow = 0;
  for (const src of images) {
    try {
      const file = path.join(folder, src);
            // keep images that are already downloaded
      if (await fs.stat(file).then(s => s.size > 0, () => false)) { done++; continue; }
      continue; // do not download new images }
      await fs.mkdir(path.dirname(file), { recursive: true });
      const data = await (await get(new URL(src, url).href)).arrayBuffer();
      await fs.writeFile(file, Buffer.from(data));
      console.log(`${slug}: image ${++done}/${images.length}`);
      inRow = 0;
    } catch (e) {
      failed++;
      console.log('Image failed:', e.message);
      if (++inRow >= 3) {
        console.log('3 failures in a row. Stopping. Run again after a few hours.');
        process.exit(1);
      }
    }
    await new Promise(r => setTimeout(r, 5000)); // be gentle with the server
  }

  html = html
    .replace(/<\/head>/i, () => STYLE + '</head>')
        .replace(/<img\b/gi, '<img onerror="this.remove()"')
    .replace(/<body[^>]*>/i, m => m + '<a class="back" href="../../explore.html">&larr; Library</a>');

  await fs.writeFile(path.join(folder, 'index.html'), html);
  if (!failed) await fs.writeFile(path.join(folder, 'complete.txt'), 'ok');
  console.log(`${slug}: saved. Images ok ${done}, failed ${failed}`);
}

(async () => {
  const books = await findBooks();
  const list = Object.entries(books);
  console.log(`Found ${list.length} books`);
  const failed = [];
  for (const [slug, id] of list) {
    const saved = path.join(__dirname, 'books-html', slug, 'complete.txt');
    if (await fs.access(saved).then(() => true, () => false)) {
      console.log(`${slug}: already saved`);
      continue;
    }
    console.log(`${slug}: downloading book #${id}`);
    try { await download(slug, id); }
    catch (e) { failed.push(slug); console.log(slug, 'failed:', e.message); }
        await new Promise(r => setTimeout(r, 5000));
  }
  console.log(`Finished. Books found ${list.length}, failed: ${failed.join(', ') || 'none'}`);
})();