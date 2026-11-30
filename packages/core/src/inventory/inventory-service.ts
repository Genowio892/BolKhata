import type { InventoryItem } from "../types/entities.js";
import type { Paise } from "../types/money.js";

export function deductStock(item: InventoryItem, qtyInBaseUnit: number, nowIso: string): InventoryItem {
  return { ...item, stockQty: Math.max(0, Number((item.stockQty - qtyInBaseUnit).toFixed(4))), updatedAt: nowIso };
}

export function restockItem(item: InventoryItem, qtyInBaseUnit: number, nowIso: string, newPricePaise?: Paise): InventoryItem {
  return {
    ...item,
    stockQty: Number((item.stockQty + qtyInBaseUnit).toFixed(4)),
    pricePerUnitPaise: newPricePaise ?? item.pricePerUnitPaise,
    updatedAt: nowIso,
  };
}

export function updateItemPrice(item: InventoryItem, pricePerUnitPaise: Paise, nowIso: string): InventoryItem {
  return { ...item, pricePerUnitPaise, updatedAt: nowIso };
}

export function getLowStockItems(items: readonly InventoryItem[]): readonly InventoryItem[] {
  return items.filter((item) => item.stockQty <= item.lowStockThreshold);
}
