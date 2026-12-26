/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Kamera ilə mətn düzümü eyni şərtə baxır (src/three/engine.js → isWide)
      screens: {
        wide: { raw: '(min-aspect-ratio: 5/4) and (min-width: 640px)' },
        short: { raw: '(max-aspect-ratio: 1/1) and (max-height: 700px)' }, // kiçik telefonlar
      },
      // Palitra video promptundan gəlir
      colors: {
        ink: '#000000',
        coal: '#141414',
        paper: '#F7F7F5',
        sun: '#FFC929',
        fear: '#FF453D',
        grow: '#3DD16B',
        sky: '#80B3FF',
      },
      fontFamily: { sans: ['"League Spartan Variable"', 'system-ui', 'sans-serif'] },
      fontSize: {
        caption: ['clamp(2.35rem, 6.4vw, 6rem)', { lineHeight: '0.98', letterSpacing: '-0.035em' }],
        title: ['clamp(2rem, max(min(10.2vw, 2.7rem), min(6vw, 12.5svh)), 6.25rem)', { lineHeight: '0.92', letterSpacing: '-0.045em' }],
        lead: ['clamp(1.125rem, 1.45vw, 1.375rem)', { lineHeight: '1.38', letterSpacing: '-0.008em' }],
      },
      transitionTimingFunction: { pop: 'cubic-bezier(.2,1.7,.35,1)' },
    },
  },
  plugins: [],
}
