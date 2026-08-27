// app.js - 行程互動與儲存邏輯
(() => {
  const dayButtons = document.querySelectorAll('.pill-btn');
  const daySections = document.querySelectorAll('.day-content');
  const addCardBtn = document.getElementById('btn-add-card');
  const saveBtn = document.getElementById('btn-save');
  const exportBtn = document.getElementById('btn-export');
  const importBtn = document.getElementById('btn-import');
  const importFileInput = document.getElementById('import-file');
  const grandTotalEl = document.getElementById('grand-total');

  // 切換天數
  function switchDay(dayNum) {
    dayButtons.forEach(btn => {
      const d = btn.dataset.day;
      const active = (String(dayNum) === String(d));
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    daySections.forEach(sec => {
      const active = sec.dataset.day === String(dayNum);
      sec.classList.toggle('active', active);
      sec.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
  }

  document.querySelectorAll('.day-pills .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => switchDay(btn.dataset.day));
  });

  // 新增卡片（加入到目前 active day）
  function addNewCard() {
    const activeSection = document.querySelector('.day-content.active .card-grid');
    if (!activeSection) return;
    const newCard = document.createElement('article');
    newCard.className = 'notion-card';
    newCard.innerHTML = `
      <img src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1200&auto=format&fit=crop" class="card-cover" alt="新增" loading="lazy">
      <div class="card-body">
        <span class="card-tag">自訂時間</span>
        <h3 class="card-title" contenteditable="true">新增景點 / 活動名稱</h3>
        <div class="card-desc" contenteditable="true">點擊這裡編輯詳細內容...</div>
        <div class="card-footer">
          <a href="https://maps.google.com" target="_blank" class="map-link"><i class="fa-solid fa-location-dot"></i> Google 地圖</a>
        </div>
      </div>
    `;
    activeSection.appendChild(newCard);
  }

  addCardBtn.addEventListener('click', addNewCard);

  // 計算總和（從所有 .budget-input 取得）
  function recalcTotal() {
    let total = 0;
    document.querySelectorAll('.budget-input').forEach(input => {
      total += Number(input.value) || 0;
    });
    grandTotalEl.textContent = total.toLocaleString();
  }

  document.addEventListener('input', (e) => {
    if (e.target.matches('.budget-input')) recalcTotal();
  });

  // 結構化資料儲存：將頁面內容轉成 JSON（方便匯出/匯入）
  function collectData() {
    const data = {
      title: document.getElementById('page-title').innerText.trim(),
      days: {}
    };
    document.querySelectorAll('.day-content').forEach(section => {
      const day = section.dataset.day;
      const cards = [];
      section.querySelectorAll('.notion-card').forEach(card => {
        const titleEl = card.querySelector('.card-title');
        const descEl = card.querySelector('.card-desc');
        const tagEl = card.querySelector('.card-tag');
        const mapLinkEl = card.querySelector('.map-link');
        cards.push({
          tag: tagEl ? tagEl.innerText.trim() : '',
          title: titleEl ? titleEl.innerText.trim() : '',
          desc: descEl ? descEl.innerText.trim() : '',
          map: mapLinkEl ? mapLinkEl.href : ''
        });
      });

      const budgets = {};
      section.querySelectorAll('.budget-input').forEach(inp => {
        budgets[inp.dataset.key || inp.name || ('k' + Math.random())] = Number(inp.value) || 0;
      });

      data.days[day] = { cards, budgets };
    });
    return data;
  }

  function applyData(data) {
    if (!data) return;
    if (data.title) document.getElementById('page-title').innerText = data.title;
    for (const day in data.days) {
      const section = document.querySelector(`.day-content[data-day="${day}"]`);
      if (!section) continue;
      const grid = section.querySelector('.card-grid');
      grid.innerHTML = '';
      (data.days[day].cards || []).forEach(c => {
        const card = document.createElement('article');
        card.className = 'notion-card';
        card.innerHTML = `
          <img src="${c.img || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1200&auto=format&fit=crop'}" class="card-cover" alt="${escapeHtml(c.title || '')}" loading="lazy">
          <div class="card-body">
            <span class="card-tag">${escapeHtml(c.tag || '')}</span>
            <h3 class="card-title" contenteditable="true">${escapeHtml(c.title || '')}</h3>
            <div class="card-desc" contenteditable="true">${escapeHtml(c.desc || '')}</div>
            <div class="card-footer">
              <a href="${c.map || 'https://maps.google.com'}" target="_blank" class="map-link"><i class="fa-solid fa-location-dot"></i> 地圖</a>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });

      const budgets = data.days[day].budgets || {};
      section.querySelectorAll('.budget-input').forEach(inp => {
        const key = inp.dataset.key;
        if (Object.prototype.hasOwnProperty.call(budgets, key)) {
          inp.value = budgets[key];
        }
      });
    }
    recalcTotal();
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;');
  }

  // 儲存到 localStorage
  function saveData() {
    const data = collectData();
    localStorage.setItem('notion_trip_data', JSON.stringify(data));
    alert('行程與費用變更已成功儲存到本機（localStorage）！');
  }

  // 載入 localStorage
  function loadData() {
    const raw = localStorage.getItem('notion_trip_data');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.warn('載入資料失敗', e);
      return null;
    }
  }

  // 匯出 JSON
  function exportData() {
    const data = collectData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trip-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 匯入 JSON（由檔案 input 讀取）
  importFileInput.addEventListener('change', (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        applyData(json);
        localStorage.setItem('notion_trip_data', JSON.stringify(json));
        alert('匯入成功，並已儲存到本機！');
      } catch (err) {
        alert('匯入失敗：無效的 JSON 檔案');
      }
    };
    reader.readAsText(f, 'utf-8');
    importFileInput.value = '';
  });

  importBtn.addEventListener('click', () => importFileInput.click());
  exportBtn.addEventListener('click', exportData);
  saveBtn.addEventListener('click', saveData);

  // Service Worker register
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').catch(err => {
        console.warn('ServiceWorker registration failed:', err);
      });
    });
  }

  // 初始化：載入本機資料並計算
  window.addEventListener('DOMContentLoaded', () => {
    const stored = loadData();
    if (stored) applyData(stored);
    recalcTotal();
  });

})();
