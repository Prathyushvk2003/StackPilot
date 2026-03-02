/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                brand: {
                    50: '#eef2ff',
                    100: '#e0e7ff',
                    200: '#c7d2fe',
                    400: '#818cf8',
                    500: '#6366f1',
                    600: '#4f46e5',
                    700: '#4338ca',
                    800: '#3730a3',
                    900: '#312e81',
                },
                surface: {
                    900: '#0f0f1a',
                    800: '#1a1a2e',
                    700: '#16213e',
                    600: '#1f2544',
                    500: '#252550',
                },
            },
            backgroundImage: {
                'hero-gradient': 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 40%, #16213e 100%)',
                'card-gradient': 'linear-gradient(145deg, rgba(99,102,241,0.08) 0%, rgba(16,33,62,0.95) 100%)',
                'accent-gradient': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            },
            boxShadow: {
                glow: '0 0 20px rgba(99,102,241,0.3)',
                'glow-lg': '0 0 40px rgba(99,102,241,0.2)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
                slideUp: { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
            },
        },
    },
    plugins: [],
}
