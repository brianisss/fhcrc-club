'use strict';
/* 資料編輯入口：頁尾「編輯資料」開啟面板，修改所有待填欄位。
   儲存先進本機瀏覽器（localStorage）即時預覽；
   「送到源專案」匯出 data.json 並開啟 GitHub 上傳頁，
   把檔案拖進去 commit 後，網站載入 data.json 就會對所有人生效。 */
(function () {
  const KEY = 'fhcrc-data-v1';
  const fields = [];
  document.querySelectorAll('.todo, .card-tags').forEach((el, i) => {
    if (!el.textContent.includes('待填')) return;
    const section = el.closest('section');
    const secName = section ? (section.querySelector('h2')?.textContent.trim() || '') : '';
    const ctx = el.closest('div,li,article')?.querySelector('dt,h3')?.textContent.trim() || '';
    fields.push({ id: 'f' + i, el, label: [secName, ctx, el.textContent.trim()].filter(Boolean).join('｜'), original: el.textContent.trim() });
  });

  function apply(data) {
    fields.forEach(f => {
      const v = data[f.id];
      if (v) { f.el.textContent = v; f.el.classList.remove('todo'); }
    });
  }
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  apply(saved);
  // 源專案的 data.json（commit 後對所有人生效），本機修改優先
  fetch('data.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
    if (d) apply(Object.assign({}, d, saved));
  }).catch(() => {});

  const btn = document.createElement('button');
  btn.className = 'edit-entry mono';
  btn.textContent = '編輯資料';
  document.querySelector('.site-footer')?.appendChild(btn);

  const overlay = document.createElement('div');
  overlay.className = 'edit-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `<div class="edit-panel" role="dialog" aria-label="編輯社團資料">
    <div class="edit-head"><strong>編輯社團資料</strong><button class="edit-close" aria-label="關閉">✕</button></div>
    <p class="edit-note">改完按「儲存預覽」只會存在這台裝置。登入 GitHub 後按「送到源專案」會直接 commit 回 repo，所有人看到的都會更新。Token 只存在這次瀏覽階段，不會上傳到網站。</p>
    <label class="edit-field"><span>GitHub Token（fine-grained，只給 fhcrc-club 的 Contents 讀寫）</span>
    <input type="password" class="edit-token" placeholder="github_pat_..." autocomplete="off"></label>
    <p class="edit-status"></p>
    <form class="edit-form"></form>
    <div class="edit-actions">
      <button type="button" class="edit-save">儲存預覽</button>
      <button type="button" class="edit-send">送到源專案</button>
      <button type="button" class="edit-reset">清除本機修改</button>
    </div></div>`;
  document.body.appendChild(overlay);
  const form = overlay.querySelector('.edit-form');
  fields.forEach(f => {
    const wrap = document.createElement('label');
    wrap.className = 'edit-field';
    wrap.innerHTML = `<span></span><input type="text">`;
    wrap.querySelector('span').textContent = f.label;
    const input = wrap.querySelector('input');
    input.name = f.id;
    input.placeholder = f.original;
    input.value = saved[f.id] || '';
    form.appendChild(wrap);
  });

  function collect() {
    const data = {};
    form.querySelectorAll('input').forEach(i => { if (i.value.trim()) data[i.name] = i.value.trim(); });
    return data;
  }
  btn.addEventListener('click', () => { overlay.hidden = false; });
  overlay.querySelector('.edit-close').addEventListener('click', () => { overlay.hidden = true; });
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.hidden = true; });
  overlay.querySelector('.edit-save').addEventListener('click', () => {
    saved = collect();
    localStorage.setItem(KEY, JSON.stringify(saved));
    apply(saved);
    overlay.hidden = true;
  });
  overlay.querySelector('.edit-reset').addEventListener('click', () => {
    localStorage.removeItem(KEY);
    location.reload();
  });
  const tokenInput = overlay.querySelector('.edit-token');
  const status = overlay.querySelector('.edit-status');
  tokenInput.value = sessionStorage.getItem('fhcrc-gh-token') || '';
  overlay.querySelector('.edit-send').addEventListener('click', async () => {
    const data = collect();
    localStorage.setItem(KEY, JSON.stringify(data));
    const token = tokenInput.value.trim();
    if (!token) { status.textContent = '先貼上 GitHub Token 才能直接送回源專案。'; return; }
    sessionStorage.setItem('fhcrc-gh-token', token);
    status.textContent = '登入驗證中…';
    const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
    try {
      const me = await fetch('https://api.github.com/user', { headers }).then(r => r.ok ? r.json() : Promise.reject(r.status));
      status.textContent = '已登入 ' + me.login + '，送出中…';
      const api = 'https://api.github.com/repos/brianisss/fhcrc-club/contents/data.json';
      const cur = await fetch(api + '?ref=main', { headers }).then(r => r.ok ? r.json() : null);
      const body = {
        message: '更新社團資料 data.json（網站編輯入口）',
        content: btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2) + '\n'))),
        branch: 'main',
      };
      if (cur && cur.sha) body.sha = cur.sha;
      const res = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(body) });
      if (!res.ok) throw new Error('GitHub 回應 ' + res.status);
      apply(data);
      status.textContent = '已 commit 回源專案，Vercel 重新部署後所有人都會看到新資料。';
    } catch (e) {
      status.textContent = '送出失敗：' + e.message + '。確認 Token 有給 fhcrc-club 的 Contents 讀寫權限。';
    }
  });
  if (new URLSearchParams(location.search).has('edit')) overlay.hidden = false;
})();
