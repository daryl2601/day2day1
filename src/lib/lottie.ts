/**
 * Tools that have a Lottie file in /public/lottie/<slug>.json.
 * Add a slug here after dropping its file in, and the animated SVG badge is replaced by the Lottie.
 */
export const LOTTIE_FILE: Record<string, string> = {
  'compress-pdf': 'pdf-file', 'compress-pdf-to-200kb': 'pdf-file', 'compress-pdf-to-100kb': 'pdf-file', 'compress-pdf-to-1mb': 'pdf-file', 'split-pdf': 'pdf-badge', 'sign-pdf': 'pdf-badge',
  'compress-pdf-under-1mb': 'pdf-file', 'compress-pdf-under-2mb': 'pdf-file',
  'compress-image-to-20kb': 'photo', 'compress-image-to-50kb': 'jpg-file', 'compress-image-to-100kb': 'stamp-pinch', 'compress-image-to-200kb': 'stamp-pinch', 'image-compressor': 'stamp-pinch',
  'merge-pdf': 'pdf-badge', 'image-to-pdf': 'pdf-badge',
  'heic-to-jpg': 'phone-gallery', 'webp-to-jpg': 'image-gallery', 'webp-to-png': 'png-file',
  'passport-photo-resizer': 'id-card',
};
export const LOTTIE = new Set<string>(Object.keys(LOTTIE_FILE));

/** Greeting cards with a Lottie at /public/lottie/greet-<theme>.json (christmas, newyear, eid, easter, love, nigeria, workers, children). */
export const GREET = new Set<string>([]);
