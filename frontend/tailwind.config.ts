import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        emergency: '#DC2626',
        health: '#16A34A',
        medical: '#2563EB',
        alert: '#EA580C',
        'emergency-light': '#FEF2F2',
        'health-light': '#F0FDF4',
        'medical-light': '#EFF6FF',
        'alert-light': '#FFF7ED',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: []
}
export default config
