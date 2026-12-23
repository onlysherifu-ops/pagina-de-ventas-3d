import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Alfa_Slab_One, Nunito_Sans } from 'next/font/google'
import './globals.css'

const _alfa = Alfa_Slab_One({ subsets: ['latin'], weight: '400' })
const _nunito = Nunito_Sans({ subsets: ['latin'], weight: ['400', '700', '800'] })

export const metadata: Metadata = {
  title: 'ILYON3D | Impresiones 3D a pedido en Chile',
  description:
    'Figuras, adornos navideños, decoración y regalos personalizados impresos en 3D. Arma tu pedido y te contactamos por WhatsApp.',
  generator: 'v0.app',
  icons: {
    icon: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
}

export const viewport: Viewport = {
  themeColor: '#240a0e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-background">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
