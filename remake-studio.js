window.openRemakeStudio = function(ctx) {
  const { getData, saveData, refreshUI, artistSel, expSel, thumbsGrid, statusEl, BACKEND_URL } = ctx;
  const data = getData();
  const artist = data.find(a => a.id === artistSel.value);
  const sec = artist && artist.sections ? artist.sections.find(s => s.id === expSel.value) : null;
  if (!artist || !sec) { statusEl.style.color = '#f87171'; statusEl.textContent = 'Оберіть художника та експозицію!'; return; }

  const checked = Array.from(thumbsGrid.querySelectorAll('input[type="checkbox"]:checked'));
  if (checked.length === 0 || checked.length > 3) {
    statusEl.style.color = '#f87171';
    statusEl.textContent = 'Позначте галочками від 1 до 3 картин у сітці вище для ремейку!';
    return;
  }

  const customList = sec.customImages || new Array(0);
  const selected = checked.map(cb => {
    const idx = Number(cb.dataset.idx);
    return { idx, src: customList[idx] || ('./' + sec.folder + '/' + (idx + 1) + '.webp'), title: (sec.titles && sec.titles[idx]) ? sec.titles[idx] : ('Картина #' + (idx + 1)) };
  });

  const titlesText = selected.map(s => '«' + s.title + '»').join(' та ');
  const presets = [
    { label: '🧵 Вишивка', text: 'Сумістити сюжети робіт ' + titlesText + ' (' + artist.artist + ') і стилізувати під традиційну українську об’ємну вишивку хрестиком та гладдю на домотканому лляному полотні' },
    { label: '✂️ Витинанка', text: 'Об’єднати композицію робіт ' + titlesText + ' у техніці ажурної української паперової витинанки з глибоким контрастом світла і тіні' },
    { label: '🏺 Кераміка', text: 'Переосмислити сюжети ' + titlesText + ' у стилі косівської мальованої кераміки з поливою охристого, зеленого та коричневого кольорів' },
    { label: '🪟 Вітраж', text: 'Перетворити композицію ' + titlesText + ' на сяючий монументальний вітраж зі скляних фрагментів у стилі українського модерну' },
    { label: '🧱 Мозаїка', text: 'Створити смальтову мозаїчну фреску за мотивами робіт ' + titlesText + ' у дусі українського монументального мистецтва' },
    { label: '🌙 Нічний пленер', text: 'Поєднати образи з картин ' + titlesText + ' у містичному нічному пейзажі під місячним сяйвом зі збереженням авторського мазка (' + artist.artist + ')' }
  ];

  const old = document.getElementById('adm-remake-modal');
  if (old) old.remove();

  const modal = document.createElement('div');
  modal.id = 'adm-remake-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(2,6,23,0.9);backdrop-filter:blur(8px);z-index:100005;display:flex;align-items:center;justify-content:center;padding:16px;';
  modal.innerHTML = '<div style="background:#0f172a;border:1px solid #c084fc;border-radius:16px;max-width:740px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;color:#f8fafc;">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="margin:0;color:#c084fc;">🎨 Ремейк-студія — ' + artist.artist + '</h3><button type="button" id="rmk-x" style="background:none;border:none;color:#94a3b8;font-size:1.4rem;cursor:pointer;">✕</button></div>' +
    '<div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap;">' + selected.map(s => '<div style="width:84px;text-align:center;"><img src="' + s.src + '" style="width:84px;height:84px;object-fit:cover;border-radius:8px;"><div style="font-size:0.7rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + s.title + '</div></div>').join('') + '</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:0.82rem;color:#cbd5e1;">Промпт стилізації (готовий до запуску або редагування):</span><button type="button" id="rmk-rand" class="adm-btn adm-btn-sec" style="font-size:0.72rem;padding:3px 8px;border-color:#38bdf8;color:#38bdf8;">🎲 Інша ідея</button></div>' +
    '<textarea id="rmk-p" rows="3" class="adm-in" style="width:100%;margin-bottom:8px;">' + presets.at(0).text + '</textarea>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">' +
      presets.map((pr, idx) => '<button type="button" class="adm-btn adm-btn-sec rmk-pre" data-idx="' + idx + '" style="font-size:0.75rem;padding:4px 8px;">' + pr.label + '</button>').join('') +
    '</div>' +
    '<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;">' +
      '<select id="rmk-cnt" class="adm-in" style="width:auto;"><option value="1">1 варіант</option><option value="2" selected>2 варіанти</option><option value="3">3 варіанти</option></select>' +
      '<button type="button" id="rmk-go" class="adm-btn" style="background:#9333ea;">✨ Згенерувати ремейк</button>' +
    '</div>' +
    '<div id="rmk-st" style="font-size:0.85rem;color:#38bdf8;margin-bottom:10px;"></div>' +
    '<div id="rmk-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;"></div>' +
    '<div id="rmk-save" style="display:none;border-top:1px solid rgba(255,255,255,0.12);padding-top:12px;margin-top:12px;">' +
      '<div style="margin-bottom:8px;"><label><input type="radio" name="rmk-m" value="old" checked> В існуючий зал</label> <label style="margin-left:12px;"><input type="radio" name="rmk-m" value="new"> Новий зал (POV)</label></div>' +
      '<div id="rmk-w-old"><select id="rmk-s-old" class="adm-in" style="width:100%;margin-bottom:8px;">' + (artist.sections || new Array(0)).map(s => '<option value="' + s.id + '"' + (s.id === sec.id ? ' selected' : '') + '>' + s.title + '</option>').join('') + '</select></div>' +
      '<div id="rmk-w-new" style="display:none;gap:8px;margin-bottom:8px;"><input id="rmk-n-t" class="adm-in" placeholder="Назва нового залу"><input id="rmk-n-f" class="adm-in" placeholder="Папка (pov_remake)"></div>' +
      '<button type="button" id="rmk-add" class="adm-btn" style="width:100%;background:#16a34a;">+ Додати обрані в зал</button>' +
    '</div></div>';
  document.body.appendChild(modal);

  let curPreIdx = 0;
  document.getElementById('rmk-x').onclick = () => modal.remove();
  modal.querySelectorAll('.rmk-pre').forEach(b => b.onclick = () => {
    curPreIdx = Number(b.dataset.idx) || 0;
    document.getElementById('rmk-p').value = presets.at(curPreIdx).text;
  });
  document.getElementById('rmk-rand').onclick = () => {
    curPreIdx = (curPreIdx + 1) % presets.length;
    document.getElementById('rmk-p').value = presets.at(curPreIdx).text;
  };
  modal.querySelectorAll('input[name="rmk-m"]').forEach(r => r.onchange = () => {
    const isNew = r.value === 'new' && r.checked;
    document.getElementById('rmk-w-old').style.display = isNew ? 'none' : 'block';
    document.getElementById('rmk-w-new').style.display = isNew ? 'flex' : 'none';
  });

  const toB64 = url => new Promise((res, rej) => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { const c = document.createElement('canvas'); const sc = Math.min(1, 768 / Math.max(im.width, im.height)); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82)); };
    im.onerror = () => rej(new Error('Помилка завантаження референсу')); im.src = url;
  });
  const toWebp = raw => new Promise(res => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); const sc = Math.min(1, 1800 / Math.max(im.width, im.height)); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/webp', 0.85)); };
    im.src = raw;
  });

  const results = new Array(0);
  document.getElementById('rmk-go').onclick = async () => {
    const pField = document.getElementById('rmk-p');
    const pText = pField.value.trim() || presets.at(0).text;
    if (!pField.value.trim()) pField.value = pText;
    const cnt = Number(document.getElementById('rmk-cnt').value) || 1;
    const goBtn = document.getElementById('rmk-go'), st = document.getElementById('rmk-st'), grid = document.getElementById('rmk-grid');
    goBtn.disabled = true; st.style.color = '#38bdf8'; st.textContent = 'Стиснення референсів...';
    try {
      const refs = new Array(0);
      for (const s of selected) refs.push(await toB64(s.src));
      for (let i = 1; i <= cnt; i++) {
        st.textContent = 'Генерація варіанту ' + i + ' з ' + cnt + '...';
        const r = await fetch(BACKEND_URL + '/api/generate-tile', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminPin: localStorage.getItem('adminPin') || '', mode: 'remake', prompt: pText + ' (варіація ' + i + ')', refs })
        });
        const out = await r.json();
        if (!r.ok || !out.dataUrl) throw new Error(out.error || 'Помилка генерації');
        const webp = await toWebp(out.dataUrl);
        const idx = results.length;
        results.push(webp);
        const card = document.createElement('div');
        card.style.cssText = 'background:#1e293b;padding:8px;border-radius:10px;border:1px solid #c084fc;';
        card.innerHTML = '<img src="' + webp + '" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:6px;margin-bottom:6px;">' +
          '<label style="font-size:0.8rem;display:flex;align-items:center;gap:6px;margin-bottom:4px;"><input type="checkbox" class="rmk-chk" data-i="' + idx + '" checked> Додати в зал</label>' +
          '<input type="text" class="adm-in rmk-ttl" data-i="' + idx + '" value="' + selected.at(0).title + ' (Ремейк ' + (idx + 1) + ')" style="width:100%;font-size:0.8rem;padding:4px 6px;">' +
          '<div style="font-size:0.7rem;color:#94a3b8;margin-top:4px;">Рушій: ' + out.engine + '</div>';
        grid.appendChild(card);
        document.getElementById('rmk-save').style.display = 'block';
      }
st.style.color = '#4ade80'; st.textContent = 'Готово! Відмітьте потрібні варіанти та натисніть «Додати обрані в зал».';
} catch (e) { st.style.color = '#f87171'; st.textContent = 'Помилка: ' + e.message; }
finally { goBtn.disabled = false; }
};
document.getElementById('rmk-add').onclick = () => {
const picks = Array.from(modal.querySelectorAll('.rmk-chk:checked'));
if (!picks.length) return alert('Оберіть хоча б одну картину!');
const fresh = getData(), art = fresh.find(a => a.id === artist.id);
art.sections = art.sections || new Array(0);
let targetSec = null;
if (modal.querySelector('input[name="rmk-m"]:checked').value === 'new') {
const t = document.getElementById('rmk-n-t').value.trim() || 'AI Ремейки';
const pov = art.sections.filter(s => s.id !== 'originals').length + 1;
const rawF = document.getElementById('rmk-n-f').value.trim().split('/').filter(Boolean).pop() || ('pov' + pov);
const folder = 'images/' + art.id + '/' + rawF;
targetSec = { id: 'exp-' + Date.now(), badge: 'POV №' + pov, title: t, desc: 'Кураторська експозиція AI-переосмислень.', folder, coverImage: folder + '/1.webp', artworksCount: 0, glowColor: 'rgba(192,132,252,0.55)' };
art.sections.push(targetSec);
} else {
targetSec = art.sections.find(s => s.id === document.getElementById('rmk-s-old').value);
}
if (!targetSec) return;
if (!targetSec.customImages) targetSec.customImages = Array.from({ length: targetSec.artworksCount || 0 }, (_, i) => './' + targetSec.folder + '/' + (i + 1) + '.webp');
targetSec.titles = Array.isArray(targetSec.titles) ? targetSec.titles : new Array(0);
picks.forEach(p => {
const i = Number(p.dataset.i);
targetSec.customImages.push(results.at(i));
targetSec.titles.push(modal.querySelector('.rmk-ttl[data-i="' + i + '"]').value.trim() || ('Ремейк #' + (i + 1)));
});
targetSec.artworksCount = targetSec.customImages.length;
if (targetSec.artworksCount > 0) targetSec.coverImage = targetSec.customImages.at(0);
saveData(fresh); refreshUI(art.id, targetSec.id); modal.remove();
statusEl.style.color = '#4ade80'; statusEl.textContent = '🎨 Додано ' + picks.length + ' ремейків у зал «' + targetSec.title + '»! Натисніть «Опублікувати на сайт».';
};
};