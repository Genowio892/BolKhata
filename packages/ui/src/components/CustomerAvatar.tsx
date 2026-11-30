import React from 'react';
const AVATAR_COLORS = ['bg-blue-700', 'bg-emerald-700', 'bg-amber-700', 'bg-purple-700', 'bg-rose-700'];

export const CustomerAvatar: React.FC<{ readonly name: string }> = ({ name }) => {
  const initial = (name.trim()[0] ?? '?').toUpperCase();
  const color = AVATAR_COLORS[initial.charCodeAt(0) % AVATAR_COLORS.length] ?? 'bg-blue-700';
  return (
    <div aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white ${color}`}>
      {initial}
    </div>
  );
};
