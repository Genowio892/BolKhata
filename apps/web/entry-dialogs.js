(function () {
  'use strict';

  const categories = ['Grains', 'Cooking Oil', 'Lentils', 'Pulses', 'Snacks'];
  const units = ['kg', 'g', 'litre', 'ml', 'piece', 'packet', 'dozen'];
  const defaultUnit = (name) => /oil/i.test(name) ? 'litre' : /biscuit|chips|namkeen/i.test(name) ? 'packet' : 'kg';
  const defaultRate = (name) => { const row = Object.entries(window.stockRates?.items || {}).find(([label]) => label.toLowerCase() === String(name || '').toLowerCase()); return row?.[1]?.price ?? 0; };
  const displayQuantity = (quantity, unit) => window.formatStockQuantity?.(quantity, unit) || `${quantity} ${unit || 'piece'}`;

  function getState() {
    return typeof window.getBolkhataState === 'function' ? window.getBolkhataState() : null;
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }

  function closeDialog() {
    document.querySelector('.data-entry-backdrop')?.remove();
  }

  function openDialog(title, subtitle, content, onSubmit) {
    closeDialog();
    const backdrop = document.createElement('div');
    backdrop.className = 'data-entry-backdrop';
    backdrop.innerHTML = `<section class="data-entry-modal" role="dialog" aria-modal="true" aria-labelledby="dataEntryTitle"><button type="button" class="data-entry-close" aria-label="Close">×</button><h2 id="dataEntryTitle">${esc(title)}</h2><p class="data-entry-subtitle">${esc(subtitle)}</p>${content}</section>`;
    document.body.appendChild(backdrop);
    backdrop.querySelector('.data-entry-close').addEventListener('click', closeDialog);
    backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closeDialog(); });
    const form = backdrop.querySelector('form');
    form.addEventListener('submit', (event) => onSubmit(event, form, backdrop));
    form.querySelector('button[data-cancel]').addEventListener('click', closeDialog);
    form.querySelector('input, select')?.focus();
    return backdrop;
  }

  function inventoryItems() {
    const state = getState();
    if (!state) return [];
    state.data.inventory = Array.isArray(state.data.inventory) ? state.data.inventory : [];
    return state.data.inventory;
  }

  function refreshStockUI() {
    const view = document.getElementById('inventory');
    if (!view) return;
    const items = inventoryItems();
    view.querySelector('.stock-category-tabs')?.remove();
    view.querySelector('.inventory-grid')?.remove();
    view.querySelector('.rates-notice')?.remove();
    const rates = document.createElement('div'); rates.className = 'rates-notice';
    rates.innerHTML = `<span>Rates are approximate and editable \u00b7 last updated ${esc(getState()?.data?.settings?.ratesUpdatedOn || window.stockRates?.updatedOn || 'not set')}</span> <button type="button" class="outline-button" data-update-rates>Update rates</button>`;
    const tabs = document.createElement('div'); tabs.className = 'stock-category-tabs';
    tabs.innerHTML = ['All'].concat(categories).map((category, index) => `<button type="button" class="${index === 0 ? 'active' : ''}" data-stock-filter="${esc(category)}">${esc(category)}</button>`).join('');
    const grid = document.createElement('div'); grid.className = 'inventory-grid';
    const alerts = window.alertService?.getAlerts() || items.map((item) => { const threshold = Number(item.reorderLevel ?? item.lowStockThreshold ?? 5); const quantity = Number(item.quantity) || 0; const maxStockLevel = Number(item.maxStockLevel) || Math.max(threshold * 6, 30); const status = quantity <= 0 ? 'out' : quantity < threshold ? 'low' : quantity > maxStockLevel ? 'overstock' : 'healthy'; return { itemId: item.id, status, quantity, unit: item.unit || defaultUnit(item.name), maxStockLevel, summary: status === 'out' ? `${item.name} out of stock` : status === 'low' ? `${item.name} low: ${quantity} ${item.unit || defaultUnit(item.name)} left` : status === 'overstock' ? `${item.name} overstock` : `${item.name} healthy` }; });
    const alertById = new Map(alerts.map((alert) => [alert.itemId, alert]));
    grid.innerHTML = items.map((item) => {
      const unit = item.unit || defaultUnit(item.name); const price = Number(item.pricePerUnit ?? defaultRate(item.name)) || 0;
      const quantity = Number(item.quantity) || 0; const status = alertById.get(item.id)?.status || 'healthy';
      const label = { out: 'OUT OF STOCK', low: 'LOW STOCK', overstock: 'OVERSTOCK', healthy: 'HEALTHY' }[status];
      const attention = status === 'out' || status === 'low';
      const priceSuggestion = window.pricingService?.getSuggestions().find((suggestion) => suggestion.itemId === item.id);
      return `<article class="inventory-card ${attention ? 'low' : 'healthy'}" data-stock-category="${esc(item.category)}"><div class="product-icon large">${item.category === 'Cooking Oil' ? '\u25c9' : item.category === 'Snacks' ? '\u25c7' : '\u25a6'}</div><span class="stock-status">${label}</span>${priceSuggestion ? `<span class="rate-spike" title="Recent sales are above the 28-day weekly average">↑ +${priceSuggestion.suggestedPercent}% demand</span>` : ''}<h4>${esc(item.name)}</h4><p>${esc(item.category)}${item.sku ? ` \u00b7 SKU ${esc(item.sku)}` : ''}</p><strong>${esc(displayQuantity(quantity, unit))} <small>left</small></strong><p>\u20b9${price.toFixed(2)} / ${esc(unit)} \u00b7 Stock value \u20b9${(quantity * price).toFixed(2)}</p><button type="button" class="outline-button restock" data-restock-id="${esc(item.id)}">Restock</button> <button type="button" class="outline-button" data-alert-levels-id="${esc(item.id)}">Alert levels</button></article>`;
    }).join('') || '<p class="empty-state">No stock items yet. Add your first item.</p>';
    const heading = view.querySelector('.section-heading'); view.insertBefore(rates, heading.nextSibling); view.insertBefore(tabs, rates.nextSibling); view.insertBefore(grid, tabs.nextSibling);
    tabs.addEventListener('click', (event) => { const button = event.target.closest('[data-stock-filter]'); if (!button) return; tabs.querySelectorAll('button').forEach((node) => node.classList.toggle('active', node === button)); grid.querySelectorAll('[data-stock-category]').forEach((card) => { card.hidden = button.dataset.stockFilter !== 'All' && card.dataset.stockCategory !== button.dataset.stockFilter; }); });
    rates.querySelector('[data-update-rates]').addEventListener('click', openRatesDialog);
    const watch = document.querySelector('.stock-panel');
    if (watch) { const attention = alerts.filter((alert) => alert.status !== 'healthy').slice(0, 3); watch.querySelectorAll('.stock-item, .stock-empty').forEach((node) => node.remove()); watch.querySelector('.panel-heading')?.insertAdjacentHTML('afterend', attention.map((alert) => `<div class="stock-item"><span class="product-icon">?</span><div><b>${esc(alert.name)}</b><small>${esc(alert.summary)}</small><div class="progress"><i style="width:${Math.max(5, Math.min(100, (alert.quantity / alert.maxStockLevel) * 100))}%"></i></div></div><strong>${esc(displayQuantity(alert.quantity, alert.unit))}</strong></div>`).join('') || '<p class="stock-empty">All stock levels look healthy.</p>'); }
  }

  function openStockDialog(existing) {
    const item = existing || {}; const selectedUnit = item.unit || defaultUnit(item.name || '');
    const defaults = window.alertService?.thresholdDefaults({ ...item, unit: selectedUnit }) ?? { reorderLevel: Number(item.reorderLevel ?? item.lowStockThreshold ?? (['piece', 'packet'].includes(selectedUnit) ? 10 : 5)), maxStockLevel: Number(item.maxStockLevel ?? Math.max(Number(item.reorderLevel ?? item.lowStockThreshold ?? (['piece', 'packet'].includes(selectedUnit) ? 10 : 5)) * 6, ['piece', 'packet'].includes(selectedUnit) ? 60 : 30)) };
    openDialog(existing ? 'Restock item' : 'Add stock', 'Rates are approximate and editable. Quantities are saved in kg, litre, or count units.', `<form class="data-entry-form"><div class="data-entry-grid"><label>Product / item name *<input name="name" required value="${esc(item.name)}" placeholder="Rice, Atta, Mustard Oil"></label><label>Category *<select name="category" required>${categories.map((category) => `<option ${item.category === category ? 'selected' : ''}>${category}</option>`).join('')}</select></label><label>Quantity *<input name="quantity" required type="number" min="0.001" step="0.001" placeholder="0.5"></label><label>Unit<select name="inputUnit">${units.map((unit) => `<option value="${unit}" ${selectedUnit === unit ? 'selected' : ''}>${unit}</option>`).join('')}</select></label><label>Reorder level (${esc(selectedUnit)}) *<input name="reorderLevel" required type="number" min="0" step="0.001" value="${esc(defaults.reorderLevel)}"></label><label>Maximum stock (${esc(selectedUnit)}) *<input name="maxStockLevel" required type="number" min="0.001" step="0.001" value="${esc(defaults.maxStockLevel)}"></label><label>Purchase rate per base unit (\u20b9, optional)<input name="price" type="number" min="0" step="0.01" value="${esc(item.pricePerUnit ?? (defaultRate(item.name || '') || ''))}"></label><label>SKU (optional)<input name="sku" value="${esc(item.sku)}" placeholder="SKU-10024"></label></div><p class="data-entry-error" role="alert"></p><div class="data-entry-actions"><button type="button" class="outline-button" data-cancel>Cancel</button><button type="submit" class="primary-button">${existing ? 'Add restock' : 'Add stock'}</button></div></form>`, async (event, form) => {
      event.preventDefault(); const data = Object.fromEntries(new FormData(form).entries()); const entered = Number(data.quantity); const price = data.price.trim() === '' ? null : Number(data.price);
      const reorderLevel = Number(data.reorderLevel); const maxStockLevel = Number(data.maxStockLevel);
      if (!data.name.trim() || !Number.isFinite(entered) || entered <= 0 || (price !== null && (!Number.isFinite(price) || price < 0)) || !Number.isFinite(reorderLevel) || reorderLevel < 0 || !Number.isFinite(maxStockLevel) || maxStockLevel <= reorderLevel) { form.querySelector('.data-entry-error').textContent = 'Enter a product, positive quantity, valid optional price, and a maximum above the reorder level.'; return; }
      const converted = window.convertStockQuantity(entered, data.inputUnit); const items = inventoryItems(); const name = data.name.trim();
      const match = existing || items.find((record) => String(record.name).trim().toLowerCase() === name.toLowerCase() && record.category === data.category);
      try {
        const store = await window.inventoryServiceReady;
        if (match) store.restock(match.id, entered, data.inputUnit, price, { itemSettings: { reorderLevel, maxStockLevel } });
        else store.addItem({ name, category: data.category, quantity: entered, inputUnit: data.inputUnit, pricePerUnit: price, reorderLevel, maxStockLevel, sku: data.sku.trim(), synonyms: [name] });
      } catch (error) { form.querySelector('.data-entry-error').textContent = error.message || 'Could not update inventory.'; return; }
      closeDialog(); window.showToast?.(existing ? 'Stock restocked' : 'Stock added', `${name} \u00b7 ${displayQuantity(converted.quantity, converted.unit)}`);
    });
  }

  function openRatesDialog() {
    const items = inventoryItems();
    const suggestions = window.pricingService?.getSuggestions() || [];
    const suggestionById = new Map(suggestions.map((suggestion) => [suggestion.itemId, suggestion]));
    const autoApply = getState()?.data?.settings?.autoApplyPricing === true;
    const backdrop = openDialog('Update rates', 'Rates are editable shop rates. Demand suggestions use this shop’s saved sales only; no live market feed is connected.', `<form class="data-entry-form"><div class="data-entry-grid">${items.map((item, index) => { const suggestion = suggestionById.get(item.id); const baseline = Number(item.baselinePrice ?? item.pricePerUnit ?? defaultRate(item.name)) || 0; const history = Array.isArray(item.rateHistory) ? item.rateHistory : []; const latest = history.at(-1); return `<label>${esc(item.name)} (₹ / ${esc(item.unit || defaultUnit(item.name))})<input type="number" min="0" step="0.01" name="rate-${index}" value="${esc(item.pricePerUnit ?? defaultRate(item.name))}"><small>Baseline ₹${baseline.toFixed(2)}${latest ? ` · Last change ₹${Number(latest.previousPrice).toFixed(2)} → ₹${Number(latest.price).toFixed(2)}` : ' · No rate changes yet'}</small>${suggestion ? `<span class="rate-spike">↑ +${suggestion.suggestedPercent}% demand · suggested ₹${suggestion.suggestedPrice.toFixed(2)}</span><button type="button" class="outline-button" data-apply-rate-id="${esc(item.id)}">Apply new rate</button>` : ''}</label>`; }).join('') || '<p>Add inventory items to edit rates.</p>'}</div><label class="pricing-auto-apply"><input type="checkbox" name="autoApplyPricing" ${autoApply ? 'checked' : ''}> Auto-apply demand suggestions (off by default)</label><p class="data-entry-error" role="alert"></p><div class="data-entry-actions"><button type="button" class="outline-button" data-cancel>Cancel</button><button type="submit" class="primary-button">Save rates</button></div></form>`, async (event, form) => {
      event.preventDefault();
      const error = form.querySelector('.data-entry-error');
      try {
        const values = Object.fromEntries(new FormData(form).entries());
        const service = await window.pricingServiceReady;
        service.setPrices(items.map((item, index) => ({ itemId: item.id, price: values[`rate-${index}`] })));
        service.setAutoApply(form.elements.autoApplyPricing.checked);
      } catch (updateError) { error.textContent = updateError.message || 'Could not update rates.'; return; }
      if (window.stockRates) window.stockRates.updatedOn = new Date().toISOString().slice(0, 10);
      const state = getState(); if (state) state.data.settings.ratesUpdatedOn = window.stockRates?.updatedOn;
      window.saveData?.('stock_rates_updated', { count: items.length }); closeDialog(); refreshStockUI();
    });
    backdrop.querySelectorAll('[data-apply-rate-id]').forEach((button) => button.addEventListener('click', async () => {
      try {
        const service = await window.pricingServiceReady;
        const result = service.applySuggestedRate(button.dataset.applyRateId);
        if (!result.ok) { backdrop.querySelector('.data-entry-error').textContent = result.message; return; }
        const index = items.findIndex((item) => item.id === button.dataset.applyRateId);
        const input = backdrop.querySelector(`[name="rate-${index}"]`);
        if (input) input.value = result.price;
        button.disabled = true; button.textContent = 'Rate applied';
        button.closest('label')?.querySelector('.rate-spike')?.remove();
        window.showToast?.('Rate updated', `${result.item.name} · ₹${result.price.toFixed(2)}`);
        refreshStockUI();
      } catch (error) { backdrop.querySelector('.data-entry-error').textContent = error.message || 'Could not apply this rate.'; }
    }));
    return backdrop;
  }

  function openAlertLevelsDialog(item) {
    const defaults = window.alertService?.thresholdDefaults(item) ?? { reorderLevel: Number(item.reorderLevel ?? item.lowStockThreshold ?? 5), maxStockLevel: Number(item.maxStockLevel ?? Math.max(Number(item.reorderLevel ?? item.lowStockThreshold ?? 5) * 6, 30)) };
    openDialog('Stock alert levels', `Set reorder and maximum levels in ${esc(item.unit || defaultUnit(item.name))}.`, `<form class="data-entry-form"><div class="data-entry-grid"><label>Reorder level *<input name="reorderLevel" type="number" min="0" step="0.001" required value="${esc(defaults.reorderLevel)}"></label><label>Maximum stock level *<input name="maxStockLevel" type="number" min="0.001" step="0.001" required value="${esc(defaults.maxStockLevel)}"></label></div><p class="data-entry-error" role="alert"></p><div class="data-entry-actions"><button type="button" class="outline-button" data-cancel>Cancel</button><button type="submit" class="primary-button">Save alert levels</button></div></form>`, async (event, form) => {
      event.preventDefault(); const reorderLevel = Number(form.elements.reorderLevel.value); const maxStockLevel = Number(form.elements.maxStockLevel.value);
      if (!Number.isFinite(reorderLevel) || reorderLevel < 0 || !Number.isFinite(maxStockLevel) || maxStockLevel <= reorderLevel) { form.querySelector('.data-entry-error').textContent = 'Maximum stock level must be greater than the reorder level.'; return; }
      try { const store = await window.inventoryServiceReady; store.updateItem(item.id, { reorderLevel, maxStockLevel }, 'stock_thresholds_updated'); }
      catch (error) { form.querySelector('.data-entry-error').textContent = error.message || 'Could not update alert levels.'; return; }
      closeDialog();
    });
  }

  function openLedgerDialog() {
    openDialog('Add ledger entry', 'Record a customer credit or a payment received.', `<form class="data-entry-form"><div class="data-entry-grid"><label>Customer name *<input name="customer" required placeholder="Customer name"></label><label>Product / service<input name="service" placeholder="Rice, repair, consultation"></label><label>Amount *<input name="amount" required type="number" min="0.01" step="0.01" placeholder="500"></label><label>Entry type *<select name="type"><option value="debit">Debit · Udhar (customer owes)</option><option value="credit">Credit · Jama (payment received)</option></select></label><label>Date<input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}"></label></div><p class="data-entry-error" role="alert"></p><div class="data-entry-actions"><button type="button" class="outline-button" data-cancel>Cancel</button><button type="submit" class="primary-button">Save entry</button></div></form>`, (event, form) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const amount = Number(data.amount);
      if (!data.customer.trim() || !Number.isFinite(amount) || amount <= 0) { form.querySelector('.data-entry-error').textContent = 'Enter a customer name and an amount greater than zero.'; return; }
      const state = getState(); if (!state) return;
      let stockSale = null;
      if (data.type === 'debit' && data.service.trim()) {
        const exactItem = inventoryItems().find((item) => String(item.name).trim().toLocaleLowerCase() === data.service.trim().toLocaleLowerCase());
        if (exactItem) {
          if (!window.inventoryStore) { form.querySelector('.data-entry-error').textContent = 'Inventory is still loading. Try again in a moment.'; return; }
          const rate = Number(exactItem.pricePerUnit ?? defaultRate(exactItem.name));
          if (!Number.isFinite(rate) || rate <= 0) { form.querySelector('.data-entry-error').textContent = 'Set a valid inventory price before recording this product sale.'; return; }
          const quantity = Math.round((amount / rate + Number.EPSILON) * 1000) / 1000;
          if (!Number.isFinite(quantity) || quantity <= 0 || quantity > Number(exactItem.quantity || 0) + 0.0005) {
            const error = form.querySelector('.data-entry-error'); error.textContent = `Only ${displayQuantity(exactItem.quantity, exactItem.unit)} are available. Lower the sale amount or restock this item.`;
            let button = form.querySelector('[data-sell-remaining]');
            if (!button) { button = document.createElement('button'); button.type = 'button'; button.dataset.sellRemaining = 'true'; button.className = 'outline-button'; button.textContent = 'Sell remaining stock'; error.after(button); button.addEventListener('click', () => { form.elements.amount.value = (Number(exactItem.quantity) * rate).toFixed(2); error.textContent = ''; }); }
            return;
          }
          stockSale = { item: exactItem, quantity: Math.min(quantity, Number(exactItem.quantity)) };
        }
      }
      const name = data.customer.trim(); let customer = state.data.customers.find((record) => String(record.name).trim().toLowerCase() === name.toLowerCase());
      if (!customer) { customer = { id: `customer-${Date.now()}`, name, phone: '', email: '', service: data.service.trim(), amount: 0, recovered: 0, notes: '', date: data.date }; state.data.customers.push(customer); }
      customer.service = data.service.trim() || customer.service || '';
      customer.date = data.date || new Date().toISOString().slice(0, 10);
      const transactionDate = new Date(`${data.date || new Date().toISOString().slice(0, 10)}T12:00:00`).toISOString();
      let paymentAllocation = null;
      if (data.type === 'debit') customer.amount = (Number(customer.amount) || 0) + amount;
      else { paymentAllocation = window.interestService?.allocatePayment(customer.id, amount, transactionDate) || { principalPaid: amount, interestPaid: 0, principalAllocations: [] }; customer.amount = Math.max(0, (Number(customer.amount) || 0) - paymentAllocation.principalPaid); customer.recovered = (Number(customer.recovered) || 0) + amount; }
      state.data.transactions.push({ id: `entry-${Date.now()}`, customerId: customer.id, type: data.type, amount, ...(paymentAllocation ? { principalPaid: paymentAllocation.principalPaid, interestPaid: paymentAllocation.interestPaid, principalAllocations: paymentAllocation.principalAllocations } : {}), service: data.service.trim() || 'Manual entry', notes: '', date: transactionDate });
      if (stockSale) window.inventoryStore.adjustQuantity(stockSale.item.id, -stockSale.quantity, 'manual_sale', { persist: false });
      window.saveData?.('ledger_entry_added', { customer: name, amount, type: data.type, service: data.service.trim() });
      window.renderCustomerView?.(); window.renderOverview?.(); window.renderAnalytics?.(); closeDialog(); window.showToast?.('Ledger entry saved', `${name} · ${amount}`);
    });
  }

  function init() {
    refreshStockUI();
    window.addEventListener('inventory:changed', refreshStockUI);
    const notificationButton = document.querySelector('.icon-button[title="Notifications"]');
    notificationButton?.addEventListener('click', async () => { await window.alertServiceReady; const attention = window.alertService?.getAttention() ?? []; window.showToast?.(attention.length ? 'Stock alerts' : 'Stock watch', attention.slice(0, 3).map((alert) => alert.summary).join(' · ') || 'All stock levels look healthy.'); });
    document.addEventListener('click', (event) => {
      if (event.target.closest('#addStock')) { event.preventDefault(); openStockDialog(); }
      if (event.target.closest('#addEntry')) { event.preventDefault(); openLedgerDialog(); }
      const restock = event.target.closest('[data-restock-id]');
      if (restock) { const item = inventoryItems().find((record) => record.id === restock.dataset.restockId); if (item) openStockDialog(item); }
      const alertLevels = event.target.closest('[data-alert-levels-id]');
      if (alertLevels) { const item = inventoryItems().find((record) => record.id === alertLevels.dataset.alertLevelsId); if (item) openAlertLevelsDialog(item); }
    });
  }

  window.renderInventory = refreshStockUI;
  window.refreshStockUI = refreshStockUI;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
