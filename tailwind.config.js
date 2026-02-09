/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
                pixel: ['"Silkscreen"', 'monospace'],
            },
            colors: {
                'dirty-brown': '#8B7355',
                'dirty-green': '#6B8E5A',
                'clean-blue': '#E8F4FD',
                'clean-white': '#FFF8F0',
                'clean-mint': '#B8E6D0',
                'surface': '#1a1c25',
                'elevated': '#242731',
                'deep': '#0f1117',
                'gold': '#e8a838',
                'sage': '#5cb87a',
                'steel': '#6b8acd',
            },
            animation: {
                'sparkle': 'sparkle 1.5s ease-in-out infinite',
                'juice-bounce': 'juice-bounce 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                'float': 'float 3s ease-in-out infinite',
            },
            keyframes: {
                sparkle: {
                    '0%, 100%': { transform: 'scale(1)', opacity: 1 },
                    '50%': { transform: 'scale(1.2)', opacity: 0.8 },
                },
                'juice-bounce': {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.1)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                }
            }
        },
    },
    plugins: [],
}
