(function attachRateProvider(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.BolKhataRateProvider = api;
    root.bolKhataRateProvider = api.createRateProvider();
  }
}(typeof globalThis === 'object' ? globalThis : this, function createProviderApi() {
  function createRateProvider(fetchOfficialIndex) {
    return Object.freeze({
      name: 'official-price-index',
      async getOfficialIndex(query) {
        if (typeof fetchOfficialIndex !== 'function') return null;
        const result = await fetchOfficialIndex(query);
        const index = Number(result?.index);
        if (!Number.isFinite(index) || index <= 0) return null;
        return { index, source: String(result.source || 'official index'), asOf: result.asOf || null };
      },
    });
  }

  return Object.freeze({ createRateProvider, defaultProvider: createRateProvider() });
}));
