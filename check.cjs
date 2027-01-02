const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = p => fs.readFileSync(p, 'utf8');
for (const page of ['index.html', 'lessons.html', 'slides.html']) {
  const html = read(page);
  assert(html.includes('main.css?v=38'), page + ': CSS version');
  assert(html.includes('main.js?v=24'), page + ': JS version');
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

assert(read('index.html').includes('href="slides.html"'), '首頁缺少歷史簡報入口');
// 照片必須是真 JPEG；清單缺檔只警告
const photoDir = 'assets/photos';
for (const name of fs.readdirSync(photoDir)) {
  const head = fs.readFileSync(photoDir + '/' + name).subarray(0, 3);
  assert(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff, name + ': 不是 JPEG');
}
const listed = [...read('js/main.js').matchAll(/"(IMG_[^"]+\.jpg)"/g)].map(m => m[1]);
const missing = listed.filter(n => !fs.existsSync(photoDir + '/' + n));
if (missing.length) console.warn('警告：缺少照片 ' + missing.length + ' 張：' + missing.join(', '));
console.log('檢查完成');
