(function () {
  const unitFactors = { kg: ['kg', 1], g: ['kg', 0.001], litre: ['litre', 1], l: ['litre', 1], ml: ['litre', 0.001], piece: ['piece', 1], packet: ['packet', 1], dozen: ['piece', 12] };
  function convertStockQuantity(quantity, unit) {
    const factor = unitFactors[String(unit || '').toLowerCase()];
    if (!factor || !Number.isFinite(Number(quantity)) || Number(quantity) < 0) throw new Error('Choose a valid stock unit and quantity.');
    return { quantity: Math.round(Number(quantity) * factor[1] * 1000) / 1000, unit: factor[0] };
  }
  function formatStockQuantity(quantity, unit) {
    const value = Number(quantity) || 0;
    if (unit === 'kg' && value > 0 && value < 1) return `${Math.round(value * 1000)} g`;
    if (unit === 'litre' && value > 0 && value < 1) return `${Math.round(value * 1000)} ml`;
    return `${Number(value.toFixed(3))} ${unit || 'piece'}`;
  }
  window.convertStockQuantity = convertStockQuantity;
  window.formatStockQuantity = formatStockQuantity;
}());
