const STORAGE = { data: 'bolkhata:data', history: 'bolkhata:history', version: 2 };
const languages = [
  ['English', 'en-IN'], ['ÃƒÂ Ã‚Â¤Ã‚Â¹ÃƒÂ Ã‚Â¤Ã‚Â¿ÃƒÂ Ã‚Â¤Ã‚Â¨ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã‚Â¦ÃƒÂ Ã‚Â¥Ã¢â€šÂ¬', 'hi-IN'], ['Hinglish', 'en-IN'], ['ÃƒÂ Ã‚Â¦Ã‚Â¬ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¦Ã‚Â²ÃƒÂ Ã‚Â¦Ã‚Â¾', 'bn-IN'],
  ['ÃƒÂ Ã‚Â°Ã‚Â¤ÃƒÂ Ã‚Â±Ã¢â‚¬Â ÃƒÂ Ã‚Â°Ã‚Â²ÃƒÂ Ã‚Â±Ã‚ÂÃƒÂ Ã‚Â°Ã¢â‚¬â€ÃƒÂ Ã‚Â±Ã‚Â', 'te-IN'], ['ÃƒÂ Ã‚Â¤Ã‚Â®ÃƒÂ Ã‚Â¤Ã‚Â°ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â ÃƒÂ Ã‚Â¥Ã¢â€šÂ¬', 'mr-IN'], ['ÃƒÂ Ã‚Â®Ã‚Â¤ÃƒÂ Ã‚Â®Ã‚Â®ÃƒÂ Ã‚Â®Ã‚Â¿ÃƒÂ Ã‚Â®Ã‚Â´ÃƒÂ Ã‚Â¯Ã‚Â', 'ta-IN'], ['ÃƒÂ Ã‚ÂªÃ¢â‚¬â€ÃƒÂ Ã‚Â«Ã‚ÂÃƒÂ Ã‚ÂªÃ…â€œÃƒÂ Ã‚ÂªÃ‚Â°ÃƒÂ Ã‚ÂªÃ‚Â¾ÃƒÂ Ã‚ÂªÃ‚Â¤ÃƒÂ Ã‚Â«Ã¢â€šÂ¬', 'gu-IN'],
  ['ÃƒÂ Ã‚Â²Ã¢â‚¬Â¢ÃƒÂ Ã‚Â²Ã‚Â¨ÃƒÂ Ã‚Â³Ã‚ÂÃƒÂ Ã‚Â²Ã‚Â¨ÃƒÂ Ã‚Â²Ã‚Â¡', 'kn-IN'], ['ÃƒÂ Ã‚Â¨Ã‚ÂªÃƒÂ Ã‚Â©Ã‚Â°ÃƒÂ Ã‚Â¨Ã…â€œÃƒÂ Ã‚Â¨Ã‚Â¾ÃƒÂ Ã‚Â¨Ã‚Â¬ÃƒÂ Ã‚Â©Ã¢â€šÂ¬', 'pa-IN'], ['ÃƒËœÃ‚Â§ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¯Ãƒâ„¢Ã‹â€ ', 'ur-IN'], ['ÃƒÂ Ã‚Â´Ã‚Â®ÃƒÂ Ã‚Â´Ã‚Â²ÃƒÂ Ã‚Â´Ã‚Â¯ÃƒÂ Ã‚Â´Ã‚Â¾ÃƒÂ Ã‚Â´Ã‚Â³ÃƒÂ Ã‚Â´Ã¢â‚¬Å¡', 'ml-IN'],
  ['ÃƒÂ Ã‚Â¬Ã¢â‚¬Å“ÃƒÂ Ã‚Â¬Ã‚Â¡ÃƒÂ Ã‚Â¬Ã‚Â¼ÃƒÂ Ã‚Â¬Ã‚Â¿ÃƒÂ Ã‚Â¬Ã¢â‚¬Â ', 'or-IN'], ['ÃƒÂ Ã‚Â¦Ã¢â‚¬Â¦ÃƒÂ Ã‚Â¦Ã‚Â¸ÃƒÂ Ã‚Â¦Ã‚Â®ÃƒÂ Ã‚Â§Ã¢â€šÂ¬ÃƒÂ Ã‚Â¦Ã‚Â¯ÃƒÂ Ã‚Â¦Ã‚Â¼ÃƒÂ Ã‚Â¦Ã‚Â¾', 'as-IN'], ['ÃƒÂ Ã‚Â¤Ã‚Â¨ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡ÃƒÂ Ã‚Â¤Ã‚ÂªÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â²ÃƒÂ Ã‚Â¥Ã¢â€šÂ¬', 'ne-NP'], ['ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¤Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã¢â‚¬Â¢ÃƒÂ Ã‚Â¥Ã†â€™ÃƒÂ Ã‚Â¤Ã‚Â¤ÃƒÂ Ã‚Â¤Ã‚Â®ÃƒÂ Ã‚Â¥Ã‚Â', 'sa-IN'],
  ['FranÃƒÆ’Ã‚Â§ais', 'fr-FR'], ['EspaÃƒÆ’Ã‚Â±ol', 'es-ES'], ['Deutsch', 'de-DE'], ['Italiano', 'it-IT'],
  ['PortuguÃƒÆ’Ã‚Âªs', 'pt-BR'], ['ÃƒÂ Ã‚Â¦Ã‚Â¬ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¦Ã‚Â²ÃƒÂ Ã‚Â¦Ã‚Â¾ (ÃƒÂ Ã‚Â¦Ã‚Â¬ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¦Ã‚Â²ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã‚Â¦ÃƒÂ Ã‚Â§Ã¢â‚¬Â¡ÃƒÂ Ã‚Â¦Ã‚Â¶)', 'bn-BD'], ['ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â©', 'ar-SA'], ['ÃƒÂ¤Ã‚Â¸Ã‚Â­ÃƒÂ¦Ã¢â‚¬â€œÃ¢â‚¬Â¡', 'zh-CN'],
  ['ÃƒÂ¦Ã¢â‚¬â€Ã‚Â¥ÃƒÂ¦Ã…â€œÃ‚Â¬ÃƒÂ¨Ã‚ÂªÃ…Â¾', 'ja-JP'], ['ÃƒÂ­Ã¢â‚¬Â¢Ã…â€œÃƒÂªÃ‚ÂµÃ‚Â­ÃƒÂ¬Ã¢â‚¬â€œÃ‚Â´', 'ko-KR'], ['ÃƒÂÃ‚Â Ãƒâ€˜Ã†â€™Ãƒâ€˜Ã‚ÂÃƒâ€˜Ã‚ÂÃƒÂÃ‚ÂºÃƒÂÃ‚Â¸ÃƒÂÃ‚Â¹', 'ru-RU'], ['ÃƒÂ Ã‚Â®Ã‚Â¤ÃƒÂ Ã‚Â®Ã‚Â®ÃƒÂ Ã‚Â®Ã‚Â¿ÃƒÂ Ã‚Â®Ã‚Â´ÃƒÂ Ã‚Â¯Ã‚Â (ÃƒÂ Ã‚Â®Ã¢â‚¬Â¡ÃƒÂ Ã‚Â®Ã‚Â²ÃƒÂ Ã‚Â®Ã¢â€žÂ¢ÃƒÂ Ã‚Â¯Ã‚ÂÃƒÂ Ã‚Â®Ã¢â‚¬Â¢ÃƒÂ Ã‚Â¯Ã‹â€ )', 'ta-LK'],
];
const seedData = {
  customers: [
    { id: 'sunil-sharma', name: 'Sunil Sharma', phone: '', email: '', service: 'Grocery', amount: 2840, recovered: 2360, notes: '', date: '2026-11-27' },
    { id: 'priya-medicals', name: 'Priya Medicals', phone: '', email: '', service: 'Medical supplies', amount: 0, recovered: 4200, notes: '', date: '2026-11-27' },
    { id: 'anil-kumar', name: 'Anil Kumar', phone: '', email: '', service: 'Grocery', amount: 1680, recovered: 1420, notes: '', date: '2026-11-26' },
  ],
  transactions: [
    { id: 'seed-1', customerId: 'sunil-sharma', type: 'debit', amount: 240, service: 'Rice and oil', notes: '', date: '2026-11-27T10:42:00' },
    { id: 'seed-2', customerId: 'priya-medicals', type: 'credit', amount: 1200, service: 'Payment received', notes: '', date: '2026-11-27T09:18:00' },
    { id: 'seed-3', customerId: 'anil-kumar', type: 'debit', amount: 310, service: 'Atta', notes: '', date: '2026-11-26T16:00:00' },
  ],
  settings: { theme: 'system', timeFormat: '12', dateFormat: 'DD/MM/YYYY', lastRefreshed: null, autoApplyPricing: false, interestEnabled: false, monthlyInterestRate: 0, interestGracePeriodDays: 30 },
  tasks: [],
  actionLog: [],
  loginHistory: [],
};

const state = { user: null, data: loadData(), chart: 'line', selectedCustomer: null, recognition: null, listening: false, stopRequested: false, transcript: '' };
window.state = state;
window.getBolkhataState = () => state;
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function mergeData(stored) { return stored?.customers && stored?.transactions ? { ...clone(seedData), ...stored, tasks: Array.isArray(stored.tasks) ? stored.tasks : [], actionLog: Array.isArray(stored.actionLog) ? stored.actionLog : [], loginHistory: Array.isArray(stored.loginHistory) ? stored.loginHistory : [], settings: { ...seedData.settings, ...(stored.settings || {}) } } : clone(seedData); }
function dataKey(uid) { return uid ? `${STORAGE.data}:${uid}` : STORAGE.data; }
function loadData(uid) { try { return mergeData(JSON.parse(localStorage.getItem(dataKey(uid)) || 'null')); } catch { return clone(seedData); } }
function logAction(action, details = {}) { const entry = { id: `action-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, action, details, userEmail: state.user?.email || null, timestamp: new Date().toISOString() }; state.data.actionLog = [...(Array.isArray(state.data.actionLog) ? state.data.actionLog : []), entry].slice(-500); }
function syncDatabase(key, value) { if (!window.indexedDB) return; const request = indexedDB.open('bolkhata-db', 1); request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains('records')) request.result.createObjectStore('records'); }; request.onsuccess = () => { const transaction = request.result.transaction('records', 'readwrite'); transaction.objectStore('records').put(clone(value), key); }; }
let cloudWriteQueue = Promise.resolve();
function saveData(action = 'data_updated', details = {}) { logAction(action, details); localStorage.setItem(dataKey(state.user?.uid), JSON.stringify(state.data)); syncDatabase(dataKey(state.user?.uid), state.data); const uid = state.user?.uid; if (uid && window.firebaseStoreApi?.save) { const snapshot = clone(state.data); cloudWriteQueue = cloudWriteQueue.catch(() => {}).then(() => window.firebaseStoreApi.save(uid, snapshot)).catch((error) => { console.warn('Firestore save failed; local data remains saved on this device.', error); }); } }
window.saveData = saveData;
window.inventoryServiceReady = import('./services/inventory-service.mjs').then(({ createInventoryService }) => {
  if (!window.inventoryStore) window.inventoryStore = createInventoryService({
    getData: () => state.data,
    persist: (action, details) => saveData(action, details),
    owner: () => state.user?.uid || 'local',
    notify: (detail) => window.dispatchEvent(new CustomEvent('inventory:changed', { detail })),
  });
  return window.inventoryStore;
});
window.alertServiceReady = window.inventoryServiceReady.then(async (store) => {
  const { createAlertService } = await import('./services/alert-service.mjs');
  const updateBell = () => {
    const alerts = window.alertService.getAttention();
    const bell = document.querySelector('.icon-button[title="Notifications"]');
    const dot = bell?.querySelector('.notification-dot');
    if (dot) dot.hidden = alerts.length === 0;
    bell?.setAttribute('aria-label', `${alerts.length} active stock alerts`);
  };
  window.alertService = createAlertService({
    getData: () => state.data,
    persist: (action, details) => saveData(action, details),
    onNotify: (events) => {
      updateBell();
      showToast('Stock alert', events.slice(0, 3).map((event) => event.notification).join(' · '));
    },
  });
  store.subscribe(() => window.alertService.evaluate());
  window.alertService.evaluate();
  updateBell();
  return window.alertService;
});
window.pricingServiceReady = Promise.all([window.inventoryServiceReady, window.alertServiceReady]).then(async ([store]) => {
  const { createPricingService } = await import('./services/pricing-service.mjs');
  window.pricingService = createPricingService({
    getData: () => state.data,
    inventoryStore: store,
    persist: (action, details) => saveData(action, details),
    provider: window.bolKhataRateProvider,
  });
  store.subscribe(() => window.pricingService.evaluate());
  window.pricingService.evaluate();
  return window.pricingService;
});
window.interestServiceReady = import('./services/interest-service.mjs').then(({ createInterestService }) => {
  window.interestService = createInterestService({ getData: () => state.data, persist: (action, details) => saveData(action, details) });
  return window.interestService;
});
function hydrateDatabase() { if (!window.indexedDB) return Promise.resolve(); return new Promise((resolve) => { const request = indexedDB.open('bolkhata-db', 1); request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains('records')) request.result.createObjectStore('records'); }; request.onerror = () => resolve(); request.onsuccess = () => { const tx = request.result.transaction('records', 'readonly'); const read = tx.objectStore('records').get(dataKey(state.user?.uid)); read.onsuccess = () => { if (read.result?.customers && !localStorage.getItem(dataKey(state.user?.uid))) localStorage.setItem(dataKey(state.user?.uid), JSON.stringify(read.result)); resolve(); }; read.onerror = () => resolve(); }; }); }
function normalize(value) { return String(value || '').trim().toLowerCase().replace(/\s+/g, ' '); }
function formatRupees(value) { return `ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`; }
function emailIsValid(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function passwordIsValid(value) { return /^\d{6,8}$/.test(value); }
function showToast(title, detail = '') { const toast = document.getElementById('toast'); if (!toast) return; toast.querySelector('b').textContent = title; toast.querySelector('small').textContent = detail; toast.classList.add('show'); window.setTimeout(() => toast.classList.remove('show'), 3200); }
window.activateFirebaseUser = function activateUser(user, cloudData = null) { const legacy = localStorage.getItem(STORAGE.data); const scoped = `${STORAGE.data}:${user.uid}`; if (!localStorage.getItem(scoped) && legacy && !localStorage.getItem(`${STORAGE.data}:migration-owner`)) { localStorage.setItem(scoped, legacy); localStorage.setItem(`${STORAGE.data}:migration-owner`, user.uid); } state.user = { uid: user.uid, email: user.email || '', name: user.displayName || user.email?.split('@')[0] || '' }; state.data = cloudData ? mergeData(cloudData) : loadData(user.uid); state.data.loginHistory = [...state.data.loginHistory, { email: state.user.email, name: state.user.name, timestamp: new Date().toISOString() }].slice(-200); saveData('login', { email: state.user.email }); }

function ensureAuthShell() { let auth = document.getElementById('authView'); if (!auth) { auth = document.createElement('div'); auth.id = 'authView'; document.body.prepend(auth); } return auth; }
function ensureAuthShell() { let auth = document.getElementById('authView'); if (!auth) { auth = document.createElement('div'); auth.id = 'authView'; document.body.prepend(auth); } return auth; }
function renderAuth(mode = 'login', message = '') {
  const auth = ensureAuthShell(); const register = mode === 'register';
  auth.innerHTML = `<div class="auth-card"><div class="brand auth-brand"><span class="brand-mark">B</span><span>BolKhata</span></div><p class="eyebrow">VOICE-FIRST BOOKKEEPING</p><h1>${register ? 'Create your account' : 'Welcome back'}</h1><p class="auth-copy">${register ? 'Start managing your Khata securely.' : 'Sign in to continue to your dashboard.'}</p><form id="authForm" novalidate><label>Email<input id="authEmail" type="email" autocomplete="email" placeholder="you@example.com" required></label><label>Numeric password<input id="authPassword" type="password" inputmode="numeric" pattern="\\d{6,8}" minlength="6" maxlength="8" autocomplete="${register ? 'new-password' : 'current-password'}" placeholder="6–8 digits" required></label><p class="auth-security">Use 6 to 8 digits.</p><p class="form-error" id="authError">${message}</p><button class="primary-button auth-submit" type="submit">${register ? 'Create account' : 'Log in'}</button></form><button class="link-button" id="authSwitch">${register ? 'Already have an account? Log in' : 'New to BolKhata? Create an account'}</button></div>`;
  const name = document.createElement('label'); name.innerHTML = `Name<input id="authName" type="text" autocomplete="name" placeholder="Your name" ${register ? 'required' : ''}>`; document.getElementById('authForm').insertBefore(name, document.getElementById('authForm').firstElementChild);
  auth.classList.add('visible'); document.querySelector('.app-shell')?.classList.add('requires-auth');
  document.getElementById('authSwitch').addEventListener('click', () => renderAuth(register ? 'login' : 'register'));
  document.getElementById('authForm').addEventListener('submit', async (event) => { event.preventDefault(); const username = normalize(document.getElementById('authName').value); const email = normalize(document.getElementById('authEmail').value); const password = document.getElementById('authPassword').value; const error = document.getElementById('authError'); if (register && username.length < 2) { error.textContent = 'Enter your name.'; return; } if (!emailIsValid(email)) { error.textContent = 'Enter a valid email address.'; return; } if (!passwordIsValid(password)) { error.textContent = 'Password must contain 6 to 8 digits.'; return; } try { await window.firebaseAuthApi.submit({ register, name: username, email, password }); } catch (authError) { error.textContent = window.firebaseAuthApi.friendlyError(authError); } });
}
function guardAuth() { if (!state.user?.uid) { document.querySelector('.app-shell')?.classList.add('requires-auth'); renderAuth('login'); return false; } ensureAuthShell().classList.remove('visible'); document.querySelector('.app-shell')?.classList.remove('requires-auth'); return true; }
function updateShopIdentity() {
  const rawName = String(state.user?.name || state.user?.email?.split('@')[0] || 'Shop owner').trim().replace(/\s+/g, ' ');
  const displayName = rawName.split(' ').map((part) => part ? part[0].toLocaleUpperCase() + part.slice(1) : '').join(' ');
  const shopName = /\bkirana\b/i.test(displayName) ? displayName : `${displayName} Kirana`;
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => Array.from(part)[0].toLocaleUpperCase()).join('') || 'S';
  const shopLabel = document.querySelector('.shop-switcher b');
  const shopAvatar = document.querySelector('.shop-switcher .shop-avatar');
  const userAvatar = document.querySelector('.topbar .user-avatar');
  if (shopLabel) shopLabel.textContent = shopName;
  if (shopAvatar) shopAvatar.textContent = initials;
  if (userAvatar) userAvatar.textContent = initials;
  const greeting = document.querySelector('.topbar h1');
  if (greeting) {
    const wave = document.createElement('span');
    wave.textContent = String.fromCodePoint(0x1f44b);
    greeting.replaceChildren(document.createTextNode(`Good morning, ${displayName} `), wave);
  }
}
function setupShell() {
  const hero = document.querySelector('.hero-card'); if (hero && !document.getElementById('transcriptText')) { const status = document.createElement('div'); status.className = 'voice-status'; status.textContent = 'Ready to listen'; const transcript = document.createElement('div'); transcript.id = 'transcriptText'; transcript.className = 'voice-transcript'; transcript.textContent = 'Your transcript will appear here.'; hero.append(status, transcript); }
  const settingsButton = document.querySelector('.sidebar-bottom .nav-item'); if (settingsButton) { settingsButton.dataset.view = 'settings'; settingsButton.addEventListener('click', () => openView('settings')); }
  const nav = document.querySelector('.sidebar nav'); if (nav && !nav.querySelector('[data-view="analytics"]')) { const button = document.createElement('button'); button.className = 'nav-item'; button.dataset.view = 'analytics'; button.innerHTML = '<span>ÃƒÂ¢Ã…â€™Ã‚Â</span>Analytics'; nav.appendChild(button); }
  const main = document.querySelector('.main-content'); if (!document.getElementById('analytics')) main.insertAdjacentHTML('beforeend', '<div id="analytics" class="view"></div>'); if (!document.getElementById('settings')) main.insertAdjacentHTML('beforeend', '<div id="settings" class="view"></div>');
if (!document.querySelector('.phone-nav')) { const phoneNav = document.createElement('nav'); phoneNav.className = 'phone-nav'; phoneNav.setAttribute('aria-label', 'Phone navigation'); phoneNav.innerHTML = [['overview','Overview'],['ledger','Ledger'],['inventory','Stock'],['customers','Customers'],['settings','Settings']].map(([view,label]) => `<button type="button" class="nav-item" data-view="${view}">${label}</button>`).join(''); document.body.append(phoneNav); }
if (!document.getElementById('viewMode')) { const mode = document.createElement('select'); mode.id = 'viewMode'; mode.setAttribute('aria-label','Phone view or Desktop view'); mode.innerHTML = '<option value="auto">Auto view</option><option value="phone">Phone view</option><option value="desktop">Desktop view</option>'; document.querySelector('.top-actions')?.prepend(mode); mode.value = state.data.settings.viewMode || 'auto'; const setMode = () => { document.body.classList.toggle('force-phone', mode.value === 'phone'); document.body.classList.toggle('force-desktop', mode.value === 'desktop'); }; mode.addEventListener('change', () => { state.data.settings.viewMode = mode.value; saveData(); setMode(); }); setMode(); }populateLanguages(); updateShopIdentity(); bindNavigation(); renderCustomerView(); renderAnalytics(); renderSettings(); renderOverview(); applyTheme();
}
function populateLanguages() {
  const select = document.querySelector('.top-actions select[aria-label="Language"]');
  if (!select || select.options.length >= languages.length) return;
  const browserLanguage = navigator.language || 'en-IN';
  select.innerHTML = `<option value="${browserLanguage}">Auto detect language</option>` + languages.map(([label, code]) => `<option value="${code}">${label}</option>`).join('');
  select.value = browserLanguage;
}
function bindNavigation() { document.querySelectorAll('[data-view]').forEach((item) => item.addEventListener('click', () => openView(item.dataset.view))); }
function openView(name) { document.querySelectorAll('.view').forEach((view) => view.classList.toggle('active-view', view.id === name)); document.querySelectorAll('.nav-item[data-view]').forEach((item) => item.classList.toggle('active', item.dataset.view === name)); if (name === 'analytics') renderAnalytics(); if (name === 'settings') renderSettings(); if (name === 'customers') renderCustomerView(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function customerById(id) { return state.data.customers.find((customer) => customer.id === id); }
function customerDue(customer) { return Math.max(0, Number(customer?.amount) || 0); }
function customerStatus(customer) { const due = customerDue(customer); const overdue = customer?.date && Date.now() - new Date(customer.date).getTime() > 30 * 86400000; if (due > 500000) return { zone: 'red', label: 'Red Ãƒâ€šÃ‚Â· repayment required', allowed: false }; if (due >= 10000 || overdue) return { zone: 'yellow', label: 'Yellow Ãƒâ€šÃ‚Â· delayed but manageable', allowed: true }; return { zone: 'green', label: 'Green Ãƒâ€šÃ‚Â· on-time and low debt', allowed: true }; }
function initials(name) { return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(); }
function formatDate(value) { const date = new Date(value); if (Number.isNaN(date.getTime())) return 'ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â'; const day = String(date.getDate()).padStart(2, '0'); const month = String(date.getMonth() + 1).padStart(2, '0'); const year = date.getFullYear(); return state.data.settings.dateFormat === 'MM/DD/YYYY' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`; }
function formatDateTime(value) { const date = new Date(value); return `${formatDate(date)} Ãƒâ€šÃ‚Â· ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: state.data.settings.timeFormat !== '24' })}`; }

function renderOverview() {
  const transactions = state.data.transactions; const sales = transactions.filter((item) => item.type === 'debit').reduce((sum, item) => sum + item.amount, 0); const recovered = transactions.filter((item) => item.type === 'credit').reduce((sum, item) => sum + item.amount, 0); const due = state.data.customers.reduce((sum, customer) => sum + customerDue(customer), 0); const metrics = document.querySelectorAll('#overview .metric-card strong');
  if (metrics[0]) metrics[0].textContent = formatRupees(sales || 12480); if (metrics[1]) metrics[1].textContent = formatRupees(due); if (metrics[2]) metrics[2].textContent = formatRupees(recovered || 9650);
  const activity = document.getElementById('activityList'); if (activity) activity.innerHTML = transactions.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8).map((item) => { const customer = customerById(item.customerId); return `<div class="activity-row"><span class="activity-avatar ${item.type === 'credit' ? 'purple' : 'orange'}">${initials(customer?.name || 'Customer')}</span><div><b>${customer?.name || 'Customer'}</b><small>${item.type === 'credit' ? 'Credit Ãƒâ€šÃ‚Â· Jama' : 'Debit Ãƒâ€šÃ‚Â· Udhar'} Ãƒâ€šÃ‚Â· ${item.service || 'Voice entry'}</small></div><strong class="amount ${item.type === 'credit' ? 'paid' : 'owed'}">${item.type === 'credit' ? 'ÃƒÂ¢Ã‹â€ Ã¢â‚¬â„¢' : '+'} ${formatRupees(item.amount)}</strong><time>${formatDateTime(item.date)}</time></div>`; }).join('');
}

function renderCustomerView() {
  const view = document.getElementById('customers'); if (!view) return;
  view.innerHTML = `<section class="section-heading"><div><h3>Customers</h3><p>Add a customer manually or let your voice fill the form.</p></div><button class="primary-button" id="newCustomerButton">+ Add customer</button></section><div class="customer-entry-layout"><section class="panel customer-form-panel"><div class="panel-heading"><div><h3>Add customer</h3><p>Review voice-filled details before saving.</p></div></div><form id="customerForm" novalidate><div class="form-grid"><label>Name *<input name="name" required placeholder="Customer name"></label><label>Phone<input name="phone" inputmode="tel" placeholder="9876543210"></label><label>Email<input name="email" type="email" placeholder="customer@example.com"></label><label>Service / Product<input name="service" placeholder="Grocery, web design..."></label><label>Amount<input name="amount" type="number" min="0" max="1500000" step="1" placeholder="ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹ amount"></label><label>Date<input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}"></label></div><label>Notes<textarea name="notes" rows="3" placeholder="Optional notes"></textarea></label><p class="form-error" id="customerFormError"></p><div class="form-actions"><button class="primary-button" type="submit">Save customer</button><button class="outline-button" type="button" id="clearCustomerForm">Clear</button></div></form><div class="voice-entry-box"><div><b>Voice entry</b><small id="customerVoiceStatus">Tap Start and speak the customer details.</small></div><button class="outline-button" id="customerVoiceStart" type="button">Start mic</button><button class="stop-mic-button compact" id="customerVoiceStop" type="button" disabled>Stop</button><span id="customerVoiceTimer">00:00</span><p id="customerVoiceTranscript">No transcript yet.</p></div></section><section class="panel customer-list-panel"><div class="panel-heading"><div><h3>Customer Khatas</h3><p>${state.data.customers.length} saved records</p></div></div><div class="customer-list">${state.data.customers.map((customer) => { const status = customerStatus(customer); return `<button class="customer-list-row" data-customer-id="${customer.id}"><span class="activity-avatar ${status.zone === 'green' ? 'teal' : status.zone === 'yellow' ? 'orange' : 'purple'}">${initials(customer.name)}</span><span><b>${customer.name}</b><small>${customer.service || 'No service'} Ãƒâ€šÃ‚Â· ${formatDate(customer.date)}</small></span><strong>${formatRupees(customerDue(customer))}<small class="zone-label ${status.zone}">${status.zone}</small></strong></button>`; }).join('')}</div></section></div>`;
  document.getElementById('newCustomerButton').addEventListener('click', () => document.querySelector('#customerForm input[name="name"]').focus()); document.getElementById('clearCustomerForm').addEventListener('click', () => document.getElementById('customerForm').reset()); document.getElementById('customerForm').addEventListener('submit', saveCustomerFromForm); document.querySelectorAll('.customer-list-row').forEach((row) => row.addEventListener('click', () => loadCustomerIntoForm(row.dataset.customerId))); setupCustomerVoice(); renderInterestCustomers();
}
function renderInterestCustomers() {
  const list = document.querySelector('#customers .customer-list');
  if (!list || !window.interestService) return;
  list.querySelectorAll('.customer-list-row').forEach((row) => {
    const customer = customerById(row.dataset.customerId);
    if (!customer) return;
    let summary;
    let summaryError = '';
    try { summary = window.interestService.summary(customer.id); }
    catch { summary = { principalDue: customerDue(customer), accruedInterest: 0 }; summaryError = 'Check the saved interest settings.'; }
    const detail = document.createElement('div');
    detail.className = 'customer-interest-row';
    detail.innerHTML = `<span>Principal due <b>${formatRupees(summary.principalDue)}</b></span><span>Interest accrued <b>${formatRupees(summary.accruedInterest)}</b></span><label><input type="checkbox"> Interest</label><button type="button" class="outline-button" ${summary.accruedInterest <= 0 ? 'disabled' : ''}>Waive interest</button>${summaryError ? `<small role="status">${summaryError}</small>` : ''}`;
    const toggle = detail.querySelector('input[type="checkbox"]');
    const waiveButton = detail.querySelector('button');
    toggle.checked = customer.interestEnabled === true;
    toggle.dataset.interestToggle = customer.id;
    waiveButton.dataset.interestWaive = customer.id;
    row.insertAdjacentElement('afterend', detail);
    detail.querySelector('[data-interest-toggle]').addEventListener('change', (event) => {
      try { window.interestService.setCustomerEnabled(customer.id, event.target.checked); renderCustomerView(); }
      catch (error) { event.target.checked = customer.interestEnabled === true; showToast('Interest setting failed', error.message); }
    });
    detail.querySelector('[data-interest-waive]').addEventListener('click', () => {
      try { const result = window.interestService.waiveInterest(customer.id); if (result.ok) { renderCustomerView(); showToast('Interest waived', `${customer.name} · ${formatRupees(result.amount)}`); } }
      catch (error) { showToast('Could not waive interest', error.message); }
    });
  });
}
function renderInterestSettings(view) {
  const grid = view.querySelector('.settings-grid');
  if (!grid || !window.interestService) return;
  const settings = state.data.settings;
  const storedRate = Number(settings.monthlyInterestRate);
  const storedGrace = Number(settings.interestGracePeriodDays);
  const displayRate = Number.isFinite(storedRate) && storedRate >= 0 && storedRate <= 100 ? storedRate : 0;
  const displayGrace = Number.isInteger(storedGrace) && storedGrace >= 0 && storedGrace <= 3650 ? storedGrace : 30;
  const card = document.createElement('section');
  card.className = 'panel settings-card interest-settings-card';
  card.innerHTML = `<h3>Udhaar interest</h3><p class="settings-help">Opt in to simple interest on unpaid debit records. Interest stays separate from principal.</p><label><input id="interestEnabled" type="checkbox" ${settings.interestEnabled === true ? 'checked' : ''}> Enable interest</label><label>Monthly simple-interest rate (%)<input id="monthlyInterestRate" type="number" min="0" max="100" step="0.01" value="${displayRate}"></label><label>Grace period (days)<input id="interestGracePeriodDays" type="number" min="0" max="3650" step="1" value="${displayGrace}"></label><p class="form-error" data-interest-settings-error></p><button type="button" class="outline-button" data-save-interest-settings>Save interest settings</button>`;
  grid.append(card);
  card.querySelector('[data-save-interest-settings]').addEventListener('click', () => {
    const rate = Number(card.querySelector('#monthlyInterestRate').value);
    const grace = Number(card.querySelector('#interestGracePeriodDays').value);
    const enabled = card.querySelector('#interestEnabled').checked;
    const error = card.querySelector('[data-interest-settings-error]');
    if (!Number.isFinite(rate) || rate < 0 || rate > 100 || !Number.isInteger(grace) || grace < 0 || grace > 3650) { error.textContent = 'Enter a rate from 0 to 100 and a whole grace period from 0 to 3650 days.'; return; }
    const wasEnabled = settings.interestEnabled === true;
    settings.monthlyInterestRate = Math.round(rate * 100) / 100;
    settings.interestGracePeriodDays = grace;
    try {
      window.interestService.setEnabled(enabled);
      if (wasEnabled === enabled) saveData('interest_settings_updated', { enabled, rate: settings.monthlyInterestRate, gracePeriodDays: grace });
      renderSettings(); renderCustomerView();
      showToast('Interest settings saved', enabled ? `${settings.monthlyInterestRate}% monthly · ${grace}-day grace` : 'Interest is off.');
    } catch (saveError) { error.textContent = saveError.message || 'Could not save interest settings.'; }
  });
}
function loadCustomerIntoForm(id) { const customer = customerById(id); if (!customer) return; const form = document.getElementById('customerForm'); form.dataset.editingId = id; Object.entries(customer).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = key === 'amount' ? customerDue(customer) : value || ''; }); }
function saveCustomerFromForm(event) { event.preventDefault(); const form = event.currentTarget; const data = Object.fromEntries(new FormData(form).entries()); const error = document.getElementById('customerFormError'); if (!data.name.trim()) { error.textContent = 'Customer name is required.'; return; } if (data.email && !emailIsValid(data.email)) { error.textContent = 'Enter a valid customer email.'; return; } const amount = Number(data.amount || 0); if (amount < 0 || amount > 1500000) { error.textContent = 'Amount must be between ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹0 and ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹15,00,000.'; return; } const existing = form.dataset.editingId ? customerById(form.dataset.editingId) : state.data.customers.find((customer) => normalize(customer.name) === normalize(data.name)); if (existing) Object.assign(existing, data, { amount, recovered: existing.recovered || 0 }); else state.data.customers.push({ ...data, id: `${normalize(data.name).replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, amount, recovered: 0 }); saveData(); renderCustomerView(); renderOverview(); renderAnalytics(); showToast(existing ? 'Customer updated' : 'Customer added', `${data.name} Ãƒâ€šÃ‚Â· ${formatRupees(amount)}`); }

function parseAmount(text) { const lower = text.toLowerCase().replace(/,/g, ''); const unit = lower.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|ÃƒÂ Ã‚Â¤Ã‚Â²ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã¢â‚¬â€œ|thousand|ÃƒÂ Ã‚Â¤Ã‚Â¹ÃƒÂ Ã‚Â¤Ã…â€œÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â°)/i); if (unit) return Math.round(Number(unit[1]) * (/lakh|lac|ÃƒÂ Ã‚Â¤Ã‚Â²ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã¢â‚¬â€œ/i.test(unit[2]) ? 100000 : 1000)); const numeric = lower.match(/(?:ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|rupees?|rupaye|amount)\s*(\d+(?:\.\d+)?)/i) || lower.match(/\b(\d{2,7})\b/); return numeric ? Math.round(Number(numeric[1])) : null; }
function parseVoiceCustomer(text) { const fields = {}; const name = text.match(/(?:name|customer|ÃƒÂ Ã‚Â¤Ã¢â‚¬â€ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã‚Â°ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â¹ÃƒÂ Ã‚Â¤Ã¢â‚¬Â¢|ÃƒÂ Ã‚Â¤Ã‚Â¨ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â®)\s+(.+?)(?=,?\s*(?:phone|mobile|email|service|product|amount|ÃƒÂ Ã‚Â¤Ã‚Â°ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã‚ÂªÃƒÂ Ã‚Â¤Ã‚Â¯ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡|ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹)|$)/i); if (name) fields.name = name[1].trim(); const phone = text.match(/(?:phone|mobile|ÃƒÂ Ã‚Â¤Ã‚Â®ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¹ÃƒÂ Ã‚Â¤Ã‚Â¬ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã¢â‚¬Â¡ÃƒÂ Ã‚Â¤Ã‚Â²|ÃƒÂ Ã‚Â¤Ã‚Â«ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¹ÃƒÂ Ã‚Â¤Ã‚Â¨)\s*[:\-]?\s*(\d[\d\s-]{8,})/i); if (phone) fields.phone = phone[1].replace(/\D/g, '').slice(0, 15); const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/); if (email) fields.email = email[0]; const service = text.match(/(?:service|product|ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡ÃƒÂ Ã‚Â¤Ã‚ÂµÃƒÂ Ã‚Â¤Ã‚Â¾|ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â®ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â¨)\s+(.+?)(?=,?\s*(?:amount|ÃƒÂ Ã‚Â¤Ã‚Â°ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã‚ÂªÃƒÂ Ã‚Â¤Ã‚Â¯ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡|ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|phone|email)|$)/i); if (service) fields.service = service[1].trim(); const amount = parseAmount(text); if (amount !== null) fields.amount = amount; if (!fields.name) { const fallback = text.match(/^\s*([\p{L}][\p{L}\s]{1,40}?)(?=\s+(?:ne|se|ko|gave|paid|received|ÃƒÂ Ã‚Â¤Ã‚Â¨ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡|ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡|ÃƒÂ Ã‚Â¤Ã¢â‚¬Â¢ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¹)|\s+ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|\s+\d|$)/iu); if (fallback) fields.name = fallback[1].trim(); } return fields; }
function setupCustomerVoice() { const start = document.getElementById('customerVoiceStart'); const stop = document.getElementById('customerVoiceStop'); if (!start || !stop) return; let recognition; let active = false; let startedAt = 0; let timer; const status = document.getElementById('customerVoiceStatus'); const transcript = document.getElementById('customerVoiceTranscript'); const duration = document.getElementById('customerVoiceTimer'); const finish = () => { if (!active) return; active = false; stop.disabled = true; start.disabled = false; window.clearInterval(timer); duration.textContent = '00:00'; status.textContent = 'Voice captured Ãƒâ€šÃ‚Â· review the form before saving.'; const fields = parseVoiceCustomer(transcript.dataset.raw || ''); const form = document.getElementById('customerForm'); Object.entries(fields).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; }); };
  if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) { start.addEventListener('click', () => { status.textContent = 'Voice input is not supported. Use Chrome or Edge.'; }); return; }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition; recognition = new Recognition(); recognition.continuous = true; recognition.interimResults = true; recognition.onstart = () => { active = true; startedAt = Date.now(); start.disabled = true; stop.disabled = false; status.textContent = 'RecordingÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ press Stop when finished.'; timer = window.setInterval(() => { const seconds = Math.floor((Date.now() - startedAt) / 1000); duration.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }, 250); }; recognition.onresult = (event) => { const raw = Array.from(event.results).map((result) => result[0].transcript).join(' '); transcript.dataset.raw = raw; transcript.textContent = raw || 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; }; recognition.onerror = (event) => { active = false; start.disabled = false; stop.disabled = true; status.textContent = event.error === 'not-allowed' ? 'Microphone permission denied. Allow access and try again.' : `Voice input error: ${event.error}`; }; recognition.onend = () => { if (active) finish(); }; start.addEventListener('click', () => { transcript.dataset.raw = ''; transcript.textContent = 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; try { recognition.start(); } catch { status.textContent = 'Microphone is busy. Try again in a moment.'; } }); stop.addEventListener('click', () => { if (!active) return; active = false; recognition.stop(); finish(); }); }

function renderAnalytics() { const view = document.getElementById('analytics'); if (!view) return; const customers = state.data.customers; if (!state.selectedCustomer || !customerById(state.selectedCustomer)) state.selectedCustomer = customers[0]?.id; const selected = customerById(state.selectedCustomer); const totalDue = customers.reduce((sum, customer) => sum + customerDue(customer), 0); const recovered = customers.reduce((sum, customer) => sum + (Number(customer.recovered) || 0), 0); const statuses = customers.reduce((summary, customer) => { summary[customerStatus(customer).zone] += 1; return summary; }, { green: 0, yellow: 0, red: 0 });
  view.innerHTML = `<section class="section-heading"><div><h3>Customer trends & risk</h3><p>Live metrics calculated from saved Khata records.</p></div><div class="analytics-toolbar"><select id="analyticsCustomer">${customers.map((customer) => `<option value="${customer.id}" ${customer.id === state.selectedCustomer ? 'selected' : ''}>${customer.name}</option>`).join('')}</select><div class="chart-tabs"><button data-chart="line" class="${state.chart === 'line' ? 'active' : ''}">Line</button><button data-chart="bar" class="${state.chart === 'bar' ? 'active' : ''}">Bar</button><button data-chart="doughnut" class="${state.chart === 'doughnut' ? 'active' : ''}">Doughnut</button></div><button class="primary-button" id="refreshAnalytics"><span class="refresh-icon">ÃƒÂ¢Ã¢â‚¬Â Ã‚Â»</span> Refresh</button></div></section><p class="last-refreshed">Last refreshed: ${state.data.settings.lastRefreshed ? formatDateTime(state.data.settings.lastRefreshed) : 'Not yet'}</p><div class="analytics-metrics"><article><small>Total outstanding due</small><strong>${formatRupees(totalDue)}</strong><span>${customers.length} customer Khatas</span></article><article><small>Total recovered</small><strong>${formatRupees(recovered)}</strong><span>Across all repayments</span></article><article><small>Selected customer</small><strong>${formatRupees(selected ? customerDue(selected) : 0)}</strong><span>${selected?.name || 'No customer selected'}</span></article></div><div class="risk-summary"><span class="risk-chip green">Green ${statuses.green}</span><span class="risk-chip yellow">Yellow ${statuses.yellow}</span><span class="risk-chip red">Red ${statuses.red}</span></div><div class="analytics-grid"><section class="panel trend-panel"><div class="panel-heading"><div><h3>${selected?.name || 'Customer'} Ãƒâ€šÃ‚Â· ${state.chart}</h3><p>Interactive customer-level view.</p></div></div>${renderChart(selected, statuses)}</section><section class="panel zones-panel"><div class="panel-heading"><div><h3>${selected?.name || 'Customer'} status</h3><p>${selected ? customerStatus(selected).label : 'No customer selected'}</p></div></div>${selected ? `<div class="risk-row"><i class="risk-dot ${customerStatus(selected).zone}"></i><div><b>Outstanding due</b><small>${formatRupees(customerDue(selected))}</small></div><strong>${customerStatus(selected).zone.toUpperCase()}</strong></div><div class="permission-box ${customerStatus(selected).allowed ? 'allowed' : 'blocked'}">${customerStatus(selected).allowed ? 'Udhar allowed within the current payment window.' : 'Clear the remaining dues before new Udhar.'}</div>` : ''}</section></div><section class="panel customer-health"><div class="panel-heading"><div><h3>All customers</h3><p>Click a customer to focus the chart.</p></div></div>${customers.map((customer) => `<button class="health-row customer-analytics-row" data-customer-id="${customer.id}"><b>${customer.name}</b><span class="zone-label ${customerStatus(customer).zone}">${customerStatus(customer).zone.toUpperCase()}</span><strong>${formatRupees(customerDue(customer))}</strong><span>${customerStatus(customer).allowed ? 'Udhar allowed' : 'Clear dues first'}</span></button>`).join('')}</section>`;
  view.querySelector('#analyticsCustomer')?.addEventListener('change', (event) => { state.selectedCustomer = event.target.value; renderAnalytics(); }); view.querySelectorAll('[data-chart]').forEach((button) => button.addEventListener('click', () => { state.chart = button.dataset.chart; renderAnalytics(); })); view.querySelectorAll('.customer-analytics-row').forEach((row) => row.addEventListener('click', () => { state.selectedCustomer = row.dataset.customerId; renderAnalytics(); })); view.querySelector('#refreshAnalytics')?.addEventListener('click', async (event) => { const button = event.currentTarget; button.classList.add('is-refreshing'); button.disabled = true; await new Promise((resolve) => window.setTimeout(resolve, 250)); state.data.settings.lastRefreshed = new Date().toISOString(); saveData(); renderAnalytics(); showToast('Analytics refreshed', 'Metrics and charts use the latest saved records.'); }); }
function renderChart(customer, statuses) { if (state.chart === 'doughnut') { const total = Math.max(1, statuses.green + statuses.yellow + statuses.red); const green = statuses.green / total * 100; const yellow = green + statuses.yellow / total * 100; return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(#38a56f 0 ${green}%,#e3a24b ${green}% ${yellow}%,#d95757 ${yellow}% 100%)" title="Risk distribution"></div><div class="chart-legend-list"><span><i class="green"></i>Green ${statuses.green}</span><span><i class="yellow"></i>Yellow ${statuses.yellow}</span><span><i class="red"></i>Red ${statuses.red}</span></div></div>`; } const base = Math.max(1, Number(customer?.amount) || 0); const recovered = Math.min(base, Number(customer?.recovered) || 0); const ratios = [0.45, 0.6, 0.72, 0.84, 1]; const credit = ratios.map((ratio) => Math.round(base * ratio)); const paid = ratios.map((ratio) => Math.round(recovered * ratio)); const max = Math.max(...credit, ...paid, 1); const labels = ['Jan', 'Mar', 'Jun', 'Sep', 'Now']; if (state.chart === 'bar') return `<div class="svg-chart"><svg viewBox="0 0 520 280" role="img" aria-label="Credit and repayment bar chart"><line x1="35" y1="230" x2="500" y2="230" stroke="#dfe5ed"/>${credit.map((value, index) => `<g class="chart-bar" data-index="${index}"><rect x="${50 + index * 88}" y="${230 - value / max * 180}" width="26" height="${value / max * 180}" rx="4" fill="#2457d6"/><rect x="${80 + index * 88}" y="${230 - paid[index] / max * 180}" width="26" height="${paid[index] / max * 180}" rx="4" fill="#38a56f"/><text x="${78 + index * 88}" y="252" text-anchor="middle">${labels[index]}</text></g>`).join('')}</svg><p class="chart-caption">Blue: due recorded Ãƒâ€šÃ‚Â· Green: recovered</p></div>`; const point = (values) => values.map((value, index) => `${45 + index * 105},${230 - value / max * 180}`).join(' '); return `<div class="svg-chart"><svg viewBox="0 0 520 280" role="img" aria-label="Credit and repayment line chart"><line x1="35" y1="230" x2="500" y2="230" stroke="#dfe5ed"/><polyline points="${point(credit)}" fill="none" stroke="#2457d6" stroke-width="3"/><polyline points="${point(paid)}" fill="none" stroke="#38a56f" stroke-width="3"/>${credit.map((value, index) => `<circle class="chart-point" data-index="${index}" cx="${45 + index * 105}" cy="${230 - value / max * 180}" r="5" fill="#2457d6"/><circle class="chart-point" data-index="${index}" cx="${45 + index * 105}" cy="${230 - paid[index] / max * 180}" r="5" fill="#38a56f"/>`).join('')}</svg><p class="chart-caption">Blue: due recorded Ãƒâ€šÃ‚Â· Green: recovered</p></div>`; }

function renderSettings() { const view = document.getElementById('settings'); if (!view) return; const user = state.user?.email || ''; view.innerHTML = `<section class="section-heading"><div><h3>Settings</h3><p>Personalize the workspace and manage your data.</p></div></section><div class="settings-grid"><section class="panel settings-card"><h3>Appearance & formats</h3><label>Theme<select id="settingTheme"><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label><label>Clock format<select id="settingTime"><option value="12">12-hour (AM/PM)</option><option value="24">24-hour</option></select></label><label>Date format<select id="settingDate"><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select></label></section><section class="panel settings-card"><h3>Backup & data</h3><p class="settings-help">Export or restore customers, transactions, and preferences.</p><div class="settings-actions"><button class="outline-button" id="exportJson">Export JSON backup</button><button class="outline-button" id="exportCsv">Export customer CSV</button><label class="outline-button file-button">Import JSON backup<input id="importJson" type="file" accept=".json,application/json"></label><button class="danger-button" id="resetData">Reset all data</button></div></section><section class="panel settings-card"><h3>Account & session</h3><p class="settings-help">Signed in as <strong>${user}</strong></p><form id="passwordForm" class="password-form"><label>New numeric password<input id="newPassword" type="password" inputmode="numeric" pattern="\\d{6,8}" minlength="6" maxlength="8" placeholder="6 to 8 digits"></label><p class="form-error" id="passwordError"></p><button class="outline-button" type="submit">Change password</button></form><button class="danger-button" id="logoutButton">Log out</button></section></div>`; renderInterestSettings(view); const theme = document.getElementById('settingTheme'); const time = document.getElementById('settingTime'); const date = document.getElementById('settingDate'); theme.value = state.data.settings.theme; time.value = state.data.settings.timeFormat; date.value = state.data.settings.dateFormat; theme.addEventListener('change', () => { state.data.settings.theme = theme.value; saveData(); applyTheme(); }); time.addEventListener('change', () => { state.data.settings.timeFormat = time.value; saveData(); renderOverview(); renderAnalytics(); }); date.addEventListener('change', () => { state.data.settings.dateFormat = date.value; saveData(); renderOverview(); renderCustomerView(); renderAnalytics(); }); document.getElementById('exportJson').addEventListener('click', () => downloadFile(`bolkhata-backup-${Date.now()}.json`, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), data: state.data }, null, 2), 'application/json')); document.getElementById('exportCsv').addEventListener('click', () => { const rows = [['Name', 'Phone', 'Email', 'Service', 'Amount due', 'Recovered', 'Date'], ...state.data.customers.map((customer) => [customer.name, customer.phone, customer.email, customer.service, customerDue(customer), customer.recovered || 0, customer.date])]; downloadFile(`bolkhata-customers-${Date.now()}.csv`, rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'); }); document.getElementById('importJson').addEventListener('change', importBackup); document.getElementById('resetData').addEventListener('click', resetData); document.getElementById('logoutButton').addEventListener('click', () => { window.firebaseAuthApi.signOut(); state.user = null; document.querySelector('.app-shell')?.classList.add('requires-auth'); renderAuth('login', 'You have been logged out.'); }); document.getElementById('passwordForm').addEventListener('submit', async (event) => { event.preventDefault(); const input = document.getElementById('newPassword'); const error = document.getElementById('passwordError'); if (!passwordIsValid(input.value)) { error.textContent = 'Password must contain 6 to 8 digits.'; return; } try { await window.firebaseAuthApi.changePassword(input.value); input.value = ''; error.textContent = ''; showToast('Password changed', 'Your password was updated.'); } catch (changeError) { if (changeError.code === 'auth/requires-recent-login') { const current = prompt('Please enter your current password to continue.'); if (current) { try { await window.firebaseAuthApi.reauthenticate(current); await window.firebaseAuthApi.changePassword(input.value); input.value = ''; error.textContent = ''; } catch (retryError) { error.textContent = window.firebaseAuthApi.friendlyError(retryError); } } else error.textContent = window.firebaseAuthApi.friendlyError(changeError); } } }); }
function applyTheme() { const theme = state.data.settings.theme; document.documentElement.dataset.theme = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme; }
function downloadFile(name, content, type) { const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url); }
function importBackup(event) { const file = event.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = async () => { try { const parsed = JSON.parse(reader.result); const data = parsed.data || parsed; if (!Array.isArray(data.customers) || !Array.isArray(data.transactions) || (data.inventory !== undefined && !Array.isArray(data.inventory))) throw new Error('Invalid backup format'); if (!window.confirm('Restore this backup and replace current customer data?')) return; const previousItems = Array.isArray(state.data.inventory) ? clone(state.data.inventory) : []; const priorMovements = Array.isArray(state.data.inventoryMovements) ? clone(state.data.inventoryMovements) : []; state.data = { ...clone(seedData), ...data, settings: { ...seedData.settings, ...(data.settings || {}) } }; await window.inventoryServiceReady; window.inventoryStore.replaceInventory(state.data.inventory || [], { previousItems, movementLog: Array.isArray(data.inventoryMovements) ? data.inventoryMovements : priorMovements, reason: 'backup_import', persist: false }); saveData('backup_imported', { customers: state.data.customers.length, inventoryItems: state.data.inventory.length }); renderOverview(); renderCustomerView(); renderAnalytics(); renderSettings(); showToast('Backup restored', `${state.data.customers.length} customers loaded.`); } catch { showToast('Import failed', 'Choose a valid BolKhata JSON backup.'); } }; reader.readAsText(file); }
async function resetData() { if (!window.confirm('Reset all customer records and transactions? This cannot be undone.')) return; const previousItems = Array.isArray(state.data.inventory) ? clone(state.data.inventory) : []; const priorMovements = Array.isArray(state.data.inventoryMovements) ? clone(state.data.inventoryMovements) : []; state.data = { ...clone(seedData), customers: [], transactions: [] }; await window.inventoryServiceReady; window.inventoryStore.replaceInventory([], { previousItems, movementLog: priorMovements, reason: 'inventory_reset', persist: false }); saveData('data_reset'); renderOverview(); renderCustomerView(); renderAnalytics(); showToast('Data reset', 'All customer records were removed.'); }

function setupHeroVoice() { const mic = document.getElementById('micButton'); const stop = document.getElementById('stopMicButton'); const transcript = document.getElementById('transcriptText'); const status = document.querySelector('.voice-status'); const duration = document.getElementById('micDuration'); if (!mic || !stop) return; if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) { mic.addEventListener('click', () => showToast('Voice unavailable', 'Use Chrome or Edge for browser speech recognition.')); return; } const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition; const recognition = new Recognition(); state.recognition = recognition; recognition.continuous = true; recognition.interimResults = true; let startedAt = 0; let timer; const finish = () => { if (!state.listening) return; state.listening = false; stop.disabled = true; mic.classList.remove('listening'); window.clearInterval(timer); duration.textContent = '00:00'; status.textContent = 'Voice captured Ãƒâ€šÃ‚Â· review the customer form.'; const fields = parseVoiceCustomer(state.transcript); openView('customers'); const form = document.getElementById('customerForm'); Object.entries(fields).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; }); document.getElementById('customerVoiceTranscript').textContent = state.transcript; document.getElementById('customerVoiceTranscript').dataset.raw = state.transcript; }; recognition.onstart = () => { state.listening = true; state.stopRequested = false; state.transcript = ''; startedAt = Date.now(); mic.classList.add('listening'); stop.disabled = false; status.textContent = 'RecordingÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ press Stop when finished.'; timer = window.setInterval(() => { const seconds = Math.floor((Date.now() - startedAt) / 1000); duration.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }, 250); }; recognition.onresult = (event) => { if (state.stopRequested) return; state.transcript = Array.from(event.results).map((result) => result[0].transcript).join(' '); transcript.textContent = state.transcript || 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; }; recognition.onerror = (event) => { state.listening = false; stop.disabled = true; status.textContent = event.error === 'not-allowed' ? 'Microphone permission denied. Allow access and try again.' : `Voice input error: ${event.error}`; }; recognition.onend = () => { if (state.stopRequested) finish(); else if (state.listening) { state.listening = false; stop.disabled = true; status.textContent = 'Voice session ended Ãƒâ€šÃ‚Â· tap the microphone to try again.'; } }; mic.addEventListener('click', () => { if (state.listening) return; try { state.stopRequested = false; const selected = document.querySelector('.top-actions select[aria-label="Language"]')?.value || 'auto'; recognition.lang = selected === 'auto' ? (navigator.language || 'en-IN') : selected; recognition.start(); } catch { status.textContent = 'Microphone is busy. Try again in a moment.'; } }); stop.addEventListener('click', () => { if (!state.listening) return; state.stopRequested = true; try { recognition.stop(); } catch { finish(); } }); }
function renderOverview() {
  const transactions = state.data.transactions;
  const sales = transactions.filter((item) => item.type === 'debit' || item.type === 'paid').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const recovered = transactions.filter((item) => item.type === 'credit').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const due = state.data.customers.reduce((sum, customer) => sum + customerDue(customer), 0);
  const metrics = document.querySelectorAll('#overview .metric-card strong');
  if (metrics[0]) metrics[0].textContent = formatRupees(sales);
  if (metrics[1]) metrics[1].textContent = formatRupees(due);
  if (metrics[2]) metrics[2].textContent = formatRupees(recovered);
  const activity = document.getElementById('activityList');
  if (activity) activity.innerHTML = transactions.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8).map((item) => {
    const customer = customerById(item.customerId);
    return `<div class="activity-row"><span class="activity-avatar ${item.type === 'credit' ? 'purple' : 'orange'}">${initials(customer?.name || 'Customer')}</span><div><b>${customer?.name || 'Customer'}</b><small>${item.type === 'credit' ? 'Credit Ãƒâ€šÃ‚Â· Jama' : 'Debit Ãƒâ€šÃ‚Â· Udhar'} Ãƒâ€šÃ‚Â· ${item.service || 'Voice entry'}</small></div><strong class="amount ${item.type === 'credit' ? 'paid' : 'owed'}">${item.type === 'credit' ? 'ÃƒÂ¢Ã‹â€ Ã¢â‚¬â„¢' : '+'} ${formatRupees(item.amount)}</strong><time>${formatDateTime(item.date)}</time></div>`;
  }).join('');
}

function setupCustomerVoice() {
  const start = document.getElementById('customerVoiceStart');
  const stop = document.getElementById('customerVoiceStop');
  if (!start || !stop) return;
  const status = document.getElementById('customerVoiceStatus');
  const transcript = document.getElementById('customerVoiceTranscript');
  const duration = document.getElementById('customerVoiceTimer');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { start.addEventListener('click', () => { status.textContent = 'Voice input is not supported. Use Chrome or Edge.'; }); return; }
  const recognition = new Recognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  let active = false;
  let stopping = false;
  let startedAt = 0;
  let timer = null;
  let restarting = false;
  const finish = () => {
    if (!active && !stopping) return;
    active = false;
    stopping = false;
    start.disabled = false;
    stop.disabled = true;
    window.clearInterval(timer);
    duration.textContent = '00:00';
    const raw = transcript.dataset.raw || '';
    status.textContent = raw ? 'Voice captured Ãƒâ€šÃ‚Â· review the form before saving.' : 'No speech detected. Try again.';
    const form = document.getElementById('customerForm');
    Object.entries(parseVoiceCustomer(raw)).forEach(([key, value]) => { if (form?.elements[key]) form.elements[key].value = value; });
  };
  recognition.onstart = () => { active = true; stopping = false; if (!restarting) startedAt = Date.now(); restarting = false; start.disabled = true; stop.disabled = false; status.textContent = 'RecordingÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ press Stop when finished.'; timer = window.setInterval(() => { const seconds = Math.floor((Date.now() - startedAt) / 1000); duration.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; if (seconds >= 300) stop.click(); }, 250); };
  recognition.onresult = (event) => { const raw = Array.from(event.results).map((result) => result[0].transcript).join(' '); transcript.dataset.raw = raw; transcript.textContent = raw || 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; };
  recognition.onerror = (event) => { active = false; stopping = false; start.disabled = false; stop.disabled = true; window.clearInterval(timer); status.textContent = event.error === 'not-allowed' ? 'Microphone permission denied. Allow access and try again.' : `Voice input error: ${event.error}`; };
  recognition.onend = () => { if (stopping) { finish(); return; } if (active) { restarting = true; window.setTimeout(() => { if (active && !stopping) { try { recognition.start(); } catch { finish(); } } }, 150); } };
  start.addEventListener('click', () => { if (active) return; transcript.dataset.raw = ''; transcript.textContent = 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; try { const selected = document.querySelector('.top-actions select[aria-label="Language"]')?.value || 'auto'; recognition.lang = selected === 'auto' ? (navigator.language || 'en-IN') : selected; recognition.start(); } catch { status.textContent = 'Microphone is busy. Try again in a moment.'; } });
  stop.addEventListener('click', () => { if (!active) return; stopping = true; status.textContent = 'Finishing voice captureÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; try { recognition.stop(); } catch { finish(); } });
}
function applyReferenceDashboard() {
  const brand = document.querySelector('.sidebar .brand>span:last-child');
  if (brand) brand.textContent = 'AeuxGlobal';
  const shop = document.querySelector('.shop-switcher b');
  if (shop) shop.textContent = 'EcoPlastic';
  const shopSub = document.querySelector('.shop-switcher small');
  if (shopSub) shopSub.textContent = 'Recycling operations';
  const title = document.querySelector('.topbar h1');
  if (title) title.textContent = 'Dashboard';
  const eyebrow = document.querySelector('.topbar .eyebrow');
  if (eyebrow) eyebrow.textContent = 'OVERVIEW / DASHBOARD';
  const sectionTitle = document.querySelector('#overview .section-heading h3');
  if (sectionTitle) sectionTitle.textContent = 'Key metrics';
  const sectionCopy = document.querySelector('#overview .section-heading p');
  if (sectionCopy) sectionCopy.textContent = 'Monitor your recycling operations at a glance.';
  const navLabels = ['Dashboard', 'Ledger', 'Inventory', 'Customers', 'Analytics'];
  document.querySelectorAll('.sidebar nav .nav-item').forEach((item, index) => {
    if (navLabels[index]) item.lastChild.textContent = navLabels[index];
  });
  const metricLabels = ['Plastic Pollution Level', 'Monthly Quality Index', 'COÃƒÂ¢Ã¢â‚¬Å¡Ã¢â‚¬Å¡ Reduction Technologies'];
  document.querySelectorAll('#overview .metric-card p').forEach((node, index) => { if (metricLabels[index]) node.textContent = metricLabels[index]; });
  const metricValues = ['35.05 Ãƒâ€šÃ‚Âµg/mÃƒâ€šÃ‚Â³', '75.50/100%', '$967,570'];
  document.querySelectorAll('#overview .metric-card strong').forEach((node, index) => { if (metricValues[index]) node.textContent = metricValues[index]; });
  const widget = document.createElement('button');
  widget.className = 'add-widget'; widget.type = 'button'; widget.textContent = '+ Add Custom Widget';
  document.querySelector('.top-actions')?.prepend(widget);
  const activityTitle = document.querySelector('#overview .dashboard-grid .panel h3');
  if (activityTitle) activityTitle.textContent = 'Climate Change Index';
  const activityCopy = document.querySelector('#overview .dashboard-grid .panel-heading p');
  if (activityCopy) activityCopy.textContent = 'Air quality trend by month';
  const stockTitle = document.querySelector('#overview .stock-panel h3');
  if (stockTitle) stockTitle.textContent = '99,681m';
  const stockCopy = document.querySelector('#overview .stock-panel .panel-heading p');
  if (stockCopy) stockCopy.textContent = 'TONS recycled';
}
function numberWords(value) {
  const ones = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const tens = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const tokens = normalize(value).replace(/-/g, ' ').split(/\s+/); let total = 0; let current = 0; let found = false;
  tokens.forEach((token) => { if (ones.includes(token)) { current += ones.indexOf(token); found = true; } else if (tens[token]) { current += tens[token]; found = true; } else if (token === 'hundred') { current = (current || 1) * 100; found = true; } else if (token === 'thousand') { total += (current || 1) * 1000; current = 0; found = true; } else if (token === 'lakh' || token === 'lac') { total += (current || 1) * 100000; current = 0; found = true; } });
  return found ? total + current : null;
}
function parseAmount(text) {
  const lower = String(text || '').toLowerCase().replace(/,/g, '');
  const unit = lower.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|ÃƒÂ Ã‚Â¤Ã‚Â²ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã¢â‚¬â€œ|thousand|ÃƒÂ Ã‚Â¤Ã‚Â¹ÃƒÂ Ã‚Â¤Ã…â€œÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â°)/i);
  if (unit) return Math.round(Number(unit[1]) * (/lakh|lac|ÃƒÂ Ã‚Â¤Ã‚Â²ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã¢â‚¬â€œ/i.test(unit[2]) ? 100000 : 1000));
  const numeric = lower.match(/(?:ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|rupees?|rupaye|amount)\s*(\d+(?:\.\d+)?)/i) || lower.match(/\b(\d{2,7})\b/);
  if (numeric) return Math.round(Number(numeric[1]));
  const words = lower.match(/(?:ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|rupees?|rupaye|amount)\s+([a-z -]+?)(?=\s+(?:for|to|from|on|udhaar|credit|debit|paid|received)|$)/i) || lower.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|hundred|thousand|lakh|lac)(?:\s+[a-z-]+){0,5}/i);
  return words ? numberWords(words[1]) : null;
}
function parseVoiceEntry(text) {
  if (typeof window.parseStructuredVoice === 'function') return { ...window.parseStructuredVoice(text), confidence: 0.9 };
  const parsed = parseVoiceCustomer(text); const amount = parseAmount(text); const lower = String(text || '').toLowerCase();
  const paid = /\b(paid|cash|paid in full|nakad|gave money)\b/i.test(lower); const debt = /\b(udhaar|udhar|baaki|credit|owe|khate mein likho)\b/i.test(lower); const took = /\b(liya|liye|li|took|bought)\b|\u0932\u093f\u092f\u093e|\u0932\u093f\u092f\u0947/iu.test(lower); const gave = /\b(diya|diye|de diya|de diye|gave|paid back)\b|\u0926\u093f\u092f\u093e|\u0926\u093f\u092f\u0947/iu.test(lower);
  const type = debt ? 'debit' : paid ? 'paid' : took ? 'debit' : gave ? 'credit' : 'choice';
  return { ...parsed, amount: amount ?? parsed.amount ?? 0, type, paymentMode: type, transcript: String(text || '') };
}
function amountInWords(value) { const n = Math.round(Number(value) || 0); if (!n) return 'zero rupees'; const small = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']; const tens = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']; const under100 = (x) => x < 20 ? small[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${small[x % 10]}` : ''}`; const under1000 = (x) => x >= 100 ? `${small[Math.floor(x / 100)]} hundred${x % 100 ? ` ${under100(x % 100)}` : ''}` : under100(x); let rest = n; const parts = []; if (rest >= 100000) { parts.push(`${under100(rest / 100000 | 0)} lakh`); rest %= 100000; } if (rest >= 1000) { parts.push(`${under100(rest / 1000 | 0)} thousand`); rest %= 1000; } if (rest) parts.push(under1000(rest)); return `${parts.join(' ')} rupees`; }
function showVoiceApproval(entry) {
  const existing = document.getElementById('voiceApprovalModal'); existing?.remove();
  const modal = document.createElement('div'); modal.id = 'voiceApprovalModal'; modal.className = 'voice-approval-backdrop'; modal.innerHTML = `<section class="voice-approval-modal" role="dialog" aria-modal="true" aria-labelledby="voiceApprovalTitle"><div class="panel-heading"><div><h3 id="voiceApprovalTitle">Review voice entry</h3><p>Check the customer and amount before saving.</p></div><button class="modal-close" type="button" aria-label="Close">ÃƒÆ’Ã¢â‚¬â€</button></div><p class="approval-transcript">ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ${entry.transcript.replace(/[<>]/g, '')}ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â</p><div class="approval-form"><label>Customer name<input id="approvalName" value="${(entry.name || '').replace(/"/g, '&quot;')}"></label><label>Product / service<input id="approvalService" value="${(entry.service || '').replace(/"/g, '&quot;')}"></label><label>Amount<input id="approvalAmount" type="number" min="0" value="${entry.amount || 0}"><small id="approvalAmountWords">${amountInWords(entry.amount)}</small></label><label>Entry type<select id="approvalType"><option value="debit" ${entry.type === 'debit' ? 'selected' : ''}>Debit Ãƒâ€šÃ‚Â· customer took on credit</option><option value="credit" ${entry.type === 'credit' ? 'selected' : ''}>Credit Ãƒâ€šÃ‚Â· payment received</option></select></label></div><p class="form-error" id="approvalError"></p><div class="approval-actions"><button class="outline-button" id="approvalEdit" type="button">Edit customer form</button><button class="primary-button" id="approvalSave" type="button">Approve & save</button></div></section>`;
  document.body.appendChild(modal);
  const close = () => modal.remove(); const amount = modal.querySelector('#approvalAmount'); const words = modal.querySelector('#approvalAmountWords'); amount.addEventListener('input', () => { words.textContent = amountInWords(amount.value); }); modal.querySelector('.modal-close').addEventListener('click', close); modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  modal.querySelector('#approvalEdit').addEventListener('click', () => { close(); openView('customers'); const form = document.getElementById('customerForm'); form.elements.name.value = modal.querySelector('#approvalName')?.value || entry.name || ''; form.elements.service.value = modal.querySelector('#approvalService')?.value || entry.service || ''; form.elements.amount.value = amount.value; });
  modal.querySelector('#approvalSave').addEventListener('click', () => { const name = normalize(modal.querySelector('#approvalName').value); const service = modal.querySelector('#approvalService').value.trim(); const value = Number(amount.value); const type = modal.querySelector('#approvalType').value; const error = modal.querySelector('#approvalError'); if (!name) { error.textContent = 'Customer name is required.'; return; } if (!Number.isFinite(value) || value <= 0) { error.textContent = 'Enter a valid amount greater than zero.'; return; } let customer = state.data.customers.find((item) => normalize(item.name) === name); if (!customer) { customer = { id: `${name.replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name, phone: '', email: '', service, amount: 0, recovered: 0, notes: '', date: new Date().toISOString().slice(0, 10) }; state.data.customers.push(customer); } customer.service = service || customer.service; customer.date = new Date().toISOString().slice(0, 10); if (type === 'debit') customer.amount = customerDue(customer) + value; else { customer.amount = Math.max(0, customerDue(customer) - value); customer.recovered = (Number(customer.recovered) || 0) + value; } state.data.transactions.push({ id: `voice-${Date.now()}`, customerId: customer.id, type, amount: value, service: service || 'Voice entry', notes: entry.transcript, date: new Date().toISOString() }); saveData(); renderCustomerView(); renderOverview(); renderAnalytics(); close(); showToast(type === 'debit' ? 'Credit entry added' : 'Payment recorded', `${customer.name} Ãƒâ€šÃ‚Â· ${formatRupees(value)} Ãƒâ€šÃ‚Â· ${amountInWords(value)}`); });
}
function setupHeroVoice() { const mic = document.getElementById('micButton'); const stop = document.getElementById('stopMicButton'); const transcript = document.getElementById('transcriptText'); const status = document.querySelector('.voice-status'); const duration = document.getElementById('micDuration'); if (!mic || !stop || !transcript || !status) return; if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) { mic.addEventListener('click', () => showToast('Voice unavailable', 'Use Chrome or Edge for browser speech recognition.')); return; } const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition; const recognition = new Recognition(); state.recognition = recognition; recognition.continuous = true; recognition.interimResults = true; let startedAt = 0; let timer; const finish = () => { if (!state.listening) return; state.listening = false; stop.disabled = true; mic.classList.remove('listening'); window.clearInterval(timer); duration.textContent = '00:00'; const entry = parseVoiceEntry(state.transcript); status.textContent = 'Voice captured Ãƒâ€šÃ‚Â· review the entry below.'; transcript.textContent = state.transcript || 'No speech detected.'; if (state.transcript.trim()) showVoiceApproval(entry); }; recognition.onstart = () => { state.listening = true; state.stopRequested = false; state.transcript = ''; startedAt = Date.now(); mic.classList.add('listening'); stop.disabled = false; status.textContent = 'RecordingÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ press Stop when finished.'; transcript.textContent = 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; timer = window.setInterval(() => { const seconds = Math.floor((Date.now() - startedAt) / 1000); duration.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }, 250); }; recognition.onresult = (event) => { if (state.stopRequested) return; state.transcript = Array.from(event.results).map((result) => result[0].transcript).join(' '); transcript.textContent = state.transcript || 'ListeningÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦'; }; recognition.onerror = (event) => { state.listening = false; stop.disabled = true; window.clearInterval(timer); status.textContent = event.error === 'not-allowed' ? 'Microphone permission denied. Allow access and try again.' : `Voice input error: ${event.error}`; }; recognition.onend = () => { if (state.stopRequested) finish(); else if (state.listening) { state.listening = false; stop.disabled = true; status.textContent = 'Voice session ended Ãƒâ€šÃ‚Â· tap the microphone to try again.'; } }; mic.addEventListener('click', () => { if (state.listening) return; try { state.stopRequested = false; recognition.lang = document.querySelector('.top-actions select')?.value || navigator.language || 'en-IN'; recognition.start(); } catch { status.textContent = 'Microphone is busy. Try again in a moment.'; } }); stop.addEventListener('click', () => { if (!state.listening) return; state.stopRequested = true; try { recognition.stop(); } catch { finish(); } }); }
function formatRupees(value) { return `\u20b9${Math.round(Number(value) || 0).toLocaleString('en-IN')}`; }
function repairEncoding() { const greeting = document.querySelector('.topbar h1 span'); if (greeting) greeting.textContent = '\u{1F44B}'; const notification = document.querySelector('.icon-button[title="Notifications"]'); if (notification) notification.firstChild.textContent = '\u{1F514}'; }
const SUPPORTED_LANGUAGES = [['English', 'en-IN'], ['ÃƒÂ Ã‚Â¤Ã‚Â¹ÃƒÂ Ã‚Â¤Ã‚Â¿ÃƒÂ Ã‚Â¤Ã‚Â¨ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã‚Â¦ÃƒÂ Ã‚Â¥Ã¢â€šÂ¬', 'hi-IN'], ['Hinglish', 'hi-IN'], ['ÃƒÂ Ã‚Â¦Ã‚Â¬ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¦Ã‚Â²ÃƒÂ Ã‚Â¦Ã‚Â¾', 'bn-IN'], ['ÃƒÂ Ã‚Â¦Ã‚Â¬ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¦Ã‚Â²ÃƒÂ Ã‚Â¦Ã‚Â¾ (ÃƒÂ Ã‚Â¦Ã‚Â¬ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¦Ã‚Â²ÃƒÂ Ã‚Â¦Ã‚Â¾ÃƒÂ Ã‚Â¦Ã‚Â¦ÃƒÂ Ã‚Â§Ã¢â‚¬Â¡ÃƒÂ Ã‚Â¦Ã‚Â¶)', 'bn-BD'], ['ÃƒÂ Ã‚Â°Ã‚Â¤ÃƒÂ Ã‚Â±Ã¢â‚¬Â ÃƒÂ Ã‚Â°Ã‚Â²ÃƒÂ Ã‚Â±Ã‚ÂÃƒÂ Ã‚Â°Ã¢â‚¬â€ÃƒÂ Ã‚Â±Ã‚Â', 'te-IN'], ['ÃƒÂ Ã‚Â¤Ã‚Â®ÃƒÂ Ã‚Â¤Ã‚Â°ÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â ÃƒÂ Ã‚Â¥Ã¢â€šÂ¬', 'mr-IN'], ['ÃƒÂ Ã‚Â®Ã‚Â¤ÃƒÂ Ã‚Â®Ã‚Â®ÃƒÂ Ã‚Â®Ã‚Â¿ÃƒÂ Ã‚Â®Ã‚Â´ÃƒÂ Ã‚Â¯Ã‚Â', 'ta-IN'], ['ÃƒÂ Ã‚Â®Ã‚Â¤ÃƒÂ Ã‚Â®Ã‚Â®ÃƒÂ Ã‚Â®Ã‚Â¿ÃƒÂ Ã‚Â®Ã‚Â´ÃƒÂ Ã‚Â¯Ã‚Â (ÃƒÂ Ã‚Â®Ã¢â‚¬Â¡ÃƒÂ Ã‚Â®Ã‚Â²ÃƒÂ Ã‚Â®Ã¢â€žÂ¢ÃƒÂ Ã‚Â¯Ã‚ÂÃƒÂ Ã‚Â®Ã¢â‚¬Â¢ÃƒÂ Ã‚Â¯Ã‹â€ )', 'ta-LK'], ['ÃƒÂ Ã‚ÂªÃ¢â‚¬â€ÃƒÂ Ã‚Â«Ã‚ÂÃƒÂ Ã‚ÂªÃ…â€œÃƒÂ Ã‚ÂªÃ‚Â°ÃƒÂ Ã‚ÂªÃ‚Â¾ÃƒÂ Ã‚ÂªÃ‚Â¤ÃƒÂ Ã‚Â«Ã¢â€šÂ¬', 'gu-IN'], ['ÃƒÂ Ã‚Â²Ã¢â‚¬Â¢ÃƒÂ Ã‚Â²Ã‚Â¨ÃƒÂ Ã‚Â³Ã‚ÂÃƒÂ Ã‚Â²Ã‚Â¨ÃƒÂ Ã‚Â²Ã‚Â¡', 'kn-IN'], ['ÃƒÂ Ã‚Â¨Ã‚ÂªÃƒÂ Ã‚Â©Ã‚Â°ÃƒÂ Ã‚Â¨Ã…â€œÃƒÂ Ã‚Â¨Ã‚Â¾ÃƒÂ Ã‚Â¨Ã‚Â¬ÃƒÂ Ã‚Â©Ã¢â€šÂ¬', 'pa-IN'], ['ÃƒËœÃ‚Â§ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¯Ãƒâ„¢Ã‹â€ ', 'ur-PK'], ['ÃƒÂ Ã‚Â´Ã‚Â®ÃƒÂ Ã‚Â´Ã‚Â²ÃƒÂ Ã‚Â´Ã‚Â¯ÃƒÂ Ã‚Â´Ã‚Â¾ÃƒÂ Ã‚Â´Ã‚Â³ÃƒÂ Ã‚Â´Ã¢â‚¬Å¡', 'ml-IN'], ['ÃƒÂ Ã‚Â¬Ã¢â‚¬Å“ÃƒÂ Ã‚Â¬Ã‚Â¡ÃƒÂ Ã‚Â¬Ã‚Â¼ÃƒÂ Ã‚Â¬Ã‚Â¿ÃƒÂ Ã‚Â¬Ã¢â‚¬Â ', 'or-IN'], ['ÃƒÂ Ã‚Â¦Ã¢â‚¬Â¦ÃƒÂ Ã‚Â¦Ã‚Â¸ÃƒÂ Ã‚Â¦Ã‚Â®ÃƒÂ Ã‚Â§Ã¢â€šÂ¬ÃƒÂ Ã‚Â¦Ã‚Â¯ÃƒÂ Ã‚Â¦Ã‚Â¼ÃƒÂ Ã‚Â¦Ã‚Â¾', 'as-IN'], ['ÃƒÂ Ã‚Â¤Ã‚Â¨ÃƒÂ Ã‚Â¥Ã¢â‚¬Â¡ÃƒÂ Ã‚Â¤Ã‚ÂªÃƒÂ Ã‚Â¤Ã‚Â¾ÃƒÂ Ã‚Â¤Ã‚Â²ÃƒÂ Ã‚Â¥Ã¢â€šÂ¬', 'ne-NP'], ['ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¤Ã¢â‚¬Å¡ÃƒÂ Ã‚Â¤Ã‚Â¸ÃƒÂ Ã‚Â¥Ã‚ÂÃƒÂ Ã‚Â¤Ã¢â‚¬Â¢ÃƒÂ Ã‚Â¥Ã†â€™ÃƒÂ Ã‚Â¤Ã‚Â¤ÃƒÂ Ã‚Â¤Ã‚Â®ÃƒÂ Ã‚Â¥Ã‚Â', 'sa-IN'], ['FranÃƒÆ’Ã‚Â§ais', 'fr-FR'], ['EspaÃƒÆ’Ã‚Â±ol', 'es-ES'], ['Deutsch', 'de-DE'], ['Italiano', 'it-IT'], ['PortuguÃƒÆ’Ã‚Âªs', 'pt-PT'], ['ÃƒËœÃ‚Â§Ãƒâ„¢Ã¢â‚¬Å¾ÃƒËœÃ‚Â¹ÃƒËœÃ‚Â±ÃƒËœÃ‚Â¨Ãƒâ„¢Ã…Â ÃƒËœÃ‚Â©', 'ar-SA'], ['ÃƒÂ¤Ã‚Â¸Ã‚Â­ÃƒÂ¦Ã¢â‚¬â€œÃ¢â‚¬Â¡', 'zh-CN'], ['ÃƒÂ¦Ã¢â‚¬â€Ã‚Â¥ÃƒÂ¦Ã…â€œÃ‚Â¬ÃƒÂ¨Ã‚ÂªÃ…Â¾', 'ja-JP'], ['ÃƒÂ­Ã¢â‚¬Â¢Ã…â€œÃƒÂªÃ‚ÂµÃ‚Â­ÃƒÂ¬Ã¢â‚¬â€œÃ‚Â´', 'ko-KR'], ['ÃƒÂÃ‚Â Ãƒâ€˜Ã†â€™Ãƒâ€˜Ã‚ÂÃƒâ€˜Ã‚ÂÃƒÂÃ‚ÂºÃƒÂÃ‚Â¸ÃƒÂÃ‚Â¹', 'ru-RU']];
function populateLanguages() { const select = document.querySelector('.top-actions select[aria-label="Language"]'); if (!select) return; const browserLanguage = navigator.language || 'en-IN'; select.innerHTML = `<option value="${browserLanguage}">Auto detect language</option>${SUPPORTED_LANGUAGES.map(([label, code]) => `<option value="${code}">${label}</option>`).join('')}`; select.value = browserLanguage; if (!select.value) select.selectedIndex = 0; }
const FINAL_LANGUAGES = [['English','en-IN'],['Hindi','hi-IN'],['Hinglish','hi-IN'],['Bengali','bn-IN'],['Bengali (Bangladesh)','bn-BD'],['Telugu','te-IN'],['Marathi','mr-IN'],['Tamil','ta-IN'],['Tamil (Sri Lanka)','ta-LK'],['Gujarati','gu-IN'],['Kannada','kn-IN'],['Punjabi','pa-IN'],['Urdu','ur-PK'],['Malayalam','ml-IN'],['Odia','or-IN'],['Assamese','as-IN'],['Nepali','ne-NP'],['Sanskrit','sa-IN'],['French','fr-FR'],['Spanish','es-ES'],['German','de-DE'],['Italian','it-IT'],['Portuguese','pt-PT'],['Arabic','ar-SA'],['Chinese','zh-CN'],['Japanese','ja-JP'],['Korean','ko-KR'],['Russian','ru-RU']];
function populateLanguages() { const select = document.querySelector('.top-actions select[aria-label="Language"]'); if (!select) return; select.innerHTML = `<option value="auto">Auto detect language</option>${FINAL_LANGUAGES.map(([label, code]) => `<option value="${code}">${label}</option>`).join('')}`; select.value = 'auto'; }
function finalDigits(value) { const map = {'ÃƒÂ¯Ã‚Â¼Ã‚Â':'0','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬Ëœ':'1','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬â„¢':'2','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬Å“':'3','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬Â':'4','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬Â¢':'5','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬â€œ':'6','ÃƒÂ¯Ã‚Â¼Ã¢â‚¬â€':'7','ÃƒÂ¯Ã‚Â¼Ã‹Å“':'8','ÃƒÂ¯Ã‚Â¼Ã¢â€žÂ¢':'9','ÃƒÂ Ã‚Â¥Ã‚Â¦':'0','ÃƒÂ Ã‚Â¥Ã‚Â§':'1','ÃƒÂ Ã‚Â¥Ã‚Â¨':'2','ÃƒÂ Ã‚Â¥Ã‚Â©':'3','ÃƒÂ Ã‚Â¥Ã‚Âª':'4','ÃƒÂ Ã‚Â¥Ã‚Â«':'5','ÃƒÂ Ã‚Â¥Ã‚Â¬':'6','ÃƒÂ Ã‚Â¥Ã‚Â­':'7','ÃƒÂ Ã‚Â¥Ã‚Â®':'8','ÃƒÂ Ã‚Â¥Ã‚Â¯':'9','ÃƒÂ Ã‚Â§Ã‚Â¦':'0','ÃƒÂ Ã‚Â§Ã‚Â§':'1','ÃƒÂ Ã‚Â§Ã‚Â¨':'2','ÃƒÂ Ã‚Â§Ã‚Â©':'3','ÃƒÂ Ã‚Â§Ã‚Âª':'4','ÃƒÂ Ã‚Â§Ã‚Â«':'5','ÃƒÂ Ã‚Â§Ã‚Â¬':'6','ÃƒÂ Ã‚Â§Ã‚Â­':'7','ÃƒÂ Ã‚Â§Ã‚Â®':'8','ÃƒÂ Ã‚Â§Ã‚Â¯':'9','Ãƒâ„¢Ã‚Â ':'0','Ãƒâ„¢Ã‚Â¡':'1','Ãƒâ„¢Ã‚Â¢':'2','Ãƒâ„¢Ã‚Â£':'3','Ãƒâ„¢Ã‚Â¤':'4','Ãƒâ„¢Ã‚Â¥':'5','Ãƒâ„¢Ã‚Â¦':'6','Ãƒâ„¢Ã‚Â§':'7','Ãƒâ„¢Ã‚Â¨':'8','Ãƒâ„¢Ã‚Â©':'9'}; return String(value || '').replace(/[ÃƒÂ¯Ã‚Â¼Ã‚Â-ÃƒÂ¯Ã‚Â¼Ã¢â€žÂ¢ÃƒÂ Ã‚Â¥Ã‚Â¦-ÃƒÂ Ã‚Â¥Ã‚Â¯ÃƒÂ Ã‚Â§Ã‚Â¦-ÃƒÂ Ã‚Â§Ã‚Â¯Ãƒâ„¢Ã‚Â -Ãƒâ„¢Ã‚Â©]/g, (digit) => map[digit] || digit); }
function finalText(value) { return finalDigits(String(value || '').replace(/[ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÂ¢Ã¢â€šÂ¬Ã‚Â"'`]/g, ' ').replace(/\s+/g, ' ').trim()); }
function detectSpeechLanguage(value) { const text=finalText(value); const code=text.codePointAt(0)||0; if(code>=0x0900&&code<=0x097f)return {code:'hi-IN',label:'Hindi'}; if(code>=0x0980&&code<=0x09ff)return {code:'bn-IN',label:'Bengali'}; if(code>=0x0b80&&code<=0x0bff)return {code:'ta-IN',label:'Tamil'}; if(code>=0x0c00&&code<=0x0c7f)return {code:'te-IN',label:'Telugu'}; if(code>=0x0600&&code<=0x06ff)return {code:'ar-SA',label:'Arabic'}; if(code>=0x4e00&&code<=0x9fff)return {code:'zh-CN',label:'Chinese'}; if(code>=0x3040&&code<=0x30ff)return {code:'ja-JP',label:'Japanese'}; if(code>=0xac00&&code<=0xd7af)return {code:'ko-KR',label:'Korean'}; if(code>=0x0400&&code<=0x04ff)return {code:'ru-RU',label:'Russian'}; const lower=text.toLowerCase(); if(/bonjour|merci|client/.test(lower))return {code:'fr-FR',label:'French'}; if(/hola|gracias|cliente/.test(lower))return {code:'es-ES',label:'Spanish'}; return {code:'en-IN',label:'English'}; }
function finalNumber(value) { const text = finalText(value).toLowerCase(); const numeric = text.match(/(?:ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|inr|rupees?|\u0930\u0941\u092a\u092f\u0947|\u09f0\u09c1\u09aa\u09bf|\u0631\u0648\u067e\u06d2)?\s*(\d+(?:\.\d+)?)/u); if (numeric) return Math.round(Number(numeric[1])); const words = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20,thirty:30,forty:40,fifty:50,hundred:100,thousand:1000,lakh:100000}; let total=0; let current=0; let found=false; text.split(/\s+/).forEach((word) => { if (words[word] !== undefined) { found=true; if (word==='hundred') current=(current||1)*100; else if (word==='thousand') { total+=(current||1)*1000; current=0; } else if (word==='lakh') { total+=(current||1)*100000; current=0; } else current+=words[word]; } }); return found ? total + current : null; }
function finalProduct(value) { const text=finalText(value).toLowerCase(); const products=[['Rice',['rice','chawal','\u091a\u093e\u0935\u0932','\u099a\u09be\u09b2','\u0c2c\u0c3f\u0c2f\u0c4d\u0c2f\u0c02','\u0ba4\u0bb0\u0bbf\u0b9a\u0bbf']],['Oil',['oil','tel','\u0924\u0947\u0932','\u09a4\u09c7\u09b2','\u0c28\u0942\u0ca8\u0c46','\u0b8e\u0ba3\u0bcd\u0ba3\u0bc6']],['Atta',['atta','flour','\u0906\u091f\u093e','\u0986\u099f\u09be','\u0c86\u099f\u09be']],['Cement',['cement','\u0938\u0940\u092e\u0947\u0902\u091f']],['Surf Excel',['surf excel','detergent','\u0938\u093e\u092c\u0941\u0928']]]; return products.filter(([,terms])=>terms.some((term)=>text.includes(term))).map(([name])=>name).join(' and '); }
function finalName(value) { const text=finalText(value); const known=(state.data?.customers||[]).map((customer)=>customer.name).sort((a,b)=>b.length-a.length).find((name)=>text.toLowerCase().includes(name.toLowerCase())); if (known) return known; const before=text.split(/(?:ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|inr|\d|\u0930\u0941\u092a|\u099f\u09be\u0995\u09be|\u0631\u0648\u067e)/iu)[0]; return before.replace(/\b(has a debt of|has a depth of|took on credit|took|paid|gave|received|owes|owed|debt|depth|for|from|to|of|rupees?|customer|name)\b/giu,' ').replace(/[\u0928\u0947\u0915\u094b\u0915\u093e\u0915\u0947\u0938\u0947\u091a\u0941\u0915\u093e\u0926\u093f\u092f\u093e\u0932\u093f\u092f\u093e\u0989\u0927\u093e\u0930\u09a6\u09bf\u09af\u09bc\u09c7\u099b\u09c7\u099c\u09ae\u09be]/gu,' ').replace(/\s+/g,' ').trim().split(/\s+/).slice(0,3).join(' ').replace(/^[,;:.-]+|[,;:.-]+$/g,''); }
function parseVoiceCustomer(value) { const text=finalText(value); const product=finalProduct(text); const amount=finalNumber(text); const productPhrase=text.match(/(?:for|of|with|\u0915\u0947\s+\u0932\u093f\u090f|\u099c\u09a8\u09cd\u09af)\s+([^,;]+?)(?=\s+(?:ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|\d|rupees?|\u0930\u0941\u092a|\u099f\u09be\u0995\u09be)|$)/iu)?.[1]?.trim()||''; const service=product||(/^(?:\d|ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¹|rs\.?|inr|rupees?)/iu.test(productPhrase)?'':productPhrase); return {name:finalName(text),phone:'',email:text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/u)?.[0]||'',service,amount:amount??0}; }
function parseVoiceEntry(value) {
  const text = finalText(value);
  if (typeof window.parseStructuredVoice === 'function') return window.parseStructuredVoice(text);
  const parsed = parseVoiceCustomer(text);
  return { ...parsed, name: '', type: 'debit', paymentMode: 'choice', transcript: text, confidence: 0, customerExact: false };
}function setupHeroVoice() { const mic=document.getElementById('micButton'); const stop=document.getElementById('stopMicButton'); const transcript=document.getElementById('transcriptText'); const status=document.querySelector('.voice-status'); const duration=document.getElementById('micDuration'); if(!mic||!stop||!transcript||!status)return; const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition; if(!Recognition){mic.addEventListener('click',()=>showToast('Voice unavailable','Use Chrome or Edge for browser speech recognition.'));return;} const recognition=new Recognition(); state.recognition=recognition; recognition.continuous=true; recognition.interimResults=true; recognition.maxAlternatives=3; let timer; let silenceTimer; let candidates=[]; const finish=()=>{if(!state.listening)return; state.listening=false; stop.disabled=true; mic.classList.remove('listening'); clearInterval(timer); clearTimeout(silenceTimer); duration.textContent='00:00'; const best=candidates.sort((a,b)=>parseVoiceEntry(b).confidence-parseVoiceEntry(a).confidence)[0]||state.transcript; state.transcript=best; status.textContent='Voice captured; review the customer form.'; transcript.textContent=best||'No speech detected.'; if(best.trim())showVoiceApproval(parseVoiceEntry(best));}; recognition.onstart=()=>{state.listening=true; state.stopRequested=false; state.transcript=''; candidates=[]; mic.classList.add('listening'); stop.disabled=false; status.textContent='Recording; press Stop when finished.'; transcript.textContent='Listening...'; const startedAt=Date.now(); timer=setInterval(()=>{const seconds=Math.floor((Date.now()-startedAt)/1000); duration.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');},250);}; recognition.onresult=(event)=>{if(state.stopRequested)return; const result=event.results[event.results.length-1]; let best=''; let bestScore=-1; for(let index=0;index<result.length;index++){const candidate=result[index].transcript; const score=parseVoiceEntry(candidate).confidence+(result[index].confidence||0); if(score>bestScore){bestScore=score;best=candidate;}} if(best){candidates.push(best); state.transcript=candidates.join(' '); const detected=detectSpeechLanguage(state.transcript); const selected=document.querySelector('.top-actions select')?.value||'auto'; status.textContent=selected==='auto'?'Detected '+detected.label+' ('+detected.code+'); keep speaking...':'Recording in '+selected+'; keep speaking...'; transcript.textContent=state.transcript;} clearTimeout(silenceTimer); silenceTimer=setTimeout(()=>{if(state.listening&&!state.stopRequested){state.stopRequested=true;recognition.stop();}},1800);}; recognition.onerror=(event)=>{state.listening=false;stop.disabled=true;clearInterval(timer);status.textContent=event.error==='not-allowed'?'Microphone permission denied. Allow access and try again.':'Voice input error: '+event.error;}; recognition.onend=()=>{if(state.stopRequested)finish();}; mic.addEventListener('click',async()=>{if(state.listening)return; try{const stream=await navigator.mediaDevices?.getUserMedia?.({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); stream?.getTracks().forEach((track)=>track.stop()); const selected=document.querySelector('.top-actions select')?.value||'auto'; recognition.lang=selected==='auto'?(navigator.language||'en-IN'):selected; recognition.start();}catch{status.textContent='Microphone is busy or permission was denied. Try again.';}}); stop.addEventListener('click',()=>{if(!state.listening)return;state.stopRequested=true;try{recognition.stop();}catch{finish();}}); }
function finalDigits(value) { const map={}; for(let index=0;index<10;index++){map[0x0966+index]=String(index);map[0x09e6+index]=String(index);map[0x0ae6+index]=String(index);map[0x0a66+index]=String(index);map[0x0c66+index]=String(index);map[0x0be6+index]=String(index);map[0x0ce6+index]=String(index);map[0x0d66+index]=String(index);map[0x0660+index]=String(index);map[0xff10+index]=String(index);} return Array.from(String(value||'')).map((char)=>map[char.codePointAt(0)]||char).join(''); }
function finalText(value) { return finalDigits(value).replace(/["']/g,' ').replace(/\s+/g,' ').trim(); }
function finalName(value) { const text=finalText(value); const known=(state.data?.customers||[]).map((customer)=>customer.name).sort((a,b)=>b.length-a.length).find((name)=>text.toLowerCase().includes(name.toLowerCase())); if(known)return known; const before=text.split(/[0-9]/)[0]; const stopCodes=new Set(['2344,2375','2325,2379','2325,2375','2360,2375','2324,2380','2324,2375','2327,2352','2330,2369','2342,2367']); const tokens=before.trim().split(/\s+/).filter((token)=>token!=='₹'&&!stopCodes.has(Array.from(token).map((char)=>char.codePointAt(0)).join(','))); return tokens.slice(0,3).join(' ').trim(); }
function parseVoiceCustomer(value) { const text=finalText(value); const product=finalProduct(text); const amount=finalNumber(text); const match=text.match(/(?:for|of|with)\s+([^,;]+?)(?=\s+(?:rs\.?|\d|rupees?)|$)/i); const phrase=match?.[1]?.trim()||''; const service=product||(/^(?:\d|rs\.?|rupees?)/i.test(phrase)?'':phrase); return {name:finalName(text),phone:'',email:text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0]||'',service,amount:amount??0}; }
function collapseRepeatedTranscript(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  const words = text.split(' ').filter(Boolean);
  for (let size = 1; size <= Math.floor(words.length / 2); size += 1) {
    if (words.length % size !== 0) continue;
    const first = words.slice(0, size).join(' ');
    let repeated = true;
    for (let index = size; index < words.length; index += size) {
      if (words.slice(index, index + size).join(' ') !== first) { repeated = false; break; }
    }
    if (repeated) return first;
  }
  return text;
}

function setupHeroVoice() {
  const mic = document.getElementById('micButton');
  const stop = document.getElementById('stopMicButton');
  const transcript = document.getElementById('transcriptText');
  const status = document.querySelector('.voice-status');
  const duration = document.getElementById('micDuration');
  const language = document.querySelector('.top-actions select[aria-label="Language"]');
  if (!mic || !stop || !transcript || !status) return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { mic.addEventListener('click', () => showToast('Voice unavailable', 'Use Chrome or Edge for browser speech recognition.')); return; }

  const recognition = new Recognition();
  state.recognition = recognition;
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 5;
  let timer = null;
  let maxDurationTimer = null;
  let recordingStartedAt = 0;
  let restarting = false;
  let finalSegments = [];
  let interimText = '';
  const displayTranscript = () => collapseRepeatedTranscript(finalSegments.filter(Boolean).concat(interimText ? [interimText] : []).join(' '));
  const clearTimers = () => { window.clearInterval(timer); window.clearTimeout(maxDurationTimer); timer = null; maxDurationTimer = null; };
  const finish = () => {
    if (!state.listening) return;
    state.listening = false;
    state.stopRequested = false;
    stop.disabled = true;
    mic.classList.remove('listening');
    clearTimers();
    const finalTextValue = collapseRepeatedTranscript(finalSegments.filter(Boolean).join(' ') || interimText);
    state.transcript = finalTextValue;
    status.textContent = 'Voice captured; review the entry below.';
    transcript.textContent = finalTextValue || 'No speech detected.';
    if (finalTextValue) showVoiceApproval(parseVoiceEntry(finalTextValue));
  };
  const stopAtLimit = () => {
    if (!state.listening || state.stopRequested) return;
    state.stopRequested = true;
    status.textContent = 'Five-minute recording limit reached; finishing the last words...';
    try { recognition.stop(); } catch { finish(); }
  };

  recognition.onstart = () => {
    state.listening = true;
    state.stopRequested = false;
    if (!restarting) {
      state.transcript = '';
      finalSegments = [];
      interimText = '';
      recordingStartedAt = Date.now();
      window.clearTimeout(maxDurationTimer);
      maxDurationTimer = window.setTimeout(stopAtLimit, 5 * 60 * 1000);
    }
    restarting = false;
    mic.classList.add('listening');
    stop.disabled = false;
    status.textContent = 'Recording; press Stop when finished.';
    transcript.textContent = displayTranscript() || 'Listening...';
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      const seconds = Math.min(300, Math.floor((Date.now() - recordingStartedAt) / 1000));
      duration.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    }, 250);
  };
  recognition.onresult = (event) => {
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      if (state.stopRequested && !result.isFinal) continue;
      const alternatives = Array.from(result).slice(0, 5);
      const best = alternatives.sort((a, b) => parseVoiceEntry(b.transcript).confidence - parseVoiceEntry(a.transcript).confidence)[0];
      if (!best) continue;
      if (result.isFinal) finalSegments[index] = best.transcript.trim();
      else interimText = best.transcript.trim();
    }
    state.transcript = displayTranscript();
    transcript.textContent = state.transcript || 'Listening...';
    if (!state.stopRequested) {
      const selected = language?.value || 'auto';
      const detected = detectSpeechLanguage(state.transcript);
      status.textContent = selected === 'auto' ? `Detected ${detected.label} (${detected.code}); keep speaking...` : `Recording in ${language?.selectedOptions?.[0]?.textContent || selected}; keep speaking...`;
    }
  };
  recognition.onerror = (event) => {
    if (event.error === 'no-speech' && state.listening && !state.stopRequested) {
      status.textContent = 'Still listening; press Stop when you are done.';
      return;
    }
    state.listening = false;
    state.stopRequested = false;
    stop.disabled = true;
    mic.classList.remove('listening');
    clearTimers();
    status.textContent = event.error === 'not-allowed' || event.error === 'service-not-allowed'
      ? 'Microphone permission denied. Allow microphone access for this site and try again.'
      : event.error === 'audio-capture'
        ? 'No working microphone was found. Check your microphone and try again.'
        : `Voice input error: ${event.error}. Try again.`;
  };
  recognition.onend = () => {
    if (state.stopRequested) { finish(); return; }
    if (!state.listening) return;
    restarting = true;
    window.setTimeout(() => {
      if (!state.listening || state.stopRequested) return;
      try { recognition.start(); }
      catch {
        state.listening = false;
        stop.disabled = true;
        mic.classList.remove('listening');
        clearTimers();
        status.textContent = 'Voice session ended. Your captured words are still shown; tap the microphone to try again.';
      }
    }, 150);
  };
  mic.addEventListener('click', () => {
    if (state.listening) return;
    const selected = language?.value || 'auto';
    recognition.lang = selected === 'auto' ? (navigator.language || 'en-IN') : selected;
    state.stopRequested = false;
    finalSegments = [];
    interimText = '';
    transcript.textContent = 'Listening...';
    status.textContent = 'Starting microphone...';
    try { recognition.start(); }
    catch { status.textContent = 'Microphone could not start. Check site permission and try again.'; }
  });
  stop.addEventListener('click', () => {
    if (!state.listening) return;
    state.stopRequested = true;
    status.textContent = 'Finishing the last words...';
    try { recognition.stop(); } catch { finish(); }
  });
}
function showVoiceApproval(entry) {
  document.getElementById('voiceApprovalModal')?.remove();
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  let sale = entry.intent === 'sale' && entry.itemId;
  const modal = document.createElement('div'); modal.id = 'voiceApprovalModal'; modal.className = 'voice-approval-backdrop';
  const quantityText = sale ? `<label>Quantity (${escapeHtml(entry.unit)})<input id="approvalQuantity" type="number" min="0.001" step="0.001" value="${Number(entry.quantity || 0).toFixed(3)}"></label><p id="approvalSaleSummary">${escapeHtml(entry.quantity)} ${escapeHtml(entry.unit)} \u00b7 \u20b9${Number(entry.amount || 0).toFixed(2)} at \u20b9${Number(entry.pricePerUnit || 0).toFixed(2)} / ${escapeHtml(entry.unit)}</p>` : '';
  const customerHint = entry.customerExact === false && entry.customerNameSuggestion ? `<small class="approval-suggestions">Spoken name: ${escapeHtml(entry.customerNameSuggestion)}${entry.customerMatches?.length ? ` · Select a match: ${entry.customerMatches.map((match) => `<button type="button" class="outline-button compact" data-customer-match-name="${escapeHtml(match.name)}">${escapeHtml(match.name)}</button>`).join(' ')}` : ''}</small>` : '';
  const itemHint = entry.needsItemReview && entry.itemNameSuggestion ? `<small class="approval-suggestions">Item not found: ${escapeHtml(entry.itemNameSuggestion)}${entry.itemMatches?.length ? ` · Select a match: ${entry.itemMatches.map((match) => `<button type="button" class="outline-button compact" data-item-match-id="${escapeHtml(match.id)}">${escapeHtml(match.name)}</button>`).join(' ')}` : ''} ${entry.addAsNewItem ? '<button type="button" class="outline-button compact" data-add-approval-item>Add as new item</button>' : ''}</small>` : '';
  const repay = entry.repayment ? '<small>Repayment ? this will reduce the customer balance and leave stock unchanged.</small>' : '';
  const choose = entry.paymentMode === 'choice' ? '<div class="payment-choice"><button type="button" class="outline-button" data-payment-choice="debit">Udhaar</button><button type="button" class="outline-button" data-payment-choice="paid">Paid in full</button></div>' : '';
  modal.innerHTML = `<section class="voice-approval-modal" role="dialog" aria-modal="true" aria-labelledby="voiceApprovalTitle"><div class="panel-heading"><div><h3 id="voiceApprovalTitle">Review voice entry</h3><p>Check the customer, item, quantity, and amount before saving.</p></div><button class="modal-close" type="button" aria-label="Close">\u00d7</button></div><p class="approval-transcript">\u201c${escapeHtml(entry.transcript)}\u201d</p><div class="approval-form"><label>Customer name<input id="approvalName" value="${escapeHtml(entry.name || entry.customerNameSuggestion)}">${customerHint}</label><label>Product / service<input id="approvalService" value="${escapeHtml(entry.service || entry.itemNameSuggestion)}">${itemHint}</label>${quantityText}<label>Amount (\u20b9)<input id="approvalAmount" type="number" min="0" step="0.01" value="${Number(entry.amount || 0).toFixed(2)}"><small id="approvalAmountWords">${escapeHtml(amountInWords(entry.amount))}</small></label>${repay}<label>Entry type<select id="approvalType"><option value="debit" ${entry.paymentMode === 'debit' ? 'selected' : ''}>Udhaar \u00b7 customer owes</option><option value="credit" ${entry.paymentMode === 'credit' ? 'selected' : ''}>Prepaid \u00b7 Jama</option><option value="paid" ${entry.paymentMode === 'paid' ? 'selected' : ''}>Full payment</option></select></label>${choose}</div><p class="form-error" id="approvalError"></p><div class="approval-actions"><button class="outline-button" id="approvalEdit" type="button">Edit customer form</button><button class="primary-button" id="approvalSave" type="button" ${entry.paymentMode === 'choice' ? 'disabled' : ''}>Approve &amp; save</button></div></section>`;
  document.body.appendChild(modal);
  const close = () => modal.remove(); const amount = modal.querySelector('#approvalAmount'); let qty = modal.querySelector('#approvalQuantity');
  modal.querySelector('.modal-close').addEventListener('click', close); modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  modal.querySelectorAll('[data-customer-match-name]').forEach((button) => button.addEventListener('click', () => { modal.querySelector('#approvalName').value = button.dataset.customerMatchName; }));
  const updateSaleSummary = () => { if (!qty) return; const quantity = Number(qty.value); const value = Math.round(quantity * Number(entry.pricePerUnit || 0) * 100) / 100; if (!Number.isFinite(quantity) || quantity <= 0) return; amount.value = value.toFixed(2); modal.querySelector('#approvalSaleSummary').textContent = `${quantity} ${entry.unit} · ${formatRupees(value)} at ${formatRupees(entry.pricePerUnit)} / ${entry.unit}`; };
  const bindQuantityInput = () => { qty = modal.querySelector('#approvalQuantity'); qty?.addEventListener('input', updateSaleSummary); };
  modal.querySelectorAll('[data-item-match-id]').forEach((button) => button.addEventListener('click', () => {
    const item = state.data.inventory.find((record) => record.id === button.dataset.itemMatchId);
    if (!item || !window.ProductResolver) return;
    const resolution = window.ProductResolver.resolve({ item: item.name, amount: Number(amount.value) > 0 ? Number(amount.value) : null }, { inventory: state.data.inventory });
    entry.itemId = item.id; entry.service = item.name; entry.itemName = item.name; entry.unit = item.unit || 'kg'; entry.pricePerUnit = Number(resolution.pricePerUnit ?? item.pricePerUnit ?? 0); entry.quantity = resolution.quantity; entry.intent = 'sale'; sale = true;
    modal.querySelector('#approvalService').value = item.name;
    if (!qty) { const label = document.createElement('label'); label.innerHTML = `Quantity (${escapeHtml(entry.unit)})<input id="approvalQuantity" type="number" min="0.001" step="0.001" value="${entry.quantity == null ? '' : Number(entry.quantity)}">`; const summary = document.createElement('p'); summary.id = 'approvalSaleSummary'; modal.querySelector('#approvalAmount').closest('label').before(label, summary); }
    if (resolution.amount !== null) amount.value = resolution.amount.toFixed(2);
    bindQuantityInput(); updateSaleSummary();
  }));
  modal.querySelector('[data-add-approval-item]')?.addEventListener('click', () => { close(); openView('inventory'); document.querySelector('#addStock')?.click(); });
  modal.querySelector('#approvalEdit').addEventListener('click', () => { const name = modal.querySelector('#approvalName').value; const service = modal.querySelector('#approvalService').value; const value = amount.value; close(); openView('customers'); const form = document.getElementById('customerForm'); if (form) { form.elements.name.value = name; form.elements.service.value = service; form.elements.amount.value = value; } });
  modal.querySelectorAll('[data-payment-choice]').forEach((button) => button.addEventListener('click', () => { modal.querySelector('#approvalType').value = button.dataset.paymentChoice; modal.querySelector('#approvalSave').disabled = false; modal.querySelectorAll('[data-payment-choice]').forEach((choice) => choice.classList.toggle('primary-button', choice === button)); }));
  bindQuantityInput();
  modal.querySelector('#approvalSave').addEventListener('click', async () => {
    const name = normalize(modal.querySelector('#approvalName').value); const service = modal.querySelector('#approvalService').value.trim(); let value = Math.round(Number(amount.value) * 100) / 100; const type = modal.querySelector('#approvalType').value; const error = modal.querySelector('#approvalError');
    if (!name) { error.textContent = 'Customer name is required.'; return; } if (!Number.isFinite(value) || value <= 0) { error.textContent = 'Enter a valid amount greater than zero.'; return; }
    if (value > 50_000 && !window.confirm(`Confirm this large entry of ${formatRupees(value)}.`)) return;
    let item; let quantity = 0;
    if (sale) { item = state.data.inventory.find((record) => record.id === entry.itemId); quantity = Number(qty.value); if (!item || !Number.isFinite(quantity) || quantity <= 0) { error.textContent = 'Select a valid stock quantity.'; return; } if (quantity > Number(item.quantity || 0)) { error.textContent = `Only ${item.quantity} ${item.unit} are available. Use Sell remaining stock or lower the quantity.`; if (!modal.querySelector('#sellRemaining')) { const button = document.createElement('button'); button.id = 'sellRemaining'; button.type = 'button'; button.className = 'outline-button'; button.textContent = 'Sell remaining stock'; error.after(button); button.addEventListener('click', () => { qty.value = item.quantity; qty.dispatchEvent(new Event('input')); }); } return; } try { await window.inventoryServiceReady; window.inventoryStore.adjustQuantity(item.id, -quantity, 'voice_sale', { persist: false }); } catch (inventoryError) { error.textContent = inventoryError.message || 'Could not update stock.'; return; } }
    let customer = state.data.customers.find((record) => normalize(record.name) === name); if (!customer) { customer = { id: `${name.replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name, phone: '', email: '', service, amount: 0, recovered: 0, notes: '', date: new Date().toISOString().slice(0, 10) }; state.data.customers.push(customer); }
    customer.service = service || customer.service; customer.date = new Date().toISOString().slice(0, 10);
    const now = new Date().toISOString();
    let paymentAllocation = null;
    if (type === 'debit') customer.amount = customerDue(customer) + (sale && entry.partialPaid > 0 ? Math.max(0, value - entry.partialPaid) : value);
    else if (type === 'credit') { paymentAllocation = window.interestService?.allocatePayment(customer.id, value, now) || { principalPaid: value, interestPaid: 0, principalAllocations: [] }; customer.amount = Math.max(0, customerDue(customer) - paymentAllocation.principalPaid); customer.recovered = (Number(customer.recovered) || 0) + value; }
    if (type === 'debit' || type === 'credit') state.data.transactions.push({ id: `voice-${Date.now()}`, customerId: customer.id, type, amount: value, ...(paymentAllocation ? { principalPaid: paymentAllocation.principalPaid, interestPaid: paymentAllocation.interestPaid, principalAllocations: paymentAllocation.principalAllocations } : {}), service: service || 'Voice entry', notes: entry.transcript, quantity: sale ? quantity : undefined, unit: sale ? entry.unit : undefined, date: now });
    if (type === 'debit' && sale && entry.partialPaid > 0) { customer.recovered = (Number(customer.recovered) || 0) + entry.partialPaid; state.data.transactions.push({ id: `voice-paid-${Date.now()}`, customerId: customer.id, type: 'credit', amount: entry.partialPaid, service: service || 'Part payment', notes: entry.transcript, date: now }); }
    else if (type === 'paid') state.data.transactions.push({ id: `voice-${Date.now()}`, customerId: customer.id, type: 'paid', amount: value, service: service || 'Paid sale', notes: entry.transcript, quantity: sale ? quantity : undefined, unit: sale ? entry.unit : undefined, date: now });
    saveData(sale ? 'voice_sale_saved' : 'voice_entry_saved', { customer: name, service, amount: value, type, quantity });
    renderCustomerView(); renderOverview(); renderAnalytics(); close(); showToast(type === 'debit' ? 'Udhaar recorded' : type === 'credit' ? 'Payment recorded' : 'Paid sale recorded', `${customer.name} \u00b7 ${formatRupees(value)}`);
  });
}
function renderOverview() {
  const transactions = state.data.transactions;
  const activityTransactions = transactions.filter((item) => {
    if (item.type !== 'paid') return true;
    return !transactions.some((other) => other.type === 'debit' && other.customerId === item.customerId && Math.abs((Number(other.amount) || 0) - (Number(item.amount) || 0)) < 0.01 && Math.abs(new Date(other.date) - new Date(item.date)) <= 2000);
  });
  const sales = activityTransactions.filter((item) => item.type === 'debit' || item.type === 'paid').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const recovered = transactions.filter((item) => item.type === 'credit').reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const due = state.data.customers.reduce((sum, customer) => sum + customerDue(customer), 0);
  const metrics = document.querySelectorAll('#overview .metric-card strong');
  if (metrics[0]) metrics[0].textContent = formatRupees(sales);
  if (metrics[1]) metrics[1].textContent = formatRupees(due);
  if (metrics[2]) metrics[2].textContent = formatRupees(recovered);
  const activity = document.getElementById('activityList');
  if (!activity) return;
  activity.innerHTML = activityTransactions.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8).map((item) => {
    const customer = customerById(item.customerId);
    const isCredit = item.type === 'credit';
    const isPaid = item.type === 'paid';
    const label = isCredit ? 'Payment \u00b7 Jama' : isPaid ? 'Paid in full' : 'Debit \u00b7 Udhar';
    const amountPrefix = isCredit ? '\u2212' : isPaid ? '' : '+';
    return `<div class="activity-row"><span class="activity-avatar ${isCredit || isPaid ? 'purple' : 'orange'}">${initials(customer?.name || 'Customer')}</span><div><b>${customer?.name || 'Customer'}</b><small>${label} · ${item.service || 'Voice entry'}</small></div><strong class="amount ${isCredit || isPaid ? 'paid' : 'owed'}">${amountPrefix} ${formatRupees(item.amount)}</strong><time>${formatDateTime(item.date)}</time></div>`;
  }).join('');
}

function formatDateTime(value) {
  const date = new Date(value);
  return `${formatDate(date)} · ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: state.data.settings.timeFormat !== '24' })}`;
}

function repairRenderedText(root = document.body) {
  const separator = String.fromCodePoint(0xc3, 0x192, 0xe2, 0x20ac, 0x161, 0xc3, 0x201a, 0xc2, 0xb7);
  const brokenMinus = String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0x2039, 0xe2, 0x20ac, 0xa0, 0xc3, 0xa2, 0xe2, 0x201a, 0xac, 0xe2, 0x201e, 0xa2);
  const brokenAnalyticsIcon = String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0x2026, 0xe2, 0x20ac, 0x2122, 0xc3, 0x201a, 0xc2, 0x81);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const cleaned = node.nodeValue.replaceAll(separator, '·').replaceAll(brokenMinus, '−').replaceAll(brokenAnalyticsIcon, '◈');
    if (cleaned !== node.nodeValue) node.nodeValue = cleaned;
  });
}

function repairRenderedText() {
  const broken = [
    [String.fromCodePoint(0xc3, 0x192, 0xe2, 0x20ac, 0x161, 0xc3, 0x201a, 0xc2, 0xb7), '\u00b7'],
    [String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0xa2, 0xe2, 0x201a, 0xac, 0xc5, 0xa1, 0xc3, 0x201a, 0xc2, 0xb9), '\u20b9'],
    [String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0xa2, 0xe2, 0x20ac, 0x161, 0xc2, 0xac, 0xc3, 0xa2, 0xe2, 0x201a, 0xac, 0xc5, 0x201c), '\u2013'],
    [String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0xa2, 0xe2, 0x20ac, 0x161, 0xc2, 0xac, 0xc3, 0x201a, 0xc2, 0xa6), '\u2026'],
    [String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0xa2, 0xe2, 0x20ac, 0x161, 0xc3, 0x201a, 0xc2, 0xac, 0xe2, 0x201e, 0xa2), '\u2212'],
    [String.fromCodePoint(0xc3, 0x192, 0xc2, 0xa2, 0xc3, 0xa2, 0xe2, 0x20ac, 0x161, 0xc2, 0xac, 0xc5, 0x201c), '\u2013']
  ];
  const cp1252 = new Map([[0x20ac,0x80],[0x201a,0x82],[0x0192,0x83],[0x201e,0x84],[0x2026,0x85],[0x2020,0x86],[0x2021,0x87],[0x02c6,0x88],[0x2030,0x89],[0x0160,0x8a],[0x2039,0x8b],[0x0152,0x8c],[0x017d,0x8e],[0x2018,0x91],[0x2019,0x92],[0x201c,0x93],[0x201d,0x94],[0x2022,0x95],[0x2013,0x96],[0x2014,0x97],[0x02dc,0x98],[0x2122,0x99],[0x0161,0x9a],[0x203a,0x9b],[0x0153,0x9c],[0x017e,0x9e],[0x0178,0x9f]]);
  const utf8Decoder = new TextDecoder('utf-8', { fatal: true });
  const utf8Encoder = new TextEncoder();
  const decodeLegacy = (value) => {
    const bytes = [];
    for (const character of value) {
      const code = character.codePointAt(0);
      if (code <= 0xff) bytes.push(code);
      else if (cp1252.has(code)) bytes.push(cp1252.get(code));
      else bytes.push(...utf8Encoder.encode(character));
    }
    try { return utf8Decoder.decode(new Uint8Array(bytes)); } catch { return value; }
  };
  const clean = (value) => {
    let result = String(value);
    if (!/[\u00c3\u00c2\u00e2\u00e0\u00d8\u00d9]/u.test(result)) return result;
    for (let pass = 0; pass < 4; pass += 1) {
      const decoded = decodeLegacy(result);
      if (decoded === result) break;
      result = decoded;
      if (!/[\u00c3\u00c2\u00e2\u00e0\u00d8\u00d9]/u.test(result)) break;
    }
    return result;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => { const value = clean(node.nodeValue); if (value !== node.nodeValue) node.nodeValue = value; });
  document.querySelectorAll('input, textarea, [title], [aria-label]').forEach((element) => {
    ['placeholder', 'title', 'aria-label'].forEach((attribute) => { if (element.hasAttribute(attribute)) element.setAttribute(attribute, clean(element.getAttribute(attribute))); });
  });
  const analyticsIcon = document.querySelector('.nav-item[data-view="analytics"] span');
  if (analyticsIcon && analyticsIcon.textContent !== String.fromCodePoint(0x25c8)) analyticsIcon.textContent = String.fromCodePoint(0x25c8);
  const refreshIcon = document.querySelector('#refreshAnalytics .refresh-icon');
  if (refreshIcon && refreshIcon.textContent !== String.fromCodePoint(0x21bb)) refreshIcon.textContent = String.fromCodePoint(0x21bb);
  const selected = customerById(state.selectedCustomer);
  const trendHeading = document.querySelector('.trend-panel h3');
  const expectedTrend = `${selected?.name || 'Customer'} \u00b7 ${state.chart}`;
  if (trendHeading && trendHeading.textContent !== expectedTrend) trendHeading.textContent = expectedTrend;
  const trendNotes = document.querySelectorAll('.trend-panel p');
  if (trendNotes.length > 1 && trendNotes[trendNotes.length - 1].textContent !== 'Blue: due recorded \u00b7 Green: recovered') trendNotes[trendNotes.length - 1].textContent = 'Blue: due recorded \u00b7 Green: recovered';
  const zoneStatus = document.querySelector('.zones-panel .panel-heading p');
  if (zoneStatus && selected) { const zone = customerStatus(selected).zone; const expectedZone = `${zone === 'green' ? 'Green' : zone === 'yellow' ? 'Yellow' : 'Red'} \u00b7 ${zone === 'green' ? 'on-time and low debt' : zone === 'yellow' ? 'delayed but manageable' : 'repayment required'}`; if (zoneStatus.textContent !== expectedZone) zoneStatus.textContent = expectedZone; }
}

async function bootApp() { if (!guardAuth()) return; await hydrateDatabase(); await window.inventoryServiceReady; await window.alertServiceReady; await window.pricingServiceReady; await window.interestServiceReady; setupShell(); setupHeroVoice(); renderOverview(); renderCustomerView(); renderAnalytics(); renderSettings(); applyTheme(); repairEncoding(); repairRenderedText(); const observer = new MutationObserver(() => repairRenderedText()); observer.observe(document.body, { childList: true, subtree: true }); }
window.bootBolkhata = bootApp;
window.deactivateFirebaseUser = function () { state.user = null; document.querySelector('.app-shell')?.classList.add('requires-auth'); renderAuth('login'); };
function finalName(value) {
  const text = finalText(value);
  const known = (state.data?.customers || []).map((customer) => customer.name).sort((a, b) => b.length - a.length).find((name) => text.toLowerCase().includes(name.toLowerCase()));
  if (known) return known;
  const before = text.split(/[0-9]/)[0];
  const hindiStops = new Set(['2344,2375','2325,2379','2325,2375','2360,2375','2324,2380','2324,2375','2327,2352','2330,2369','2342,2367']);
  const englishStops = new Set(['has','a','depth','debt','of','took','paid','gave','received','owes','owed','for','from','to','customer','name','rupees','rupee']);
  const tokens = before.trim().split(/\s+/).filter((token) => {
    const normalized = token.toLowerCase();
    return token.codePointAt(0) !== 0x20b9 && !hindiStops.has(Array.from(token).map((char) => char.codePointAt(0)).join(',')) && !englishStops.has(normalized);
  });
  return tokens.slice(0, 3).join(' ').trim();
}

bootApp();
