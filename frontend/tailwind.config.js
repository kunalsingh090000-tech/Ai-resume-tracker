/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6f2',
          100: '#d7eae1',
          500: '#2f8f6d',
          600: '#1f7053',
          700: '#185a43',
          900: '#17332b'
        }
      }
    }
  },
  plugins: []
};
