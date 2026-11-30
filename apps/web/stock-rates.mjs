import rates from './stock-rates.json' with { type: 'json' };
if (typeof window !== 'undefined') window.stockRates = rates;
export default rates;
