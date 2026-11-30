(function () {
  const categories = ['Grains', 'Cooking Oil', 'Lentils', 'Pulses', 'Snacks'];
  const lexicon = { DEBIT: [], CREDIT: [] };
  const catalog = [
    ['Rice', 'Grains', ['rice', 'chawal', '\u091a\093e\0935\0932', '\u09b0\09be\09b6']], ['Wheat', 'Grains', ['wheat', 'gehun', '\u0917\0947\0939\0942']], ['Atta', 'Grains', ['atta', 'flour', '\u0906\091f\093e', '\u0986\099f\09be']],
    ['Mustard Oil', 'Cooking Oil', ['mustard oil', 'sarson tel', '\u0938\0930\0938\094b\0902 \0915\093e \0924\0947\0932']], ['Sunflower Oil', 'Cooking Oil', ['sunflower oil', 'oil', 'tel', '\u0924\0947\0932', '\u09a4\09c7\09b2']],
    ['Toor Dal', 'Lentils', ['toor dal', 'arhar dal', '\u0924\0942\0930 \0926\093e\0932', '\u0905\0930\0939\0930 \0926\093e\0932']], ['Moong Dal', 'Lentils', ['moong dal', '\u092e\0942\0902\0917 \0926\093e\0932']],
    ['Rajma', 'Pulses', ['rajma', 'kidney beans', '\u0930\093e\091c\092e\093e']], ['Chickpeas', 'Pulses', ['chickpeas', 'kabuli chana', '\u0915\093e\092c\0941\0932\0940 \091a\0928\093e']],
    ['Namkeen', 'Snacks', ['namkeen', '\u0928\092e\0915\0940\0928']], ['Biscuits', 'Snacks', ['biscuit', 'biscuits', '\u092c\093f\0938\094d\0915\093f\091f']], ['Chips', 'Snacks', ['chips']]
  ].map(([name, category, synonyms]) => ({ name, category, synonyms }));
  const lexiconLoad = fetch('lexicon.json').then((response) => response.json()).then((words) => {
    window.loanwordLexicon = words;
    const keyByItem = { Biscuits: 'biscuit', Wheat: 'wheat', Rice: 'rice', Atta: 'atta', 'Toor Dal': 'dal', 'Moong Dal': 'dal', 'Mustard Oil': 'oil', 'Sunflower Oil': 'oil' };
    catalog.forEach((item) => { const key = keyByItem[item.name]; if (key && words[key]) item.synonyms.push(...words[key]); });
  }).catch(() => {});
  const native = (points) => String.fromCodePoint(...points);
  catalog.find((item) => item.name === 'Rice').synonyms.push(native([0x091a, 0x093e, 0x0935, 0x0932]), native([0x09a8, 0x09bf, 0x09b2, 0x09af]));
  catalog.find((item) => item.name === 'Wheat').synonyms.push(native([0x0917, 0x0947, 0x0939, 0x0942, 0x0902]));
  catalog.find((item) => item.name === 'Atta').synonyms.push(native([0x0906, 0x091f, 0x093e]));
  catalog.find((item) => item.name === 'Toor Dal').synonyms.push(native([0x0924, 0x0942, 0x0930, 0x0020, 0x0926, 0x093e, 0x0932]));
  catalog.find((item) => item.name === 'Rajma').synonyms.push(native([0x0930, 0x093e, 0x091c, 0x092e, 0x093e]));
  catalog.find((item) => item.name === 'Namkeen').synonyms.push(native([0x0928, 0x092e, 0x0915, 0x0940, 0x0928]));

  function textOf(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
  function classify(value) { const match = window.classifyPayment?.(value); if (match) { const type = match.mode === 'repay' ? 'CREDIT' : match.mode === 'debt' || match.mode === 'partial' ? 'DEBIT' : 'DEBIT'; const phrase = match[type === 'CREDIT' ? 'repay' : 'debt'][0]?.phrase || ''; return { type, phrase, score: phrase.length }; } return { type: 'DEBIT', phrase: '', score: 0 }; }
  function findStock(value) { const text = textOf(value).normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim(); return catalog.slice().sort((a, b) => Math.max(...b.synonyms.map((s) => s.length)) - Math.max(...a.synonyms.map((s) => s.length))).find((item) => item.synonyms.some((term) => { const alias = term.normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim(); return alias && (` ${text} `).includes(` ${alias} `); })); }
  function extractName(value) { const text = textOf(value); const amountIndex = text.search(/[0-9]/); let prefix = amountIndex >= 0 ? text.slice(0, amountIndex) : text; const allPhrases = [...lexicon.DEBIT, ...lexicon.CREDIT].sort((a, b) => b.length - a.length); allPhrases.forEach((phrase) => { prefix = prefix.replace(phrase, ' '); }); ['\u0928\u0947', '\u0915\u094b', '\u0915\u0947', '\u0938\u0947', '\u092e\u0947\u0902', '\u0ba8\u0947', '\u0c28\u0947', '\u0627\u0648\u0631'].forEach((phrase) => { prefix = prefix.replaceAll(phrase, ' '); }); prefix = prefix.replace(/\b(name|customer|has|a|of|for|from|to|ne|se|ko|ke|ka|mein|me|the|and|with)\b/giu, ' ').replace(/[,:;.!?]/g, ' '); const tokens = prefix.trim().split(/\s+/).filter(Boolean); return tokens.slice(0, 3).join(' ') || 'Customer'; }
  function getState() { return window.getBolkhataState?.(); }
  function ensureStock() {
    const appState = getState(); if (!appState) return;
    const previousInventory = JSON.parse(JSON.stringify(Array.isArray(appState.data.inventory) ? appState.data.inventory : []));
    if (!Array.isArray(appState.data.inventory)) appState.data.inventory = [];
    if (!appState.data.inventory.length) appState.data.inventory = catalog.map((item, index) => ({ ...item, quantity: 20 + (index % 3) * 5, updatedAt: new Date().toISOString() }));
    const rateNames = { Rice: 'Rice', Wheat: 'Wheat', Atta: 'Atta', 'Toor Dal': 'Toor Dal', 'Moong Dal': 'Moong Dal', 'Mustard Oil': 'Mustard Oil', 'Sunflower Oil': 'Sunflower Oil', Biscuits: 'Biscuits', Chips: 'Chips', Namkeen: 'Namkeen' };
    appState.data.inventory = appState.data.inventory.map((item) => {
      const category = categories.includes(item.category) ? item.category : (catalog.find((stock) => stock.name === item.name)?.category || 'Grains');
      const unit = item.unit === 'packs' || item.unit === 'units' ? (category === 'Snacks' ? 'packet' : category === 'Cooking Oil' ? 'litre' : 'kg') : item.unit || (category === 'Snacks' ? 'packet' : category === 'Cooking Oil' ? 'litre' : 'kg');
      const pricePerUnit = item.pricePerUnit ?? window.stockRates?.items?.[rateNames[item.name]]?.price;
      return { ...item, category, unit, ...(pricePerUnit == null ? {} : { pricePerUnit }) };
    });
    const nextInventory = JSON.stringify(appState.data.inventory);
    if (JSON.stringify(previousInventory) !== nextInventory) {
      const recordInitialization = (store) => {
        if (getState()?.data === appState.data) store.replaceInventory(appState.data.inventory, { previousItems: previousInventory, reason: 'inventory_initialized' });
      };
      if (window.inventoryServiceReady) window.inventoryServiceReady.then(recordInitialization).catch((error) => console.error('Inventory initialization could not be recorded.', error));
      else window.saveData?.('inventory_initialized', { categories });
    }
  }
  function parse(value) { if (typeof window.parseStructuredVoice === 'function') return window.parseStructuredVoice(value); const text = textOf(value); const intent = classify(text); const stock = findStock(text); const amount = Number(window.finalNumber?.(text) || 0); const appState = getState(); const known = (appState?.data?.customers || []).map((item) => item.name).find((name) => text.toLowerCase().includes(name.toLowerCase())); const name = known || extractName(text); return { name, phone: '', email: '', service: stock?.name || window.finalProduct?.(text) || '', amount, type: intent.type === 'CREDIT' ? 'credit' : 'debit', entryType: intent.type === 'CREDIT' ? 'credit' : 'debit', intent: intent.type, intentPhrase: intent.phrase, stockCategory: stock?.category || '', transcript: text, confidence: Math.min(0.99, 0.5 + (name !== 'Customer' ? 0.2 : 0) + (amount ? 0.15 : 0) + (stock ? 0.1 : 0) + (intent.score ? 0.05 : 0)) }; }
  window.ledgerIntentLexicon = lexicon;
  window.stockCategories = categories;
  window.stockCatalog = catalog;
  window.lexiconReady = lexiconLoad;
  window.resolveStockItem = findStock;
  window.classifyLedgerIntent = classify;
  window.parseVoiceEntry = parse;
  ensureStock();

  function decorateModal() { const modal = document.getElementById('voiceApprovalModal'); if (!modal || modal.querySelector('.intent-badge')) return; const entry = parse(modal.querySelector('.approval-transcript')?.textContent || ''); const badge = document.createElement('small'); badge.className = 'intent-badge'; badge.textContent = `${entry.intent === 'CREDIT' ? 'Credit · Jama' : 'Debit · Udhar'}${entry.intentPhrase ? ` · ${entry.intentPhrase}` : ''} · ${Math.round(entry.confidence * 100)}%`; modal.querySelector('.approval-form')?.prepend(badge); if (entry.stockCategory && !modal.querySelector('.stock-category-badge')) { const category = document.createElement('small'); category.className = 'stock-category-badge'; category.textContent = `Stock category: ${entry.stockCategory}`; modal.querySelector('#approvalService')?.after(category); } }

  const observer = new MutationObserver(decorateModal); observer.observe(document.body, { childList: true, subtree: true }); decorateModal();
}());
