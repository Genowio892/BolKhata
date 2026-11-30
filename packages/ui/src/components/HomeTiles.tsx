import React from 'react';

export type NavTileId = 'udhaar' | 'stock' | 'hisaab' | 'settings';
export interface HomeTileItem { readonly id: NavTileId; readonly icon: string; readonly label: string; }
export interface HomeTilesProps { readonly tiles: readonly HomeTileItem[]; readonly onSelect: (id: NavTileId) => void; }

export const HomeTiles: React.FC<HomeTilesProps> = ({ tiles, onSelect }) => (
  <nav aria-label="Main sections" className="grid grid-cols-2 gap-4 px-4 pb-6">
    {tiles.map((tile) => (
      <button
        key={tile.id}
        type="button"
        onClick={() => onSelect(tile.id)}
        className="flex min-h-[96px] flex-col items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-50 p-4 text-slate-900 shadow-sm active:bg-slate-200"
      >
        <span className="text-3xl" aria-hidden="true">{tile.icon}</span>
        <span className="mt-2 text-center font-bold leading-tight">{tile.label}</span>
      </button>
    ))}
  </nav>
);
