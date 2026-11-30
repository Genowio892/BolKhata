import React from 'react';
const ITEM_ICON_RULES: ReadonlyArray<[RegExp, string]> = [
  [/chawal|rice|अरिसी|चावल|চাল/i, '🍚'], [/cheeni|sugar|साखर|चीनी|চিনি/i, '🧂'],
  [/tel|oil|तेल|எண்ணெய்/i, '🫗'], [/atta|wheat|आटा/i, '🌾'],
  [/chai|tea|चाय/i, '🍵'], [/dal|पప్పు|दाल/i, '🫘']
];

export const ItemIconBadge: React.FC<{ readonly itemName: string }> = ({ itemName }) => {
  const matched = ITEM_ICON_RULES.find(([re]) => re.test(itemName));
  return (
    <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl">
      {matched ? matched[1] : '📦'}
    </span>
  );
};
