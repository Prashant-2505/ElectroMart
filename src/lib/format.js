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

const DEAD_IMAGE_PATTERNS = [
  'nayemdevs.com',
  'firebasestorage.googleapis.com/v0/b/electromart-c0c39',
];

export function isBrokenExternalImage(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return false;
  return DEAD_IMAGE_PATTERNS.some((pattern) => trimmed.includes(pattern));
}

export function pickStudioImage(label = '', variantIndex = 0) {
  const text = String(label || '').toLowerCase();

  // Check headphones BEFORE phone!
  if (/\b(headphone|headphones|headset|ranger|anc)\b/.test(text) || text.includes('headphone')) {
    return variantIndex % 2 === 1
      ? '/image/headphones-silver.jpg'
      : '/image/headphones-obsidian.jpg';
  }
  if (text.includes('ear bud') || text.includes('earbud') || /\bbuds?\b/.test(text) || text.includes('airpod')) {
    return '/image/earbuds-pearl.jpg';
  }
  // Check laptops BEFORE pad/gaming/audio (so Thinkpad & TUF gaming laptop match laptop!)
  if (
    /\b(laptop|laptops|notebook|macbook|thinkpad|vivobook|corebook|aerobook|dell|desktop|computer|tuf)\b/.test(text)
  ) {
    if (text.includes('tuf') || text.includes('thinkpad') || variantIndex % 2 === 1) {
      return '/image/hero-laptop.jpg';
    }
    return '/image/laptop-silver.jpg';
  }
  // Check monitors / displays
  if (/\b(monitor|display|odyssey|nitro|frontech|screen)\b/.test(text)) {
    return '/image/monitor-studio.jpg';
  }
  // Check keyboards
  if (/\b(keyboard|keyframe)\b/.test(text)) {
    return '/image/keyboard-mech.jpg';
  }
  // Check smartphones
  if (/\b(iphone|smartphone|phone|mobile)\b/.test(text)) {
    return '/image/smartphone-titanium.jpg';
  }
  // Check tablets
  if (/\b(tablet|tablets|ipad|canvas tab)\b/.test(text)) {
    return '/image/tablet-slate.jpg';
  }
  // Check smartwatches
  if (/\b(watch|smartwatch|chrono|wearable)\b/.test(text)) {
    return '/image/smartwatch-titanium.jpg';
  }
  // Check cameras
  if (/\b(camera|optica|mirrorless)\b/.test(text)) {
    return '/image/camera-mirrorless.jpg';
  }
  // Check mouse / controllers / VR / gaming
  if (/\b(mouse|artic fox|controller|gamepad|vr|gaming)\b/.test(text)) {
    return '/image/controller-wireless.jpg';
  }
  // Check speakers / audio / smart home
  if (/\b(speaker|speakers|soundbar|audio|fan|light)\b/.test(text)) {
    return '/image/speaker-acoustic.jpg';
  }

  return '/image/laptop-silver.jpg';
}

export function resolveImageUrl(url, fallbackLabel = '', variantIndex = 0) {
  if (!isBrokenExternalImage(url)) {
    return url;
  }
  return pickStudioImage(fallbackLabel, variantIndex);
}

export function normalizeProductMedia(product) {
  if (!product) return product;
  const primaryLabel = `${product.productName || ''} ${product.brand || ''}`;
  const rawPhotos = Array.isArray(product.photos) ? product.photos.filter(Boolean) : [];
  const validLocalOrExternal = rawPhotos.filter((url) => !isBrokenExternalImage(url));

  if (validLocalOrExternal.length > 0) {
    return { ...product, photos: validLocalOrExternal };
  }

  const primary = pickStudioImage(primaryLabel, 0);
  const secondary = pickStudioImage(primaryLabel, 1);
  return {
    ...product,
    photos: primary === secondary ? [primary] : [primary, secondary],
  };
}

export function normalizeCategoryMedia(category) {
  if (!category) return category;
  return {
    ...category,
    photos: resolveImageUrl(category.photos, category.name || '', 0),
  };
}

export function getProductImage(product, index = 0) {
  const photos = Array.isArray(product?.photos) ? product.photos.filter(Boolean) : [];
  const candidate = photos[index] || photos[0];
  return resolveImageUrl(candidate, product?.productName || product?.description || '', index);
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
