
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
					soft: 'hsl(var(--destructive-soft))',
					border: 'hsl(var(--destructive-border))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))',
					soft: 'hsl(var(--success-soft))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))',
					soft: 'hsl(var(--warning-soft))'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					foreground: 'hsl(var(--info-foreground))',
					soft: 'hsl(var(--info-soft))'
				},
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				subtle: 'hsl(var(--subtle))',
				faint: 'hsl(var(--faint))',
				line: 'hsl(var(--line))',
				rail: 'hsl(var(--rail))',
				invoice: {
					DEFAULT: 'hsl(var(--invoice))',
					foreground: 'hsl(var(--invoice-foreground))',
					soft: 'hsl(var(--invoice-soft))'
				},
				brand: {
					from: 'hsl(var(--brand-from))',
					to: 'hsl(var(--brand-to))',
					icon: 'hsl(var(--brand-icon))'
				},
				graphite: {
					DEFAULT: 'hsl(var(--graphite))',
					from: 'hsl(var(--graphite-from))',
					to: 'hsl(var(--graphite-to))'
				},
				k1: {
					DEFAULT: 'hsl(var(--k1))',
					soft: 'hsl(var(--k1-soft))',
					from: 'hsl(var(--k1-from))',
					to: 'hsl(var(--k1-to))',
					chart: 'hsl(var(--k1-chart))'
				},
				klean: {
					DEFAULT: 'hsl(var(--klean))',
					soft: 'hsl(var(--klean-soft))',
					from: 'hsl(var(--klean-from))',
					to: 'hsl(var(--klean-to))',
					chart: 'hsl(var(--klean-chart))'
				},
				katharos: {
					DEFAULT: 'hsl(var(--katharos))',
					soft: 'hsl(var(--katharos-soft))',
					from: 'hsl(var(--katharos-from))',
					to: 'hsl(var(--katharos-to))',
					chart: 'hsl(var(--katharos-chart))'
				},
				state: {
					paid: 'hsl(var(--state-paid))',
					overdue: 'hsl(var(--state-overdue))',
					upcoming: 'hsl(var(--state-upcoming))',
					pending: 'hsl(var(--state-pending))',
					invoiced: 'hsl(var(--state-invoiced))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				field: '0.75rem',
				card: '1.375rem',
				panel: '1.5rem',
				modal: '1.625rem'
			},
			boxShadow: {
				// Tarjeta: sombra mínima + anillo de 1px (no llevan borde)
				card: '0 1px 2px rgb(21 25 55 / 0.04), 0 0 0 1px rgb(21 25 55 / 0.045)',
				// Campos y controles blancos apoyados sobre el lienzo
				control: '0 1px 2px rgb(21 25 55 / 0.04), 0 0 0 1px rgb(21 25 55 / 0.06)',
				'control-hover': '0 10px 22px -12px rgb(21 25 55 / 0.4), 0 0 0 1px rgb(21 25 55 / 0.08)',
				focus: '0 0 0 4px rgb(21 25 55 / 0.07)',
				float: '0 22px 44px -18px rgb(21 25 55 / 0.7)',
				modal: '0 40px 80px -30px rgb(21 25 55 / 0.55), 0 0 0 1px rgb(21 25 55 / 0.06)',
				toast: '0 20px 40px -18px rgb(21 25 55 / 0.45), 0 0 0 1px rgb(21 25 55 / 0.06)',
				// Brillo del color del servicio bajo botones e ítems activos
				glow: '0 16px 30px -14px hsl(var(--primary) / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.16)',
				'glow-sm': '0 8px 18px -8px hsl(var(--primary) / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.16)',
				'card-hover': '0 14px 30px -18px rgb(21 25 55 / 0.35), 0 0 0 1px rgb(21 25 55 / 0.07)',
				dropdown: '0 20px 40px -18px rgb(21 25 55 / 0.35), 0 0 0 1px rgb(21 25 55 / 0.06)'
			},
			fontFamily: {
				sans: ['Geist', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
			},
			transitionTimingFunction: {
				kr: 'cubic-bezier(.22,1,.36,1)'
			},
			keyframes: {
				'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
				'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
				// Entrada de tarjetas: fundido + 12px hacia arriba
				'kr-enter': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
				'kr-slide-in': { from: { opacity: '0', transform: 'translateX(12px)' }, to: { opacity: '1', transform: 'none' } },
				'kr-fade': { from: { opacity: '0' }, to: { opacity: '1' } },
				'kr-pop': { from: { opacity: '0', transform: 'translateY(14px) scale(.97)' }, to: { opacity: '1', transform: 'none' } },
				'kr-stripes': { from: { backgroundPosition: '0 0' }, to: { backgroundPosition: '11.3137px 0' } },
				'kr-grow-x': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
				'kr-grow-y': { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
				'kr-sweep': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(100%)' } },
				// Fila recién pagada: se ilumina en verde y se apaga
				'kr-paid': {
					'0%': { boxShadow: 'inset 0 0 0 2px hsl(var(--state-paid))', backgroundColor: 'hsl(var(--success-soft))' },
					'100%': { boxShadow: 'inset 0 0 0 0 hsl(var(--state-paid) / 0)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				enter: 'kr-enter 0.6s cubic-bezier(.22,1,.36,1) both',
				'slide-in': 'kr-slide-in 0.55s cubic-bezier(.22,1,.36,1) both',
				'fade-in': 'kr-fade 0.25s ease both',
				pop: 'kr-pop 0.4s cubic-bezier(.22,1,.36,1) both',
				stripes: 'kr-stripes 1.6s linear infinite',
				'grow-x': 'kr-grow-x 1.2s cubic-bezier(.22,1,.36,1) both',
				'grow-y': 'kr-grow-y 1.2s cubic-bezier(.22,1,.36,1) both',
				sweep: 'kr-sweep 1.2s ease-in-out infinite',
				paid: 'kr-paid 1.6s ease-out both'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
