const DAY_MS = 86_400_000;
const MAX_AMOUNT = 1_000_000_000;
const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const money = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 && amount <= MAX_AMOUNT ? roundMoney(amount) : null;
};
const timestamp = (value) => {
  const result = new Date(value).getTime();
  return Number.isFinite(result) ? result : null;
};

function validateSettings(settings = {}) {
  const rate = Number(settings.monthlyInterestRate ?? 0);
  const gracePeriodDays = Number(settings.interestGracePeriodDays ?? 30);
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new RangeError('Monthly interest rate must be between 0% and 100%.');
  if (!Number.isInteger(gracePeriodDays) || gracePeriodDays < 0 || gracePeriodDays > 3650) throw new RangeError('Grace period must be a whole number between 0 and 3650 days.');
  return { rate, gracePeriodDays, enabled: settings.interestEnabled === true };
}

function interestWindows(record, enabled) {
  if (Array.isArray(record.interestPeriods)) {
    return record.interestPeriods.map((period) => ({ start: period.start == null ? -Infinity : timestamp(period.start), end: period.end == null ? Infinity : timestamp(period.end) }))
      .filter((period) => period.start !== null && period.end !== null && period.end > period.start);
  }
  return enabled ? [{ start: -Infinity, end: Infinity }] : [];
}

function activeDuration(start, end, windows) {
  if (end <= start) return 0;
  return windows.reduce((total, window) => total + Math.max(0, Math.min(end, window.end) - Math.max(start, window.start)), 0);
}

function debtLots(customer, transactions, nowTime) {
  const customerTransactions = transactions.filter((entry) => !customer.id || !entry.customerId || entry.customerId === customer.id);
  const lots = customerTransactions
    .filter((entry) => entry.type === 'debit')
    .map((entry) => ({ id: entry.id, date: timestamp(entry.date), amount: money(entry.amount), remaining: money(entry.amount), repayments: [] }))
    .filter((entry) => entry.date !== null && entry.date <= nowTime && entry.amount !== null && entry.amount > 0)
    .sort((a, b) => a.date - b.date);
  const byId = new Map(lots.map((lot) => [lot.id, lot]));
  const credits = customerTransactions.filter((entry) => entry.type === 'credit').map((entry) => ({ ...entry, time: timestamp(entry.date), amount: money(entry.amount) })).filter((entry) => entry.time !== null && entry.time <= nowTime && entry.amount !== null).sort((a, b) => a.time - b.time);

  for (const credit of credits) {
    const allocations = Array.isArray(credit.principalAllocations) ? credit.principalAllocations : null;
    if (allocations) {
      for (const allocation of allocations) {
        const lot = byId.get(allocation.debitId); const amount = money(allocation.amount);
        if (!lot || amount === null || amount <= 0) continue;
        const applied = Math.min(lot.remaining, amount);
        lot.remaining = roundMoney(lot.remaining - applied);
        lot.repayments.push({ time: credit.time, amount: applied });
      }
      continue;
    }
    let unapplied = credit.amount;
    for (const lot of lots) {
      if (unapplied <= 0) break;
      const applied = Math.min(lot.remaining, unapplied);
      lot.remaining = roundMoney(lot.remaining - applied);
      lot.repayments ??= [];
      lot.repayments.push({ time: credit.time, amount: applied });
      unapplied = roundMoney(unapplied - applied);
    }
  }
  for (const lot of lots) lot.repayments ??= [];
  return { lots, credits };
}

export function calculateInterest({ customer = {}, transactions = [], settings = {}, now = new Date() } = {}) {
  const when = timestamp(now);
  if (when === null) throw new RangeError('Interest calculation needs a valid date.');
  const config = validateSettings(settings);
  const active = config.enabled && customer.interestEnabled === true && config.rate > 0;
  const windows = interestWindows(settings, config.enabled).flatMap((global) => interestWindows(customer, customer.interestEnabled === true).map((local) => ({ start: Math.max(global.start, local.start), end: Math.min(global.end, local.end) }))).filter((period) => period.end > period.start);
  const { lots, credits } = debtLots(customer, Array.isArray(transactions) ? transactions : [], when);
  const interestPaid = credits.reduce((sum, credit) => sum + (money(credit.interestPaid) ?? 0), 0);
  const waived = (Array.isArray(customer.interestWaivers) ? customer.interestWaivers : []).reduce((sum, waiver) => {
    const date = timestamp(waiver.date); const amount = money(waiver.amount);
    return date !== null && date <= when && amount !== null ? sum + amount : sum;
  }, 0);
  let grossInterest = 0;
  if (windows.length > 0 && config.rate > 0) {
    for (const lot of lots) {
      let principal = lot.amount;
      let previous = lot.date;
      const accrualStart = lot.date + config.gracePeriodDays * DAY_MS;
      for (const repayment of lot.repayments.sort((a, b) => a.time - b.time)) {
        const end = Math.min(repayment.time, when);
        const start = Math.max(previous, accrualStart);
        if (end > start && principal > 0) grossInterest += principal * config.rate / 100 * (activeDuration(start, end, windows) / DAY_MS / 30);
        principal = Math.max(0, principal - repayment.amount);
        previous = Math.max(previous, repayment.time);
        if (repayment.time > when) break;
      }
      const start = Math.max(previous, accrualStart);
      if (when > start && principal > 0) grossInterest += principal * config.rate / 100 * (activeDuration(start, when, windows) / DAY_MS / 30);
    }
  }
  const accruedInterest = windows.length > 0 && config.rate > 0 ? roundMoney(Math.max(0, grossInterest - interestPaid - waived)) : 0;
  const principalDue = money(customer.amount) ?? 0;
  return { enabled: active, principalDue, accruedInterest, interestPaid: roundMoney(interestPaid), interestWaived: roundMoney(waived), monthlyRate: config.rate, gracePeriodDays: config.gracePeriodDays };
}

export function allocateInterestPayment({ customer = {}, transactions = [], amount, settings = {}, date = new Date() } = {}) {
  const paymentAmount = money(amount);
  const paymentTime = timestamp(date);
  if (paymentAmount === null || paymentAmount <= 0) throw new RangeError('Payment must be a finite positive amount.');
  if (paymentTime === null) throw new RangeError('Payment needs a valid date.');
  const summary = calculateInterest({ customer, transactions, settings, now: new Date(paymentTime) });
  let interestPaid = Math.min(paymentAmount, summary.accruedInterest);
  let principalPaid = Math.min(roundMoney(paymentAmount - interestPaid), summary.principalDue);
  interestPaid = roundMoney(interestPaid);
  principalPaid = roundMoney(principalPaid);
  let principalLeft = principalPaid;
  const { lots } = debtLots(customer, Array.isArray(transactions) ? transactions : [], paymentTime);
  const principalAllocations = [];
  for (const lot of lots) {
    if (principalLeft <= 0) break;
    const applied = Math.min(principalLeft, lot.remaining);
    if (applied > 0) {
      principalAllocations.push({ debitId: lot.id, amount: roundMoney(applied) });
      principalLeft = roundMoney(principalLeft - applied);
    }
  }
  if (principalLeft > 0) principalAllocations.push({ debitId: null, amount: principalLeft, source: 'opening_balance' });
  return { paymentAmount, interestPaid, principalPaid, principalAllocations, remainingPrincipal: roundMoney(summary.principalDue - principalPaid), remainingInterest: roundMoney(summary.accruedInterest - interestPaid), unappliedAmount: roundMoney(paymentAmount - interestPaid - principalPaid) };
}

export function createInterestService({ getData, persist = () => {}, now = () => new Date() } = {}) {
  if (typeof getData !== 'function') throw new TypeError('InterestService requires a getData function.');
  const data = () => {
    const current = getData();
    if (!current) throw new Error('Interest data is not available.');
    if (!current.settings || typeof current.settings !== 'object') current.settings = {};
    if (!Array.isArray(current.customers)) current.customers = [];
    if (!Array.isArray(current.transactions)) current.transactions = [];
    return current;
  };
  function summary(customerId) {
    const current = data(); const customer = current.customers.find((item) => item.id === customerId);
    if (!customer) throw new Error('Customer was not found.');
    return calculateInterest({ customer, transactions: current.transactions, settings: current.settings, now: now() });
  }
  function waiveInterest(customerId) {
    const current = data(); const customer = current.customers.find((item) => item.id === customerId);
    if (!customer) throw new Error('Customer was not found.');
    const currentSummary = summary(customerId);
    if (currentSummary.accruedInterest <= 0) return { ok: false, amount: 0 };
    if (!Array.isArray(customer.interestWaivers)) customer.interestWaivers = [];
    const waiver = { amount: currentSummary.accruedInterest, date: now().toISOString() };
    customer.interestWaivers.push(waiver);
    persist('interest_waived', { customerId, amount: waiver.amount });
    return { ok: true, ...waiver };
  }
  function allocatePayment(customerId, amount, date = now()) {
    const current = data(); const customer = current.customers.find((item) => item.id === customerId);
    if (!customer) throw new Error('Customer was not found.');
    return allocateInterestPayment({ customer, transactions: current.transactions, amount, settings: current.settings, date });
  }
  function setEnabled(enabled) {
    if (typeof enabled !== 'boolean') throw new TypeError('Interest setting must be true or false.');
    const current = data(); const wasEnabled = current.settings.interestEnabled === true;
    if (wasEnabled === enabled) return enabled;
    const time = now().toISOString();
    current.settings.interestEnabled = enabled;
    if (!Array.isArray(current.settings.interestPeriods)) current.settings.interestPeriods = [];
    if (enabled) current.settings.interestPeriods.push({ start: time, end: null });
    else {
      const open = [...current.settings.interestPeriods].reverse().find((period) => period.end == null);
      if (open) open.end = time;
    }
    persist('interest_settings_updated', { enabled });
    return enabled;
  }
  function setCustomerEnabled(customerId, enabled) {
    if (typeof enabled !== 'boolean') throw new TypeError('Customer interest setting must be true or false.');
    const current = data(); const customer = current.customers.find((item) => item.id === customerId);
    if (!customer) throw new Error('Customer was not found.');
    if ((customer.interestEnabled === true) === enabled) return enabled;
    const time = now().toISOString();
    customer.interestEnabled = enabled;
    if (!Array.isArray(customer.interestPeriods)) customer.interestPeriods = [];
    if (enabled) customer.interestPeriods.push({ start: time, end: null });
    else {
      const open = [...customer.interestPeriods].reverse().find((period) => period.end == null);
      if (open) open.end = time;
    }
    persist('customer_interest_setting_updated', { customerId, enabled });
    return enabled;
  }
  return Object.freeze({ summary, waiveInterest, allocatePayment, setEnabled, setCustomerEnabled });
}

export const InterestService = Object.freeze({ calculate: calculateInterest, allocatePayment: allocateInterestPayment, create: createInterestService });
if (typeof window !== 'undefined') window.InterestService = InterestService;
