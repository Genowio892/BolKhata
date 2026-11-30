export const DESIGN_TOKENS = {
  colors: {
    surface: "#FFFFFF", surfaceSubtle: "#F4F6F8", surfaceInk: "#111827", surfaceMuted: "#4B5563",
    primary: "#1D4ED8", primaryHover: "#1E40AF", primaryForeground: "#FFFFFF",
    creditOwed: "#B91C1C", creditOwedBg: "#FEE2E2",
    paidInStock: "#15803D", paidInStockBg: "#DCFCE7",
    lowStock: "#B45309", lowStockBg: "#FEF3C7",
    borderStrong: "#9CA3AF",
  },
  typography: {
    fontFamilySans: "Noto Sans, Noto Sans Devanagari, Noto Sans Tamil, Noto Sans Telugu, Noto Sans Bengali, Noto Sans Gujarati, Noto Sans Gurmukhi, Noto Sans Kannada, Noto Sans Malayalam, Noto Nastaliq Urdu, Noto Sans Ol Chiki, system-ui, sans-serif",
    minBodyPx: 18, maxBodyPx: 28, headingPx: 24, amountDisplayPx: 32,
  },
  spacing: { minTouchTargetPx: 56, micButtonMinHeightVh: 40, tileGapPx: 16, cardPaddingPx: 20 },
  radii: { cardPx: 20, buttonPx: 16, full: "9999px" },
} as const;
