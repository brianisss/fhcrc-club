'use strict';
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 閱讀進度條 + 回到頂部
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  var toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.type = 'button';
  toTop.textContent = '↑';
  toTop.setAttribute('aria-label', '回到頂部');
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  document.body.appendChild(toTop);

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
      toTop.classList.toggle('show', window.scrollY > window.innerHeight);
      // 封面視差：捲離封面時內容緩慢上移淡出
      var cover = document.getElementById('cover');
      if (cover && !reduce) {
        var p = Math.min(1, window.scrollY / window.innerHeight);
        cover.style.setProperty('--cover-parallax', p.toFixed(3));
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 導航高亮：捲到哪區亮哪個
  var links = {};
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var navIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        Object.values(links).forEach(function (a) { a.classList.remove('active'); });
        if (links[e.target.id]) links[e.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main .section').forEach(function (s) { navIO.observe(s); });

  // 區塊進場動畫 + 數字計數
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(function (el) {
        if (el.dataset.done) return;
        el.dataset.done = '1';
        var target = parseInt(el.dataset.count, 10);
        if (reduce) { el.textContent = target; return; }
        var start = performance.now();
        (function tick(now) {
          var p = Math.min(1, (now - start) / 800);
          el.textContent = Math.round(target * p);
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
      revealIO.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.section-head, .card, .row-item, .member-card, .about-text, .data-rows, .faq details')
    .forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      revealIO.observe(el);
    });
})();

// 光碟入口：點擊後光碟滑入光碟機再進頁面
document.querySelectorAll('.cd-player').forEach(function (el) {
  el.addEventListener('click', function (e) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    el.classList.add('loading');
    setTimeout(function () { window.location.href = el.href; }, 720);
  });
});

// 頁內選片：點光碟，光碟滑入光碟機並顯示內容
(function () {
  var deck = document.getElementById('deck');
  if (!deck) return;
  var items = document.querySelectorAll('.disc-item');
  function load(item) {
    items.forEach(function (i) { i.classList.remove('selected'); });
    item.classList.add('selected');
    deck.classList.remove('loaded');
    setTimeout(function () {
      document.getElementById('deckLabel').textContent = item.dataset.label;
      document.getElementById('deckMeta').textContent = item.dataset.label;
      document.getElementById('deckTitle').textContent = item.dataset.title;
      document.getElementById('deckDesc').textContent = item.dataset.desc;
      var dt=document.getElementById('displayTrack'); if(dt) dt.textContent='TRACK '+item.dataset.label.slice(-2);
      deck.classList.add('loaded');
    }, 850);
  }
  items.forEach(function (item) { item.addEventListener('click', function () { load(item); }); });
  function step(dir){ var cur=0; items.forEach(function(i,idx){ if(i.classList.contains('selected')) cur=idx; }); load(items[(cur+dir+items.length)%items.length]); }
  var bp=document.getElementById('btnPrev'), bn=document.getElementById('btnNext'), bj=document.getElementById('btnEject'), bpl=document.getElementById('btnPlay');
  if(bp) bp.addEventListener('click',function(){step(-1);});
  if(bn) bn.addEventListener('click',function(){step(1);});
  if(bj) bj.addEventListener('click',function(){ deck.classList.remove('loaded'); items.forEach(function(i){i.classList.remove('selected');}); document.getElementById('deckMeta').textContent='NO DISC'; var dt=document.getElementById('displayTrack'); if(dt) dt.textContent='NO DISC'; });
  if(bpl) bpl.addEventListener('click',function(){ if(!deck.classList.contains('loaded')&&items.length) load(items[0]); });
  if (items.length) load(items[0]);
})();

// 光碟精確對齊托盤：量測托盤位置後定位，視窗縮放自動重算
(function () {
  var deck = document.getElementById('deck');
  if (!deck) return;
  var disc = deck.querySelector('.deck-disc');
  var tray = deck.querySelector('.machine-tray');
  function align() {
    if (!disc || !tray) return;
    var d = deck.getBoundingClientRect(), t = tray.getBoundingClientRect();
    var size = t.width - 24;
    disc.style.width = size + 'px'; disc.style.height = size + 'px';
    disc.style.left = (t.left - d.left + (t.width - size) / 2) + 'px';
    disc.style.top = (t.top - d.top + t.height / 2 - size / 2) + 'px';
  }
  window.addEventListener('resize', align);
  align(); setTimeout(align, 300);
})();
