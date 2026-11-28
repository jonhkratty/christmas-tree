/* Christmas Tree standalone gallery fallback v1 */
(function(){
'use strict';

/* CT22: independent photo viewer. */
function openViewer(input) {
  const photos = Array.isArray(input) ? [...new Set(input.filter(x => typeof x === 'string' && x))] : [];
  if (!photos.length || document.getElementById('ct22-gallery')) return;
  const oldFocus = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'ct22-gallery';
  dialog.setAttribute('aria-label', '沉浸式回忆相册');
  const css = document.createElement('style');
  css.textContent = `
#ct22-gallery{box-sizing:border-box;position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100%;max-height:none;border:0;background:radial-gradient(ellipse at 50% 40%,#201a13,#080a10 68%);color:#f7e5b6;padding: max(16px,env(safe-area-inset-top)) 16px max(18px,env(safe-area-inset-bottom));overflow:hidden;font:15px/1.5 system-ui,sans-serif;z-index:2147483647}
#ct22-gallery::backdrop{background:#080a10}
#ct22-gallery .ct22-layout{height:100%;max-width:1000px;margin:auto;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:12px;align-items:center}
#ct22-gallery header{display:flex;justify-content:space-between;align-items:center;gap:12px}
#ct22-gallery h2{font-family:Georgia,serif;font-size:clamp(19px,5vw,30px);margin:0;font-weight:normal;letter-spacing:.06em}
#ct22-gallery button{appearance:none;border:1px solid #79633d;border-radius:8px;background:#19181c;color:#f7e5b6;padding:10px 13px;font:inherit;cursor:pointer;touch-action:manipulation;min-height:44px}
#ct22-gallery button:focus-visible{outline:2px solid #ffdb8c;outline-offset:3px}
#ct22-gallery .ct22-stage{min-height:0;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}
#ct22-gallery .ct22-image{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border:1px solid #d1ac65;border-radius:4px;box-shadow:0 0 14px #cfa55533;cursor:zoom-in;transition:opacity .28s ease,transform .35s ease;opacity:1;box-sizing:border-box;touch-action:pan-y}
#ct22-gallery .ct22-image.ct22-fade{opacity:0}
#ct22-gallery .ct22-image.ct22-zoom{transform:scale(1.35);cursor:zoom-out}
#ct22-gallery .ct22-controls{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#ct22-gallery .ct22-count{text-align:center;font-size:12px;letter-spacing:.13em;color:#c4b18c}
@media(prefers-reduced-motion:reduce){#ct22-gallery .ct22-image{transition:none}}
`;
  dialog.appendChild(css);
  const layout = document.createElement('div');
  layout.className = 'ct22-layout';
  layout.innerHTML = '<header><div><div style="font-size:10px;letter-spacing:.22em;color:#bba477">CHRISTMAS MEMORIES</div><h2>星光 · 回忆相册</h2></div><button type="button" data-act="close" aria-label="退出相册">退出 ×</button></header><div class="ct22-stage"><img class="ct22-image" alt="回忆照片" tabindex="0" role="button" aria-label="放大或缩小当前照片"></div><div class="ct22-count" aria-live="polite"></div><div class="ct22-controls"><button type="button" data-act="prev">‹ 上一张</button><button type="button" data-act="play">暂停轮播</button><button type="button" data-act="next">下一张 ›</button></div>';
  dialog.appendChild(layout);
  document.body.appendChild(dialog);
  const img = layout.querySelector('img');
  const count = layout.querySelector('.ct22-count');
  const play = layout.querySelector('[data-act=play]');
  let index = 0, playing = true, timer = 0, swapTimer = 0, serial = 0, touchX = null, closed = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) playing = false;
  function schedule() {
    clearTimeout(timer);
    play.textContent = playing ? '暂停轮播' : '继续轮播';
    if (playing && photos.length > 1 && !document.hidden && !closed) timer = setTimeout(() => show(index + 1), 5000);
  }
  function show(n, immediate = false) {
    index = (n + photos.length) % photos.length;
    const thisSerial = ++serial;
    clearTimeout(swapTimer);
    img.classList.remove('ct22-zoom');
    img.classList.toggle('ct22-fade', !immediate && !reduced);
    count.textContent = `${String(index + 1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')} · 点击照片放大`;
    const apply = () => {
      if (closed || thisSerial !== serial) return;
      img.src = photos[index];
      img.classList.remove('ct22-fade');
    };
    if (immediate || reduced) apply(); else swapTimer = setTimeout(apply, 280);
    schedule();
  }
  function toggleZoom() {
    if (img.classList.toggle('ct22-zoom')) { playing = false; schedule(); }
  }
  function clean() {
    if (closed) return;
    closed = true;
    clearTimeout(timer); clearTimeout(swapTimer);
    document.removeEventListener('visibilitychange', schedule);
    document.documentElement.removeAttribute('data-ct-gallery');
    dialog.remove();
    if (oldFocus && oldFocus.isConnected) oldFocus.focus();
  }
  function close() { if (dialog.open && typeof dialog.close === 'function') dialog.close(); clean(); }
  dialog.addEventListener('close', clean);
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  layout.addEventListener('click', e => {
    const action = e.target.closest('button')?.dataset.act;
    if (action === 'close') close();
    if (action === 'prev') show(index - 1);
    if (action === 'next') show(index + 1);
    if (action === 'play') { playing = !playing; if (playing) img.classList.remove('ct22-zoom'); schedule(); }
    if (e.target === img) toggleZoom();
  });
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleZoom(); } });
  dialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(index - 1); if (e.key === 'ArrowRight') show(index + 1); });
  img.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, {passive:true});
  img.addEventListener('touchend', e => { if (touchX === null) return; const dx = e.changedTouches[0].clientX - touchX; touchX = null; if (Math.abs(dx) > 55) show(index + (dx < 0 ? 1 : -1)); }, {passive:true});
  document.addEventListener('visibilitychange', schedule);
  try { if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open',''); }
  catch { clean(); return; }
  document.documentElement.setAttribute('data-ct-gallery','');
  show(0,true);
}

function init(){

  const root = document.getElementById('root');
  if (!root) return;
  function mountButton() {
    const heading = Array.from(root.querySelectorAll('h3')).find(h => h.textContent.trim() === '回忆相册');
    if (!heading || !heading.parentElement || !heading.parentElement.parentElement) return;
    const header = heading.parentElement;
    const panel = header.parentElement;
    const existing = Array.from(panel.querySelectorAll('button')).find(b => b.textContent.includes('沉浸播放') && b.id !== 'ct-gallery-addon-button' && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
    const previous = panel.querySelector('#ct-gallery-addon-button');
    if (existing) { if (previous) previous.remove(); return; }
    if (previous) return;
    const button = document.createElement('button');
    button.id = 'ct-gallery-addon-button';
    button.type = 'button';
    button.textContent = '▶ 沉浸播放';
    button.style.cssText = 'display:block;width:100%;margin:0 0 12px;padding:10px 8px;border:1px solid #bfa16a;border-radius:9px;background:#30291e;color:#ffdfa0;font:inherit;font-size:13px;cursor:pointer;min-height:40px;touch-action:manipulation;';
    button.addEventListener('click', () => {
      const photos = Array.from(panel.querySelectorAll('img')).map(img => img.currentSrc || img.getAttribute('src')).filter(Boolean);
      if (!photos.length) { button.textContent = '暂无可播放照片'; return; }
      openViewer(photos);
    });
    header.insertAdjacentElement('afterend',button);
  }
  mountButton();
  new MutationObserver(mountButton).observe(root,{childList:true,subtree:true});

}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
