(function() {
  const BACKEND_URL = 'https://' + 'fouri4' + '-copilot-' + 'backend.' + 'onrender.com';
  const STORAGE_KEY = 'studio_exhibitions_data';

  const css = `
    .adm-gear { position: fixed; bottom: 22px; right: 24px; z-index: 950; background: rgba(10,12,18,0.75); border: 1px solid rgba(212,175,55,0.4); border-radius: 50%; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; color: rgba(212,175,55,0.8); font-size: 1.4rem; cursor: pointer; transition: 0.3s; backdrop-filter: blur(4px); }
    .adm-gear:hover, .adm-gear.authed { color: #ffd700; border-color: #d4af37; box-shadow: 0 0 18px rgba(212,175,55,0.55); }
    .adm-modal { position: fixed; inset: 0; background: rgba(2,3,6,0.92); z-index: 2500; display: none; align-items: center; justify-content: center; padding: 16px; backdrop-filter: blur(6px); font-family: 'Segoe UI', sans-serif; }
    .adm-modal.open { display: flex; }
    .adm-box { background: #0e1017; border: 1px solid rgba(212,175,55,0.45); border-radius: 16px; max-width: 680px; width: 100%; max-height: 92vh; overflow-y: auto; padding: 26px; position: relative; color: #f4f1ea; box-shadow: 0 20px 50px rgba(0,0,0,0.95); }
    .adm-box h3 { color: #d4af37; font-size: 1.35rem; font-weight: 400; margin-bottom: 16px; }
    .adm-sec { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px; margin-bottom: 14px; }
    .adm-lbl { display: block; font-size: 0.78rem; color: #d4af37; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.06em; }
    .adm-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; flex-wrap: wrap; }
    .adm-in { flex: 1; min-width: 140px; background: #06070a; border: 1px solid rgba(255,255,255,0.18); color: #f4f1ea; padding: 9px 11px; border-radius: 8px; font-size: 0.9rem; }
    .adm-in:focus { outline: none; border-color: #d4af37; }
    .adm-btn { background: #d4af37; color: #000; border: none; padding: 9px 14px; border-radius: 8px; font-weight: 600; font-size: 0.82rem; text-transform: uppercase; cursor: pointer; transition: 0.2s; white-space: nowrap; }
    .adm-btn:hover { box-shadow: 0 0 14px rgba(212,175,55,0.5); }
    .adm-btn-del { background: rgba(239,68,68,0.2); color: #f87171; border: 1px solid rgba(239,68,68,0.45); }
    .adm-btn-del:hover { background: #ef4444; color: #fff; }
    .adm-btn-sec { background: transparent; color: #d4af37; border: 1px solid rgba(212,175,55,0.5); }
    .adm-close { position: absolute; top: 14px; right: 18px; background: none; border: none; color: #94a3b8; font-size: 1.6rem; cursor: pointer; }
    .adm-drop { border: 1px dashed rgba(212,175,55,0.5); border-radius: 10px; padding: 18px; text-align: center; color: #94a3b8; cursor: pointer; transition: 0.25s; margin-bottom: 12px; font-size: 0.88rem; }
    .adm-drop.over { background: rgba(212,175,55,0.12); border-color: #ffd700; color: #fff; }
    .adm-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; max-height: 240px; overflow-y: auto; padding: 4px; }
    .adm-thumb { position: relative; aspect-ratio: 1; border-radius: 8px; overflow: hidden; border: 1px solid rgba(255,255,255,0.15); background: #000; }
    .adm-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .adm-thumb input[type="checkbox"] { position: absolute; top: 6px; left: 6px; width: 16px; height: 16px; accent-color: #d4af37; cursor: pointer; }
    .adm-thumb span { position: absolute; bottom: 4px; right: 6px; background: rgba(0,0,0,0.75); color: #d4af37; font-size: 0.72rem; padding: 1px 5px; border-radius: 4px; }
    .adm-tile-box { display: flex; align-items: center; gap: 12px; background: rgba(0,0,0,0.35); border: 1px solid rgba(212,175,55,0.25); border-radius: 10px; padding: 8px 12px; margin-bottom: 10px; }
    .adm-tile-preview { width: 54px; height: 54px; border-radius: 8px; object-fit: cover; border: 1px solid rgba(212,175,55,0.5); background: #06070a; flex-shrink: 0; }
    .adm-tile-info { flex: 1; min-width: 0; font-size: 0.82rem; color: #cbd5e1; }
    .adm-tile-info strong { display: block; color: #f4f1ea; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .adm-st { font-size: 0.85rem; color: #38bdf8; text-align: center; margin-top: 8px; min-height: 1.2em; }
  `;

  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const gear = document.createElement('button');
  gear.className = 'adm-gear' + (localStorage.getItem('adminPin') ? ' authed' : '');
  gear.innerHTML = '⚙'; gear.title = 'Адмін-студія виставок'; document.body.appendChild(gear);
  const modal = document.createElement('div');
  modal.className = 'adm-modal';
  modal.innerHTML = `
    <div class="adm-box">
      <button class="adm-close" id="adm-x">&times;</button>
      <h3>Адмін-студія виставок <span style="font-size:0.75rem;color:#4ade80;border:1px solid rgba(74,222,128,0.45);padding:2px 8px;border-radius:999px;vertical-align:middle;margin-left:6px;">v7.3</span></h3>

      <div id="adm-auth">
        <p style="color:#94a3b8;font-size:0.9rem;margin-bottom:12px;">Вхід через сервер Render:</p>
        <div class="adm-row">
          <input type="password" id="adm-pwd" class="adm-in" style="color:#fff;letter-spacing:0.08em;" placeholder="Введіть ADMIN_PIN" inputmode="numeric"><button type="button" id="adm-eye" class="adm-btn adm-btn-sec" title="Показати/приховати">👁</button>
          <button class="adm-btn" id="adm-login-btn">Увійти</button>
        </div>
      </div>

      <div id="adm-workspace" style="display:none;">
        <!-- Рівень 1: Художники (Сторінки виставки) -->
                <div class="adm-sec">
          <label class="adm-lbl">1. Створити нову залу художника:</label>
          <div class="adm-row" style="margin-bottom:0;">
            <input type="text" autocomplete="new-password" name="new_artist_title" id="adm-new-artist-name" class="adm-in" placeholder="Ім'я нового художника (напр. Тарас Шевченко)">
            <input type="text" autocomplete="new-password" name="new_artist_slug" id="adm-new-artist-id" class="adm-in" placeholder="ID латиницею (напр. shevchenko)">
            <button class="adm-btn" id="adm-add-artist">+ Додати</button>
          </div>
        </div>

        <div class="adm-sec">
          <label class="adm-lbl">2. Обрана зала та титульна плитка:</label>
          <div class="adm-row">
            <select id="adm-artist-sel" class="adm-in"></select>
            <button class="adm-btn adm-btn-del" id="adm-del-artist">Видалити</button>
          </div>
                    <div class="adm-tile-box">
            <img id="adm-tile-img" class="adm-tile-preview" src="" alt="Титульна плитка" onerror="this.style.opacity='0.25'">
            <div class="adm-tile-info">
              <strong id="adm-tile-name">Титульна плитка</strong>
              <span id="adm-tile-hint" style="color:#94a3b8;font-size:0.76rem;">Будь-який формат -> автоматично у WebP</span>
            </div>
            <input type="file" id="adm-tile-input" accept="image/*" style="display:none;">
            <button type="button" class="adm-btn adm-btn-sec" id="adm-tile-btn" title="Завантажити з файлу">📁 Файл</button>
            <button type="button" class="adm-btn adm-btn-sec" id="adm-tile-preview-btn" title="Повний перегляд обкладинки">👁 Превʼю</button>
            <button type="button" class="adm-btn" id="adm-ai-tile-toggle" style="background:linear-gradient(135deg,#38bdf8,#818cf8);color:#040814;">✨ AI-плитка</button>
          </div>
          <div id="adm-ai-tile-box" style="display:none;background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.45);border-radius:10px;padding:12px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
              <strong style="color:#38bdf8;font-size:0.84rem;">✨ AI-генератор титульної плитки</strong>
              <button type="button" class="adm-btn adm-btn-sec" id="adm-ai-refresh-prompt" style="padding:5px 10px;font-size:0.74rem;">🔄 Оновити промпт з опису</button>
            </div>
            <textarea id="adm-ai-prompt" rows="3" class="adm-in" style="width:100%;margin-bottom:8px;font-size:0.82rem;" placeholder="Промпт для генерації обкладинки..."></textarea>
            <div style="font-size:0.76rem;color:#94a3b8;margin-bottom:6px;">Оберіть референсні картини з зали (необовʼязково, до 3 шт.):</div>
            <div id="adm-ai-refs-grid" style="display:flex;gap:6px;flex-wrap:wrap;max-height:110px;overflow-y:auto;margin-bottom:8px;"></div>
            <div class="adm-row" style="margin-bottom:0;">
              <input type="file" id="adm-ai-ref-file" accept="image/*" style="display:none;">
              <button type="button" class="adm-btn adm-btn-sec" id="adm-ai-add-ref" style="padding:7px 10px;font-size:0.76rem;">+ Свій референс</button>
              <label style="display:flex;align-items:center;gap:5px;font-size:0.76rem;color:#e2e8f0;cursor:pointer;white-space:nowrap;"><input type="checkbox" id="adm-ai-burn-text" checked style="accent-color:#d4af37;"> З написом</label>
              <button type="button" class="adm-btn adm-btn-sec" id="adm-ai-stamp-now" style="padding:7px 10px;font-size:0.74rem;" title="Прибрати вотермарку і додати напис на поточну плитку">✍️ На поточну</button>
              <button type="button" class="adm-btn" id="adm-ai-generate-btn" style="flex:1;background:linear-gradient(135deg,#22c55e,#10b981);color:#03130a;">Згенерувати обкладинку</button>
            </div>
          </div>
          <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:10px;margin-top:8px;"><div class="adm-row"><input type="text" autocomplete="off" id="adm-edit-artist-name" class="adm-in" placeholder="Імʼя художника"><input type="text" autocomplete="off" id="adm-edit-artist-cat" class="adm-in" placeholder="Категорія"></div><div class="adm-row"><input type="text" autocomplete="off" id="adm-edit-artist-sub" class="adm-in" placeholder="Підзаголовок / опис зали"></div><div class="adm-row" style="margin-bottom:0;"><input type="text" autocomplete="off" id="adm-edit-artist-glow" class="adm-in" placeholder="rgba(212, 175, 55, 0.55)"><input type="color" id="adm-edit-artist-color" value="#d4af37" style="width:42px;height:36px;border:1px solid rgba(212,175,55,0.5);border-radius:8px;background:#06070a;cursor:pointer;padding:2px;"><button type="button" class="adm-btn adm-btn-sec" id="adm-wiki-fill-btn" style="border-color:#38bdf8;color:#38bdf8;">🔍 Wiki + AI</button><button type="button" class="adm-btn" id="adm-save-artist-meta">Зберегти параметри зали</button></div></div>
        </div>

        <!-- Рівень 2: Експозиції обраного художника -->
        <div class="adm-sec">
          <label class="adm-lbl">3. Експозиція на сторінці художника:</label>
          <div class="adm-row">
            <select id="adm-exp-sel" class="adm-in"></select>
            <button class="adm-btn adm-btn-del" id="adm-del-exp">Видалити</button>
          </div>
          <div class="adm-row" style="margin-bottom:0;">
            <input type="text" autocomplete="off" id="adm-new-exp-title" class="adm-in" placeholder="Назва (напр. POV №2: Новий погляд)">
            <input type="text" autocomplete="off" id="adm-new-exp-folder" class="adm-in" placeholder="Папка (напр. pov2)">
            <button class="adm-btn" id="adm-add-exp">+ Додати</button>
          </div>
          <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:10px;margin-top:8px;"><div class="adm-row"><input type="text" autocomplete="off" id="adm-edit-exp-badge" class="adm-in" style="max-width:150px;" placeholder="POV 1"><input type="text" autocomplete="off" id="adm-edit-exp-title" class="adm-in" placeholder="Назва обраної експозиції"></div><div class="adm-row" style="margin-bottom:0;"><input type="text" autocomplete="off" id="adm-edit-exp-desc" class="adm-in" placeholder="Опис експозиції"><button type="button" class="adm-btn adm-btn-sec" id="adm-exp-ai-desc" style="border-color:#38bdf8;color:#38bdf8;">✨ AI-опис</button><button type="button" class="adm-btn adm-btn-sec" id="adm-save-exp-meta">Оновити експозицію</button></div></div>
        </div>

        <!-- Рівень 3: Картини обраної експозиції -->
        <div class="adm-sec">
          <label class="adm-lbl">4. Картини обраної експозиції:</label>
          <div class="adm-drop" id="adm-dropzone">
            Перетягніть сюди файли (Drag &amp; Drop) або натисніть для вибору картин
            <input type="file" id="adm-file-input" multiple accept="image/*" style="display:none;">
          </div>
          <div id="adm-thumbs-grid" class="adm-thumbs"></div>
          <div class="adm-row" style="margin-top:10px;margin-bottom:0;">
            <input type="file" id="adm-folder-input" webkitdirectory directory multiple accept="image/*" style="display:none;">
            <button class="adm-btn adm-btn-sec" id="adm-preview-folder" style="border-color:#22c55e;color:#4ade80;">Попередній перегляд</button>
            <button class="adm-btn" id="adm-add-pics">+ Додати картини</button><input type="file" id="adm-folder-names-inp" multiple accept="image/*" style="display:none;"><button type="button" class="adm-btn adm-btn-sec" id="adm-folder-names-btn" style="border-color:#d4af37;color:#d4af37;" title="Вибрати файли з папки ПК, щоб взяти їхні реальні назви">📂 Назви з папки</button><button type="button" class="adm-btn adm-btn-sec" id="adm-ai-titles-btn" style="border-color:#38bdf8;color:#38bdf8;">✨ AI-назви картин</button><button type="button" class="adm-btn adm-btn-sec" id="adm-remake-btn" style="border-color:#c084fc;color:#c084fc;">🎨 Ремейк</button><button class="adm-btn adm-btn-del" id="adm-del-pics">Видалити обрані</button>
            <button class="adm-btn adm-btn-sec" id="adm-select-all">Виділити всі</button>
          </div>
        </div>

        <div class="adm-row" style="margin-bottom:0;">
          <button class="adm-btn" id="adm-export-all" style="flex:2;">Опублікувати на сайт (GitHub)</button>
          <button class="adm-btn adm-btn-sec" id="adm-logout" style="flex:1;">Вийти</button>
        </div>
      </div>
      <div class="adm-st" id="adm-status"></div>
    </div>
  `;
  document.body.appendChild(modal);

  let memData = null;

  function getData() {
    if (memData) return memData;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { memData = JSON.parse(saved); return memData; } catch {}
    }
    memData = (typeof EXHIBITIONS_DATA !== 'undefined') ? JSON.parse(JSON.stringify(EXHIBITIONS_DATA)) : [];
    return memData;
  }

  function saveData(data) {
    memData = data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Якщо розмір base64 перевищує 5 МБ ліміту localStorage, дані залишаються в memData до публікації на GitHub
    }
  }
  const statusEl = document.getElementById('adm-status');
  const artistSel = document.getElementById('adm-artist-sel');
  const expSel = document.getElementById('adm-exp-sel');
  const thumbsGrid = document.getElementById('adm-thumbs-grid');

  function refreshTilePreview(artist) {
    const imgEl = document.getElementById('adm-tile-img');
    const nameEl = document.getElementById('adm-tile-name');
    const hintEl = document.getElementById('adm-tile-hint');
    if (!artist || !imgEl) return;
    const tileFile = artist.tileImage || (artist.id + 'title.webp');
    imgEl.style.opacity = '1';
    imgEl.fetchPriority = 'high';
    imgEl.decoding = 'async';
    imgEl.src = artist.customTileData || ('./' + artist.folder + '/' + tileFile);
    nameEl.textContent = artist.folder + '/' + tileFile;
    hintEl.textContent = artist.customTileData
      ? 'OK: Нову титульну плитку підготовлено (.webp) — натисніть «Опублікувати»'
      : 'Поточна обкладинка на сторінці виставок';
    hintEl.style.color = artist.customTileData ? '#4ade80' : '#94a3b8';
  }

  const tileBtn = document.getElementById('adm-tile-btn');
  const tileInput = document.getElementById('adm-tile-input');
  if (tileBtn && tileInput) {
    tileBtn.onclick = () => { tileInput.value = ''; tileInput.click(); };
    tileInput.onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const data = getData();
      const artist = data.find(a => a.id === artistSel.value);
      if (!artist) { statusEl.textContent = 'Спочатку оберіть або створіть художника!'; return; }
      statusEl.textContent = 'Конвертація титульної плитки у WebP...';
      const [webpData] = await filesToWebp([file]);
      if (!webpData) { statusEl.textContent = 'Не вдалося обробити зображення.'; return; }
      artist.tileImage = artist.id + 'title_' + Date.now().toString().slice(-5) + '.webp';
      artist.customTileData = webpData;
      saveData(data);
      refreshTilePreview(artist); if (artist) { const _n=document.getElementById("adm-edit-artist-name"),_c=document.getElementById("adm-edit-artist-cat"),_s=document.getElementById("adm-edit-artist-sub"),_g=document.getElementById("adm-edit-artist-glow"); if(_n)_n.value=artist.artist||""; if(_c)_c.value=artist.category||""; if(_s)_s.value=artist.subtitle||""; if(_g)_g.value=artist.glowColor||"rgba(212, 175, 55, 0.55)"; }
      statusEl.textContent = 'Титульну плитку ' + artist.tileImage + ' підготовлено! Натисніть «Опублікувати на сайт».';
    };
  }
  function refreshUI(keepArtistId, keepExpId) {
    const data = getData();
    artistSel.innerHTML = data.map(a => `<option value="${a.id}">${a.artist}</option>`).join('');
    const pageId = location.pathname.split('/').pop().replace('.html', '');
    if (keepArtistId && data.some(a => a.id === keepArtistId)) artistSel.value = keepArtistId;
    else if (data.some(a => a.id === pageId)) artistSel.value = pageId;

    const artist = data.find(a => a.id === artistSel.value);
    refreshTilePreview(artist); if (artist) { const _n=document.getElementById("adm-edit-artist-name"),_c=document.getElementById("adm-edit-artist-cat"),_s=document.getElementById("adm-edit-artist-sub"),_g=document.getElementById("adm-edit-artist-glow"); if(_n)_n.value=artist.artist||""; if(_c)_c.value=artist.category||""; if(_s)_s.value=artist.subtitle||""; if(_g)_g.value=artist.glowColor||"rgba(212, 175, 55, 0.55)"; }
    const secs = artist && artist.sections ? artist.sections : [];
    expSel.innerHTML = secs.length
      ? secs.map(s => `<option value="${s.id}">${s.title} (${s.artworksCount || 0})</option>`).join('')
      : '<option value="">— Немає експозицій —</option>';
    if (keepExpId && secs.some(s => s.id === keepExpId)) expSel.value = keepExpId;
    setTimeout(() => renderThumbs(), 80);
  }

  function renderThumbs() {
    thumbsGrid.innerHTML = ''; const _a0=getData().find(x=>x.id===artistSel.value),_s0=_a0&&_a0.sections?_a0.sections.find(s=>s.id===expSel.value):null, _eb=document.getElementById("adm-edit-exp-badge"),_et=document.getElementById("adm-edit-exp-title"),_ed=document.getElementById("adm-edit-exp-desc"); if(_eb)_eb.value=_s0?(_s0.badge||""):""; if(_et)_et.value=_s0?(_s0.title||""):""; if(_ed)_ed.value=_s0?(_s0.desc||""):"";
    const data = getData();
    const artist = data.find(a => a.id === artistSel.value);
    const sec = artist && artist.sections ? artist.sections.find(s => s.id === expSel.value) : null;
    if (!sec || !sec.artworksCount) {
      thumbsGrid.innerHTML = '<div style="grid-column:1/-1;color:#94a3b8;font-size:0.85rem;text-align:center;padding:12px;">У цій експозиції поки немає картин.</div>';
      return;
    }
    const customList = sec.customImages || [];
    for (let i = 0; i < sec.artworksCount; i++) {
      const src = customList[i] || `./${sec.folder}/${i + 1}.webp`;
      const div = document.createElement('div');
      div.className = 'adm-thumb';
      const curT = (sec.titles && sec.titles[i]) ? sec.titles[i] : '';
      div.innerHTML = `<img src="${src}" loading="lazy" decoding="async" fetchpriority="low"><input type="checkbox" data-idx="${i}"><span class="adm-thumb-lbl" data-tidx="${i}" title="Натисніть, щоб змінити назву" style="cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:92%;">${curT ? ('#' + (i + 1) + ' ' + curT) : ('#' + (i + 1))}</span>`;
      div.querySelector('.adm-thumb-lbl').onclick = (ev) => {
        ev.stopPropagation();
        const nextT = prompt('Назва картини #' + (i + 1) + ':', curT);
        if (nextT !== null) {
          const d2 = getData();
          const a2 = d2.find(x => x.id === artistSel.value);
          const s2 = a2?.sections?.find(s => s.id === expSel.value);
          if (s2) {
            s2.titles = s2.titles || [];
            s2.titles[i] = nextT.trim();
            saveData(d2);
            renderThumbs();
          }
        }
      };
      thumbsGrid.appendChild(div);
    }
  }

  async function filesToWebp(files) {
    const res = [];
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      if (f.type === 'image/webp' || f.name.toLowerCase().endsWith('.webp')) {
        const directUrl = await new Promise(r => {
          const reader = new FileReader();
          reader.onload = e => r(e.target.result);
          reader.readAsDataURL(f);
        });
        res.push(directUrl);
        continue;
      }
      const dataUrl = await new Promise(r => {
        const reader = new FileReader();
        reader.onload = e => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            r(c.toDataURL('image/webp', 0.85));
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(f);
      });
      res.push(dataUrl);
    }
    return res;
  }

  async function handleUpload(fileList) {
    const data = getData();
    const artist = data.find(a => a.id === artistSel.value);
    const newTitleEl = document.getElementById('adm-new-exp-title');
    const newFolderEl = document.getElementById('adm-new-exp-folder');
    if (artist && newTitleEl && newTitleEl.value.trim()) {
      const title = newTitleEl.value.trim();
      if (!artist.sections) artist.sections = [];
      const povNum = artist.sections.filter(s => s.id !== 'originals').length + 1;
      const rawFolder = (newFolderEl && newFolderEl.value.trim()) ? newFolderEl.value.trim().replace(/^\/+|\/+$/g, '') : `pov${povNum}`;
      const basePrefix = `images/${artist.id}/`;
      const folder = rawFolder.startsWith(basePrefix) ? rawFolder : basePrefix + rawFolder.split('/').pop();
      const newId = 'exp-' + Date.now();
      artist.sections.push({
        id: newId, badge: `POV №${povNum}`, title, desc: 'Кураторська експозиція.',
        folder, coverImage: `${folder}/1.webp`, artworksCount: 0, glowColor: 'rgba(56, 189, 248, 0.55)'
      });
      expSel.innerHTML += `<option value="${newId}">${title}</option>`;
      expSel.value = newId;
      newTitleEl.value = ''; if (newFolderEl) newFolderEl.value = '';
    }
    const sec = artist && artist.sections ? artist.sections.find(s => s.id === expSel.value) : null;
    if (sec && sec.id === 'originals' && !confirm('Увага! Обрано першу плитку "Оригінали". Додати картини саме туди? (Скасувати — якщо хочете створити нову експозицію)')) {
      statusEl.textContent = 'Скасовано. Введіть назву нової експозиції у поле вище.'; return;
    }
    if (!sec) { statusEl.textContent = 'Спочатку оберіть або створіть експозицію!'; return; }
    const allWebp = Array.from(fileList).every(f => f.type === 'image/webp' || f.name.toLowerCase().endsWith('.webp')); statusEl.textContent = allWebp ? 'Зчитування готових WebP...' : 'Конвертація у WebP...';
    const sortedFiles = Array.from(fileList).filter(f => f.type.startsWith('image/')).sort((a, b) => a.name.localeCompare(b.name, 'uk', { numeric: true }));
    const webps = await filesToWebp(sortedFiles);
    if (!sec.customImages) {
      sec.customImages = Array.from({ length: sec.artworksCount || 0 }, (_, i) => `./${sec.folder}/${i + 1}.webp`);
    }
    sec.titles = Array.isArray(sec.titles) ? sec.titles : [];
    const extractedTitles = sortedFiles.map(f => cleanFileTitle(f.name, artist.artist));
    sec.titles.push(...extractedTitles);
    sec.customImages.push(...webps);
    sec.artworksCount = sec.customImages.length;
    if (sec.artworksCount > 0) sec.coverImage = sec.customImages[0];
    saveData(data);
    refreshUI(artist.id, sec.id);
    statusEl.textContent = `Додано ${webps.length} картин!`;
  }

  let explicitHallDelete = false;
  gear.onclick = async () => {
    try {
      const cached = JSON.parse(localStorage.getItem('studio_exhibitions_data') || 'null');
      const hasUnsaved = Array.isArray(cached) && cached.some(a => a.customTileData || (a.sections || []).some(s => (s.customImages || []).some(u => String(u).startsWith('data:'))));
      if (!hasUnsaved) {
        const res = await fetch('./gallery-data.js?nocache=' + Date.now());
        if (res.ok) {
          const txt = await res.text();
          const cleaned = txt.replace(/^\s*(export\s+|window\.)?(const|let|var)?\s*EXHIBITIONS_DATA\s*=\s*/, '').replace(/;\s*$/, '');
          const liveData = JSON.parse(cleaned);
          if (Array.isArray(liveData) && liveData.length) {
            localStorage.setItem('studio_exhibitions_data', JSON.stringify(liveData));
          }
        }
      }
    } catch (e) {}
    const authed = !!localStorage.getItem('adminPin');
    document.getElementById('adm-auth').style.display = authed ? 'none' : 'block';
    document.getElementById('adm-workspace').style.display = authed ? 'block' : 'none';
    statusEl.textContent = '';
    if (authed) refreshUI();
    modal.classList.add('open');
  };

  document.getElementById('adm-x').onclick = () => { modal.classList.remove('open'); location.reload(); };
  artistSel.onchange = () => refreshUI(artistSel.value);
  expSel.onchange = () => renderThumbs();
  document.getElementById('adm-eye').onclick = () => { const p = document.getElementById('adm-pwd'); p.type = p.type === 'password' ? 'text' : 'password'; }; document.getElementById('adm-login-btn').onclick = async () => {
    const pass = document.getElementById('adm-pwd').value.trim();
    if (!pass) return;
    statusEl.textContent = 'Перевірка ПІН-коду на Render...';
    try {
      const r = await fetch(`${BACKEND_URL}/api/verify-admin`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPin: pass })
      });
      if (r.ok) {
        localStorage.setItem('adminPin', pass);
        gear.classList.add('authed');
        document.getElementById('adm-auth').style.display = 'none';
        document.getElementById('adm-workspace').style.display = 'block';
        refreshUI();
        statusEl.textContent = 'Доступ підтверджено!';
      } else { statusEl.textContent = 'Невірний ПІН-код.'; }
    } catch { statusEl.textContent = 'Сервер Render прокидається, спробуйте за 10 сек.'; }
  };

  document.getElementById('adm-add-artist').onclick = () => {
    const name = document.getElementById('adm-new-artist-name').value.trim();
    const id = document.getElementById('adm-new-artist-id').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!name || !id) { statusEl.textContent = 'Вкажіть ім’я та ID латиницею!'; return; }
    const data = getData();
    if (data.some(a => a.id === id)) { statusEl.textContent = 'Художник із таким ID вже існує!'; return; }
    data.push({
      id, artist: name, category: 'Нова зала', subtitle: `Персональна виставкова зала: ${name}.`,
      folder: `images/${id}`, tileImage: `${id}title.webp`, pageUrl: `${id}.html`,
      glowColor: 'rgba(212, 175, 55, 0.55)', sections: []
    });
    saveData(data);
    refreshUI(id);
    const wb = document.getElementById('adm-wiki-fill-btn');
    if (wb) setTimeout(() => wb.click(), 120);
    statusEl.textContent = `Художника «${name}» додано! Скопіюйте hall-template.html?v=2026-11-30 у ${id}.html.`;
  };

  const _cp=document.getElementById("adm-edit-artist-color"); if(_cp){_cp.oninput=(e)=>{const h=e.target.value,r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16),gi=document.getElementById("adm-edit-artist-glow");if(gi)gi.value=`rgba(${r}, ${g}, ${b}, 0.55)`;};} const _sm=document.getElementById("adm-save-artist-meta"); if(_sm){_sm.onclick=()=>{const d=getData(),a=d.find(x=>x.id===artistSel.value);if(!a)return;const nn=document.getElementById("adm-edit-artist-name").value.trim(),nc=document.getElementById("adm-edit-artist-cat").value.trim(),ns=document.getElementById("adm-edit-artist-sub").value.trim(),ng=document.getElementById("adm-edit-artist-glow").value.trim();if(!nn){statusEl.style.color="#f87171";statusEl.textContent="Введіть імʼя художника!";return;}a.artist=nn;a.category=nc||a.category;a.subtitle=ns||a.subtitle;if(ng)a.glowColor=ng;saveData(d);refreshUI(a.id,expSel.value);statusEl.style.color="#4ade80";statusEl.textContent="Параметри зали збережено!";};} const _se=document.getElementById("adm-save-exp-meta"); if(_se){_se.onclick=()=>{const d=getData(),a=d.find(x=>x.id===artistSel.value),s=a&&a.sections?a.sections.find(x=>x.id===expSel.value):null;if(!s){statusEl.textContent="Оберіть експозицію!";return;}const b=document.getElementById("adm-edit-exp-badge").value.trim(),t=document.getElementById("adm-edit-exp-title").value.trim(),ds=document.getElementById("adm-edit-exp-desc").value.trim();if(!t){statusEl.style.color="#f87171";statusEl.textContent="Введіть назву експозиції!";return;}s.badge=b;s.title=t;s.desc=ds;saveData(d);refreshUI(a.id,s.id);statusEl.style.color="#4ade80";statusEl.textContent="Експозицію оновлено!";};} document.getElementById("adm-del-artist").onclick=()=>{const d=getData(),a=d.find(x=>x.id===artistSel.value);if(!a)return;const typed=prompt(`УВАГА! Видалити всю залу ${a.artist} (ID: ${a.id})?\nВведіть точний ID зали (${a.id}):`);if(typed===null)return;if(typed.trim()!==a.id){statusEl.style.color="#f87171";statusEl.textContent="Скасовано: невірний ID.";return;}explicitHallDelete = true;saveData(d.filter(x=>x.id!==a.id));refreshUI();statusEl.style.color="#fbbf24";statusEl.textContent="Залу видалено!";}; if(false){
    const id = artistSel.value;
    if (!id || !confirm('Видалити сторінку цього художника зі списку?')) return;
    saveData(getData().filter(a => a.id !== id));
    refreshUI();
    statusEl.textContent = 'Художника видалено.';
  };

  document.getElementById('adm-add-exp').onclick = () => {
    const title = document.getElementById('adm-new-exp-title').value.trim();
    let rawFolder = document.getElementById('adm-new-exp-folder').value.trim().replace(/^\/+|\/+$/g, '');
    if (!title) { statusEl.style.color = '#f87171'; statusEl.textContent = 'Введіть назву нової експозиції у поле зліва!'; document.getElementById('adm-new-exp-title').focus(); return; } if (!rawFolder) { const n = (getData().find(a => a.id === artistSel.value)?.sections || []).filter(s => s.id !== 'originals').length + 1; rawFolder = 'pov' + n; }
    const data = getData();
    const artist = data.find(a => a.id === artistSel.value);
    if (!artist) return;
    const basePrefix = `images/${artist.id}/`;
    const folder = rawFolder.startsWith(basePrefix) ? rawFolder : basePrefix + rawFolder.split('/').pop();
    if (!artist.sections) artist.sections = [];
    const newId = 'exp-' + Date.now();
    artist.sections.push({
      id: newId, badge: 'POV', title, desc: 'Кураторська експозиція.',
      folder, coverImage: `${folder}/1.webp`, artworksCount: 0, glowColor: 'rgba(56, 189, 248, 0.55)'
    });
    saveData(data);
    refreshUI(artist.id, newId);
    statusEl.textContent = 'Нову експозицію додано!';
  };

  document.getElementById("adm-del-exp").onclick=()=>{const d=getData(),a=d.find(x=>x.id===artistSel.value),s=a&&a.sections?a.sections.find(x=>x.id===expSel.value):null;if(!a||!s)return;if(!confirm(`Видалити експозицію «${s.title}» (${s.artworksCount||0})?`))return;a.sections=a.sections.filter(x=>x.id!==s.id);saveData(d);refreshUI(a.id);statusEl.style.color="#fbbf24";statusEl.textContent="Експозицію видалено!";}; if(false){
    const data = getData();
    const artist = data.find(a => a.id === artistSel.value);
    if (!artist || !expSel.value || !confirm('Видалити цю експозицію?')) return;
    artist.sections = artist.sections.filter(s => s.id !== expSel.value);
    saveData(data);
    refreshUI(artist.id);
    statusEl.textContent = 'Експозицію видалено.';
  };

  const dz = document.getElementById('adm-dropzone'), fi = document.getElementById('adm-file-input');
  dz.onclick = () => fi.click(); document.getElementById("adm-add-pics").onclick = () => fi.click();

  const folderInput = document.getElementById('adm-folder-input');
  document.getElementById('adm-preview-folder').onclick = () => {
    folderInput.value = '';
    folderInput.click();
  };

  folderInput.onchange = (e) => {
    const rawFiles = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
    if (!rawFiles.length) {
      statusEl.textContent = 'У вибраній папці не знайдено зображень.';
      return;
    }
    rawFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

    const oldOv = document.getElementById('adm-full-preview-overlay');
    if (oldOv) oldOv.remove();

    const ov = document.createElement('div');
    ov.id = 'adm-full-preview-overlay';
    ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;background:#07090e;z-index:99999;overflow-y:auto;font-family:"Segoe UI",system-ui,sans-serif;color:#f4f1ea;padding-bottom:80px;';
    ov.innerHTML = `
      <style>
        #adm-full-preview-overlay .fp-bar {
          position:sticky;top:0;z-index:10;background:rgba(11,15,25,0.96);backdrop-filter:blur(10px);
          border-bottom:1px solid rgba(212,175,55,0.4);padding:14px 24px;
          display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;
        }
        #adm-full-preview-overlay .fp-title { font-size:1.1rem;color:#d4af37;font-weight:500; }
        #adm-full-preview-overlay .fp-cnt { font-size:0.95rem;color:#4ade80;font-weight:600;margin-left:12px; }
        #adm-full-preview-overlay .fp-acts { display:flex;gap:10px;align-items:center;flex-wrap:wrap; }
        #adm-full-preview-overlay .fp-btn {
          padding:10px 18px;border-radius:8px;font-weight:600;font-size:0.85rem;
          text-transform:uppercase;cursor:pointer;transition:0.2s;border:1px solid transparent;
        }
        #adm-full-preview-overlay .fp-sec { background:transparent;color:#d4af37;border-color:rgba(212,175,55,0.5); }
        #adm-full-preview-overlay .fp-sec:hover { background:rgba(212,175,55,0.12); }
        #adm-full-preview-overlay .fp-close { background:rgba(239,68,68,0.18);color:#f87171;border-color:rgba(239,68,68,0.45); }
        #adm-full-preview-overlay .fp-close:hover { background:#ef4444;color:#fff; }
        #adm-full-preview-overlay .fp-pub {
          background:#22c55e;color:#04130a;border-color:#4ade80;box-shadow:0 0 18px rgba(34,197,94,0.45);
        }
        #adm-full-preview-overlay .fp-pub:hover { background:#4ade80;box-shadow:0 0 26px rgba(74,222,128,0.8);transform:translateY(-1px); }
        #adm-full-preview-overlay .fp-pub:disabled { opacity:0.4;cursor:not-allowed;transform:none;box-shadow:none; }
        #adm-full-preview-overlay .fp-grid {
          display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px;padding:22px 24px;
        }
        #adm-full-preview-overlay .fp-card {
          position:relative;background:#0e121c;border-radius:12px;overflow:hidden;
          border:3px solid rgba(255,255,255,0.12);cursor:pointer;transition:0.2s ease;display:flex;flex-direction:column;
        }
        #adm-full-preview-overlay .fp-card:hover { transform:translateY(-3px);border-color:rgba(255,255,255,0.35); }
        #adm-full-preview-overlay .fp-card.selected {
          border-color:#22c55e;box-shadow:0 0 18px rgba(34,197,94,0.55),inset 0 0 12px rgba(34,197,94,0.2);
        }
        #adm-full-preview-overlay .fp-card img { width:100%;aspect-ratio:1;object-fit:cover;display:block;background:#000; }
        #adm-full-preview-overlay .fp-chk {
          position:absolute;top:10px;left:10px;width:22px;height:22px;accent-color:#22c55e;cursor:pointer;z-index:2;
        }
        #adm-full-preview-overlay .fp-num {
          position:absolute;top:10px;right:10px;background:rgba(0,0,0,0.78);color:#d4af37;font-size:0.78rem;padding:2px 7px;border-radius:6px;
        }
        #adm-full-preview-overlay .fp-name {
          padding:8px 10px;font-size:0.8rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
          background:#0b0e17;border-top:1px solid rgba(255,255,255,0.06);
        }
        #adm-full-preview-overlay .fp-card.selected .fp-name { color:#86efac; }
      </style>
      <div class="fp-bar">
        <div>
          <span class="fp-title">Попередній перегляд картин (v7)</span>
          <span class="fp-cnt" id="fp-sel-count">Обрано: 0 з 0</span>
        </div>
        <div class="fp-acts">
          <button type="button" class="fp-btn fp-sec" id="fp-toggle-all">Зняти / Виділити всі</button>
          <button type="button" class="fp-btn fp-pub" id="fp-publish">Публікувати на сайті</button>
          <button type="button" class="fp-btn fp-close" id="fp-cancel">Закрити</button>
        </div>
      </div>
      <div class="fp-grid" id="fp-grid"></div>
    `;
    document.body.appendChild(ov);

    const grid = ov.querySelector('#fp-grid');
    const countEl = ov.querySelector('#fp-sel-count');
    const pubBtn = ov.querySelector('#fp-publish');
    const selected = new Set();
    const objectUrls = [];

    function cleanupAndClose() {
      objectUrls.forEach(u => URL.revokeObjectURL(u));
      ov.remove();
    }

    function updateCounter() {
      countEl.textContent = `Обрано: ${selected.size} з ${rawFiles.length}`;
      pubBtn.disabled = selected.size === 0;
    }

    rawFiles.forEach((file, idx) => {
      const url = URL.createObjectURL(file);
      objectUrls.push(url);
      const card = document.createElement('div');
      card.className = 'fp-card';
      card.innerHTML = `<input type="checkbox" class="fp-chk"><span class="fp-num">#${idx + 1}</span><img src="${url}" loading="lazy"><div class="fp-name" title="${file.name}">${file.name}</div>`;
      const cb = card.querySelector('.fp-chk');
      card.addEventListener('click', (ev) => {
        if (ev.target !== cb) cb.checked = !cb.checked;
        if (cb.checked) { selected.add(idx); card.classList.add('selected'); }
        else { selected.delete(idx); card.classList.remove('selected'); }
        updateCounter();
      });
      grid.appendChild(card);
    });

    updateCounter();

    ov.querySelector('#fp-toggle-all').onclick = () => {
      const selectAll = selected.size < rawFiles.length;
      grid.querySelectorAll('.fp-card').forEach((card, idx) => {
        const cb = card.querySelector('.fp-chk');
        cb.checked = selectAll;
        if (selectAll) { selected.add(idx); card.classList.add('selected'); }
        else { selected.delete(idx); card.classList.remove('selected'); }
      });
      updateCounter();
    };

    ov.querySelector('#fp-cancel').onclick = cleanupAndClose;

    pubBtn.onclick = async () => {
      const chosen = rawFiles.filter((_, idx) => selected.has(idx));
      if (!chosen.length) return;
      cleanupAndClose();
      await handleUpload(chosen);
      const exportBtn = document.getElementById('adm-export-all');
      if (exportBtn) exportBtn.click();
    };
  };
  fi.onchange = e => handleUpload(e.target.files);
  dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); };
  dz.ondragleave = () => dz.classList.remove('over');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); handleUpload(e.dataTransfer.files); };

  document.getElementById('adm-select-all').onclick = () => {
    const boxes = thumbsGrid.querySelectorAll('input[type="checkbox"]');
    const allChecked = Array.from(boxes).every(b => b.checked);
    boxes.forEach(b => b.checked = !allChecked);
  };

  document.getElementById('adm-del-pics').onclick = () => {
    const checked = Array.from(thumbsGrid.querySelectorAll('input:checked')).map(b => parseInt(b.dataset.idx, 10));
    if (!checked.length) { statusEl.textContent = 'Позначте чекбоксами картини для видалення.'; return; }
    const data = getData();
    const artist = data.find(a => a.id === artistSel.value);
    const sec = artist && artist.sections ? artist.sections.find(s => s.id === expSel.value) : null;
    if (!sec) return;
    if (!sec.customImages) sec.customImages = Array.from({ length: sec.artworksCount }, (_, i) => `./${sec.folder}/${i + 1}.webp`);
    sec.customImages = sec.customImages.filter((_, idx) => !checked.includes(idx));
    sec.artworksCount = sec.customImages.length;
    saveData(data);
    refreshUI(artist.id, sec.id);
    statusEl.textContent = `Видалено ${checked.length} картин.`;
  };

  document.getElementById('adm-export-all').onclick = async () => {
    const adminPin = localStorage.getItem('adminPin') || '';
    if (!adminPin) { statusEl.textContent = 'Потрібна повторна авторизація!'; return; }
    statusEl.textContent = 'Підготовка та публікація файлів у GitHub...';

    const clean = JSON.parse(JSON.stringify(getData()));
    const filesToUpload = [];
    let tplHtml = '';
    try { const tRes = await fetch('./hall-template.html?v=2026-11-30'); if (tRes.ok) tplHtml = await tRes.text(); } catch {}

    clean.forEach(a => {
      if (tplHtml && a.pageUrl && a.pageUrl !== '#') {
        const customHtml = tplHtml
          .replace(/Магічний світ українського наїву: автентична спадщина та сучасні візуальні переосмислення\./g, a.subtitle || ('Персональна цифрова галерея: ' + a.artist)).replace(/Магічний світ українського наїву: автентична спадщина та сучасні візуальні переосмислення\./g, a.subtitle || ('Персональна цифрова галерея: ' + a.artist))
          .replace(/\{\{ARTIST_NAME\}\}/g, a.artist)
          .replace(/\{\{ARTIST_CAT\}\}/g, a.category || 'Цифрова галерея')
          .replace(/\{\{ARTIST_SUB\}\}/g, a.subtitle || ('Персональна цифрова галерея: ' + a.artist))
          .replace(/\{\{ARTIST_BIO\}\}/g, a.bio || a.subtitle || ('Персональна цифрова галерея: ' + a.artist))
          .replace(/\{\{PAGE_URL\}\}/g, a.pageUrl)
          .replace(/\{\{TILE_PATH\}\}/g, a.folder + '/' + (a.tileImage || (a.id + 'title.webp')));
        const b64Page = btoa(unescape(encodeURIComponent(customHtml)));
        filesToUpload.push({ path: a.pageUrl, contentBase64: b64Page });
      }
      if (a.customTileData && a.customTileData.startsWith('data:image/webp')) {
        const b64Tile = a.customTileData.split(',').pop();
        const tileFileName = a.tileImage || (a.id + 'title.webp');
        filesToUpload.push({ path: a.folder + '/' + tileFileName, contentBase64: b64Tile });
        delete a.customTileData;
      }
      (a.sections || []).forEach(s => {
        if (s.customImages) {
          s.customImages.forEach((src, i) => {
            if (src.startsWith('data:image/webp')) {
              const b64 = src.split(',').pop();
              filesToUpload.push({ path: `${s.folder}/${i + 1}.webp`, contentBase64: b64 });
            }
          });
          delete s.customImages;
          s.coverImage = `${s.folder}/1.webp`;
        }
      });
    });

    const jsText = 'const EXHIBITIONS_DATA = ' + JSON.stringify(clean, null, 2) + ';\n';
    const b64Js = btoa(unescape(encodeURIComponent(jsText)));
    filesToUpload.push({ path: 'gallery-data.js', contentBase64: b64Js });

    try {
      const res = await fetch(`${BACKEND_URL}/api/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPin, allowDelete: explicitHallDelete, files: filesToUpload, commitMessage: 'Публікація через Адмін-студію 4i4' })
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Помилка сервера');
      saveData(clean);
      statusEl.textContent = `Успішно опубліковано (${out.count} файлів)! Сайт оновиться за 30–40 сек.`;
    } catch (err) {
      statusEl.textContent = 'Помилка публікації: ' + err.message;
    }
  };

  document.getElementById('adm-logout').onclick = () => {
    localStorage.removeItem('adminPin');
    gear.classList.remove('authed');
    modal.classList.remove('open');
  };

  let lastGeneratedArtPrompt = '';
  let customAiRefs = [];

  function buildAutoTilePrompt(artist) {
    if (!artist) return '';
    if (lastGeneratedArtPrompt && lastGeneratedArtPrompt.includes(artist.artist)) return lastGeneratedArtPrompt;
    const cat = document.getElementById('adm-edit-artist-cat')?.value || artist.category || '';
    const sub = document.getElementById('adm-edit-artist-sub')?.value || artist.subtitle || '';
    const expTitles = (artist.sections || []).map(s => s.title).filter(Boolean).join(', ');
    return 'Museum digital exhibition cover tile art inspired by Ukrainian painter ' + artist.artist +
      (cat ? ' (' + cat + ')' : '') + '. ' +
      (sub ? 'Theme: ' + sub + '. ' : '') +
      (expTitles ? 'Collections: ' + expTitles + '. ' : '') +
      'Ornate dark gallery framing, rich painterly textures, symbolic Ukrainian modernist & folk motifs, dramatic museum lighting, vertical 3:4 composition, masterpiece quality, strictly no text, no letters, no watermarks.';
  }

  function renderAiRefs(artist) {
    const grid = document.getElementById('adm-ai-refs-grid');
    if (!grid || !artist) return;
    grid.innerHTML = '';
    const candidates = [];
    (artist.sections || []).forEach(sec => {
      const cnt = Math.min(sec.artworksCount || 0, 6);
      for (let i = 0; i < cnt; i++) {
        const src = (sec.customImages && sec.customImages[i]) || ('./' + sec.folder + '/' + (i + 1) + '.webp');
        candidates.push(src);
      }
    });
    customAiRefs.forEach(src => candidates.unshift(src));

    if (!candidates.length) {
      grid.innerHTML = '<span style="font-size:0.75rem;color:#64748b;">Немає завантажених картин у залі — генерація піде за описом.</span>';
      return;
    }

    candidates.slice(0, 12).forEach((src, idx) => {
      const wrap = document.createElement('label');
      wrap.style.cssText = 'position:relative;width:48px;height:48px;border-radius:6px;overflow:hidden;border:1px solid rgba(56,189,248,0.4);cursor:pointer;flex-shrink:0;';
      wrap.innerHTML = '<img src="' + src + '" style="width:100%;height:100%;object-fit:cover;"><input type="checkbox" class="adm-ai-ref-chk" value="' + src + '" ' + (idx === 0 && customAiRefs.length ? 'checked' : '') + ' style="position:absolute;top:2px;left:2px;accent-color:#22c55e;">';
      grid.appendChild(wrap);
    });
  }

  async function urlToDataUrl(url) {
    if (url.startsWith('data:')) return url;
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise(r => {
      const fr = new FileReader();
      fr.onload = () => r(fr.result);
      fr.readAsDataURL(blob);
    });
  }

  const wikiFillBtn = document.getElementById('adm-wiki-fill-btn');
  if (wikiFillBtn) {
    wikiFillBtn.onclick = async () => {
      const adminPin = localStorage.getItem('adminPin') || '';
      const nameVal = document.getElementById('adm-edit-artist-name')?.value.trim();
      if (!nameVal) { statusEl.textContent = 'Вкажіть імʼя художника!'; return; }
      wikiFillBtn.disabled = true;
      statusEl.style.color = '#38bdf8';
      statusEl.textContent = 'Пошук у Вікіпедії та формування кураторського опису...';
      try {
        const r = await fetch(BACKEND_URL + '/api/artist-wiki-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminPin, artistName: nameVal })
        });
        const out = await r.json();
        if (!r.ok) throw new Error(out.error || 'Помилка запиту');
        const catEl = document.getElementById('adm-edit-artist-cat');
        const subEl = document.getElementById('adm-edit-artist-sub');
        const prEl = document.getElementById('adm-ai-prompt');
        if (catEl && out.category) catEl.value = out.category;
        if (subEl && out.subtitle) subEl.value = out.subtitle;
        if (out.bio) { const d = getData(); const curA = d.find(x => x.id === artistSel.value); if (curA) { curA.bio = out.bio; saveData(d); } }
        if (out.imagePrompt) {
          lastGeneratedArtPrompt = out.imagePrompt;
          if (prEl) prEl.value = out.imagePrompt;
        }
        statusEl.style.color = '#4ade80';
        statusEl.textContent = 'Дані підтягнуто з джерела «' + (out.source || nameVal) + '»! Відредагуйте за потреби та збережіть.';
      } catch (e) {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Помилка автоопису: ' + e.message;
      } finally {
        wikiFillBtn.disabled = false;
      }
    };
  }

  const aiToggleBtn = document.getElementById('adm-ai-tile-toggle');
  const aiTileBox = document.getElementById('adm-ai-tile-box');
  if (aiToggleBtn && aiTileBox) {
    aiToggleBtn.onclick = () => {
      const isOpen = aiTileBox.style.display === 'block';
      aiTileBox.style.display = isOpen ? 'none' : 'block';
      if (!isOpen) {
        const artist = getData().find(a => a.id === artistSel.value);
        const prEl = document.getElementById('adm-ai-prompt');
        if (prEl && !prEl.value.trim()) prEl.value = buildAutoTilePrompt(artist);
        renderAiRefs(artist);
      }
    };
  }

  const aiRefPromptBtn = document.getElementById('adm-ai-refresh-prompt');
  if (aiRefPromptBtn) {
    aiRefPromptBtn.onclick = () => {
      lastGeneratedArtPrompt = '';
      const artist = getData().find(a => a.id === artistSel.value);
      const prEl = document.getElementById('adm-ai-prompt');
      if (prEl) prEl.value = buildAutoTilePrompt(artist);
    };
  }

  const aiAddRefBtn = document.getElementById('adm-ai-add-ref');
  const aiRefFileInp = document.getElementById('adm-ai-ref-file');
  if (aiAddRefBtn && aiRefFileInp) {
    aiAddRefBtn.onclick = () => { aiRefFileInp.value = ''; aiRefFileInp.click(); };
    aiRefFileInp.onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      let [webp] = await filesToWebp([file]);
      if (webp && document.getElementById('adm-ai-burn-text')?.checked !== false) {
        const tName = document.getElementById('adm-edit-artist-name')?.value.trim() || artist.artist || '';
        const tCat = document.getElementById('adm-edit-artist-cat')?.value.trim() || artist.category || '';
        if (typeof burnTitleOnWebp === 'function') webp = await burnTitleOnWebp(webp, tName, tCat, true);
      }
      if (webp) {
        customAiRefs.push(webp);
        const artist = getData().find(a => a.id === artistSel.value);
        renderAiRefs(artist);
      }
    };
  }

  const aiGenBtn = document.getElementById('adm-ai-generate-btn');
  if (aiGenBtn) {
    aiGenBtn.onclick = async () => {
      const adminPin = localStorage.getItem('adminPin') || '';
      const data = getData();
      const artist = data.find(a => a.id === artistSel.value);
      if (!artist) { statusEl.textContent = 'Оберіть залу художника!'; return; }
      const prompt = document.getElementById('adm-ai-prompt')?.value.trim() || buildAutoTilePrompt(artist);
      const checkedUrls = Array.from(document.querySelectorAll('.adm-ai-ref-chk:checked')).map(c => c.value).slice(0, 3);

      aiGenBtn.disabled = true;
      statusEl.style.color = '#38bdf8';
      statusEl.textContent = 'AI створює унікальну титульну плитку (10–20 сек)...';
      try {
        const refDataUrls = [];
        for (const u of checkedUrls) {
          try { refDataUrls.push(await urlToDataUrl(u)); } catch {}
        }
        const r = await fetch(BACKEND_URL + '/api/generate-tile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminPin, prompt, references: refDataUrls })
        });
        const out = await r.json();
if (!r.ok || !out.dataUrl) throw new Error(out.error || 'Не вдалося згенерувати зображення');
const rawBlob = await (await fetch(out.dataUrl)).blob();
const rawFile = new File([rawBlob], 'ai-tile.png', { type: rawBlob.type || 'image/png' });
let [webpTile] = await filesToWebp([rawFile]);
        if (webpTile && document.getElementById('adm-ai-burn-text')?.checked) {
          const tName = document.getElementById('adm-edit-artist-name')?.value.trim() || artist.artist || '';
          const tCat = document.getElementById('adm-edit-artist-cat')?.value.trim() || artist.category || '';
          webpTile = await burnTitleOnWebp(webpTile, tName, tCat, !!document.getElementById('adm-ai-burn-text')?.checked);
        }
if (!webpTile) throw new Error('Помилка конвертації у WebP');
artist.tileImage = artist.id + 'title.webp';
artist.customTileData = webpTile;
saveData(data);
refreshTilePreview(artist);
statusEl.style.color = '#4ade80';
statusEl.textContent = '✨ AI-плитку створено (' + (out.engine || 'AI') + ')! Натисніть «Опублікувати на сайт».';
} catch (e) {
statusEl.style.color = '#f87171';
statusEl.textContent = 'Помилка генерації: ' + e.message;
} finally {
aiGenBtn.disabled = false;
}
};
}


  // --- Повний попередній перегляд титульної плитки ---
  const tilePreviewBtn = document.getElementById('adm-tile-preview-btn');
  const tileThumbEl = document.getElementById('adm-tile-preview');
  function openTileFullPreview() {
    const artist = getData().find(a => a.id === artistSel.value);
    if (!artist) return;
    const src = artist.customTileData || ('./' + artist.folder + '/' + artist.tileImage);
    const glow = document.getElementById('adm-edit-artist-glow')?.value || artist.glowColor || 'rgba(212,175,55,0.55)';
    const title = document.getElementById('adm-edit-artist-name')?.value || artist.artist || '';
    const cat = document.getElementById('adm-edit-artist-cat')?.value || artist.category || '';

    let ov = document.getElementById('adm-tile-full-modal');
    if (ov) ov.remove();
    ov = document.createElement('div');
    ov.id = 'adm-tile-full-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(2,4,10,0.9);backdrop-filter:blur(10px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;cursor:pointer;';
    ov.innerHTML =
      '<div style="position:relative;width:min(360px,85vw);aspect-ratio:3/4;border-radius:18px;overflow:hidden;border:2px solid #d4af37;box-shadow:0 0 45px ' + glow + ';background:#090d16;">' +
        '<img src="' + src + '" style="width:100%;height:100%;object-fit:cover;display:block;">' +
      '</div>' +
      '<div style="margin-top:14px;color:#94a3b8;font-size:0.85rem;">Натисніть будь-де, щоб закрити превʼю</div>';
    ov.onclick = () => ov.remove();
    document.body.appendChild(ov);
  }
  if (tilePreviewBtn) tilePreviewBtn.onclick = openTileFullPreview;
  if (tileThumbEl) { tileThumbEl.style.cursor = 'pointer'; tileThumbEl.title = 'Натисніть для повного перегляду'; tileThumbEl.onclick = openTileFullPreview; }


  async function burnTitleOnWebp(webpDataUrl, title, category, addText = true) {
    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.width || 768;
        const h = img.height || 1024;
        const cropH = Math.round(h * 0.94);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, cropH, 0, 0, w, h);

        if (addText && title) {
          const grad = ctx.createLinearGradient(0, h * 0.56, 0, h);
          grad.addColorStop(0, 'rgba(4, 6, 12, 0)');
          grad.addColorStop(0.55, 'rgba(4, 6, 12, 0.76)');
          grad.addColorStop(1, 'rgba(4, 6, 12, 0.97)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, h * 0.56, w, h * 0.44);

          const padX = Math.round(w * 0.07);
          const maxW = w - padX * 2;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';

          const titleSize = Math.round(w * 0.068);
          ctx.font = '700 ' + titleSize + 'px "Segoe UI", system-ui, sans-serif';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(title, w / 2, h - Math.round(h * 0.055), maxW);

          if (category) {
            const catSize = Math.round(w * 0.028);
            ctx.font = '600 ' + catSize + 'px "Segoe UI", system-ui, sans-serif';
            ctx.fillStyle = '#d4af37';
            ctx.fillText(category.toUpperCase(), w / 2, h - Math.round(h * 0.055) - titleSize - 10, maxW);
          }
        }

        resolve(c.toDataURL('image/webp', 0.9));
      };
      img.onerror = () => resolve(webpDataUrl);
      img.src = webpDataUrl;
    });
  }

  const stampNowBtn = document.getElementById('adm-ai-stamp-now');
  if (stampNowBtn) {
    stampNowBtn.onclick = async () => {
      const data = getData();
      const artist = data.find(a => a.id === artistSel.value);
      if (!artist) return;
      const src = artist.customTileData || ('./' + artist.folder + '/' + artist.tileImage);
      try {
        const dataUrl = await urlToDataUrl(src);
        const tName = document.getElementById('adm-edit-artist-name')?.value.trim() || artist.artist || '';
        const tCat = document.getElementById('adm-edit-artist-cat')?.value.trim() || artist.category || '';
        const withTxt = !!document.getElementById('adm-ai-burn-text')?.checked;
        const stamped = await burnTitleOnWebp(dataUrl, tName, tCat, withTxt);
        artist.tileImage = artist.id + 'title_' + Date.now().toString().slice(-5) + '.webp';
        artist.customTileData = stamped;
        saveData(data);
        refreshTilePreview(artist);
        statusEl.style.color = '#4ade80';
        statusEl.textContent = '✓ Вотермарку обрізано, напис накладено! Натисніть «Опублікувати на сайт».';
      } catch (e) {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Помилка обробки плитки: ' + e.message;
      }
    };
  }

  const expAiBtn = document.getElementById('adm-exp-ai-desc');
  if (expAiBtn) {
    expAiBtn.onclick = async () => {
      const adminPin = localStorage.getItem('adminPin') || '';
      const artist = getData().find(a => a.id === artistSel.value);
      const secTitle = document.getElementById('adm-edit-exp-title')?.value.trim() || 'Експозиція';
      if (!artist) return;
      expAiBtn.disabled = true;
      statusEl.style.color = '#38bdf8';
      statusEl.textContent = 'AI формує кураторський опис експозиції...';
      try {
        const r = await fetch(BACKEND_URL + '/api/artist-wiki-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminPin, artistName: artist.artist + ' (' + secTitle + ')' })
        });
        const out = await r.json();
        if (!r.ok) throw new Error(out.error || 'Помилка запиту');
        const descInp = document.getElementById('adm-edit-exp-desc');
        if (descInp && out.subtitle) descInp.value = out.subtitle;
        statusEl.style.color = '#4ade80';
        statusEl.textContent = '✓ Опис експозиції згенеровано! Натисніть «Оновити експозицію».';
      } catch (e) {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Помилка: ' + e.message;
      } finally {
        expAiBtn.disabled = false;
      }
    };
  }


  const aiTitlesBtn = document.getElementById('adm-ai-titles-btn');
  if (aiTitlesBtn) {
    aiTitlesBtn.onclick = async () => {
      const adminPin = localStorage.getItem('adminPin') || '';
      const data = getData();
      const artist = data.find(a => a.id === artistSel.value);
      const sec = artist?.sections?.find(s => s.id === expSel.value);
      if (!artist || !sec || !sec.artworksCount) {
        statusEl.textContent = 'Оберіть експозицію з картинами!';
        return;
      }
      aiTitlesBtn.disabled = true;
      statusEl.style.color = '#38bdf8';
      statusEl.textContent = 'AI генерує назви для ' + sec.artworksCount + ' картин...';
      try {
        const r = await fetch(BACKEND_URL + '/api/generate-artwork-titles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adminPin,
            artistName: artist.artist,
            sectionTitle: sec.title || 'оригінали',
            count: sec.artworksCount
          })
        });
        const out = await r.json();
        if (!r.ok || !Array.isArray(out.titles)) throw new Error(out.error || 'Помилка генерації назв');
        sec.titles = out.titles;
        saveData(data);
        renderThumbs();
        statusEl.style.color = '#4ade80';
        statusEl.textContent = '✨ Згенеровано назви для ' + out.titles.length + ' картин! Натисніть «Опублікувати на сайт».';
      } catch (e) {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Помилка назв: ' + e.message;
      } finally {
        aiTitlesBtn.disabled = false;
      }
    };
  }


  function cleanFileTitle(fileName, artistName) {
    let base = String(fileName || '').replace(/\.[^.]+$/, '');
    if (artistName) {
      const escA = artistName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      base = base.replace(new RegExp('\\s*[-–—]\\s*' + escA + '.*$', 'i'), '');
    }
    base = base.replace(/\s*[-–—]\s*[А-ЯІЇЄҐ][а-яіїєґ']+\s+[А-ЯІЇЄҐ][а-яіїєґ']+.*$/, '');
    return base.trim();
  }

  const folderNamesBtn = document.getElementById('adm-folder-names-btn');
  const folderNamesInp = document.getElementById('adm-folder-names-inp');
  if (folderNamesBtn && folderNamesInp) {
    folderNamesBtn.onclick = () => { folderNamesInp.value = ''; folderNamesInp.click(); };
    folderNamesInp.onchange = (e) => {
      const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/')).sort((a, b) => a.name.localeCompare(b.name, 'uk', { numeric: true }));
      if (!files.length) return;
      const data = getData();
      const artist = data.find(a => a.id === artistSel.value);
      const sec = artist?.sections?.find(s => s.id === expSel.value);
      if (!artist || !sec) { statusEl.textContent = 'Оберіть експозицію!'; return; }
      sec.titles = files.map(f => cleanFileTitle(f.name, artist.artist));
      saveData(data);
      renderThumbs();
      statusEl.style.color = '#4ade80';
      statusEl.textContent = '📂 Підтягнуто ' + sec.titles.length + ' реальних назв із файлів! Натисніть «Опублікувати на сайт».';
    };
  }


  // === МОДУЛЬ "РЕМЕЙК-СТУДІЯ" ===
  const remakeBtn = document.getElementById('adm-remake-btn');
  if (remakeBtn) {
    remakeBtn.onclick = () => {
      const data = getData();
      const artist = data.find(a => a.id === artistSel.value);
      const sec = artist?.sections?.find(s => s.id === expSel.value);
      if (!artist || !sec) {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Спочатку оберіть художника та експозицію!';
        return;
      }

      const checkedBoxes = Array.from(thumbsGrid.querySelectorAll('input[type="checkbox"]:checked'));
      if (checkedBoxes.length === 0 || checkedBoxes.length > 3) {
        statusEl.style.color = '#f87171';
        statusEl.textContent = 'Позначте галочками від 1 до 3 картин у сітці вище для ремейку!';
        return;
      }

      const customList = sec.customImages || [];
      const selectedItems = checkedBoxes.map(cb => {
        const idx = Number(cb.dataset.idx);
        return {
          idx,
          src: customList[idx] || `./${sec.folder}/${idx + 1}.webp`,
          title: (sec.titles && sec.titles[idx]) ? sec.titles[idx] : `Картина #${idx + 1}`
        };
      });

      const oldModal = document.getElementById('adm-remake-modal');
      if (oldModal) oldModal.remove();

      const rModal = document.createElement('div');
      rModal.id = 'adm-remake-modal';
      rModal.style.cssText = 'position:fixed;inset:0;background:rgba(2,6,23,0.88);backdrop-filter:blur(8px);z-index:100001;display:flex;align-items:center;justify-content:center;padding:16px;';
      rModal.innerHTML = `
        <div style="background:#0f172a;border:1px solid rgba(192,132,252,0.4);border-radius:16px;max-width:760px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;color:#f8fafc;box-shadow:0 25px 50px rgba(0,0,0,0.7);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3 style="margin:0;color:#c084fc;font-size:1.15rem;">🎨 Ремейк-студія — ${artist.artist}</h3>
            <button type="button" id="rmk-close" style="background:none;border:none;color:#94a3b8;font-size:1.4rem;cursor:pointer;">✕</button>
          </div>
          <div style="font-size:0.82rem;color:#94a3b8;margin-bottom:6px;">Обрані оригінали-референси (${selectedItems.length} шт.):</div>
          <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
            ${selectedItems.map(it => `<div style="width:92px;text-align:center;"><img src="${it.src}" style="width:92px;height:92px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,0.15);"><div style="font-size:0.72rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px;">${it.title}</div></div>`).join('')}
          </div>
          <label style="display:block;font-size:0.85rem;color:#e2e8f0;margin-bottom:6px;">Промпт переосмислення / стилізації:</label>
          <textarea id="rmk-prompt" rows="3" class="adm-in" style="width:100%;resize:vertical;margin-bottom:8px;" placeholder="Наприклад: Сумістити сюжети обраних картин і стилізувати під традиційну українську вишивку хрестиком на домотканому полотні..."></textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" class="adm-btn adm-btn-sec rmk-preset" data-p="Сумістити сюжети та персонажів обраних робіт і стилізувати під традиційну українську вишивку хрестиком на фактурному лляному полотні" style="font-size:0.75rem;padding:4px 9px;">🧵 Вишивка</button>
            <button type="button" class="adm-btn adm-btn-sec rmk-preset" data-p="Об'єднати композицію обраних картин у техніці ажурної української паперової витинанки з глибоким контрастом світла і тіні" style="font-size:0.75rem;padding:4px 9px;">✂️ Витинанка</button>
            <button type="button" class="adm-btn adm-btn-sec rmk-preset" data-p="Переосмислити сюжети цих картин у стилі косівської мальованої кераміки з поливою охристого, зеленого та коричневого кольорів" style="font-size:0.75rem;padding:4px 9px;">🏺 Косівська кераміка</button>
            <button type="button" class="adm-btn adm-btn-sec rmk-preset" data-p="Створити магічний нічний варіант поєднаного сюжету цих картин у місячному сяйві з глибокими зоряними відтінками" style="font-size:0.75rem;padding:4px 9px;">🌙 Нічна містерія</button>
          </div>
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">
            <div>
              <label style="font-size:0.82rem;color:#94a3b8;margin-right:6px;">Кількість варіантів:</label>
              <select id="rmk-count" class="adm-in" style="width:auto;padding:6px 10px;">
                <option value="1">1 варіант</option>
                <option value="2" selected>2 варіанти</option>
                <option value="3">3 варіанти</option>
              </select>
            </div>
            <button type="button" id="rmk-generate" class="adm-btn" style="background:linear-gradient(135deg,#9333ea,#6366f1);border:none;padding:8px 18px;">✨ Згенерувати ремейк</button>
          </div>
          <div id="rmk-status" style="font-size:0.85rem;color:#38bdf8;margin-bottom:10px;"></div>
          <div id="rmk-results" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;"></div>
          <div id="rmk-save-box" style="display:none;border-top:1px solid rgba(255,255,255,0.1);padding-top:14px;margin-top:14px;">
            <div style="font-size:0.88rem;font-weight:600;color:#4ade80;margin-bottom:8px;">Куди додати обрані ремейки в залу «${artist.artist}»?</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <label style="font-size:0.85rem;cursor:pointer;"><input type="radio" name="rmk-dest" value="existing" checked> В існуючий зал</label>
              <label style="font-size:0.85rem;cursor:pointer;"><input type="radio" name="rmk-dest" value="new"> Створити новий зал (POV)</label>
            </div>
            <div id="rmk-existing-wrap" style="margin-bottom:10px;">
              <select id="rmk-target-sec" class="adm-in" style="width:100%;">
                ${(artist.sections || []).map(s => `<option value="${s.id}" ${s.id === sec.id ? 'selected' : ''}>${s.title} (${s.artworksCount || 0})</option>`).join('')}
              </select>
            </div>
            <div id="rmk-new-wrap" style="display:none;gap:8px;margin-bottom:10px;">
              <input type="text" id="rmk-new-title" class="adm-in" style="flex:2;" placeholder="Назва нового залу (напр. Вишивані варіації)">
              <input type="text" id="rmk-new-folder" class="adm-in" style="flex:1;" placeholder="Папка (напр. pov_remake)">
            </div>
            <button type="button" id="rmk-apply-btn" class="adm-btn" style="width:100%;background:#16a34a;">+ Додати відмічені ремейки у вибраний зал</button>
          </div>
        </div>
      `;
      document.body.appendChild(rModal);

      document.getElementById('rmk-close').onclick = () => rModal.remove();
      rModal.querySelectorAll('.rmk-preset').forEach(b => {
        b.onclick = () => { document.getElementById('rmk-prompt').value = b.dataset.p; };
      });
      rModal.querySelectorAll('input[name="rmk-dest"]').forEach(r => {
        r.onchange = () => {
          const isNew = r.value === 'new' && r.checked;
          document.getElementById('rmk-existing-wrap').style.display = isNew ? 'none' : 'block';
          document.getElementById('rmk-new-wrap').style.display = isNew ? 'flex' : 'none';
        };
      });

      async function compressRefToBase64(url) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            const c = document.createElement('canvas');
            const scale = Math.min(1, 768 / Math.max(img.width, img.height));
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            resolve(c.toDataURL('image/jpeg', 0.82));
          };
          img.onerror = () => reject(new Error('Не вдалося завантажити референс: ' + url));
          img.src = url;
        });
      }

      async function dataUrlToWebp(rawDataUrl) {
        return new Promise(resolve => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            resolve(c.toDataURL('image/webp', 0.85));
          };
          img.src = rawDataUrl;
        });
      }

      const generatedList = [];
      document.getElementById('rmk-generate').onclick = async () => {
        const promptText = document.getElementById('rmk-prompt').value.trim();
        if (!promptText) { alert('Введіть промпт або оберіть пресет!'); return; }
        const count = Number(document.getElementById('rmk-count').value) || 1;
        const genBtn = document.getElementById('rmk-generate');
const rmkStatus = document.getElementById('rmk-status');
const resGrid = document.getElementById('rmk-results');
const adminPin = localStorage.getItem('adminPin') || '';
genBtn.disabled = true;
rmkStatus.style.color = '#38bdf8';
rmkStatus.textContent = 'Підготовка референсів...';
try {
const refBase64s = [];
for (const item of selectedItems) {
refBase64s.push(await compressRefToBase64(item.src));
}
for (let i = 1; i <= count; i++) {
rmkStatus.textContent = Генерація варіанту ${i} з ${count} (через AI)...;
const resp = await fetch(BACKEND_URL + '/api/generate-tile', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
adminPin,
mode: 'remake',
prompt: promptText +  (варіація #${i}),
refs: refBase64s
})
});
const out = await resp.json();
if (!resp.ok || !out.dataUrl) throw new Error(out.error || 'Помилка генерації');
const webpDataUrl = await dataUrlToWebp(out.dataUrl);
const defaultTitle = ${selectedItems[0].title} (Ремейк #${generatedList.length + 1});
const idx = generatedList.length;
generatedList.push({ webpDataUrl, engine: out.engine });
const card = document.createElement('div');
card.style.cssText = 'background:rgba(30,41,59,0.8);border:1px solid rgba(192,132,252,0.35);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;';
card.innerHTML = `
Рушій: ${out.engine}${out.engine !== 'gemini' ? ' (референси бере лише Gemini)' : ''}
`;
resGrid.appendChild(card);
document.getElementById('rmk-save-box').style.display = 'block';
}
rmkStatus.style.color = '#4ade80';
rmkStatus.textContent = '✨ Генерацію завершено! Перевірте назви, позначте потрібні картини та натисніть «Додати».';
} catch (err) {
rmkStatus.style.color = '#f87171';
rmkStatus.textContent = 'Помилка: ' + err.message;
} finally {
genBtn.disabled = false;
}
};
document.getElementById('rmk-apply-btn').onclick = () => {
const picked = Array.from(rModal.querySelectorAll('.rmk-pick:checked'));
if (!picked.length) { alert('Позначте хоча б одну згенеровану картину!'); return; }
const freshData = getData();
const targetArtist = freshData.find(a => a.id === artist.id);
if (!targetArtist) return;
targetArtist.sections = targetArtist.sections || [];
const destMode = rModal.querySelector('input[name="rmk-dest"]:checked')?.value;
let targetSec = null;
if (destMode === 'new') {
const newTitle = document.getElementById('rmk-new-title').value.trim() || 'AI Ремейки';
const povNum = targetArtist.sections.filter(s => s.id !== 'originals').length + 1;
const rawFolder = document.getElementById('rmk-new-folder').value.trim().replace(/^/+|/+$/g, '') || pov${povNum};
const basePrefix = images/${targetArtist.id}/;
const folder = rawFolder.startsWith(basePrefix) ? rawFolder : basePrefix + rawFolder.split('/').pop();
const newId = 'exp-' + Date.now();
targetSec = {
id: newId,
badge: POV №${povNum},
title: newTitle,
desc: 'Кураторська експозиція AI-переосмислень.',
folder,
coverImage: ${folder}/1.webp,
artworksCount: 0,
glowColor: 'rgba(192, 132, 252, 0.55)'
};
targetArtist.sections.push(targetSec);
} else {
const targetSecId = document.getElementById('rmk-target-sec').value;
targetSec = targetArtist.sections.find(s => s.id === targetSecId);
}
if (!targetSec) return;
if (!targetSec.customImages) {
targetSec.customImages = Array.from({ length: targetSec.artworksCount || 0 }, (_, i) => ./${targetSec.folder}/${i + 1}.webp);
}
targetSec.titles = Array.isArray(targetSec.titles) ? targetSec.titles : [];
picked.forEach(chk => {
const gIdx = Number(chk.dataset.gidx);
const titleVal = rModal.querySelector(.rmk-title-inp[data-gidx="${gIdx}"])?.value.trim() || Ремейк #${gIdx + 1};
targetSec.customImages.push(generatedList[gIdx].webpDataUrl);
targetSec.titles.push(titleVal);
});
targetSec.artworksCount = targetSec.customImages.length;
if (targetSec.artworksCount > 0) targetSec.coverImage = targetSec.customImages[0];
saveData(freshData);
refreshUI(targetArtist.id, targetSec.id);
rModal.remove();
statusEl.style.color = '#4ade80';
statusEl.textContent = 🎨 Додано ${picked.length} ремейків у зал «${targetSec.title}»! Натисніть «Опублікувати на сайт (GitHub)».;
};
};
}
})();