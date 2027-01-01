'use strict';
/* 封面動畫：SVG 與 render 邏輯原樣取自使用者 2026-12-31 新版上傳檔
   （無開頭火焰、Act1 4200ms、總長 10000ms、輕量陰影/GPU sheen），
   僅移除播放器控制（模式切換/進度條/循環/速度/匯出），改為網站封面：
   全屏播放一次不循環，播完停在 FHCRC 定格。 */

    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const seg = (t, s, e) => e <= s ? 1 : clamp((t - s) / (e - s));
    const lerp = (a, b, p) => a + (b - a) * p;
    const easeOutExpo = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
    const easeOutQuart = p => 1 - Math.pow(1 - p, 4);
    const easeInOutQuart = p => p < 0.5 ? 8 * p * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2;
    const setDash = (el, len, p) => {
      el.setAttribute('stroke-dasharray', len);
      el.setAttribute('stroke-dashoffset', (len * (1 - p)).toFixed(2));
    };

    const $ = id => document.getElementById(id);
    const act1 = $('act1'), act2 = $('act2');
    const a1DrawRing = $('a1-draw-ring'), a1Iris = $('act1-iris-c');
    const a1Mark = $('a1-mark'), a1MarkTrace = $('a1-mark-trace');
    // 描邊 clone + getTotalLength 延到暖機階段做（冷啟動優化），起播前完成
    let a1TraceItems = [];
    function ensureTrace() {
      if (a1TraceItems.length) return;
      a1TraceItems = [...a1Mark.querySelectorAll('path')].map(src => {
        const p = src.cloneNode(false);
        p.setAttribute('fill', 'none');
        a1MarkTrace.appendChild(p);
        return { el: p, len: Math.ceil(p.getTotalLength()) };
      });
    }
    const a1Texts = $('a1-texts'), a1Guil = $('a1-guilloche'), a1Sheen = $('a1-sheen');
    const a1Glow = document.querySelector('#act1 ellipse[fill="#ff9f4a"]');
    const a1Ticks = $('a1-inner-ticks');
    const a1Emblem = document.querySelector('#act1 > g');
    const a1BgStops = document.querySelectorAll('#bg-lacquer stop');
    a1Emblem.style.transformBox = 'fill-box'; a1Emblem.style.transformOrigin = 'center';
    [a1Mark, a1Texts].forEach(el => { el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; });

    const a2Rules = $('a2-rules');
    const a2Term = $('a2-term'), a2Cmd = $('a2-cmd'), a2BlockCursor = $('a2-block-cursor');
    const a2WordmarkG = $('a2-wordmark-g'), a2RedBlock = $('a2-red-block');
    const a2Big = $('a2-big-fhcrc'), a2Glyph = $('a2-glyph');
    const a2SubRule = $('a2-sub-rule'), a2Subtitle = $('a2-subtitle');
    const wipeRect = $('wipe-rect'), wipeLine = $('wipe-line');

const ACT1_DUR = 4200;
    const ACT2_DUR = 5800;
    const TOTAL_DUR = ACT1_DUR + ACT2_DUR; // 10000ms


    function renderAct1(t) {
      const sec = t / 1000;
      const breathe = 0.5 + 0.5 * Math.sin(sec * 1.6);
      a1BgStops[0].setAttribute('stop-color', breathe > 0.5 ? '#2a1a18' : '#211514');

      // 1. Crisp perimeter draw -> circular iris reveals emblem immediately
      const pDraw = easeInOutQuart(seg(t, 60, 1150));
      a1DrawRing.setAttribute('opacity', (seg(t, 60, 220) * (1 - seg(t, 1500, 2100))).toFixed(3));
      a1DrawRing.setAttribute('stroke-width', (lerp(1.6, 3.4, easeOutQuart(seg(t, 60, 1150))) + 0.5 * Math.sin(sec * 4) * seg(t, 1150, 1500)).toFixed(2));
      setDash(a1DrawRing, 2 * Math.PI * 212, pDraw);

      const pIris = easeOutExpo(seg(t, 450, 1750));
      if (pIris >= 1) {
        if (!a1Iris.dataset.done) { a1Iris.dataset.done = '1'; document.querySelector('[clip-path="url(#act1-iris-clip)"]').removeAttribute('clip-path'); }
      } else {
        a1Iris.setAttribute('r', (pIris * 216).toFixed(1));
      }

      // Luxury guilloche rotating gently INSIDE the crimson disc
      const guilIn = easeOutQuart(seg(t, 850, 2000));
      a1Guil.setAttribute('opacity', (guilIn * (0.82 + 0.18 * Math.sin(sec * 2.4))).toFixed(3));
      a1Guil.style.transform = `rotate(${(sec * 7 + Math.sin(sec * 1.8) * 4).toFixed(2)}deg)`;
      if (a1Ticks) a1Ticks.setAttribute('opacity', (guilIn * (0.6 + 0.4 * (0.5 + 0.5 * Math.sin(sec * 3.1)))).toFixed(3));
      if (a1Glow) a1Glow.setAttribute('opacity', (0.1 + 0.2 * guilIn * (0.6 + 0.4 * Math.sin(sec * 2.4 + 1.2))).toFixed(3));

      // 2. Exact official white mark: pixel-identical gold outline trace -> crisp white fill
      a1MarkTrace.setAttribute('opacity', (seg(t, 800, 1000) * (1 - seg(t, 2400, 3300))).toFixed(3));
      a1MarkTrace.setAttribute('stroke-width', (3.2 + 0.6 * Math.sin(sec * 3.4)).toFixed(2));
      a1TraceItems.forEach((item, idx) => {
        const s = 800 + idx * 140;
        setDash(item.el, item.len, easeOutQuart(seg(t, s, s + 800)));
      });

      const pMark = easeOutQuart(seg(t, 1650, 2600));
      a1Mark.setAttribute('opacity', pMark.toFixed(3));
      const pTexts = easeOutQuart(seg(t, 1750, 2750));
      a1Texts.setAttribute('opacity', pTexts.toFixed(3));

      // 3. Sweeping diagonal gold-white sheen strictly inside the emblem (GPU translate3d = zero mobile jank!)
      const sweep = (s0, s1) => {
        const p = seg(t, s0, s1);
        return { x: lerp(-380, 460, easeInOutQuart(p)), op: seg(t, s0, s0 + 420) * (1 - seg(t, s1 - 420, s1)) };
      };
      const sw = t < 2700 ? sweep(1850, 2650) : t < 3400 ? sweep(2700, 3350) : sweep(3400, 4050);
      a1Sheen.setAttribute('width', t < 3400 ? '240' : '130');
      a1Sheen.setAttribute('x', t < 3400 ? '-120' : '-65');
      a1Sheen.style.opacity = (sw.op * 0.85).toFixed(3);
      a1Sheen.style.transform = `translate3d(${sw.x.toFixed(1)}px, 0, 0)`;

      if (t < 1700) return '鳳新校徽｜內蘊金紋啟封';
      if (t < 3400) return '鳳新校徽｜鎏金掃光';
      return '國立鳳新高級中學｜標準校徽定格';
    }

    function renderAct2(t) {
      const cmdStr = '$ ./fhcrc --init';

      // Phase 1: Authentic terminal command typing (0 - 1.85s)
      const pTermOut = 1 - easeOutQuart(seg(t, 1650, 1980));
      a2Term.setAttribute('opacity', pTermOut.toFixed(3));
      const typedCount = Math.round(cmdStr.length * seg(t, 120, 1300));
      a2Cmd.textContent = cmdStr.slice(0, typedCount);
      // Keep cursor locked cleanly after text
      const blink = t < 1350 ? 1 : (Math.floor(t / 280) % 2 === 0 ? 1 : 0.2);
      a2BlockCursor.setAttribute('opacity', blink.toFixed(2));
      a2BlockCursor.setAttribute('width', (22 + 3 * Math.sin(t / 180)).toFixed(1));
      a2Term.setAttribute('transform', `translate(${lerp(660, 790, seg(t, 120, 1300)).toFixed(1)}, 360)`);

      // Phase 2: Crisp Swiss frame rules fade in
      a2Rules.setAttribute('opacity', (easeOutQuart(seg(t, 1650, 2350)) * (0.85 + 0.15 * Math.sin(t / 900))).toFixed(3));

      // Wordmark slams in cleanly (zero floaty bounce, sharp editorial snap)
      const pWm = easeOutExpo(seg(t, 1850, 2650));
      a2WordmarkG.setAttribute('opacity', seg(t, 1850, 2050).toFixed(3));

      // Vertical red FHSH structural bar grows vertically
      a2RedBlock.setAttribute('height', (pWm * 196).toFixed(1));
      a2RedBlock.setAttribute('y', lerp(330, 232, pWm).toFixed(1));
      a2RedBlock.setAttribute('width', lerp(6, 18, pWm).toFixed(1));

      // Bold FHCRC wordmark slides slightly left -> crisp lock
      a2Big.setAttribute('opacity', easeOutQuart(seg(t, 1950, 2450)).toFixed(3));
      a2Big.setAttribute('x', lerp(176, 132, pWm).toFixed(1));
      a2Big.setAttribute('letter-spacing', lerp(14, 2, pWm).toFixed(2));

      // Right-side minimalist // mark snaps in
      const pGl = easeOutExpo(seg(t, 2250, 2950));
      a2Glyph.setAttribute('opacity', pGl.toFixed(3));
      a2Glyph.setAttribute('transform', `translate(${lerp(1030, 996, pGl).toFixed(1)}, 250) rotate(${lerp(-6, 0, pGl).toFixed(2)})`);

      // Rule expands left -> right
      const pRule = easeOutExpo(seg(t, 2400, 3150));
      a2SubRule.setAttribute('x2', lerp(132, 1156, pRule).toFixed(1));
      a2SubRule.setAttribute('stroke-width', lerp(1, 3, pRule).toFixed(2));

      // Official Chinese/English club lockup rises gently
      const pSub = easeOutQuart(seg(t, 2650, 3450));
      a2Subtitle.setAttribute('opacity', pSub.toFixed(3));
      a2Subtitle.setAttribute('transform', `translate(0, ${lerp(16, 0, pSub).toFixed(1)})`);
      a2Subtitle.setAttribute('letter-spacing', lerp(6, 1, pSub).toFixed(2));

      if (t < 1750) return 'FHCRC｜終端機指令啟動';
      if (t < 2700) return 'FHCRC｜社團字標與 // 符號展開';
      return '國立鳳新高中電腦研究社｜FHCRC';
    }


const coverEl = document.getElementById('cover');
const sceneEl = document.getElementById('scene');
const skipBtn = document.getElementById('skipBtn');
const enterBtn = document.getElementById('enterBtn');

let currentTime = 0;
let playing = false;
let finished = false;
let lastTs = null;
let lastRenderTs = 0;
const isCoarseSmall = window.matchMedia('(max-width: 820px)').matches;
let rafId = null;
let currentAct = 0;
let warmupDone = false;
let warmupCancelled = false;

const portraitMq = window.matchMedia('(max-aspect-ratio: 1/1)');
function applyViewBox(act) {
  // 直式手機：Act1 裁成中央方形讓校徽放大，Act2 字標寬幅維持全幅
  sceneEl.setAttribute('viewBox', portraitMq.matches && act === 1 ? '300 20 680 680' : '0 0 1280 720');
}
portraitMq.addEventListener?.('change', () => applyViewBox(currentAct || 1));

function updateScene() {
  currentTime = clamp(currentTime, 0, TOTAL_DUR);
  let wipeOp = 0, lineOp = 0;
  const act = currentTime < ACT1_DUR ? 1 : 2;
  if (act !== currentAct) {
    currentAct = act;
    applyViewBox(act);
    act1.style.display = act === 1 ? '' : 'none';
    act2.style.display = act === 2 ? '' : 'none';
    coverEl.classList.toggle('act2', act === 2);
  }
  if (act === 1) {
    renderAct1(currentTime);
    if (currentTime > ACT1_DUR - 380) {
      const p = seg(currentTime, ACT1_DUR - 380, ACT1_DUR);
      wipeOp = p * 0.92;
      lineOp = Math.sin(p * Math.PI) * 0.9;
    }
  } else {
    const t2 = currentTime - ACT1_DUR;
    renderAct2(t2);
    if (t2 < 360) {
      const p = 1 - seg(t2, 0, 360);
      wipeOp = p * 0.92;
      lineOp = p * 0.85;
    }
  }
  wipeRect.setAttribute('opacity', wipeOp.toFixed(3));
  wipeLine.setAttribute('opacity', lineOp.toFixed(3));
}

function finish() {
  warmupCancelled = true;
  coverEl.classList.remove('warming');
  currentTime = TOTAL_DUR;
  playing = false;
  finished = true;
  updateScene();
  coverEl.classList.add('finished');
  skipBtn.style.display = 'none';
}

function resetIris() {
  if (a1Iris.dataset.done) {
    delete a1Iris.dataset.done;
    document.querySelector('#act1 g g').setAttribute('clip-path', 'url(#act1-iris-clip)');
  }
  a1Iris.setAttribute('r', '0');
}

function replay() {
  ensureTrace();
  warmupCancelled = true;
  coverEl.classList.remove('warming');
  currentTime = 0;
  resetIris();
  finished = false;
  playing = true;
  lastTs = null;
  coverEl.classList.remove('finished');
  skipBtn.textContent = '略過';
  updateScene();
  if (rafId === null) rafId = requestAnimationFrame(tick);
}

function scrollToContent() {
  document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
}

skipBtn.addEventListener('click', () => {
  finish();
  scrollToContent();
});
enterBtn.addEventListener('click', () => {
  if (!finished) finish();
  scrollToContent();
});

function tick(ts) {
  rafId = null;
  if (!playing) return;
  if (lastTs === null) lastTs = ts;
  const dt = ts - lastTs;
  lastTs = ts;
  currentTime += dt;
  if (currentTime >= TOTAL_DUR) {
    finish();
    return;
  }
  if (!isCoarseSmall || ts - lastRenderTs >= 32) {
    lastRenderTs = ts;
    updateScene();
  }
  rafId = requestAnimationFrame(tick);
}

/* 冷啟動暖機：動畫時鐘開始前，先等字型、預渲染兩幕定格強制光柵化，
   期間近不透明遮罩蓋住定格（只見深色），暖機完重置 t=0 才起播。
   暖機中按略過/進入會取消暖機直接 finish。 */
function nextPaint() {
  return new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

async function warmupCover() {
  const startedAt = performance.now();
  ensureTrace();
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise(resolve => setTimeout(resolve, 600)),
      ]);
    }
    // Act1 校徽定格、Act2 終端文字、Act2 字標定格各畫一次
    for (const t of [3800, ACT1_DUR + 1300, TOTAL_DUR]) {
      if (warmupCancelled) return;
      currentTime = t;
      updateScene();
      void sceneEl.getBoundingClientRect();
      await nextPaint();
    }
  } catch (e) { /* 暖機失敗不擋起播 */ }
  if (warmupCancelled || finished) return;
  warmupDone = true;
  resetIris();
  currentTime = 0;
  updateScene();
  coverEl.classList.remove('warming');
  coverEl.dataset.warmupMs = String(Math.round(performance.now() - startedAt));
  await nextPaint();
  if (warmupCancelled || finished) return;
  playing = true;
  lastTs = null;
  if (rafId === null) rafId = requestAnimationFrame(tick);
}

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  finish();
} else {
  applyViewBox(1);
  updateScene();
  warmupCover();
}
