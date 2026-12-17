export const FALLBACK_IMAGES = {
  compact: '/assets/purifier-compact.png',
  'pro iot': '/assets/purifier-elite.png',
  'pro-iot': '/assets/purifier-elite.png',
  'elite hot & cold': '/assets/purifier-pro-iot.png',
  'elite-hot-cold': '/assets/purifier-pro-iot.png',
};

/**
 * Resolves the product image URL for a purifier record or model name,
 * ignoring stale .svg paths and prioritizing uploaded /uploads/ or /assets/*.png files.
 */
export function resolvePurifierImage(purifierOrName, catalogList = []) {
  if (purifierOrName && typeof purifierOrName === 'object') {
    const rawUrl = String(purifierOrName.imageUrl || '').trim();
    if (rawUrl && !rawUrl.endsWith('.svg')) {
      return rawUrl;
    }
    const slugKey = String(purifierOrName.slug || '').toLowerCase().trim();
    const nameKey = String(purifierOrName.name || '').toLowerCase().trim();
    return FALLBACK_IMAGES[nameKey] || FALLBACK_IMAGES[slugKey] || '';
  }

  const rawName = String(purifierOrName || '').toLowerCase().trim();
  if (!rawName) return '/assets/purifier-compact.png';

  const matched = catalogList.find(
    (item) =>
      String(item.name || '').toLowerCase().trim() === rawName ||
      String(item.slug || '').toLowerCase().trim() === rawName
  );
  if (matched?.imageUrl && !String(matched.imageUrl).trim().endsWith('.svg')) {
    return matched.imageUrl;
  }

  return FALLBACK_IMAGES[rawName] || '/assets/purifier-compact.png';
}
