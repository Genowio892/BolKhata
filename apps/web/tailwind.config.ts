import type { Config } from 'tailwindcss';
import { bolkhataTailwindPreset } from '../../packages/ui/tailwind.preset';

export default {
  presets: [bolkhataTailwindPreset],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
} satisfies Config;
