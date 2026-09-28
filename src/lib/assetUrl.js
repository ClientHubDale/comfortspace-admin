const SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');

/**
 * Images are either full Cloudinary URLs or paths such as /assets/images/x.jpg
 * that live on the public website. The admin runs on another origin, so those
 * paths are previewed from the website.
 */
export const assetUrl = (url) => {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  return `${SITE_URL}/${url.replace(/^\/+/, '')}`;
};
