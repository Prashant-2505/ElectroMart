import Link from 'next/link';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-ink text-slate-300 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-display font-bold text-lg tracking-tight text-white"
            >
              <span className="w-7 h-7 rounded-lg bg-white text-ink flex items-center justify-center text-xs font-extrabold tracking-tighter">
                EM
              </span>
              <span>ElectroMart</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Precision-engineered electronics curated for creators, engineers, and everyday
              listeners. Genuine hardware with official warranty and express shipping.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/products/cat_computers" className="hover:text-white transition-colors">
                  Computers & Displays
                </Link>
              </li>
              <li>
                <Link href="/products/cat_audio" className="hover:text-white transition-colors">
                  Audio & Speakers
                </Link>
              </li>
              <li>
                <Link href="/products/cat_mobile" className="hover:text-white transition-colors">
                  Phones & Wearables
                </Link>
              </li>
              <li>
                <Link href="/products/cat_gaming" className="hover:text-white transition-colors">
                  Gaming & Creator
                </Link>
              </li>
              <li>
                <Link href="/products/all" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Account & Help
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/profile" className="hover:text-white transition-colors">
                  Your Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In / Register
                </Link>
              </li>
              <li>
                <Link href="/products/all" className="hover:text-white transition-colors">
                  Shipping & 2-Year Warranty
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <FiMail className="w-4 h-4 text-slate-500 shrink-0" />
                <span>support@electromart.in</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiPhone className="w-4 h-4 text-slate-500 shrink-0" />
                <span>+91 84473 48741</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FiMapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>Indiranagar, Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ElectroMart. All rights reserved.</p>
          <p>Redis-accelerated catalog · Secure Razorpay checkout</p>
        </div>
      </div>
    </footer>
  );
}
