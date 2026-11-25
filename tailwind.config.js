import plugin from 'tailwindcss/plugin';

/**
 * JR Componentes --u plugin.
 *
 * The design was done at 1920 px with a 1440 px container and must scale
 * proportionally through the CSS variable
 *     --u: clamp(0.68px, calc(100vw / 1920), 1px)
 *
 * Exposes two families of utilities so arbitrary values survive Tailwind's
 * JIT purge and can be combined with variants (hover:, max-[1100px]:,
 * focus-within:, etc.):
 *
 *   w-u-[458]          → width: calc(458 * var(--u))
 *   p-u-[16]           → padding: calc(16 * var(--u))
 *   text-u-[30]        → font-size: calc(30 * var(--u))
 *   text-umin-[16/30]  → font-size: max(16px, calc(30 * var(--u)))
 *   gap-x-u-[40]       → column-gap: calc(40 * var(--u))
 *
 * `-u-[N]` → `calc(N * var(--u))`; `-umin-[min/N]` → `max(min px, calc(N * var(--u)))`.
 */
const u = (v) => `calc(${v} * var(--u))`;
const umin = (v) => {
  const [min, n] = String(v).split('/');
  return `max(${min}px, calc(${n} * var(--u)))`;
};

const PROPS = {
  w: 'width',
  'min-w': 'minWidth',
  'max-w': 'maxWidth',
  h: 'height',
  'min-h': 'minHeight',
  'max-h': 'maxHeight',
  p: 'padding',
  pt: 'paddingTop',
  pr: 'paddingRight',
  pb: 'paddingBottom',
  pl: 'paddingLeft',
  px: 'paddingInline',
  py: 'paddingBlock',
  m: 'margin',
  mt: 'marginTop',
  mr: 'marginRight',
  mb: 'marginBottom',
  ml: 'marginLeft',
  mx: 'marginInline',
  my: 'marginBlock',
  gap: 'gap',
  'gap-x': 'columnGap',
  'gap-y': 'rowGap',
  text: 'fontSize',
  rounded: 'borderRadius',
  top: 'top',
  right: 'right',
  bottom: 'bottom',
  left: 'left',
  'border-w': 'borderWidth',
};

const jrPlugin = plugin(function ({ matchUtilities }) {
  for (const [cls, property] of Object.entries(PROPS)) {
    matchUtilities(
      { [`${cls}-u`]: (v) => ({ [property]: u(v) }) },
      { values: {}, type: ['any'] }
    );
    matchUtilities(
      { [`${cls}-umin`]: (v) => ({ [property]: umin(v) }) },
      { values: {}, type: ['any'] }
    );
  }
});

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        jr: {
          red: '#D20F32',
          red2: '#EE0019',
          redText: '#FF6B7D',
          bg: '#202020',
          panel: '#353434',
          yellow: '#FFD230',
          white: '#F5F5F5',
          gray: '#6E6D6D',
          border: '#5B5B5B',
          tag1: '#B5B3B3',
          tag2: '#A3A1A1',
          wsp: '#17D82F',
        },
      },
      fontFamily: {
        antonio: ['Antonio', 'sans-serif'],
        inter: ['Inter', 'system-ui', 'sans-serif'],
        anton: ['Anton', 'Antonio', 'sans-serif'],
      },
      boxShadow: {
        jrNav: '0 6px 20px rgba(0,0,0,.45)',
        jrCard: '0 18px 40px rgba(0,0,0,.55)',
        jrFab: '0 8px 24px rgba(0,0,0,0.45)',
      },
      maxWidth: {
        container: 'calc(1440 * var(--u))',
      },
    },
  },
  plugins: [jrPlugin],
};
