const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = p => fs.readFileSync(p, 'utf8');
for (const page of ['index.html', 'lessons.html', 'slides.html']) {
  const html = read(page);
  assert(html.includes('main.css?v=35'), page + ': CSS version');
  assert(html.includes('main.js?v=22'), page + ': JS version');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, page + ': duplicate IDs');
  if (page !== 'index.html') {
    for (const id of ['deck','btnPrev','btnNext','btnEject','deckLabel','deckMeta','deckTitle','deckDesc','displayTrack','displayTime','deckLink'])
      assert(ids.includes(id), page + ': missing ' + id);
    assert(html.includes('deck-disc-window'), page + ': missing disc window');
  }
}
assert(read('css/main.css').includes('@keyframes disc-insert'));

assert(read('index.html').includes('cd-entry-window'), '首頁缺少光碟遮罩');
assert(read('css/main.css').includes('.cd-player.loading .cd-entry-window .cd-disc'), '首頁缺少插片樣式');

console.log('檢查完成');
