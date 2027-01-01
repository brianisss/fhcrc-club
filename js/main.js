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

  // 區塊進場動畫
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      revealIO.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.section-head, .card, .member-card, .about-text, .data-rows, .faq details')
    .forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      revealIO.observe(el);
    });
})();


// 首頁入口保留一般連結操作與返回頁面時的正常狀態。
document.querySelectorAll('.cd-player').forEach(function (el) {
  el.addEventListener('click', function (e) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    if (el.classList.contains('loading')) return;
    el.classList.add('loading');
    setTimeout(function () { window.location.href = el.href; }, 520);
  });
});
window.addEventListener('pageshow', function () {
  document.querySelectorAll('.cd-player.loading').forEach(function (el) {
    el.classList.remove('loading');
  });
});

// 選片、播放與退片共用同一份狀態。
(function () {
  var deck = document.getElementById('deck');
  if (!deck) return;
  var items = Array.from(document.querySelectorAll('.disc-item'));
  if (!items.length) return;
  var get = function (id) { return document.getElementById(id); };
  var current = -1;
  var playing = false;
  var elapsed = 0;
  var started = 0;
  var timer = null;

  function showTime() {
    var ms = elapsed + (playing ? performance.now() - started : 0);
    var seconds = Math.floor(ms / 1000);
    var pad = function (n) { return String(n).padStart(2, '0'); };
    get('displayTime').textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
  }

  function setPlaying(value) {
    if (playing === value) return;
    if (playing) elapsed += performance.now() - started;
    playing = value;
    if (timer !== null) { clearInterval(timer); timer = null; }
    if (playing) {
      started = performance.now();
      timer = setInterval(showTime, 200);
    }
    deck.classList.toggle('playing', playing);
    var gal=get('photoGallery'); if(gal){ gal.classList.toggle('open', playing); gal.setAttribute('aria-hidden', String(!playing)); if(playing) buildPhotos(); }
    showTime();
  }

  var photosBuilt=false;
  function buildPhotos(){
    if(photosBuilt) return; photosBuilt=true;
    var grid=get('photoGrid'); if(!grid) return;
    ["IMG_20261204_144137.jpg", "IMG_20261204_144149.jpg", "IMG_20261204_144209.jpg", "IMG_20261204_161429.jpg", "IMG_20261204_161432.jpg", "IMG_20261204_161444.jpg", "IMG_5354.jpg", "IMG_5355.jpg", "IMG_5356.jpg", "IMG_5357.jpg", "IMG_5358.jpg", "IMG_5359.jpg", "IMG_5360.jpg", "IMG_5361.jpg", "IMG_5444.jpg", "IMG_5445.jpg", "IMG_5446.jpg", "IMG_5447.jpg", "IMG_5448.jpg", "IMG_5449.jpg", "IMG_5730.jpg", "IMG_5731.jpg", "IMG_5732.jpg", "IMG_5733.jpg", "IMG_5734.jpg", "IMG_5735.jpg", "IMG_5736.jpg", "IMG_5737.jpg", "IMG_5738.jpg", "IMG_5739.jpg", "IMG_5740.jpg", "IMG_5741.jpg", "IMG_5742.jpg", "IMG_7114.jpg", "IMG_7115.jpg", "IMG_7117.jpg"].forEach(function(name){
      var fig=document.createElement('figure'); fig.className='photo-item';
      var img=document.createElement('img'); img.src='assets/photos/'+name; img.alt='社團活動照片 '+name; img.loading='lazy';
      img.onerror=function(){ fig.remove(); };
      fig.appendChild(img); grid.appendChild(fig);
    });
  }
  function select(index) {
    setPlaying(false);
    elapsed = 0;
    current = index;
    items.forEach(function (item, i) {
      item.classList.toggle('selected', i === index);
      item.setAttribute('aria-pressed', String(i === index));
    });
    var item = items[index];
    get('deckLabel').textContent = item.dataset.label;
    get('deckMeta').textContent = item.dataset.label;
    get('deckTitle').textContent = item.dataset.title;
    get('deckDesc').textContent = item.dataset.desc; var dl=get('deckLink'); if(dl){ if(item.dataset.link){dl.href=item.dataset.link; dl.hidden=false;} else dl.hidden=true; }
    get('displayTrack').textContent = 'TRACK ' + item.dataset.label.slice(-2);
    // 重新選片時重播插入動畫，快速切換不會留下延遲更新。
    deck.classList.remove('loaded');
    void deck.offsetWidth;
    deck.classList.add('loaded');
    setPlaying(true);
    showTime();
  }

  function step(direction) {
    select(current < 0 ? (direction > 0 ? 0 : items.length - 1) :
      (current + direction + items.length) % items.length);
  }

  items.forEach(function (item, index) {
    item.addEventListener('click', function () { select(index); });
  });
  get('btnPrev').addEventListener('click', function () { step(-1); });
  get('btnNext').addEventListener('click', function () { step(1); });
  get('btnEject').addEventListener('click', function () {
    setPlaying(false);
    current = -1;
    elapsed = 0;
    deck.classList.remove('loaded');
    items.forEach(function (item) {
      item.classList.remove('selected');
      item.setAttribute('aria-pressed', 'false');
    });
    get('deckMeta').textContent = 'NO DISC';
    get('displayTrack').textContent = 'NO DISC';
    get('deckTitle').textContent = '尚未選片';
    get('deckDesc').textContent = '請從光碟架選擇一張光碟。'; var dl2=get('deckLink'); if(dl2) dl2.hidden=true;
    showTime();
  });
  select(0);
})();
