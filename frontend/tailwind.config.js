export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#15803D', light: '#16A34A', dark: '#166534' },
        secondary: { DEFAULT: '#10B981', light: '#34D399' },
        accent: '#DCFCE7',
        slate: { dark: '#1E293B' }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
