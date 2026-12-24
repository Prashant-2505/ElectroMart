import Image from 'next/image';
import Link from 'next/link';
import {
  FiArrowRight,
  FiRefreshCw,
  FiShield,
  FiTruck,
  FiZap,
} from 'react-icons/fi';
import { getHomeCatalogData } from '@/lib/catalog';
import Crousel from '@/components/Crousel';
import ProductCard from '@/components/ProductCard';
import NewsletterSection from '@/components/NewsletterSection';

export const dynamic = 'force-dynamic';

const TRUST_ITEMS = [
  {
    icon: FiTruck,
    title: 'Free Express Delivery',
    desc: 'On all orders above ₹2,999 across India',
  },
  {
    icon: FiShield,
    title: '2-Year Official Warranty',
    desc: 'Authorized hardware coverage & support',
  },
  {
    icon: FiRefreshCw,
    title: '30-Day Easy Returns',
    desc: 'Hassle-free pickup and instant refunds',
  },
  {
    icon: FiZap,
    title: 'Verified Genuine Tech',
    desc: 'Factory-sealed gear direct from partners',
  },
];

export default async function HomePage() {
  const { data } = await getHomeCatalogData();
  const categories = data?.categories || [];
  const subCategories = data?.subCategories || [];
  const featuredProducts = data?.featuredProducts || [];

  const findSubId = (terms, fallback = 'all') => {
    const match = subCategories.find((s) =>
      terms.some(
        (t) =>
          (s.slug || '').toLowerCase().includes(t) ||
          (s.name || '').toLowerCase().includes(t)
      )
    );
    return match?._id || fallback;
  };

  const findCatId = (terms, fallback = 'all') => {
    const match = categories.find((c) =>
      terms.some(
        (t) =>
          (c.slug || '').toLowerCase().includes(t) ||
          (c.name || '').toLowerCase().includes(t)
      )
    );
    return match?._id || fallback;
  };

  const laptopsId = findSubId(['laptop']);
  const phonesId = findSubId(['smartphone', 'phone']);
  const headphonesId = findSubId(['headphone']);
  const earbudsId = findSubId(['ear bud', 'earbud']);
  const displaysId = findSubId(['monitor', 'display']);
  const keyboardsId = findSubId(['keyboard']);
  const camerasId = findSubId(['camera', 'vr', 'mouse']);
  const audioCatId = findCatId(['audio']);

  return (
    <main className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#EEF1F5] border border-slate-200/80 min-h-[460px] sm:min-h-[520px] flex items-center shadow-soft">
          <Image
            src="/image/hero-laptop.jpg"
            alt="AeroBook Pro 14 ultrabook resting on minimalist plinth"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-right"
          />
          {/* Subtle readability scrim on the left */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F6F9]/95 via-[#F4F6F9]/80 to-transparent" />

          <div className="relative z-10 px-6 py-12 sm:px-12 lg:px-16 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-4">
              New 2026 Collection
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.05]">
              Hardware built for clarity and speed.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-md">
              Discover precision laptops, flagship titanium phones, and studio-tuned
              audio crafted for everyday performance.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/products/${laptopsId}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors shadow-sm"
              >
                Shop Laptops
                <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products/all"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/90 backdrop-blur-sm border border-slate-200 text-ink text-sm font-semibold hover:bg-white transition-colors"
              >
                Explore Catalog
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary Editorial Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mt-5">
          <Link
            href={`/products/${phonesId}`}
            className="group relative rounded-2xl overflow-hidden bg-[#F3F4F6] border border-slate-200/80 aspect-[16/10] shadow-soft"
          >
            <Image
              src="/image/smartphone-titanium.jpg"
              alt="Flagship titanium smartphone"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Mobile
                </p>
                <h2 className="font-display text-xl font-bold tracking-tight">
                  Titanium Smartphones
                </h2>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/90 text-ink flex items-center justify-center group-hover:bg-white transition-colors">
                <FiArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link
            href={`/products/${headphonesId}`}
            className="group relative rounded-2xl overflow-hidden bg-[#F3F4F6] border border-slate-200/80 aspect-[16/10] shadow-soft"
          >
            <Image
              src="/image/headphones-obsidian.jpg"
              alt="Matte obsidian noise-canceling headphones"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Audio
                </p>
                <h2 className="font-display text-xl font-bold tracking-tight">
                  Noise-Canceling ANC
                </h2>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/90 text-ink flex items-center justify-center group-hover:bg-white transition-colors">
                <FiArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link
            href={`/products/${earbudsId}`}
            className="group relative rounded-2xl overflow-hidden bg-[#F3F4F6] border border-slate-200/80 aspect-[16/10] shadow-soft"
          >
            <Image
              src="/image/earbuds-pearl.jpg"
              alt="Pearl-white wireless earbuds with charging case"
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Wireless
                </p>
                <h2 className="font-display text-xl font-bold tracking-tight">
                  True Wireless Earbuds
                </h2>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/90 text-ink flex items-center justify-center group-hover:bg-white transition-colors">
                <FiArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200/80 py-8">
          {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-ink shrink-0">
                <Icon className="w-[18px] h-[18px]" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-ink">{title}</h3>
                <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse Categories Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">
              Departments
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Shop by category
            </h2>
          </div>
          <Link
            href="/products/all"
            className="text-sm font-semibold text-ink-secondary hover:text-ink inline-flex items-center gap-1 shrink-0"
          >
            View all
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <Crousel data={subCategories} type="category" />
      </section>

      {/* Featured Collection Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">
              Curated Picks
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Featured collection
            </h2>
          </div>
          <Link
            href="/products/all"
            className="text-sm font-semibold text-ink-secondary hover:text-ink inline-flex items-center gap-1 shrink-0"
          >
            All products
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {featuredProducts.map((product, idx) => (
            <ProductCard
              key={product._id}
              data={product}
              priority={idx < 4}
            />
          ))}
        </div>
      </section>

      {/* Creator & Workspace Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: '5K Studio Displays',
              sub: 'Color-calibrated clarity for design & code',
              img: '/image/monitor-studio.jpg',
              href: `/products/${displaysId}`,
            },
            {
              title: 'Mechanical Keyboards',
              sub: 'Gasket-mounted aluminum typing feel',
              img: '/image/keyboard-mech.jpg',
              href: `/products/${keyboardsId}`,
            },
            {
              title: 'Mirrorless Imaging',
              sub: 'Tactile dials and crisp prime optics',
              img: '/image/camera-mirrorless.jpg',
              href: `/products/${camerasId}`,
            },
          ].map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-elevated"
            >
              <div className="relative aspect-[4/3] bg-[#F3F4F6] overflow-hidden">
                <Image
                  src={card.img}
                  alt={card.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-ink">
                    {card.title}
                  </h3>
                  <p className="text-sm text-ink-secondary mt-0.5">{card.sub}</p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-surface-muted text-ink flex items-center justify-center shrink-0 group-hover:bg-ink group-hover:text-white transition-colors">
                  <FiArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Audio Spotlight Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-4">
        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-soft">
          <div className="relative min-h-[320px] lg:min-h-[440px] bg-[#F3F4F6]">
            <Image
              src="/image/headphones-silver.jpg"
              alt="Studio ANC X1 Stone Edition wireless headphones"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-3">
              Audio Spotlight
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight">
              Silence the room. Hear every detail.
            </h2>
            <p className="mt-4 text-base text-ink-secondary leading-relaxed max-w-md">
              Meet the Studio ANC X1 Stone Edition — custom 40mm beryllium drivers,
              42-hour battery life, and featherlight anodized aluminum crafted for long
              listening sessions.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/products/${headphonesId}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Shop Headphones
                <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/products/${audioCatId}`}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-ink-secondary hover:text-ink transition-colors"
              >
                Explore all audio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <NewsletterSection />

      {/* Category quick index for SEO & discovery */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-ink-muted">
            <span>Browse:</span>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/products/${cat._id}`}
                className="px-3 py-1 rounded-full bg-white border border-slate-200/80 hover:border-slate-300 hover:text-ink transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
