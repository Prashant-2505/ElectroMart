import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import { Providers } from '@/app/provider';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/context/authContext';
import { CartProvider } from '@/context/cartContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'ElectroMart — Precision Electronics & Modern Tech',
    template: '%s | ElectroMart',
  },
  description:
    'Discover curated flagship laptops, smartphones, noise-canceling audio, wearables, and creator gear at ElectroMart. Fast delivery, genuine warranty, and seamless checkout.',
};

export const viewport = {
  themeColor: '#F8F9FB',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="font-sans bg-surface text-ink min-h-screen flex flex-col antialiased">
        <Providers>
          <CartProvider>
            <AuthProvider>
              <Navbar />
              <div className="flex-1 pt-16">{children}</div>
              <Footer />
            </AuthProvider>
          </CartProvider>
        </Providers>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
