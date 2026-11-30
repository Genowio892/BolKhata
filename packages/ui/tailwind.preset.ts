import { DESIGN_TOKENS } from "./src/tokens/design-tokens.js";
export const bolkhataTailwindPreset = {
  theme: {
    extend: {
      colors: {
        surface: DESIGN_TOKENS.colors.surface, "surface-subtle": DESIGN_TOKENS.colors.surfaceSubtle,
        ink: DESIGN_TOKENS.colors.surfaceInk, "ink-muted": DESIGN_TOKENS.colors.surfaceMuted,
        primary: DESIGN_TOKENS.colors.primary,
        "credit-owed": DESIGN_TOKENS.colors.creditOwed, "credit-owed-bg": DESIGN_TOKENS.colors.creditOwedBg,
        "paid-stock": DESIGN_TOKENS.colors.paidInStock, "paid-stock-bg": DESIGN_TOKENS.colors.paidInStockBg,
        "low-stock": DESIGN_TOKENS.colors.lowStock, "low-stock-bg": DESIGN_TOKENS.colors.lowStockBg,
      },
      fontFamily: { sans: [DESIGN_TOKENS.typography.fontFamilySans] },
      minHeight: { touch: `${DESIGN_TOKENS.spacing.minTouchTargetPx}px`, mic: `${DESIGN_TOKENS.spacing.micButtonMinHeightVh}vh` },
      minWidth: { touch: `${DESIGN_TOKENS.spacing.minTouchTargetPx}px` },
    },
  },
};
export default bolkhataTailwindPreset;
