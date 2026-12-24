export function formatINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getEffectivePrice(product) {
  if (!product) return 0;
  const price = Number(product.price) || 0;
  const discounted = Number(product.discountedPrice);
  if (Number.isFinite(discounted) && discounted > 0 && discounted < price) {
    return discounted;
  }
  return price;
}

export function getDiscountPercent(product) {
  if (!product) return 0;
  const price = Number(product.price) || 0;
  const effective = getEffectivePrice(product);
  if (price <= 0 || effective >= price) return 0;
  return Math.round(((price - effective) / price) * 100);
}

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getProductImage(product, index = 0) {
  const photos = Array.isArray(product?.photos) ? product.photos.filter(Boolean) : [];
  if (photos.length === 0) return '/image/laptop-silver.jpg';
  return photos[index] || photos[0];
}

export function resolveColorHex(colorName = '') {
  const key = String(colorName).trim().toLowerCase();
  const map = {
    black: '#111827',
    obsidian: '#18181B',
    midnight: '#0F172A',
    graphite: '#374151',
    charcoal: '#27272A',
    slate: '#475569',
    titanium: '#8E8E93',
    silver: '#CBD5E1',
    white: '#F8FAFC',
    pearl: '#F1F5F9',
    starlight: '#E7E5E4',
    sand: '#D6D3D1',
    blue: '#0066FF',
    cobalt: '#1D4ED8',
    navy: '#1E3A8A',
    green: '#059669',
    sage: '#6EE7B7',
    red: '#DC2626',
    orange: '#EA580C',
    gold: '#D97706',
    yellow: '#EAB308',
    rose: '#E11D48',
  };
  return map[key] || colorName || '#CBD5E1';
}

export function isValidObjectId(id) {
  return /^[a-fA-F0-9]{24}$/.test(String(id || ''));
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
