/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './*.html',
    './src/**/*.js',
  ],
  safelist: [
    {
      pattern: /^(bg|text|border)-(slate|sky|cyan|emerald|amber|rose|red|orange|yellow|teal|blue|indigo|purple|fuchsia)-(300|400|500|700|800|900|950)$/,
    },
    'animate-pulse',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
